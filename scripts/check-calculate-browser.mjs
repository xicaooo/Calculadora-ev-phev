// Node 22.13+, Playwright, and Chromium. Runs without public traffic or writes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {DatabaseSync} from 'node:sqlite'
import worker from '../usage-worker/worker.js'

const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('../usage-worker/schema.sql',import.meta.url),'utf8'))
const env={COUNTS:{prepare(sql){return{bind(...args){return{async run(){db.prepare(sql).run(...args)}}}}}}}
const stored=()=>db.prepare('SELECT kind, calculator, car_id, total FROM usage_daily ORDER BY kind, calculator, car_id').all().map(x=>({...x}))
const origin='https://evphev.app'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const errors=[]
const events=[]
const mime={html:'text/html',js:'application/javascript',css:'text/css',ttf:'font/ttf',png:'image/png',webp:'image/webp',webmanifest:'application/manifest+json'}
async function open({privacy,lang='pt',mobile=false,fail=false}={}){
 const context=await browser.newContext({serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1280,height:900}})
 if(privacy)await context.addInitScript(([key,value])=>Object.defineProperty(Navigator.prototype,key,{get:()=>value}),privacy)
 await context.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url())
  if(url.origin!==origin)return route.abort()
  if(url.pathname==='/__evphev_count'){
   try{
    const body=request.postData()
    events.push(JSON.parse(body))
    if(fail)return route.fulfill({status:503})
    const r=await worker.fetch(new Request(url,{method:request.method(),headers:await request.allHeaders(),body}),env)
    assert.equal(r.status,JSON.parse(body).kind==='calculate'?201:204)
    return route.fulfill({status:r.status,headers:Object.fromEntries(r.headers)})
   }catch(e){errors.push(e);return route.abort()}
  }
  if(!url.pathname.startsWith('/calc/'))return route.abort()
  const path=url.pathname.slice(6)||'index.html'
  return route.fulfill({contentType:mime[path.split('.').at(-1)]||'application/octet-stream',body:readFileSync(new URL('../calc/'+path,import.meta.url))})
 })
 const page=await context.newPage()
 page.on('pageerror',e=>errors.push(e))
 await page.goto(origin+'/calc/?lang='+lang)
 await page.locator('nav button').first().waitFor()
 return page
}
async function completes(page,action,status=201){
 const [r]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/__evphev_count')),action()])
 assert.equal(r.status(),status)
}
const pick=(p,mode)=>p.locator('nav button[data-mode='+mode+']').click()
const input=(p,key)=>p.locator('input[name='+key+']')
const calc=p=>p.locator('#calculate').click()
const row=(kind,calculator,car_id)=>({kind,calculator,car_id,total:1})
try{
 const p=await open({mobile:true})
 assert.equal(await p.locator('#calculate').innerText(),'Calcular')
 assert(await p.locator('#result').isHidden())
 assert.equal(events.length,0)
 await completes(p,()=>p.locator('#car').selectOption('byd-dolphin-mini'),204)
 await pick(p,'trip')
 await input(p,'distanceTraveled').fill('123')
 await input(p,'distanceTraveled').blur()
 assert(await p.locator('#result').isHidden())
 assert.deepEqual(stored(),[row('selection','charge','byd-dolphin-mini')])
 assert.equal(events.length,1)
 await input(p,'distanceTraveled').fill('0')
 await calc(p)
 assert(await p.locator('#result').isVisible())
 assert(await p.locator('#result strong').isHidden())
 assert.equal(events.length,1)
 await input(p,'distanceTraveled').fill('123')
 await completes(p,()=>input(p,'distanceTraveled').press('Enter'))
 assert(await p.locator('#result strong').isVisible())
 assert.deepEqual(stored(),[row('selection','charge','byd-dolphin-mini'),row('simulation','trip','byd-dolphin-mini')])
 await completes(p,()=>calc(p))
 assert.equal(events.length,3)
 assert.equal(stored().find(x=>x.kind==='simulation'&&x.calculator==='trip').total,2)
 await pick(p,'charging')
 await p.getByRole('button',{name:'30 min',exact:true}).click()
 assert(await p.locator('#result').isHidden())
 assert.equal(events.length,3)
 await completes(p,()=>calc(p))
 for(const mode of ['solar','monthly','autonomy','charge']){
  await pick(p,mode)
  assert(await p.locator('#result').isHidden())
  await completes(p,()=>calc(p))
  assert(await p.locator('#result strong').isVisible())
 }
 const defaultCar=await open({lang:'en'})
 assert.equal(await defaultCar.locator('#calculate').innerText(),'Calculate')
 await completes(defaultCar,()=>calc(defaultCar))
 assert(stored().some(x=>x.kind==='simulation'&&x.calculator==='charge'&&x.car_id===''))
 for(const privacy of [['doNotTrack','1'],['globalPrivacyControl',true]]){
  const prior=stored(), count=events.length
  const privatePage=await open({privacy})
  await privatePage.locator('#car').selectOption('geely-ex5')
  assert.equal(events.length,count)
  await completes(privatePage,()=>calc(privatePage))
  await privatePage.locator('#result strong').waitFor()
  assert.equal(events.length,count+1)
  assert.equal(stored().reduce((n,x)=>n+x.total,0),prior.reduce((n,x)=>n+x.total,0)+1)
 }
 const badNetwork=await open({fail:true})
 const before=stored()
 await completes(badNetwork,()=>calc(badNetwork),503)
 await badNetwork.getByText(/Não foi possível confirmar a simulação/).waitFor()
 assert(await badNetwork.locator('#result strong').isHidden())
 assert.deepEqual(stored(),before)
 for(const e of events)assert.deepEqual(Object.keys(e).sort(),['car','kind','mode'])
 assert.deepEqual(errors,[])
 console.log('OK: Chromium (mobile/desktop) → Worker → SQLite; all 6 modes, required confirmation, repeats counted, server error blocks result, privacy signals do not block service operations.')
} finally{
 await browser.close()
 db.close()
}
