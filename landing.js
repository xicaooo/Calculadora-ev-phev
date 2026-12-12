import {selectors,L,examples,cash,lang,currency,locale} from './app/i18n.js'
const one=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const text=(s,v)=>all(s).forEach((el,i)=>el.textContent=Array.isArray(v)?v[i]:v)
selectors(one('#preferences'),false)
const calcKeys=['trip','charge','charging','monthly','autonomy','solar']
const names=calcKeys.map(k=>L['tab'+k[0].toUpperCase()+k.slice(1)])
const short=calcKeys.map(k=>L[k+'ModeDescription'])
const help=calcKeys.map(k=>L[k+'ModeHelpDetail'])
const savings=(a,b)=>cash(b-a)+' ('+Math.round(100*(b-a)/b)+'%)'
const ev=15*Number(examples.kwhCost),gas=100*Number(examples.gasPrice)/Number(examples.gasConsumption)
text('.phone-result',[cash(ev),Math.round(100*(gas-ev)/gas)+'%',cash(gas-ev)])
text('.savings .section-subtitle',L.estimate)
text('.savings-card .price',[cash(ev),cash(gas)])
text('.savings-card .details',['100 km · 15 kWh × '+cash(+examples.kwhCost),'100 km · '+examples.gasConsumption+' km/L · '+cash(+examples.gasPrice)+'/L'])
text('.savings-result .amount',savings(ev,gas))
for(const field of ['gasPrice','gasConsumption','kwhCost']){
 const el=one('#'+field)
 el.value=examples[field]
 el.placeholder=el.value
}
text('.input-unit',['km','kWh/100 km',currency+'/kWh',currency+'/L','km/L'])
window.calculate=()=>{
 const inputs=all('.calculator-grid input')
 for(const input of inputs){
  input.setCustomValidity(input.value===''||+input.value<0||(input.id==='gasConsumption'&&+input.value===0)?L.invalidInputs:'')
  if(!input.reportValidity())return
 }
 const [km,kwh,price,fuel,eff]=inputs.map(el=>Number(el.value))
 const a=km*kwh*price/100,b=km*fuel/eff
 text('#electricCost',cash(a));text('#gasCost',cash(b));text('#savings',cash(b-a))
 text('#percentage',b?Math.round((b-a)/b*100)+'%':'—')
 one('#results').classList.add('show')
}
for(const input of all('.calculator-grid input'))input.step='any'
function localize(){
 document.title=L.appTitle+' | '+L.tabSolar+' · '+L.tabAutonomy
 one('meta[name=description]').content=L.appSubtitle
 one('meta[property="og:title"]').content=document.title
 one('meta[property="og:description"]').content=L.appSubtitle
 one('meta[property="og:locale"]').content=new Intl.Locale(locale).maximize().baseName.split('-').filter(x=>x.length!==4).join('_')
 one('meta[name="twitter:title"]').content=document.title
 one('meta[name="twitter:description"]').content=L.appSubtitle
 const schema=one('script[type="application/ld+json"]')
 const product=JSON.parse(schema.textContent)['@graph'][0]
 product.name=L.appTitle
 product.description=L.appSubtitle
 product.offers.priceCurrency=currency
 product.inLanguage=lang
 schema.textContent=JSON.stringify({'@context':'https://schema.org',...product})
 text('.logo span',L.appTitle)
 text('a[href="#funcionalidades"]',L.features)
 text('a[href="#economia"]',L.historySavings)
 text('a[href="#calculadora"]',L.tabCalculator)
 text('a[href="#download"]',L.install)
 text('.hero-text h1',L.appTitle)
 text('.hero-text p,.footer-brand p',L.appSubtitle)
 text('.hero-buttons .btn-secondary',L.web)
 text('.hero-metrics strong',[L.features,'11',L.theme,L.offline])
 text('.hero-metrics span',[names.join(' · '),'PT EN ES FR DE IT NL NO SV JA KO','☀ / ☾',L.free])
 text('.phone-app-title',L.appTitle)
 text('.phone-tab',[names[0],names[1],names[3]])
 text('.phone-card-title',[L.screenTitleTrip,L.historySavings,L.historySavings])
 text('.badge-1 span','🌍 11');text('.badge-2 span',L.free)
 function heading(section,label,title,desc){
  text(section+' .section-label',label)
  text(section+' .section-title',title)
  text(section+' .section-subtitle',desc)
 }
 heading('.features',L.features,L.appTitle,L.appSubtitle)
 const tabs=one('.feature-tabs')
 tabs.setAttribute('aria-label',L.features)
 tabs.append(tabs.lastElementChild.cloneNode(true))
 all('.feature-tab').forEach((el,i)=>{
  const k=calcKeys[i]
  el.dataset.feature=k
  el.querySelector('span').textContent=names[i]
  el.querySelector('small').textContent=short[i]
  featureContent[k]={title:names[i],description:help[i],bullets:[],icon:['🚗','🔋','⏱','📊','🛣','☀'][i]}
 })
 text('#detail-title',names[0]);text('#detail-description',help[0]);text('#detail-list','')
 heading('.screenshots','iOS · Android',L.appTitle,'PT-BR')
 text('.screenshot-label span',[names[1],names[4],names[5],names[0]])
 all('.screenshot-item img').forEach((el,i)=>el.alt=all('.screenshot-label span')[i].textContent+' (PT)')
 heading('.savings',L.historySavings,L.screenTitleTrip+' · 100 km',L.estimate)
 text('.savings-card h3',[L.shareCardElectric,L.shareCardGasoline])
 text('.savings-result h3',L.historySavings)
 heading('.calculator',L.tabCalculator,L.screenTitleTrip,L.tripModeDescription)
 text('.input-group label',[L.distance,L.metricConsumption,L.kwhCost,L.gasPrice,L.gasConsumption])
 text('.calculator-btn',L.calculate)
 text('.result-label',[L.shareCardElectric,L.shareCardGasoline,L.historySavings,'%'])
 heading('.seo-topics','EV / PHEV',L.features,L.estimate)
 text('.seo-topic-card h3',names);text('.seo-topic-card p',short)
 heading('.download',L.free,L.install,L.appTitle)
 text('.store-info span',['Web','Android','iPhone'])
 text('.store-info strong',[L.web,'Google Play','App Store'])
 text('.download-container > p a',L.install+' · Web / QR')
 heading('.faq','FAQ',L.appTitle,L.estimate)
 const topics=[...names,L.offline,L.tabSolar+' · '+L.solarSimplePayback,'iPhone','Android',L.computer]
 const answers=[...help,L.offline+'. '+L.web,L.solarEstimateNote,L.ios,L.android,L.desktop]
 all('.faq-item').forEach((el,i)=>{
  if(!topics[i]){el.remove();return}
  el.querySelector('button').firstChild.textContent=topics[i]
  el.querySelector('.faq-answer-content').textContent=answers[i]
 })
 text('.footer-column h4',[L.appTitle,'PT-BR'])
 text('a[href="privacidade.html"]',L.privacy+' (PT)')
 text('a[href="termos.html"]',L.terms+' (PT)')
 text('.footer-bottom p','© 2026 '+L.appTitle)
}
if(lang!=='pt')localize()
