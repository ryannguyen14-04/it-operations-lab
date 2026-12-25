import test from "node:test"
import assert from "node:assert/strict"
import {summarize,alerts,exposition,probes} from "./metrics.js"
test("missing responses do not skew latency",()=>{
  assert.deepEqual(summarize([10,null,20,null]),{loss:.5,mean:15})
  assert.deepEqual(summarize([null]),{loss:1,mean:null})
  assert.throws(()=>summarize([]))
})
test("invalid records are ignored",()=>{
  const e={agent:{name:'A'},rule:{level:12,description:'Example'}}
  assert.equal(alerts([{},null,e]).length,1)
})
test("Prometheus has no false zero latency for offline devices",()=>{
  const body=exposition(probes(0),[{severity:10},{severity:7}])
  assert.match(body,/lab_high_alerts 1/)
  assert.doesNotMatch(body,/lab_latency_ms\{device="lab"/)
})
