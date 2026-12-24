import {extras,historyPanel} from './extras.js'
import {L,lang,currency,cash,locale,selectors,unit,factor,examples} from './i18n.js'
import {calculateSolarProjection} from './solar.js'
import {cars,messages} from './data.js'
import {calculateResults} from './engine.js'
import {sponsor,adsense,loadAd} from './sponsor.js'
import {setupMeasurement,confirmCalculation} from './usage-count.js'

const $ = selector => document.querySelector(selector)
const fields = {
 batteryCapacity:['Bateria (kWh)',44.9,0.01], consumption:['Consumo (kWh/100 km)',15.4,0.01],
 kwhCost:['Energia (R$/kWh)',0.95], chargingPower:['Potência (kW)',7.4,0.01],
 initialBattery:['Bateria inicial (%)',20,0,100], chargeTargetBattery:['Meta de carga (%)',80,0,100],
 chargingEfficiency:['Eficiência (%)',85,70,100], chargerFee:['Taxa fixa (R$)',0],
 minuteTariff:['Tarifa (R$/min)',0], idleMinuteTariff:['Ociosidade (R$/min)',0], idleMinutes:['Tempo ocioso (min)',0],
 gasPrice:['Gasolina (R$/L)',6.2,0.01], gasConsumption:['Consumo (km/L)',12,0.01],
 chargingTimeHours:['Horas',1], chargingTimeMinutes:['Minutos',30,0,59],
 finalBattery:['Bateria final (%)',5,0,100], distanceTraveled:['Percurso (km)',45,0.01],
 gasLitersConsumed:['Gasolina usada (L)',0], dailyKmAverage:['Média diária (km)',40,0.01],
 autonomyDistance:['Percurso (km)',100,0.01], autonomyEnergyConsumed:['Energia usada (kWh)',16,0.01],
 monthlyKm:['Distância mensal (km)',1000,0.01],solarEfficiency:['Eficiência da recarga (%)',85,1,100],
 solarSunHours:['Sol pleno (h/dia)',4.5,0.01,24],solarPanelPower:['Potência do painel (W)',600,50],
 solarCostPerKwp:['Instalação (R$/kWp)',3200],solarSystemEfficiency:['Eficiência do sistema (%)',75,1,100]
}
const modes = {
 charge:['Por bateria','Quanto custa recarregar?','initialBattery chargeTargetBattery chargingPower kwhCost','M3 6h17v12H3z M23 10v4 M7 10v4m4-4v4'],
 charging:['Por tempo','Quanto vou carregar?','chargingTimeHours initialBattery chargingPower kwhCost','M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4'],
 trip:['Viagem',L.totalTripCost,'distanceTraveled kwhCost initialBattery finalBattery gasLitersConsumed chargerFee','M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6H17a4 4 0 0 1 0 8H7a3 3 0 1 0 3 3'],
 monthly:['Mensal',L.monthlySavings,'dailyKmAverage kwhCost gasPrice gasConsumption','M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h3'],
 autonomy:['Autonomia','Autonomia real','autonomyDistance autonomyEnergyConsumed batteryCapacity consumption','M3 18a10 10 0 1 1 18 0H3zM12 15l5-6'],
 solar:['Solar','Recarga com painéis solares','monthlyKm consumption kwhCost solarEfficiency','M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0']
}
const car = $('#car'), form = $('.layout form'), result = $('#result')
const measure=setupMeasurement()
let explicitCar=false
selectors($('#preferences'),true)
if(lang!=='pt'){
 document.title=L.appTitle+' · '+L.tabCharge+' · '+L.tabTrip
 document.querySelector('meta[name="description"]').content=L.appSubtitle
}
const catalogLink=$('#catalog')
if(catalogLink){
 catalogLink.href='/'+lang+'/'
 if(lang!=='pt')catalogLink.textContent=L.tabCalculator+' · '+L.myVehicle
}
$('header a').lastChild.textContent=L.appTitle
$('#install').textContent=L.install
$('label[for=car]').textContent=L.myVehicle
$('nav').setAttribute('aria-label',L.tabCalculator)
$('aside small').textContent=L.ads
$('footer').firstChild.textContent=L.estimate
$('#reset').textContent=L.reset
$('#calculate').textContent=L.calculate
const connectionCopy=({
 pt:['Simulações precisam de internet. O servidor soma apenas a operação; os valores digitados ficam no seu dispositivo.','Não foi possível confirmar a simulação. Verifique a conexão e tente novamente.','Confirmando…'],
 en:['Simulations require internet. The server counts the operation only; your inputs stay on your device.','Could not confirm the simulation. Check your connection and try again.','Confirming…'],
 es:['Las simulaciones requieren internet. El servidor solo cuenta la operación; tus datos quedan en tu dispositivo.','No se pudo confirmar la simulación. Comprueba tu conexión e inténtalo de nuevo.','Confirmando…'],
 fr:['Les simulations nécessitent Internet. Le serveur compte uniquement les opérations ; vos saisies restent sur votre appareil.','Simulation non confirmée. Vérifiez votre connexion et réessayez.','Confirmation…'],
 de:['Simulationen brauchen Internet. Der Server zählt nur die Vorgänge; Ihre Eingaben bleiben auf dem Gerät.','Die Simulation wurde nicht bestätigt. Prüfen Sie die Verbindung und versuchen Sie es erneut.','Wird bestätigt…'],
 it:['Le simulazioni richiedono Internet. Il server conta solo le operazioni; i valori restano sul dispositivo.','Simulazione non confermata. Controlla la connessione e riprova.','Conferma in corso…'],
 nl:['Simulaties vereisen internet. De server telt alleen de berekeningen; invoer blijft op je apparaat.','De simulatie is niet bevestigd. Controleer je verbinding en probeer opnieuw.','Bevestigen…'],
 no:['Simuleringer krever internett. Tjeneren teller bare beregningene; inndata blir på enheten.','Simuleringen ble ikke bekreftet. Sjekk forbindelsen og prøv igjen.','Bekrefter…'],
 sv:['Simuleringar kräver internet. Servern räknar bara beräkningarna; indata stannar på enheten.','Simuleringen kunde inte bekräftas. Kontrollera anslutningen och försök igen.','Bekräftar…'],
 ja:['シミュレーションにはインターネット接続が必要です。サーバーは回数のみを集計し、入力値は端末に残ります。','シミュレーションを確認できませんでした。接続を確認して再試行してください。','確認中…'],
 ko:['시뮬레이션에는 인터넷 연결이 필요합니다. 서버는 횟수만 집계하고 입력값은 기기에 남습니다.','시뮬레이션을 확인할 수 없습니다. 연결을 확인하고 다시 시도하세요.','확인 중…']
})[lang]
$('#connection-note').textContent=connectionCopy[0]
$('#contact').textContent=({pt:'Contato',en:'Contact',es:'Contacto',fr:'Contact',de:'Kontakt',it:'Contatti',nl:'Contact',no:'Kontakt',sv:'Kontakt',ja:'お問い合わせ',ko:'문의'})[lang]||'Contact'
$('footer a').textContent=L.privacy+' (PT)'
$('#guideTitle').textContent=L.install
$('.transfer div').textContent=L.qr
$('.transfer img').alt=L.qr
$('#guide button').textContent=L.close
if(lang!=='pt'){
 document.querySelectorAll('#guide details').forEach((el,i)=>{
  const title=document.createElement('summary'),p=document.createElement('p')
  title.textContent=['iPhone','Android',L.computer][i]+' · Web'
  p.textContent=[L.ios,L.android,L.desktop][i]
  el.replaceChildren(title,p)
 })
}
const storageKey=currency==='BRL'?'ev-web-v1':'ev-web-v1-'+currency
const mileageFields=['distanceTraveled','dailyKmAverage','autonomyDistance','monthlyKm','gasConsumption']
const scale=key=>mileageFields.includes(key)?1/factor:key==='consumption'?factor:1
const sep=(1.1).toLocaleString(locale)[1]
const displayed=(key,value)=>String(Math.round(+value*scale(key)*1e6)/1e6).replace('.',sep)
const fieldLabels={
 batteryCapacity:[L.batteryCapacity,'kWh'], consumption:[L.metricConsumption,'kWh/100 '+unit],
 kwhCost:[L.kwhCost,currency+'/kWh'],chargingPower:[L.chargingPower,'kW'],
 initialBattery:[L.initialBatteryLevel,'%'],chargeTargetBattery:[L.desiredBatteryLevel,'%'],
 chargingEfficiency:[L.chargingEfficiency,'%'],chargerFee:[L.chargerFee,currency],
 minuteTariff:[L.minuteTariff,currency+'/min'],idleMinuteTariff:[L.idleMinuteTariff,currency+'/min'],
 gasPrice:[L.gasPrice,currency+'/L'],gasConsumption:[L.gasConsumption,unit+'/L'],
 finalBattery:[L.finalBatteryLevel,'%'],distanceTraveled:[L.distanceTraveled,unit],
 gasLitersConsumed:[L.gasLitersConsumed,'L'],dailyKmAverage:[L.daily,unit],
 autonomyDistance:[L.autonomyDistanceLabel,unit],autonomyEnergyConsumed:[L.autonomyEnergyLabel,'kWh'],
 monthlyKm:[L.distance+' / '+L.month,unit],solarEfficiency:[L.chargingEfficiency,'%'],
 solarPanelPower:[L.panelPowerLabel,'W'],solarCostPerKwp:[L.costPerKwpLabel,currency+'/kWp'],
 solarSystemEfficiency:[L.systemEfficiencyLabel,'%']
}
for(const [key,[label,suffix]] of Object.entries(fieldLabels))fields[key][0]=label+' ('+suffix+')'
if(lang!=='pt'){
 for(const [key,stem] of Object.entries({trip:'Trip',charge:'Charge',charging:'Charging',monthly:'Monthly',autonomy:'Autonomy',solar:'Solar'})){
  modes[key][0]=L['tab'+stem]
  modes[key][1]=key==='solar'?L.solarRechargeSimulator:L['screenTitle'+stem]
 }
}
const defaults = Object.fromEntries(Object.entries(fields).map(([key,[,v]])=>[key,typeof v==='boolean'?v:String(v)]))
if(currency!=='BRL')Object.assign(defaults,examples)
let values={...defaults}, mode='charge'
try{const current=sessionStorage.getItem('ev-mode');if(Object.hasOwn(modes,current))mode=current}catch{}
try { Object.assign(values,JSON.parse(localStorage.getItem(storageKey))) } catch {}
explicitCar=values.modelChosen===true
for(const c of cars.sort((a,b)=>(a.brand+a.model).localeCompare(b.brand+b.model)))
 car.add(new Option(c.brand+' '+c.model,c.id))
