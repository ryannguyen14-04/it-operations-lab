import assert from 'node:assert/strict'
const base='http://127.0.0.1:3000'
const state=await (await fetch(base+'/api')).json()
assert.equal(state.events.length,4)
assert.equal(state.assets.length,3)
assert.match(await (await fetch(base+'/bundle.js')).text(),/Network health/)
const change=holder=>fetch(base+'/assets',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:'LT-02',holder})})
assert.equal((await change(' ')).status,400)
const result=await Promise.all([change('Alex'),change('Sam')])
assert.deepEqual(result.map(r=>r.status).sort(),[200,409])
assert.equal((await change(null)).status,200)
console.log('Inventory race, return and fixture checks passed')
