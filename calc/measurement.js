const id='G-28EQY1GWK3'
const preference='ev-web-measurement-v1'
const disable='ga-disable-'+id
const copies={
 pt:['Contato','Usamos cookies de análise para melhorar a calculadora.','Aceitar','Recusar','Preferências de cookies','Privacidade'],
 en:['Contact','We use analytics cookies to improve the calculator.','Accept','Decline','Cookie preferences','Privacy'],
 es:['Contacto','Usamos cookies de análisis para mejorar la calculadora.','Aceptar','Rechazar','Preferencias de cookies','Privacidad'],
 fr:['Contact','Nous utilisons des cookies de mesure pour améliorer la calculatrice.','Accepter','Refuser','Préférences de cookies','Confidentialité'],
 de:['Kontakt','Wir verwenden Analyse-Cookies,um den Rechner zu verbessern.','Akzeptieren','Ablehnen','Cookie-Einstellungen','Datenschutz'],
 it:['Contatti','Usiamo cookie di analisi per migliorare il calcolatore.','Accetta','Rifiuta','Preferenze sui cookie','Privacy'],
 nl:['Contact','We gebruiken analysecookies om de calculator te verbeteren.','Accepteren','Weigeren','Cookievoorkeuren','Privacy'],
 no:['Kontakt','Vi bruker analysecookies for å forbedre kalkulatoren.','Godta','Avslå','Informasjonskapsler','Personvern'],
 sv:['Kontakt','Vi använder analyscookies för att förbättra kalkylatorn.','Acceptera','Avböj','Cookieinställningar','Integritet'],
 ja:['お問い合わせ','計算ツールの改善に分析用 Cookie を使用します。','許可する','拒否する','Cookie の設定','プライバシー'],
 ko:['문의','계산기를 개선하기 위해 분석 쿠키를 사용합니다.','동의','거부','쿠키 설정','개인정보 보호']
}
export const measurementCopy=lang=>copies[lang]||copies.en

export function setupMeasurement(lang){
 const [contact,description,allow,decline,preferences,privacy]=measurementCopy(lang)
 const banner=document.querySelector('#measurement')
 const open=document.querySelector('#measurement-preferences')
 banner.setAttribute('aria-label',preferences)
 const onSite=location.origin==='https://evphev.app' && location.pathname.startsWith('/calc/')
 let choice
 let loaded=false
 let fromPreferences=false
 let gtag
 const completed=new Set()
 try{choice=localStorage.getItem(preference)}catch{}
 document.querySelector('#contact').textContent=contact
 open.textContent=preferences
 banner.querySelector('span').textContent=description+' '
 banner.querySelector('a').textContent=privacy
 const accept=banner.querySelector('[data-allow]')
 const reject=banner.querySelector('[data-decline]')
 accept.textContent=allow
 reject.textContent=decline
 open.hidden=!onSite
 if(!onSite)return ()=>{}
 const ready=()=>choice==='allow' && navigator.onLine
 window[disable]=choice!=='allow'
 function start(){
  if(!ready() || loaded)return
  loaded=true
  window[disable]=false
  const queue=window.dataLayer=window.dataLayer||[]
  gtag=function(){queue.push(arguments)}
  window.gtag=gtag
  gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
  gtag('consent','update',{analytics_storage:'granted'})
  gtag('js',new Date())
  gtag('config',id,{
   send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
   page_location:'https://evphev.app/calc/',page_referrer:'',page_title:'Calculadora EV PHEV'
  })
  const script=document.createElement('script')
  script.async=true
  script.referrerPolicy='no-referrer'
  script.src='https://www.googletagmanager.com/gtag/js?id='+id
  script.addEventListener('error',()=>{loaded=false;gtag=undefined;script.remove()},{once:true})
  document.head.append(script)
 }
 function choose(allowed){
  choice=allowed?'allow':'deny'
  try{localStorage.setItem(preference,choice)}catch{}
  if(allowed){
   window[disable]=false
   if(loaded)gtag?.('consent','update',{analytics_storage:'granted'})
   start()
  }else{
   window[disable]=true
   gtag?.('consent','update',{analytics_storage:'denied'})
   for(const name of ['_ga','_ga_'+id.slice(2)]) for(const domain of ['', '; Domain=evphev.app'])
    document.cookie=name+'=; Max-Age=0; Path=/; Secure'+domain
  }
  banner.hidden=true
  open.setAttribute('aria-expanded','false')
  if(fromPreferences)open.focus()
  else document.querySelector('#car').focus({preventScroll:true})
  fromPreferences=false
 }
 open.addEventListener('click',()=>{
  banner.hidden=!banner.hidden
  open.setAttribute('aria-expanded',String(!banner.hidden))
  if(!banner.hidden){fromPreferences=true;accept.focus()}
 })
 accept.addEventListener('click',()=>choose(true))
 reject.addEventListener('click',()=>choose(false))
 banner.hidden=choice==='allow'||choice==='deny'
 open.setAttribute('aria-expanded',String(!banner.hidden))
 window.addEventListener('online',start)
 window.addEventListener('storage',e=>{
  if(e.key!==preference && e.key!==null)return
  choice=e.newValue
  window[disable]=choice!=='allow'
  if(ready()){
   if(loaded)gtag?.('consent','update',{analytics_storage:'granted'})
   start()
  }else gtag?.('consent','update',{analytics_storage:'denied'})
  banner.hidden=choice==='allow'||choice==='deny'
  open.setAttribute('aria-expanded',String(!banner.hidden))
 })
 start()
 return (event,car,mode)=>{
  if(!ready() || !car || !['web_vehicle_selected','web_simulation_completed'].includes(event))return
  start()
  const key=car.id+':'+mode
  if(event==='web_simulation_completed' && completed.has(key))return
  gtag?.('event',event,{
   send_to:id,car_id:car.id,car_name:car.brand+' '+car.model,calculator_mode:mode,
   page_location:'https://evphev.app/calc/',page_referrer:''
  })
  if(event==='web_simulation_completed' && gtag)completed.add(key)
 }
}
