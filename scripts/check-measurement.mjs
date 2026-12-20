import assert from 'node:assert/strict'
import {setupMeasurement,confirmCalculation} from '../calc/usage-count.js'
import worker from '../usage-worker/worker.js'

const origin='https://evphev.app', endpoint=origin+'/__evphev_count'
const calls=[]
const browser={
 loc:{origin,pathname:'/calc/'},nav:{onLine:true},doc:{cookie:''},
 storage:()=>({removeItem:k=>assert.equal(k,'ev-web-measurement-v1')}),
 send:async(url,o)=>{calls.push([url,o])},
}
const count=setupMeasurement(browser)
assert.equal(calls.length,0)
count('selection','','solar')
assert.equal(calls.length,0)
count('selection','geely-ex5','charge')
count('selection','geely-ex5','charge')
count('simulation','geely-ex5','charge')
count('simulation','','solar')
assert.equal(calls.length,3)
const [path,options]=calls[0]
assert.equal(path,'/__evphev_count')
assert.equal(options.credentials,'omit')
assert.equal(options.referrerPolicy,'no-referrer')
assert.deepEqual(JSON.parse(options.body),{kind:'selection',car:'geely-ex5',mode:'charge'})
browser.nav.globalPrivacyControl=true
count('simulation','byd-dolphin-mini','autonomy')
browser.nav.globalPrivacyControl=false
browser.nav.doNotTrack='1'
count('simulation','byd-dolphin-mini','autonomy')
browser.nav.doNotTrack='0'
browser.nav.onLine=false
count('simulation','byd-dolphin-mini','autonomy')
setupMeasurement({...browser,loc:{origin:'https://test.local',pathname:'/calc/'}})('simulation','','trip')
assert.equal(calls.length,3)

const writes=[]
const env={COUNTS:{prepare(sql){assert.match(sql,/ON CONFLICT/);return {bind(...args){return{async run(){writes.push(args)}}}}}}}
const event={kind:'simulation',car:'byd-dolphin-mini',mode:'trip'}
const req=(obj=event,headers={},url=endpoint)=>new Request(url,{
 method:'POST',headers:{Origin:origin,'Sec-Fetch-Site':'same-origin','Content-Type':'application/json',...headers},
 body:typeof obj==='string'?obj:JSON.stringify(obj)
})
assert.equal((await worker.fetch(req(),env)).status,204)
assert.deepEqual(writes[0].slice(1),['simulation','trip','byd-dolphin-mini','BYD Dolphin Mini'])
assert.equal((await worker.fetch(req({...event,car:''}),env)).status,204)
assert.equal(writes.length,2)
for(const bad of [{...event,distance:42},{...event,car:'invalid'},{...event,kind:'selection',car:''},{...event,mode:'invalid'},'{','. '.repeat(100)]){
 assert.equal((await worker.fetch(req(bad),env)).status,400)
}
assert.equal((await worker.fetch(req(event,{Origin:'https://example.org'}),env)).status,403)
assert.equal((await worker.fetch(req(event,{'Sec-Fetch-Site':'cross-site'}),env)).status,403)
assert.equal((await worker.fetch(req(event,{'Sec-GPC':'1'}),env)).status,204)
assert.equal((await worker.fetch(req(event,{},endpoint+'?test=1'),env)).status,404)
assert.equal((await worker.fetch(new Request(endpoint),env)).status,405)
assert.equal(writes.length,2)
assert.equal((await worker.fetch(req(),{})).status,503)
for(const headers of [{},{'DNT':'1'},{'Sec-GPC':'1'}]){
 const r=await worker.fetch(req({...event,kind:'calculate'},headers),env)
 assert.equal(r.status,201)
 assert.equal(r.headers.get('X-EVPHEV-Recorded'),'1')
 assert.deepEqual(writes.at(-1).slice(1),['simulation','trip','byd-dolphin-mini','BYD Dolphin Mini'])
}
assert.equal(writes.length,5)
assert.equal((await worker.fetch(req({...event,kind:'calculate',tariff:1}),env)).status,400)
assert.equal((await worker.fetch(req({...event,kind:'calculate'}),{})).status,503)
for(const [status,ack,expected] of [[201,'1',true],[201,'0',false],[204,'1',false],[503,'1',false]]){
 assert.equal(await confirmCalculation('byd-dolphin-mini','trip',async(path,options)=>{
  assert.equal(path,'/__evphev_count')
  assert.equal(options.credentials,'omit')
  assert.equal(options.referrerPolicy,'no-referrer')
  assert.deepEqual(JSON.parse(options.body),{kind:'calculate',car:'byd-dolphin-mini',mode:'trip'})
  return new Response(null,{status,headers:{'X-EVPHEV-Recorded':ack}})
 }),expected)
}
assert.equal(await confirmCalculation('','charge',async()=>{throw Error('offline')}),false)
console.log('OK: sem evento inicial, deduplicação, GPC/DNT, nenhuma credencial, validação estrita e gravação agregada.')
