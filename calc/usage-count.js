const site='https://evphev.app'

export function setupMeasurement({
 loc=location,nav=navigator,doc=document,
 send=(url,options)=>fetch(url,options),storage=()=>localStorage
}={}){
 if(loc.origin!==site || !loc.pathname.startsWith('/calc/'))return ()=>{}

 // Remove only artifacts left by the former website Analytics integration.
 try{storage().removeItem('ev-web-measurement-v1')}catch{}
 for(const name of ['_ga','_ga_28EQY1GWK3']){
  if(!doc.cookie.split(';').some(k=>k.trim().startsWith(name+'=')))continue
  for(const domain of ['', '; Domain=evphev.app']){
   for(const path of ['/','/calc/']){
    doc.cookie=name+'=; Max-Age=0; Path='+path+'; Secure'+domain
   }
  }
 }
 const seen=new Set()
 return (kind,car,mode)=>{
  if(!nav.onLine || nav.globalPrivacyControl===true || nav.doNotTrack==='1')return
  if(!['selection','simulation'].includes(kind) || (kind==='selection'&&!car))return
  const key=kind+':'+car+':'+mode
  if(seen.has(key))return
  seen.add(key)
  void send('/__evphev_count',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({kind,car,mode}),credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',keepalive:true
  }).catch(()=>{})
 }
}

// Required service acknowledgment. No cookies, inputs, user IDs or hidden retries.
export async function confirmCalculation(car,mode,send=(url,options)=>fetch(url,options)){
 try{
  const response=await send('/__evphev_count',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({kind:'calculate',car,mode}),credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',signal:AbortSignal.timeout(10000)
  })
  return response.status===201&&response.headers.get('X-EVPHEV-Recorded')==='1'
 }catch{return false}
}
