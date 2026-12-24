import {L,locale,currency,cash,unit,factor} from './i18n.js'
import {calculateBreakEvenInsight,calculatePurchasePayback} from './decisionInsights.js'
import {projectCosts,splitTrip,usableRange} from './resultScenarios.js'
import {calculateResults} from './engine.js'

const num=v=>v.toLocaleString(locale,{maximumFractionDigits:2})
const dist=v=>num(v/factor)+' '+unit
const fill=(s,data)=>s.replace(/{{(\w+)}}/g,(_,k)=>data[k])
const name=c=>c.brand+' '+c.model
function element(parent,tag,text='',cls=''){
 const el=document.createElement(tag)
 el.textContent=text
 el.className=cls
 parent.append(el)
 return el
}
function action(parent,text,fn){
 const b=element(parent,'button',text)
 b.type='button'
 b.onclick=fn
 return b
}
function input(parent,title,value,min,max,step=1){
 const label=element(parent,'label',title)
 const el=element(label,'input')
 Object.assign(el,{type:'number',min,max,step,value,required:value!==''})
 return el
}
function line(parent,label,value){
 const row=element(parent,'div',label,'row')
 element(row,'b',value)
}
function costs(parent,items){
 const max=Math.max(1,...items.map(i=>i[1]))
 for(const [title,value] of items){
  line(parent,title,cash(value))
  element(element(parent,'div','','track'),'div').style.width=100*value/max+'%'
 }
}
export function extras(result,mode,v,r,car,other){
 const title=s=>element(result,'h2',s)
 if(mode==='monthly'){
  if(other){
   title(L.compareTitle)
   const a=r.monthlyElectricCost,b=r.monthlyKm/100*other.consumption*v.kwhCost
   costs(result,[[name(car),a],[name(other),b]])
   element(result,'p',Math.abs(a-b)<1e-8?L.compareVerdictTie:fill(L.compareVerdictMonthly,{car:name(a<b?car:other),amount:cash(Math.abs(a-b))}),'positive')
   title(L.compareEstimatedRange+' · 100%')
   line(result,name(car),dist(100*v.batteryCapacity/v.consumption))
   line(result,name(other),dist(100*other.batteryCapacity/other.consumption))
  }
  title(L.historySavings)
  const tabs=element(result,'div','','shortcuts periods')
  const projection=element(result,'div')
  for(const period of ['Month','Year','TwoYears','FiveYears']){
   const b=action(tabs,L['period'+period],()=>{
    for(const btn of tabs.children)btn.setAttribute('aria-pressed',btn===b)
    const p=projectCosts(r,period[0].toLowerCase()+period.slice(1))
    projection.replaceChildren()
    if(!p)return
    line(projection,L.distance,dist(p.distance))
    costs(projection,[[L.solarGridLabel,p.electric],[L.solarGasLabel,p.gasoline]])
    line(projection,p.savings>=0?L.historySavings:L.extraCost,cash(Math.abs(p.savings)))
   })
   if(period==='Year')b.click()
  }
  const insight=calculateBreakEvenInsight({gasPricePerLiter:+v.gasPrice,gasKmPerLiter:+v.gasConsumption,evKwhPer100Km:+v.consumption,currentKwhPrice:+v.kwhCost})
  if(insight){
   title(L.breakEvenTitle)
   line(result,L.breakEvenMaxPrice,cash(insight.breakEvenKwhPrice)+'/kWh')
   const percent=Math.abs(insight.headroomPercent)
   element(result,'p',percent<0.005?L.sameCost:fill(insight.isEvCheaper?L.breakEvenCheaper:L.breakEvenMoreExpensive,{percent:num(percent)}))
  }
  title(L.paybackTitle)
  if(r.monthlySavings<=0)element(result,'p',L.paybackNotViable)
  else{
   const diff=input(result,L.paybackPriceDiffLabel+' ('+currency+')','',0.01,1e10,'any')
   const output=element(result,'p')
   diff.oninput=()=>{
    const x=calculatePurchasePayback({priceDifference:diff.valueAsNumber,monthlySavings:r.monthlySavings})
    output.textContent=!diff.value?'':diff.validity.valid&&x.isViable?fill(L.paybackResult,{monthly:cash(x.monthlySavings),years:num(x.paybackYears),months:num(Math.ceil(x.paybackMonths))}):L.invalidInputs
   }
  }
 }else if(mode==='trip'){
  title(L.splitTrip)
  const people=input(result,L.people,2,1,100)
  const output=element(result,'div')
  people.oninput=()=>{
   const groups=people.validity.valid?splitTrip(r.totalTripCost,people.valueAsNumber,currency):[]
   output.replaceChildren()
   if(!groups.length)output.textContent=L.invalidInputs
   for(const g of groups)line(output,L.perPerson,g.count+' × '+cash(g.amount))
  }
  people.oninput()
 }else if(mode==='autonomy'){
  title(L.rangeWithReserve)
  const group=element(result,'div','','grid')
  const start=input(group,L.initialBatteryLevel+' (%)',80,1,100)
  const reserve=input(group,L.arrivalReserve+' (%)',10,0,99)
  const output=element(result,'div')
  start.oninput=reserve.oninput=()=>{
   const range=usableRange(r.autonomyEstimatedRange,start.valueAsNumber,reserve.valueAsNumber)
   output.replaceChildren()
   line(output,L.distance,range===null||!start.validity.valid||!reserve.validity.valid?L.invalidInputs:dist(range))
  }
  start.oninput()
 }else if(mode==='solar'){
  title(L.solarCompareTitle)
  costs(result,[[L.solarLabel,r.monthlyCostSolar],[L.solarGridLabel,r.monthlyCostGrid],[L.solarGasLabel,v.monthlyKm/v.gasConsumption*v.gasPrice]])
 }else{
  const plan=mode==='charge'
  const minutes=plan?r.chargingTimeHours*60+r.chargingTimeMinutes:Math.round(60*r.energyBilledCharging/v.chargingPower)
  line(result,L.chargeFinishNow,new Date(Date.now()+minutes*60000).toLocaleString(locale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))
  line(result,L.chargingLosses,num(plan?r.chargeEnergyBilled-r.chargeEnergyAdded:r.energyBilledCharging-r.energyStored)+' kWh')
  if(plan){
   title(L.targetBattery)
   for(const t of [80,90,100]){
    if(t<=+v.initialBattery)continue
    const x=calculateResults({mode,inputs:{...v,chargeTargetBattery:String(t)},selectedCar:car,t:key=>L[key]}).results
    if(x)line(result,t+'%',cash(x.chargeCost)+' · '+x.chargingTimeHours+' h '+x.chargingTimeMinutes+' min')
   }
  }
 }
}

