import {calculateSolarProjection} from './solar.js'
import {cars,messages} from './data.js'
import {calculateResults} from './engine.js'
import {sponsor,adsense,loadAd} from './sponsor.js'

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
 trip:['Viagem','Custo da viagem','distanceTraveled kwhCost initialBattery finalBattery gasLitersConsumed chargerFee','M6 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6H17a4 4 0 0 1 0 8H7a3 3 0 1 0 3 3'],
 monthly:['Mensal','Economia mensal','dailyKmAverage kwhCost gasPrice gasConsumption','M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h3'],
 autonomy:['Autonomia','Autonomia real','autonomyDistance autonomyEnergyConsumed batteryCapacity consumption','M3 18a10 10 0 1 1 18 0H3zM12 15l5-6'],
 solar:['Solar','Recarga com painéis solares','monthlyKm consumption kwhCost solarEfficiency','M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0']
}
const car = $('#car'), form = $('.layout form'), result = $('#result')
const defaults = Object.fromEntries(Object.entries(fields).map(([key,[,v]])=>[key,typeof v==='boolean'?v:String(v)]))
let values={...defaults}, mode='charge'
try { Object.assign(values,JSON.parse(localStorage.getItem('ev-web-v1'))) } catch {}
for(const c of cars.sort((a,b)=>(a.brand+a.model).localeCompare(b.brand+b.model)))
 car.add(new Option(c.brand+' '+c.model,c.id))
