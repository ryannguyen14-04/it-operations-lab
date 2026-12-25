import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import pg from 'pg'
import {alerts,probes,exposition} from './metrics.js'

const db = new pg.Pool()
await db.query('CREATE TABLE IF NOT EXISTS assets (id text PRIMARY KEY, holder text)')
await db.query("INSERT INTO assets VALUES ('LT-01','Morgan'),('LT-02',NULL),('AP-01',NULL) ON CONFLICT DO NOTHING")
const events=alerts(JSON.parse(readFileSync("alerts.json","utf8")))
const assets = async ()=>(await db.query("SELECT * FROM assets ORDER BY id")).rows
const files = new Map([['/',['text/html','index.html']],['/bundle.js',['text/javascript','bundle.js']]])
createServer(async (req,res)=>{
  function reply(status,value,type="application/json"){
    res.writeHead(status,{"Content-Type":type+"; charset=utf-8","Cache-Control":"no-store"})
    res.end(typeof value==="string"?value:JSON.stringify(value))
  }
  try {
    const rows=probes(Math.floor(Date.now()/5000))
    if(req.method==="GET"){
      if(files.has(req.url)){
        const [mime,path]=files.get(req.url)
        return reply(200,readFileSync(path,"utf8"),mime)
      }
      if(req.url==="/metrics") return reply(200,exposition(rows,events),"text/plain; version=0.0.4")
      if(req.url==="/api") return reply(200,{events,rows,assets:await assets()})
    }
    if(req.method!=="POST" || req.url!=="/assets")return reply(404,{error:"Unknown route"})
    if(req.headers["content-type"]!=="application/json")return reply(415,{error:"Expected JSON"})
    let text=""
    req.setEncoding("utf8")
    for await(const chunk of req){
      text+=chunk
      if(text.length>1024)return reply(413,{error:"Payload too large"})
    }
    const {id,holder}=JSON.parse(text)??{}
    if(typeof id!=="string" || (holder!==null && (typeof holder!=="string" || !holder.trim() || holder.length>32)))
      return reply(400,{error:"Select a device and enter a sample name"})
    // One conditional update prevents two concurrent checkouts from succeeding.
    const result=await db.query(
      "UPDATE assets SET holder=$1 WHERE id=$2 AND ((holder IS NULL) <> ($1::text IS NULL)) RETURNING id",
      [holder?.trim()??null,id])
    if(!result.rowCount)return reply(409,{error:"Device unavailable or already returned"})
    reply(200,await assets())
  }catch(error){
    if(error instanceof SyntaxError)return reply(400,{error:"Malformed JSON"})
    reply(500,{error:"Service unavailable"})
  }
}).listen(3000)