car.value=values.selectedCarId || 'byd-dolphin'
if(!car.value){car.value='byd-dolphin';explicitCar=false;values.modelChosen=false}
const selected=()=>cars.find(c=>c.id===car.value)
function changeCar(){
 updateEntry()
 const c=selected()
 Object.assign(values,{selectedCarId:c.id,modelChosen:explicitCar,batteryCapacity:String(c.batteryCapacity),consumption:String(c.consumption)})
 render()
}
// Deep links take precedence over previous selections, never over unrelated tariffs.
const entryParams=new URLSearchParams(location.search)
const requestedMode=entryParams.get('mode')
if(requestedMode && Object.hasOwn(modes,requestedMode))mode=requestedMode
const requestedCar=cars.find(c=>c.id===entryParams.get('car'))
if(requestedCar){
 explicitCar=true
 car.value=requestedCar.id
 Object.assign(values,{selectedCarId:requestedCar.id,modelChosen:true,batteryCapacity:String(requestedCar.batteryCapacity),consumption:String(requestedCar.consumption)})
}
const rival=$('#rival')
let compareId=entryParams.get('compare')||''
$('#comparison span').textContent=L.compareCar2
$('#compare').textContent=L.compareTitle
$('#compare').onclick=()=>{
 mode='monthly'
 if(!compareId||compareId===car.value)compareId=car.value==='byd-dolphin-mini'?'byd-dolphin':'byd-dolphin-mini'
 render()
 updateEntry()
 rival.focus()
}
rival.onchange=()=>{
 compareId=rival.value
 clearResult()
 updateEntry()
 if(compareId)measure('selection',compareId,mode)
}
const saveRecord=historyPanel($('#records'),$('#history-toggle'),modes,cars,item=>{
 if(pending)return
 mode=item.mode
 values={...defaults,...item.inputs}
 explicitCar=values.modelChosen===true
 car.value=values.selectedCarId
 compareId=item.compare||''
 render()
 updateEntry()
 $('#calculate').focus()
})
function updateEntry(){
 try{sessionStorage.setItem('ev-mode',mode)}catch{}
 const url=new URL(location.href)
 url.searchParams.set('mode',mode)
 if(explicitCar||compareId)url.searchParams.set('car',car.value)
 else url.searchParams.delete('car')
 if(mode==='monthly'&&compareId&&compareId!==car.value)url.searchParams.set('compare',compareId)
 else url.searchParams.delete('compare')
 url.searchParams.delete('tool')
 history.replaceState(null,'',url)
}
car.onchange=()=>{explicitCar=true;changeCar();measure('selection',car.value,mode)}
$('#reset').onclick=()=>{compareId='';explicitCar=false;values={...defaults};car.value='byd-dolphin';changeCar()}
for(const [id,[title,,,path]] of Object.entries(modes)){
 const button=document.createElement('button')
 button.dataset.mode=id
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'+title
 button.onclick=()=>{
   if(mode===id)return
   mode=id
   updateEntry()
   render()
 }
 $('nav').append(button)
}
const durations={
 chargingTimeHours:L.chargingTime,
 idleMinutes:L.idle,
 solarSunHours:L.sunHoursLabel
}
function durationField(key){
 const charge=key==='chargingTimeHours', solar=key==='solarSunHours'
 const total=charge?Number(values.chargingTimeHours)*60+Number(values.chargingTimeMinutes)
  :Math.round(Number(values[key])*(solar?60:1))
 const group=document.createElement('fieldset')
 group.className='duration'
 group.dataset.duration=key
 const legend=document.createElement('legend')
 legend.textContent=durations[key]
 group.append(legend)
 const parts=[L.hours,L.minutes].map((unit,i)=>{
  const label=document.createElement('label'),input=document.createElement('input')
  label.textContent=unit
  input.name=charge?['chargingTimeHours','chargingTimeMinutes'][i]:key+(i?'Part':'Hours')
  input.inputMode='numeric'
  input.placeholder='0'
  input.value=String(i?total%60:Math.floor(total/60))
  input.onfocus=()=>input.select()
  label.append(input)
  group.append(label)
  return input
 })
 const hint=document.createElement('small')
 hint.id=key+'Hint'
 for(const part of parts)part.setAttribute('aria-describedby',hint.id)
 group.append(hint)
 if(charge){
  const shortcuts=document.createElement('div')
  shortcuts.className='shortcuts'
  for(const [minutes,text] of [[30,'30 min'],[60,'1 h'],[90,'1 h 30 min'],[120,'2 h']]){
   const button=document.createElement('button')
   button.type='button'
   button.textContent=text
   button.onclick=()=>{
    parts[0].value=String(Math.floor(minutes/60))
    parts[1].value=String(minutes%60)
    editInputs()
   }
   shortcuts.append(button)
  }
  group.append(shortcuts)
 }
 return group
}
function readDuration(group,inputs){
 const key=group.dataset.duration
 const [h,m]=group.querySelectorAll('input')
 const hours=h.value.trim()||'0',minutes=m.value.trim()||'0'
 const total=Number(hours)*60+Number(minutes)
 const hint=group.querySelector('small')
 let error=''
 if(!/^\d+$/.test(hours)||!/^\d+$/.test(minutes)||!Number.isSafeInteger(total))
  error='Use números inteiros. Para 1 h 30 min, digite 1 em Horas e 30 em Minutos.'
 else if(+minutes>59)error='Use de 0 a 59 minutos. Para 90 minutos, informe 1 h e 30 min.'
 else if(key==='solarSunHours'&&(total<1||total>1440))error='Informe de 1 minuto a 24 horas de sol por dia.'
 else if(key==='chargingTimeHours'&&!total)error='Informe pelo menos 1 minuto de recarga.'
 if(error&&lang!=='pt')error=key==='solarSunHours'?L.solarInvalidInputs:!total?L.chargingTimeMustBeGreater:L.invalidInputs+' 1 h 30 min · 0–59 min'
 hint.textContent=error||(+hours+' h '+Number(minutes)+' min · '+total+' min')
 hint.className=error?'duration-error':''
 if(error)return error
 if(key==='chargingTimeHours'){
  inputs.chargingTimeHours=hours
  inputs.chargingTimeMinutes=minutes
 }else inputs[key]=String(key==='solarSunHours'?total/60:total)
}
function render(){
 const c=selected()
 $('#comparison').hidden=mode!=='monthly'
 if(compareId===c.id||!cars.some(x=>x.id===compareId))compareId=''
 if(mode==='monthly'){
  rival.replaceChildren(new Option('— '+L.compareCars+' —',''))
  for(const x of cars)if(x.id!==c.id)rival.add(new Option(x.brand+' '+x.model,x.id))
  rival.value=compareId
 }
 $('#photo').src='cars/'+c.image
 $('#spec').textContent=number(c.batteryCapacity)+' kWh · '+number(c.consumption*factor)+' kWh/100 '+unit
 $('h1').textContent=modes[mode][1]
 for(const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed',b.dataset.mode===mode)
 $('#fields').replaceChildren()
 $('#options').replaceChildren()
 const extra=mode==='solar'?['solarSunHours','solarPanelPower','solarCostPerKwp','solarSystemEfficiency','gasPrice','gasConsumption']:['batteryCapacity','consumption','gasPrice','gasConsumption']
 if(['charge','charging'].includes(mode)) extra.push('chargingEfficiency','chargerFee','minuteTariff','idleMinuteTariff','idleMinutes')
 const main=modes[mode][2].split(' ')
 for(const key of new Set([...main,...extra])){
  if(durations[key]){
   $(main.includes(key)?'#fields':'#options').append(durationField(key))
   continue
  }
  const [name,def,min=0,max=10000000]=fields[key]
  const label=document.createElement('label'), input=document.createElement('input')
  label.textContent=name
  input.name=key
  if(typeof def==='boolean'){
   input.type='checkbox';input.checked=values[key];label.className='check';label.prepend(input)
  }else{
   input.inputMode='decimal';input.required=true
   input.value=displayed(key,values[key])
   input.oninput=()=>{
    const v=input.value.trim().replace(',','.')
    input.setCustomValidity(!/^\d+(\.\d+)?$/.test(v)|| +v<min || +v>max ? L.invalidInputs+' '+name+' ('+min+' – '+max+').' : '')
   }
   input.oninput()
   label.append(input)
   if(key==='chargeTargetBattery'){
    const choices=document.createElement('div')
    choices.className='shortcuts'
    for(const target of [80,90,100]){
     const b=document.createElement('button')
     b.type='button'
     b.textContent=target+'%'
     b.onclick=()=>{input.value=target;input.dispatchEvent(new Event('input',{bubbles:true}))}
     choices.append(b)
    }
    label.append(choices)
   }
  }
  $(main.includes(key)?'#fields':'#options').append(label)
 }
 $('details').hidden=!$('#options').children.length
 $('summary').textContent=mode==='solar'?L.customizeSolarCalculator:L.settings
 editInputs()
}
const number=v=>v.toLocaleString(locale,{maximumFractionDigits:2})
const money=cash
const distance=v=>number(v/factor)+' '+unit
// The native utility takes energy from the grid via overrideMonthlyEnergyKwh.
function solarProjection(v){
 const energy=v.monthlyKm*v.consumption/v.solarEfficiency
 const projection=calculateSolarProjection({
  monthlyKm:+v.monthlyKm,evKwhPer100Km:+v.consumption,overrideMonthlyEnergyKwh:energy,
  electricityTariffPerKwh:+v.kwhCost,sunHoursPerDay:+v.solarSunHours,
  panelPowerW:+v.solarPanelPower,costPerKwp:+v.solarCostPerKwp,
  systemEfficiencyPercent:+v.solarSystemEfficiency
 })
 const installed=projection.panelCount*v.solarPanelPower/1000
 const generation=installed*Math.max(0.5,v.solarSunHours)*30*Math.max(10,v.solarSystemEfficiency)/100
 return {...projection,installed,generation}
}
function clearResult(){
 $('#live').hidden=true
 result.hidden=true
 result.replaceChildren()
}
function readInputs(){
 const inputs={...values,selectedCarId:car.value}
 for(const group of form.querySelectorAll('fieldset')){
  const error=readDuration(group,inputs)
  if(error)return {error}
 }
 for(const input of form.querySelectorAll('input')){
  if(input.closest('fieldset'))continue
  if(!input.disabled&&!input.validity.valid)return {error:input.validationMessage}
  if(input.value!==displayed(input.name,values[input.name])){
   const raw=Number(input.value.trim().replace(',','.'))
   inputs[input.name]=String(+(raw/scale(input.name)).toFixed(9))
  }
 }
 inputs.usedGasoline=+inputs.gasLitersConsumed>0
 inputs.hadChargerFee=+inputs.chargerFee>0
 return {inputs}
}
function rememberInputs(inputs){
 values=inputs
 try{localStorage.setItem(storageKey,JSON.stringify(values))}catch{}
}
function editInputs(){
 clearResult()
 const {inputs}=readInputs()
 if(inputs)rememberInputs(inputs)
}
function showResult(inputs,r){
 result.hidden=false
 result.replaceChildren()
 function add(tag,text,cls=''){
  const el=document.createElement(tag);el.textContent=text;el.className=cls;result.append(el);return el
 }
 function hero(title,value){
  add('small',title)
  add('strong',value)
  $('#live span').textContent=title
  $('#live b').textContent=value
  $('#live').hidden=false
 }
 function row(label,value,cls=''){
  const line=add('div',label,'row '+cls),b=document.createElement('b');b.textContent=value;line.append(b)
 }
 function savings(v){row(v>=0?L.historySavings:L.extra,money(Math.abs(v)),v>=0?'positive':'')}
 if(mode==='charge'||mode==='charging'){
  const plan=mode==='charge'
  const end=plan?r.targetBattery:r.finalBatteryAfterCharging
  hero(L.estimatedChargeCost,money(plan?r.chargeCost:r.chargingCost))
  const track=add('div','','track')
  track.append(document.createElement('div'));track.firstChild.style.width=end+'%'
  row(L.metricBattery,number(+inputs.initialBattery)+'% → '+number(end)+'%')
  const minutes=r.chargingTimeHours*60+r.chargingTimeMinutes
  row(plan?L.estimatedChargingTime:L.chargingTime,Math.floor(minutes/60)+' h '+minutes%60+' min')
  row(L.energyBilled,number(plan?r.chargeEnergyBilled:r.energyBilledCharging)+' kWh')
  row(L.additionalRange,'+ '+distance(plan?r.chargeRangeAdded:r.additionalRange))
  savings(plan?r.savingsWithCharge:r.savingsWithCharging)
 }else if(mode==='trip'){
  hero(L.totalTripCost,money(r.totalTripCost))
  row(currency+'/'+unit,money(r.totalCostPerKm))
  row(L.energyConsumed,number(r.energyNeeded)+' kWh')
  row(L.gasCarEquivalent,money(r.gasCostForSameDistance))
  savings(r.savingsWithEV)
  if(r.isLongTripCalculation)add('small',L.longTripCalculation)
 }else if(mode==='monthly'){
  hero(r.monthlySavings>=0?L.monthlySavings:L.extra+' / '+L.month,money(Math.abs(r.monthlySavings)))
  row(L.distance+' / '+L.month,distance(r.monthlyKm))
  row(L.monthlyElectricCost,money(r.monthlyElectricCost))
  row(L.monthlyGasCost,money(r.monthlyGasCost))
  row(r.annualSavings>=0?L.annualSavings:L.extra+' / '+L.year,money(Math.abs(r.annualSavings)))
 }else if(mode==='autonomy'){
  hero(L.autonomyEstimatedRange,distance(r.autonomyEstimatedRange))
  row(L.autonomyConsumptionResult,number(r.autonomyConsumption*factor)+' kWh/100 '+unit)
  row(L.autonomyConsumptionComparison,number(r.autonomyConsumptionDifference)+'%')
 }else{
  hero(L.solarPanelsNeeded,number(r.panelCount)+(lang==='pt'?(r.panelCount===1?' painel':' painéis'):''))
  row(L.systemPower,number(r.installed)+' kWp')
  row(L.roofArea,number(r.roofAreaM2)+' m²')
  row(L.solarMonthlyEnergy,number(r.monthlyEvEnergyKwh)+' kWh')
  row(L.solarMonthlyGeneration,number(r.generation)+' kWh')
  row(L.estimatedSystemCostLabel,money(r.estimatedSystemCost))
  row(L.monthlySavings,money(r.monthlySavingsVsGrid),'positive')
  row(L.annualSavings,money(r.monthlySavingsVsGrid*12),'positive')
  row(L.solarSimplePayback,r.paybackYears>0?number(r.paybackYears)+' '+L.solarYears:'—')
  add('p',L.solarEstimateNote,'check')
 }
 extras(result,mode,inputs,r,selected(),cars.find(c=>c.id===compareId))
 saveRecord(result,mode,inputs,mode==='monthly'?compareId:'',$('#live span').textContent+' · '+$('#live b').textContent)
}
let pending=false
function showMessage(message){
 result.hidden=false
 result.textContent=message
 result.focus()
}
form.oninput=editInputs
form.onsubmit=async e=>{
 e.preventDefault()
 if(pending)return
 clearResult()
 const {inputs,error}=readInputs()
 if(error){showMessage(error);return}
 const {results:r,errorKey}=mode==='solar'?{results:solarProjection(inputs)}:calculateResults({mode,inputs,selectedCar:selected(),t:key=>messages[key]})
 if(errorKey||!r){showMessage(L[errorKey]||L.invalidInputs);return}
 pending=true
 const button=$('#calculate')
 const controls=[...document.querySelectorAll('.layout form input,.layout form button,nav button,#reset,#car,#compare,#rival,#history-toggle,#records button,#preferences select')].filter(el=>!el.disabled)
 controls.forEach(el=>el.disabled=true)
 button.textContent=connectionCopy[2]
 form.setAttribute('aria-busy','true')
 let recorded
 try{recorded=await confirmCalculation(explicitCar?car.value:'',mode)}
 finally{
  pending=false
  controls.forEach(el=>el.disabled=false)
  button.textContent=L.calculate
  form.removeAttribute('aria-busy')
 }
 if(!recorded){showMessage(connectionCopy[1]);return}
 rememberInputs(inputs)
 showResult(inputs,r)
 result.focus()
}
render()
if(sponsor && navigator.onLine){
 const img=$('aside img')
 img.onload=()=>{$('aside').hidden=false}
 img.alt=sponsor.name
 $('aside a').href=sponsor.url
 img.src=sponsor.image
}
else if(adsense && navigator.onLine) loadAd(adsense)
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