car.value=values.selectedCarId || 'byd-dolphin'
if(!car.value) car.value='byd-dolphin'
const selected=()=>cars.find(c=>c.id===car.value)
function changeCar(){
 const c=selected()
 Object.assign(values,{selectedCarId:c.id,batteryCapacity:String(c.batteryCapacity),consumption:String(c.consumption)})
 render()
}
car.onchange=changeCar
$('#reset').onclick=()=>{values={...defaults};car.value='byd-dolphin';changeCar()}
for(const [id,[title,,,path]] of Object.entries(modes)){
 const button=document.createElement('button')
 button.dataset.mode=id
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'+title
 button.onclick=()=>{
   mode=id
   render()
 }
 $('nav').append(button)
}
const durations={
 chargingTimeHours:'Tempo de recarga',
 idleMinutes:'Tempo ocioso após a recarga',
 solarSunHours:'Sol pleno por dia'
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
 const parts=['Horas','Minutos'].map((unit,i)=>{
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
    update()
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
 hint.textContent=error||(+hours+' h '+Number(minutes)+' min · '+total+(total===1?' minuto':' minutos'))
 hint.className=error?'duration-error':''
 if(error)return error
 if(key==='chargingTimeHours'){
  inputs.chargingTimeHours=hours
  inputs.chargingTimeMinutes=minutes
 }else inputs[key]=String(key==='solarSunHours'?total/60:total)
}
function render(){
 const c=selected()
 $('#photo').src='cars/'+c.image
 $('#spec').textContent='De fábrica · '+c.batteryCapacity.toLocaleString('pt-BR')+' kWh · '+c.consumption.toLocaleString('pt-BR')+' kWh/100 km'
 $('h1').textContent=modes[mode][1]
 for(const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed',b.dataset.mode===mode)
 $('#fields').replaceChildren()
 $('#options').replaceChildren()
 const extra=mode==='solar'?['solarSunHours','solarPanelPower','solarCostPerKwp','solarSystemEfficiency']:['batteryCapacity','consumption','gasPrice','gasConsumption']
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
   input.value=String(values[key]).replace('.',',')
   input.oninput=()=>{
    const v=input.value.trim().replace(',','.')
    input.setCustomValidity(!/^\d+(\.\d+)?$/.test(v)|| +v<min || +v>max ? 'Confira o valor de '+name+' ('+min+' a '+max+').' : '')
   }
   input.oninput()
   label.append(input)
  }
  $(main.includes(key)?'#fields':'#options').append(label)
 }
 $('details').hidden=!$('#options').children.length
 $('summary').textContent=mode==='solar'?'Configurar painéis e insolação':'Configurar veículo e tarifas'
 update()
}
const number=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2})
const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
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
function update(){
 $('#live').hidden=true
 const inputs={...values,selectedCarId:car.value}
 for(const group of form.querySelectorAll('fieldset')){
  const error=readDuration(group,inputs)
  if(error){result.textContent=error;return}
 }
 for(const input of form.querySelectorAll('input')){
  if(input.closest('fieldset'))continue
  if(!input.disabled&&!input.validity.valid){result.textContent=input.validationMessage;return}
  inputs[input.name]=input.type==='checkbox'?input.checked:input.value.trim().replace(',','.')
 }
 inputs.usedGasoline=+inputs.gasLitersConsumed>0
 inputs.hadChargerFee=+inputs.chargerFee>0
 const {results:r,errorKey}=mode==='solar'?{results:solarProjection(inputs)}:calculateResults({mode,inputs,selectedCar:selected(),t:key=>messages[key]})
 if(errorKey){result.textContent=messages[errorKey];return}
 values=inputs
 try{localStorage.setItem('ev-web-v1',JSON.stringify(values))}catch{}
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
 function savings(v){row(v>=0?'Economia vs. gasolina':'Gasto extra vs. gasolina',money(Math.abs(v)),v>=0?'positive':'')}
 if(mode==='charge'||mode==='charging'){
  const plan=mode==='charge'
  const end=plan?r.targetBattery:r.finalBatteryAfterCharging
  hero('Custo estimado da recarga',money(plan?r.chargeCost:r.chargingCost))
  const track=add('div','','track')
  track.append(document.createElement('div'));track.firstChild.style.width=end+'%'
  row('Bateria',number(+inputs.initialBattery)+'% → '+number(end)+'%')
  const minutes=r.chargingTimeHours*60+r.chargingTimeMinutes
  row(plan?'Tempo estimado':'Tempo informado',Math.floor(minutes/60)+' h '+minutes%60+' min')
  row('Energia da rede',number(plan?r.chargeEnergyBilled:r.energyBilledCharging)+' kWh')
  row('Autonomia adicional','+ '+number(plan?r.chargeRangeAdded:r.additionalRange)+' km')
  savings(plan?r.savingsWithCharge:r.savingsWithCharging)
 }else if(mode==='trip'){
  hero('Custo da viagem',money(r.totalTripCost))
  row('Por quilômetro',money(r.totalCostPerKm))
  row('Energia',number(r.energyNeeded)+' kWh')
  row('Só com gasolina',money(r.gasCostForSameDistance))
  savings(r.savingsWithEV)
  if(r.isLongTripCalculation)add('small','Estimativa pelo consumo médio e pela distância.')
 }else if(mode==='monthly'){
  hero(r.monthlySavings>=0?'Economia mensal':'Gasto extra mensal',money(Math.abs(r.monthlySavings)))
  row('Distância mensal',number(r.monthlyKm)+' km')
  row('Energia elétrica',money(r.monthlyElectricCost))
  row('Gasolina',money(r.monthlyGasCost))
  row(r.annualSavings>=0?'Economia anual':'Gasto extra anual',money(Math.abs(r.annualSavings)))
 }else if(mode==='autonomy'){
  hero('Autonomia com carga completa',number(r.autonomyEstimatedRange)+' km')
  row('Consumo medido',number(r.autonomyConsumption)+' kWh/100 km')
  row('Variação sobre a referência',number(r.autonomyConsumptionDifference)+'%')
 }else{
  hero('Sistema estimado',r.panelCount+(r.panelCount===1?' painel':' painéis'))
  row('Potência instalada',number(r.installed)+' kWp')
  row('Área de telhado',number(r.roofAreaM2)+' m²')
  row('Energia para recarga/mês',number(r.monthlyEvEnergyKwh)+' kWh')
  row('Geração estimada/mês',number(r.generation)+' kWh')
  row('Investimento',money(r.estimatedSystemCost))
  row('Economia mensal',money(r.monthlySavingsVsGrid),'positive')
  row('Economia anual',money(r.monthlySavingsVsGrid*12),'positive')
  row('Retorno simples',r.paybackYears>0?number(r.paybackYears)+' anos':'—')
  add('p','Estimativa para a recarga do veículo, considerando compensação integral da energia, sem tarifas residuais ou manutenção.','check')
 }
}
form.oninput=update
form.onsubmit=e=>e.preventDefault()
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
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  $('#status').textContent='Calculadoras disponíveis offline'
 }).catch(()=>{$('#status').textContent='Modo offline indisponível'})
}
