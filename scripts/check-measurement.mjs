import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../calc/measurement.js',import.meta.url),'utf8').replaceAll('export ','')
const key='ev-web-measurement-v1'
function fixture(initial=null,{origin='https://evphev.app',online=true}={}){
 const nodes=new Map(), storage=new Map(initial?[[key,initial]]:[]), scripts=[]
 const node=id=>{
  if(!nodes.has(id))nodes.set(id,{
   events:{},addEventListener(e,f){this.events[e]=f},setAttribute(){},
   querySelector:node,focus(){}
  })
  return nodes.get(id)
 }
 const window=node('window'),navigator={onLine:online}
 const document={querySelector:node,head:{append:s=>scripts.push(s)},createElement:node}
 const location={origin,pathname:'/calc/'}
 const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const emit=runInNewContext(source+'\nsetupMeasurement("pt")',{window,document,location,navigator,localStorage})
 const events=()=>(window.dataLayer||[]).filter(x=>x[0]==='event')
 return {emit,node,storage,scripts,events,window,navigator}
}
const car={id:'byd-dolphin-mini',brand:'BYD',model:'Dolphin Mini',price:100000}
const f=fixture()
assert.equal(f.node('#measurement').hidden,false)
f.emit('web_vehicle_selected',car,'charge')
assert.equal(f.scripts.length,0)
f.node('[data-decline]').events.click()
f.emit('web_simulation_completed',car,'charge')
assert.equal(f.scripts.length,0)
f.node('#measurement-preferences').events.click()
f.node('[data-allow]').events.click()
assert.equal(f.scripts.length,1)
assert.equal(f.storage.get(key),'allow')
f.emit('web_vehicle_selected',car,'charge')
f.emit('web_simulation_completed',car,'charge')
f.emit('web_simulation_completed',car,'charge')
f.emit('web_simulation_completed',car,'solar')
assert.deepEqual(Array.from(f.events(),x=>x[1]),['web_vehicle_selected','web_simulation_completed','web_simulation_completed'])
assert.deepEqual(JSON.parse(JSON.stringify(f.events()[0][2])),{
 send_to:'G-28EQY1GWK3',car_id:car.id,car_name:'BYD Dolphin Mini',calculator_mode:'charge',
 page_location:'https://evphev.app/calc/',page_referrer:''
})
assert.equal(f.window.dataLayer.find(x=>x[0]==='config')[2].send_page_view,false)
f.node('#measurement-preferences').events.click()
f.node('[data-decline]').events.click()
f.emit('web_vehicle_selected',car,'charge')
assert.equal(f.events().length,3)
assert.equal(f.window['ga-disable-G-28EQY1GWK3'],true)
const second=fixture('allow')
second.window.events.storage({key,newValue:'deny'})
second.emit('web_vehicle_selected',car,'charge')
assert.equal(second.events().length,0)
assert.equal(fixture('allow',{origin:'https://localhost'}).scripts.length,0)
assert.equal(fixture('allow',{online:false}).scripts.length,0)
assert.equal(fixture('allow').scripts.length,1)
console.log('Medição: consentimento inicial, recusa, eventos permitidos, deduplicação, revogação, isolamento de origem e modo offline passaram.')
