import {selectors,L,examples,cash,lang,currency,locale} from './calc/i18n.js?v=74b'
const one=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const text=(s,v)=>all(s).forEach((el,i)=>el.textContent=Array.isArray(v)?v[i]:v)
// Compatibilidade com a página antiga e favoritos do simulador.
function openLegacyCalculator(){
 if(location.hash==='#calculadora') location.replace('calc/'+location.search)
}
openLegacyCalculator()
window.addEventListener('hashchange',openLegacyCalculator)
one('section#calculadora')?.remove()
for(const link of all('a[href="#calculadora"],a[href="app/"],a[href="app/#instalar"]')){
 if(link.hash==='#calculadora')link.classList.add('calculator-link')
 link.setAttribute('href',link.hash==='#instalar'?'calc/#instalar':'calc/')
}
selectors(one('#preferences'),false)
const catalog=one('#catalog')
if(catalog){
 catalog.href='/'+lang+'/'
 if(lang!=='pt')catalog.textContent=L.tabCalculator+' · '+L.myVehicle
}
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
 text('.calculator-link',L.tabCalculator)
 text('a[href="#contato"],#contato-titulo',({es:'Contacto',de:'Kontakt',it:'Contatti',no:'Kontakt',sv:'Kontakt',ja:'お問い合わせ',ko:'문의'})[lang]||'Contact')
 text('#contato p','Questions, vehicle suggestions or partnerships?')
 text('#contato a','Instagram · @calculadoraevphev')
 text('a[href="#download"]',L.install)
 text('.hero-text h1',L.appTitle)
 text('.hero-text p,.footer-brand p',L.appSubtitle)
 text('.hero-buttons a[href*="calc/"]',L.web)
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
 heading('.seo-topics','EV / PHEV',L.features,L.estimate)
 const routes=['viagem','recarga','tempo','economia','autonomia','solar']
 all('#duvidas-reais .seo-topic-card h3').forEach((title,i)=>{
  const link=document.createElement('a')
  link.href='/'+lang+'/'+routes[i]+'/'
  link.textContent=names[i]
  link.style.color='inherit'
  title.replaceChildren(link)
 })
 text('#duvidas-reais .seo-topic-card p',short)
 one('#comparacoes').hidden=true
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

all('#decision-links a').forEach((link,i)=>{
 link.href='/'+lang+'/'+['comparar','retorno','empate'][i]+'/'
 if(lang!=='pt')link.textContent=[L.compareTitle,L.paybackTitle,L.breakEvenTitle][i]
})
