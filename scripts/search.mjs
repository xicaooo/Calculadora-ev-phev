import fs from 'node:fs'
import assert from 'node:assert/strict'
import {cars} from '../calc/data.js'
import {ptGuides} from './pt-vehicle-guides.mjs'
import {locales} from '../calc/locales.js'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const origin='https://evphev.app'
const labels={
 pt:['Calculadora de carros elétricos e híbridos plug-in','Veículos','Quanto custa recarregar','Simular','Exemplo do catálogo EV PHEV. Capacidade e consumo variam por versão. Ajuste a tarifa e a potência no simulador. Considere apenas o percurso elétrico, com potência constante e sem taxas extras.','BRL'],
 en:['Electric car and plug-in hybrid calculator','Vehicles','Charging cost for','Calculate','EV PHEV sample data. Capacity and consumption vary by trim. Adjust prices and power in the calculator. Electric driving only, constant power, no extra fees.','USD'],
 es:['Calculadora de coches eléctricos e híbridos enchufables','Vehículos','Coste de recarga de','Calcular','Ejemplo de EV PHEV. La capacidad y el consumo varían según la versión. Ajusta la tarifa y la potencia. Solo conducción eléctrica, potencia constante y sin cargos adicionales.','EUR'],
 fr:['Calculateur pour voitures électriques et hybrides rechargeables','Véhicules','Coût de recharge du modèle','Calculer','Exemple EV PHEV. Capacité et consommation selon la version. Ajustez le tarif et la puissance. Trajet électrique seul, puissance constante, sans frais supplémentaires.','EUR'],
 de:['Rechner für Elektroautos und Plug-in-Hybride','Fahrzeuge','Ladekosten für','Berechnen','Beispiel aus EV PHEV. Kapazität und Verbrauch hängen von der Variante ab. Tarif und Leistung anpassen. Nur Elektrobetrieb, konstante Leistung, keine Zusatzkosten.','EUR'],
 it:['Calcolatore per auto elettriche e ibride plug-in','Veicoli','Costo di ricarica per','Calcola','Esempio EV PHEV. Capacità e consumi variano per versione. Regola tariffa e potenza. Solo guida elettrica, potenza costante e nessun costo extra.','EUR'],
 nl:['Rekenhulp voor elektrische auto’s en plug-inhybrides','Voertuigen','Laadkosten voor','Berekenen','Voorbeeld uit EV PHEV. Capaciteit en verbruik verschillen per uitvoering. Pas tarief en vermogen aan. Alleen elektrisch rijden, constant vermogen en geen extra kosten.','EUR'],
 no:['Kalkulator for elbiler og ladbare hybrider','Biler','Ladekostnad for','Beregn','Eksempel fra EV PHEV. Kapasitet og forbruk varierer med variant. Juster pris og effekt. Kun elektrisk kjøring, konstant effekt og ingen ekstra gebyrer.','NOK'],
 sv:['Kalkylator för elbilar och laddhybrider','Bilar','Laddkostnad för','Beräkna','Exempel från EV PHEV. Kapacitet och förbrukning varierar med version. Anpassa pris och effekt. Endast eldrift, konstant effekt och inga extra avgifter.','SEK'],
 ja:['電気自動車・プラグインハイブリッド計算機','車種','充電費用','計算する','EV PHEVの試算例です。容量と消費量は仕様によって異なります。料金と出力を調整してください。電気走行のみ、一定出力、追加料金なし。','JPY'],
 ko:['전기차 및 플러그인 하이브리드 계산기','차량','충전 비용','계산하기','EV PHEV 예시입니다. 용량과 소비량은 차종과 사양에 따라 다릅니다. 요금과 출력을 조정하세요. 전기 주행만 고려하며 고정 출력에 추가 요금은 없습니다.','KRW']
}
const languages=Object.keys(labels)
const modes={charge:'recarga',charging:'tempo',trip:'viagem',monthly:'economia',autonomy:'autonomia',solar:'solar'}
const urls=['/','/calc/','/privacidade.html','/termos.html']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const link=(url,text)=>'<a href="'+esc(url)+'">'+esc(text)+'</a>'
const name=c=>c.brand+' '+c.model
const model=c=>'cars/'+c.id+'/'
const list=cars.slice().sort((a,b)=>name(a).localeCompare(name(b)))
const langs=route=>languages.map(k=>'<link rel="alternate" hreflang="'+k+'" href="'+origin+'/'+k+'/'+route+'">').join('\n')
const write=(path,text)=>fs.writeFileSync(path,text+'\n')
for(const k of languages){
 const L=locales[k], [headline,vehicles,cost,cta,note,currency]=labels[k]
 const local=k==='pt'?'pt-BR':k
 const root='/'+k+'/', app='/calc/?lang='+k
 const n=v=>v.toLocaleString(local,{maximumFractionDigits:2})
 const money=v=>v.toLocaleString(local,{style:'currency',currency})
 const price=Number(L.defaults.kwhCost),power=Number(L.defaults.chargingPower),eff=Number(L.defaults.chargingEfficiency)/100
 assert(price>0&&power>0&&eff>0)
 const keys=Object.keys(modes)
 const titles=Object.fromEntries(keys.map(m=>[m,m==='solar'?L.solarRechargeSimulator:L['screenTitle'+m[0].toUpperCase()+m.slice(1)]]))
 if(k==='pt')Object.assign(titles,{charge:'Quanto custa carregar um carro elétrico?',charging:'Tempo de recarga de um carro elétrico',trip:'Custo de viagem de carro elétrico ou híbrido',monthly:'Economia mensal com carro elétrico',autonomy:'Autonomia de um carro elétrico',solar:'Energia solar para carregar um carro elétrico'})
 const modesNav=keys.map(m=>link(root+modes[m]+'/',titles[m])).join('')
 const cards='<div class="grid">'+modesNav+'</div>'
 const featured=k==='pt'?'<section aria-labelledby="featured-vehicles"><h2 id="featured-vehicles">Comparações por versão</h2><p>Autonomia, bateria, recarga e equipamentos dos carros mais comentados por aqui.</p><div class="grid">'+list.filter(c=>Object.hasOwn(ptGuides,c.id)).map(c=>link(root+model(c),name(c))).join('')+'</div></section>':''
 const catalog='<h2 id="cars">'+vehicles+'</h2><div class="grid">'+list.map(c=>link(root+model(c),name(c))).join('')+'</div>'
 function page(route,title,desc,body,image='/calc/evphev-512.png'){
  const path=root+route,url=origin+path
  assert(!urls.includes(path))
  urls.push(path)
  const schema={'@context':'https://schema.org','@type':route?'WebPage':'CollectionPage',url,name:title,description:desc,inLanguage:local,image:origin+image,isPartOf:{'@type':'WebSite',name:'EV PHEV',url:origin+'/'}}
  const html=`<!doctype html>
<html lang="${local}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | EV PHEV</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${langs(route)}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${origin+image}"><meta property="og:url" content="${url}">
<link rel="icon" href="/calc/evphev-48.png"><link rel="stylesheet" href="/catalog.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head>
<body><header><a href="${root}"><img src="/calc/evphev-48.png" width="36" height="36" alt="">EV PHEV</a>${link(root+'#cars',vehicles)}</header>
<main><h1>${esc(title)}</h1>${body}</main>
<footer>${link(root,headline)}<nav>${languages.map(code=>link('/'+code+'/'+route,code.toUpperCase())).join(' ')}</nav></footer></body></html>`
  assert(!/undefined|NaN|Infinity/.test(html),path)
  fs.mkdirSync(path.slice(1),{recursive:true})
  write(path.slice(1)+'index.html',html)
 }
 const button=(params,label)=>'<div class="cta">'+link(app+params,label)+'</div>'
 const tools=['comparar','retorno','empate']
 const decisions='<div class="grid">'+[L.compareTitle,L.paybackTitle,L.breakEvenTitle].map((title,i)=>link(root+tools[i]+'/',title)).join('')+'</div>'
 page('',headline,L.appSubtitle,'<p>'+esc(L.appSubtitle)+'</p>'+button('',L.tabCalculator)+cards+decisions+featured+catalog)
 const sample=list.find(c=>c.id==='byd-dolphin')
 const table=rows=>'<dl>'+rows.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'
 const assumptions=()=>'<p class="note">'+esc(note)+'</p>'
 const rival=list.find(c=>c.id==='byd-dolphin-mini')
 const monthly=Number(L.defaults.dailyKmAverage)*30
 const electricity=c=>monthly*c.consumption*price/100
 const fuel=monthly*L.defaults.gasPrice/L.defaults.gasConsumption
 const saving=fuel-electricity(sample)
 const gap=Math.round(fuel*24)
 const limit=100*L.defaults.gasPrice/L.defaults.gasConsumption/sample.consumption
 const example=table([[L.distanceTraveled,n(monthly)+' km · '+L.periodMonth],[L.kwhCost,money(price)+'/kWh'],[L.gasPrice,money(+L.defaults.gasPrice)+'/L'],[L.gasConsumption,n(+L.defaults.gasConsumption)+' km/L']])
 const scenario=(route,title,desc,rows,params)=>page(route+'/',title,desc,'<p>'+esc(desc)+'</p>'+button('&mode=monthly&car='+sample.id+params,cta+' · '+L.tabMonthly)+'<h2>'+esc(L.periodMonth)+'</h2>'+table(rows)+example+assumptions()+decisions+cards)
 scenario('comparar',L.compareTitle+' · EV / PHEV',L.compareSubtitle+' · '+name(sample)+' × '+name(rival),[sample,rival].map(c=>[name(c),n(c.consumption)+' kWh/100 km · '+money(electricity(c))]).concat([[L.shareCardGasoline,money(fuel)],[L.historySavings,money(Math.abs(electricity(sample)-electricity(rival)))]]),'&compare='+rival.id)
 scenario('empate',L.breakEvenTitle+' · '+L.appTitle,L.breakEvenMaxPrice+' '+money(limit)+'/kWh · '+name(sample),[[name(sample),n(sample.consumption)+' kWh/100 km'],[L.breakEvenTitle,money(+L.defaults.gasPrice)+' × 100 ÷ '+n(+L.defaults.gasConsumption)+' ÷ '+n(sample.consumption)+' ≈ '+money(limit)+'/kWh']],'')
 scenario('retorno',L.paybackTitle+' · '+L.appTitle,saving>0?L.paybackResult.replace('{{monthly}}',money(saving)).replace('{{years}}',n(gap/saving/12)).replace('{{months}}',Math.ceil(gap/saving)):L.paybackNotViable,[[name(sample),money(electricity(sample))],[L.shareCardGasoline,money(fuel)],[L.paybackPriceDiffLabel,money(gap)],[L.monthlySavings,money(saving)]],'&tool=payback')
 for(const c of list){
  const b=c.batteryCapacity,v=c.consumption,e=b*.6/eff
  const image='/calc/cars/'+c.image
  assert(fs.existsSync(image.slice(1)),image)
  const title=cost+' '+name(c)+(k==='pt'?'?':'')
  const answer='20% → 80% · '+money(e*price)+' ('+n(e)+' kWh × '+money(price)+'/kWh)'
  const stats=table([[L.metricBattery,n(b)+' kWh'],[L.metricConsumption,n(v)+' kWh/100 km'],[L.energyBilled,n(b)+' × 60% ÷ '+n(eff)+' ≈ '+n(e)+' kWh'],[L.estimatedChargingTime,n(e)+' kWh ÷ '+n(power)+' kW ≈ '+n(e/power)+' h'],[L.additionalRange,n(b*.6)+' kWh × 100 ÷ '+n(v)+' ≈ '+n(b*60/v)+' km'],[L.shareCardElectric+' · 100 km',n(v)+' ÷ '+n(eff)+' × '+money(price)+' ≈ '+money(v/eff*price)],[L.shareCardGasoline+' · 100 km','100 ÷ '+n(+L.defaults.gasConsumption)+' km/L × '+money(+L.defaults.gasPrice)+'/L ≈ '+money(100/L.defaults.gasConsumption*L.defaults.gasPrice)]])
  if(k==='pt'&&Object.hasOwn(ptGuides,c.id)){
   const guide=ptGuides[c.id], hasRates=guide.variants.some(v=>v.length>3)
   const comparison='<div class="spec-grid">'+guide.variants.map(([trim,capacity,range,ac,dc])=>
    '<section class="spec-trim"><h3>'+esc(trim)+'</h3>'+table([
      ['Bateria',n(capacity)+' kWh'],[c.vehicleType==='phev'?'Autonomia elétrica':'Autonomia Inmetro',n(range)+' km'],
      ...(hasRates?[['Wallbox (AC), até',ac],['Recarga rápida (DC), pico',dc]]:[])
    ])+'</section>').join('')+'</div>'
   const prices=guide.variants.map(([trim,capacity])=>[trim,n(capacity*.6/.9)+' kWh da rede · '+money(capacity*.6/.9)])
   const costs=table(prices)
   const related='<h2>Mais comparações por versão</h2><div class="grid">'+list.filter(x=>x.id!==c.id&&Object.hasOwn(ptGuides,x.id)).map(x=>link(root+model(x),name(x))).join('')+'</div>'
   const sources='<ul>'+guide.sources.map(([label,url])=>'<li>'+link(url,label)+'</li>').join('')+'</ul>'
   const note=c.vehicleType==='phev'?'A autonomia elétrica homologada não é a autonomia total do híbrido.':'A autonomia do Inmetro é de ciclo padronizado. Velocidade, clima e trajeto mudam o alcance na prática.'
   page(model(c),guide.title,guide.description,
    '<p>'+esc(guide.intro)+'</p><img class="guide-car" src="'+image+'" alt="'+esc(name(c))+'" width="280" height="150">'+
    '<h2>O que muda entre as versões?</h2>'+comparison+'<p class="note">'+esc(note)+'</p>'+
    '<h2>Exemplo: quanto custa carregar de 20% a 80%?</h2><p>Usamos uma tarifa ilustrativa de R$ 1,00/kWh e eficiência de 90%. A conta divide a energia reposta na bateria por 0,90 para estimar o que sai da rede. Não inclui taxas fixas.</p>'+
    costs+'<p>'+esc(guide.example)+'</p>'+button('&mode=charge&car='+c.id,'Simular com a sua tarifa')+
    '<p class="note">A calculadora abre com um perfil de referência do modelo. Use “Configurações” para ajustar a bateria e o consumo se estiver simulando outra versão.</p>'+
    guide.details.map(([heading,body])=>'<h2>'+esc(heading)+'</h2><p>'+esc(body)+'</p>').join('')+
    '<h2>Fontes consultadas</h2>'+sources+related,image)
   continue
  }
  page(model(c),title,name(c)+' · '+answer+' · '+L.estimatedChargingTime+' ≈ '+n(e/power)+' h',`<img class="car" src="${image}" alt="${esc(name(c))}"><strong>${c.vehicleType.toUpperCase()} · ${answer}</strong>`+button('&mode=charge&car='+c.id,cta+' · '+name(c))+stats+assumptions()+cards,image)
 }
 for(const m of keys){
  const v=sample.consumption,b=sample.batteryCapacity,tariff=money(price)
  const examples={
   charge:[L.estimatedChargeCost+' · 20% → 80%',n(b)+' kWh × 60% ÷ '+n(eff)+' × '+tariff+' ≈ '+money(b*.6/eff*price)],
   charging:[L.estimatedChargingTime+' · 20% → 80%',n(b)+' kWh × 60% ÷ ('+n(power)+' kW × '+n(eff)+') ≈ '+n(b*.6/power/eff)+' h'],
   trip:[L.energyConsumed+' · 250 km','250 × '+n(v)+' ÷ 100 = '+n(2.5*v)+' kWh'],
   monthly:[L.energyConsumed+' · 30 × 40 km','1 200 × '+n(v)+' ÷ 100 = '+n(12*v)+' kWh'],
   autonomy:[L.autonomyEstimatedRange+' · 100% → 0%',n(b)+' kWh × 100 ÷ '+n(v)+' ≈ '+n(100*b/v)+' km'],
   solar:[L.solarMonthlyEnergy+' · 1 000 km','10 × '+n(v)+' ÷ '+n(eff)+' ≈ '+n(10*v/eff)+' kWh']
  }
  page(modes[m]+'/',titles[m],L[m+'ModeDescription']+' · '+L.appTitle,'<p>'+esc(L[m+'ModeHelpDetail'])+'</p>'+button('&mode='+m,cta+' · '+L['tab'+m[0].toUpperCase()+m.slice(1)])+'<h2>'+link(root+model(sample),name(sample))+'</h2>'+table([examples[m]])+assumptions()+catalog)
 }
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>')
console.log(urls.length,'URLs')
