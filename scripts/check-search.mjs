import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {cars} from '../calc/data.js'
import {locales} from '../calc/locales.js'
const read=p=>fs.readFileSync(p,'utf8')
const sitemapUrls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]))
for(const u of sitemapUrls){
 assert.equal(u.origin,'https://evphev.app',u.href)
 assert(!u.search&&!u.hash&&!u.pathname.startsWith('/app/'),u.href)
}
const urls=sitemapUrls.map(u=>u.pathname)
const lang=Object.keys(locales)
const modes={charge:1,charging:1,trip:1,monthly:1,autonomy:1,solar:1}
const main=read('calc/app-web.js')
const startup=new vm.Script(main.slice(main.indexOf('const entryParams='),main.indexOf('const rival='))+';result=mode')
assert.equal(new Set(urls).size,4+lang.length*(cars.length+10))
let tests=0
for(const path of urls){
 const html=read(path.slice(1)+(path.endsWith('/')?'index.html':''))
 for(const [,data] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(data)
 if(!lang.includes(path.split('/')[1]))continue
 assert(html.includes('rel="canonical" href="https://evphev.app'+path+'"'),path)
 assert.equal((html.match(/rel="alternate"/g)||[]).length,lang.length)
 const localizedHome='/'+path.split('/')[1]+'/'
 assert(html.includes('<header><a href="'+localizedHome+'">'),path)
 assert(!html.includes('href="/?lang='),path)
 for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const u=new URL(ref.replaceAll('&amp;','&'),'https://evphev.app'+path)
  if(u.origin!=='https://evphev.app'){assert.equal(u.protocol,'https:',u.href);continue}
  assert(urls.includes(u.pathname)||fs.existsSync(u.pathname.slice(1)),u.href)
  if(u.pathname!='/calc/')continue
  const context={explicitCar:false,location:u,mode:'charge',values:{kwhCost:3},car:{},cars,modes,URLSearchParams}
  startup.runInNewContext(context)
  assert.equal(u.searchParams.get('lang'),path.split('/')[1])
  assert.equal(context.result,u.searchParams.get('mode')||'charge')
  assert.equal(context.values.kwhCost,3)
  if(path.endsWith('/comparar/')){
   const rival=u.searchParams.get('compare')
   assert(cars.some(c=>c.id===rival)&&rival!==context.car.value)
   assert.equal(context.result,'monthly')
  }
  if(path.includes('/cars/')){
   const c=cars.find(c=>path.endsWith('/'+c.id+'/'))
   assert.equal(context.car.value,c.id)
   assert.equal(+context.values.batteryCapacity,c.batteryCapacity)
   assert.equal(+context.values.consumption,c.consumption)
  }
  tests++
 }
}
assert.equal(tests,urls.length-4)
for(const id of ['byd-dolphin-mini','geely-ex2','geely-ex5','jaecoo-7-phev']){
 const p='/pt/cars/'+id+'/'
 assert(read(p.slice(1)+'index.html').includes('Fontes consultadas'))
 assert(read('index.html').includes(p)&&read('pt/index.html').includes(p))
}

console.log(urls.length,'URLs',tests,'calculator links OK')
