const id='G-28EQY1GWK3'
const preference='ev-web-measurement-v1'
const disable='ga-disable-'+id
const copies={
 pt:['Contato','Podemos usar o Google Analytics para contar quais carros são selecionados e simulados? As tarifas, distâncias e outros valores digitados não são enviados.','Permitir','Não permitir','Preferências de medição','Privacidade'],
 en:['Contact','May we use Google Analytics to count which cars are selected and simulated? Rates, distances and other values you enter are not sent.','Allow','Decline','Analytics preferences','Privacy'],
 es:['Contacto','¿Podemos usar Google Analytics para contar qué coches se seleccionan y simulan? No se envían tarifas, distancias ni otros valores que introduzcas.','Permitir','No permitir','Preferencias de medición','Privacidad'],
 fr:['Contact','Pouvons-nous utiliser Google Analytics pour compter les véhicules sélectionnés et simulés ? Les tarifs, distances et autres valeurs saisies ne sont pas envoyés.','Autoriser','Refuser','Préférences de mesure','Confidentialité'],
 de:['Kontakt','Dürfen wir mit Google Analytics zählen, welche Autos ausgewählt und berechnet werden? Tarife, Entfernungen und andere Eingaben werden nicht gesendet.','Erlauben','Ablehnen','Analyseeinstellungen','Datenschutz'],
 it:['Contatti','Possiamo usare Google Analytics per contare le auto selezionate e simulate? Tariffe, distanze e altri valori inseriti non vengono inviati.','Consenti','Rifiuta','Preferenze di misurazione','Privacy'],
 nl:['Contact','Mogen we Google Analytics gebruiken om te tellen welke auto’s worden gekozen en doorgerekend? Tarieven, afstanden en andere ingevoerde waarden worden niet verzonden.','Toestaan','Weigeren','Analysevoorkeuren','Privacy'],
 no:['Kontakt','Kan vi bruke Google Analytics til å telle hvilke biler som velges og beregnes? Priser, avstander og andre verdier du angir, sendes ikke.','Tillat','Avslå','Innstillinger for analyse','Personvern'],
 sv:['Kontakt','Får vi använda Google Analytics för att räkna vilka bilar som väljs och beräknas? Priser, avstånd och andra värden du anger skickas inte.','Tillåt','Avböj','Analysinställningar','Integritet'],
 ja:['お問い合わせ','選択・シミュレーションされた車種を集計するために Google Analytics を使用してもよいですか？入力した料金や距離などは送信されません。','許可する','許可しない','計測の設定','プライバシー'],
 ko:['문의','선택하거나 시뮬레이션한 차량을 집계하기 위해 Google Analytics를 사용해도 될까요? 입력한 요금, 거리 등은 전송하지 않습니다.','허용','거부','분석 설정','개인정보 보호']
}
export const measurementCopy=lang=>copies[lang]||copies.en

export function setupMeasurement(lang){
 const [contact,description,allow,decline,preferences,privacy]=measurementCopy(lang)
 const banner=document.querySelector('#measurement')
 const open=document.querySelector('#measurement-preferences')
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