const key='ev-history-v1-'+currency
export function historyPanel(panel,toggle,modes,cars,restore){
 toggle.textContent=L.tabHistory
 const records=()=>{
  try{
   const list=JSON.parse(localStorage.getItem(key))
   return Array.isArray(list)?list.filter(x=>x&&Object.hasOwn(modes,x.mode)&&cars.some(c=>c.id===x.inputs?.selectedCarId)&&Number.isFinite(x.date)).slice(0,30):[]
  }catch{return []}
 }
 const write=list=>{
  try{localStorage.setItem(key,JSON.stringify(list));return true}catch{alert(L.error);return false}
 }
 function draw(filter=''){
  panel.replaceChildren()
  const list=records()
  const select=element(panel,'select')
  select.setAttribute('aria-label',L.tabHistory)
  select.add(new Option(L.historyAllFilter,''))
  for(const [id,[label]] of Object.entries(modes))select.add(new Option(label,id))
  select.value=filter
  select.onchange=()=>draw(select.value)
  const visible=list.filter(x=>!filter||x.mode===filter)
  if(!visible.length)element(panel,'p',filter?L.historyEmptyFilter:L.historyNoRecords)
  for(const item of visible){
   const row=element(panel,'div','','row')
   const car=cars.find(c=>c.id===item.inputs.selectedCarId)
   action(row,[modes[item.mode][0],name(car),new Date(item.date).toLocaleString(locale),item.summary].join(' · '),()=>{
    restore(item)
    panel.hidden=true
    toggle.setAttribute('aria-expanded','false')
   })
   action(row,L.historyDelete,()=>{
    if(confirm(L.historyDeleteMessage)&&write(records().filter(x=>x.id!==item.id)))draw(filter)
   })
  }
 }
 toggle.onclick=()=>{
  panel.hidden=!panel.hidden
  toggle.setAttribute('aria-expanded',String(!panel.hidden))
  if(!panel.hidden)draw()
 }
 return (result,mode,inputs,compare,summary)=>{
  const b=action(result,L.saveToHistory,()=>{
   if(!write([{id:crypto.randomUUID(),mode,inputs,compare,summary,date:Date.now()},...records()].slice(0,30)))return
   b.disabled=true
   b.textContent=L.savedToHistory
   if(!panel.hidden)draw()
  })
  b.className='save-record'
 }
}
