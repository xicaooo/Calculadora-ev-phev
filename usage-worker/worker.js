import {cars} from '../calc/data.js'

const origin='https://evphev.app'
const path='/__evphev_count'
const ids=new Map(cars.map(c=>[c.id,c.brand+' '+c.model]))
const modes=new Set(['charge','charging','trip','monthly','autonomy','solar'])
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
const bump=`INSERT INTO usage_daily(day,kind,calculator,car_id,car_name,total)
 VALUES(?,?,?,?,?,1)
 ON CONFLICT(day,kind,calculator,car_id) DO UPDATE SET
   total=usage_daily.total+1, car_name=excluded.car_name`

async function readEvent(request){
 const reader=request.body?.getReader()
 if(!reader)return null
 const decoder=new TextDecoder('utf-8',{fatal:true})
 let bytes=0, body=''
 try{
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   bytes+=value.byteLength
   if(bytes>192){await reader.cancel();return null}
   body+=decoder.decode(value,{stream:true})
  }
  return JSON.parse(body+decoder.decode())
 }catch{return null}
}

export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.origin!==origin || url.pathname!==path || url.search)return reply(404)
  if(request.method!=='POST')return reply(405)
  if(request.headers.get('Origin')!==origin)return reply(403)
  const site=request.headers.get('Sec-Fetch-Site')
  if(site && site!=='same-origin')return reply(403)
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reply(415)
  const e=await readEvent(request)
  if(!e || typeof e!=='object' || Array.isArray(e) ||
     Object.keys(e).sort().join(',')!=='car,kind,mode' || !modes.has(e.mode) ||
     !['selection','simulation','calculate'].includes(e.kind) ||
     !(ids.has(e.car)||(e.kind!=='selection'&&e.car==='')))return reply(400)
  // Only a Calculate submission requires an acknowledged service-operation count.
  // Optional browsing events continue to honor privacy signals.
  const operation=e.kind==='calculate'
  if(!operation&&(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1'))return reply(204)
  const day=new Date().toISOString().slice(0,10)
  try{
   await env.COUNTS.prepare(bump).bind(day,operation?'simulation':e.kind,e.mode,e.car,ids.get(e.car)||'').run()
   return operation?new Response(null,{status:201,headers:{'Cache-Control':'no-store','X-EVPHEV-Recorded':'1'}}):reply(204)
  }catch{return reply(503)}
 }
}
