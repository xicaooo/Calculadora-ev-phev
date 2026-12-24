import {locales} from './locales.js?v=74b'
const labels='language currency install web privacy terms reset offline unavailable estimate ads hours minutes idle extra month year features free theme computer qr ios android desktop distance daily'.split(' ')
const webCopy={
pt:'Português|Moeda|Instalar|Abrir app web|Privacidade|Termos de uso|Restaurar exemplos|Calculadoras disponíveis offline|Modo offline indisponível|Valores estimados. Ajuste os dados ao seu veículo e à sua tarifa.|Publicidade|Horas|Minutos|Tempo ocioso após a recarga|Gasto extra|mês|ano|Funcionalidades|Gratuito|Claro e escuro|Computador|Leia o QR Code com a câmera para abrir a calculadora no celular.|No Safari, toque em Compartilhar → Adicionar à Tela de Início → Adicionar.|No Chrome, toque em ⋮ → Adicionar à tela inicial → Instalar.|Use a opção de instalação do Chrome ou Edge. No Safari, escolha Arquivo → Adicionar ao Dock.|Distância|Distância diária',
en:'English|Currency|Install|Open web app|Privacy|Terms of use|Reset examples|Available offline|Offline mode unavailable|Estimates only. Adjust your vehicle and electricity rates.|Advertisement|Hours|Minutes|Idle time after charging|Extra cost|month|year|Features|Free|Light and dark|Computer|Scan the QR code to open the calculator on your phone.|In Safari, tap Share → Add to Home Screen → Add.|In Chrome, tap ⋮ → Add to Home screen → Install.|Use the install option in Chrome or Edge. In Safari, choose File → Add to Dock.|Distance|Daily distance',
es:'Español|Moneda|Instalar|Abrir aplicación web|Privacidad|Condiciones de uso|Restablecer ejemplos|Disponible sin conexión|Modo sin conexión no disponible|Valores estimados. Ajusta los datos del vehículo y la tarifa.|Publicidad|Horas|Minutos|Tiempo de inactividad tras la carga|Coste adicional|mes|año|Funciones|Gratis|Claro y oscuro|Ordenador|Escanea el código QR para abrir la calculadora en el móvil.|En Safari, toca Compartir → Añadir a pantalla de inicio → Añadir.|En Chrome, toca ⋮ → Añadir a pantalla de inicio → Instalar.|Usa la opción de instalación de Chrome o Edge. En Safari, elige Archivo → Añadir al Dock.|Distancia|Distancia diaria',
fr:'Français|Devise|Installer|Ouvrir la version web|Confidentialité|Conditions d’utilisation|Réinitialiser les exemples|Disponible hors ligne|Mode hors ligne indisponible|Estimations. Adaptez les données du véhicule et le tarif.|Publicité|Heures|Minutes|Temps d’occupation après la recharge|Surcoût|mois|an|Fonctions|Gratuit|Clair et sombre|Ordinateur|Scannez le code QR pour ouvrir la calculatrice sur votre téléphone.|Dans Safari, touchez Partager → Sur l’écran d’accueil → Ajouter.|Dans Chrome, touchez ⋮ → Ajouter à l’écran d’accueil → Installer.|Utilisez la fonction d’installation de Chrome ou Edge. Dans Safari, choisissez Fichier → Ajouter au Dock.|Distance|Distance quotidienne',
de:'Deutsch|Währung|Installieren|Web-App öffnen|Datenschutz|Nutzungsbedingungen|Beispiele zurücksetzen|Offline verfügbar|Offline-Modus nicht verfügbar|Schätzwerte. Fahrzeugdaten und Stromtarif bitte anpassen.|Werbung|Stunden|Minuten|Standzeit nach dem Laden|Mehrkosten|Monat|Jahr|Funktionen|Kostenlos|Hell und dunkel|Computer|QR-Code scannen und den Rechner auf dem Smartphone öffnen.|In Safari auf Teilen → Zum Home-Bildschirm → Hinzufügen tippen.|In Chrome auf ⋮ → Zum Startbildschirm hinzufügen → Installieren tippen.|Die Installationsfunktion in Chrome oder Edge verwenden. In Safari Ablage → Zum Dock hinzufügen wählen.|Strecke|Tagesstrecke',
it:'Italiano|Valuta|Installa|Apri app web|Privacy|Termini di utilizzo|Ripristina esempi|Disponibile offline|Modalità offline non disponibile|Valori stimati. Adatta i dati del veicolo e la tariffa.|Pubblicità|Ore|Minuti|Sosta dopo la ricarica|Costo aggiuntivo|mese|anno|Funzioni|Gratis|Chiaro e scuro|Computer|Scansiona il codice QR per aprire il calcolatore sul telefono.|In Safari tocca Condividi → Aggiungi alla schermata Home → Aggiungi.|In Chrome tocca ⋮ → Aggiungi a schermata Home → Installa.|Usa la funzione di installazione di Chrome o Edge. In Safari scegli File → Aggiungi al Dock.|Distanza|Distanza giornaliera',
nl:'Nederlands|Valuta|Installeren|Webapp openen|Privacy|Gebruiksvoorwaarden|Voorbeelden herstellen|Offline beschikbaar|Offline niet beschikbaar|Schattingen. Pas de voertuiggegevens en het stroomtarief aan.|Advertentie|Uren|Minuten|Stilstand na het laden|Extra kosten|maand|jaar|Functies|Gratis|Licht en donker|Computer|Scan de QR-code om de calculator op je telefoon te openen.|Tik in Safari op Deel → Zet op beginscherm → Voeg toe.|Tik in Chrome op ⋮ → Toevoegen aan startscherm → Installeren.|Gebruik de installatiefunctie in Chrome of Edge. Kies in Safari Archief → Voeg toe aan Dock.|Afstand|Dagelijkse afstand',
no:'Norsk|Valuta|Installer|Åpne nettappen|Personvern|Bruksvilkår|Tilbakestill eksempler|Tilgjengelig uten nett|Frakoblet modus er utilgjengelig|Anslag. Tilpass bilens data og strømprisen.|Annonse|Timer|Minutter|Tid etter fullført lading|Ekstra kostnad|måned|år|Funksjoner|Gratis|Lys og mørk|Datamaskin|Skann QR-koden for å åpne kalkulatoren på telefonen.|I Safari trykker du på Del → Legg til på Hjem-skjerm → Legg til.|I Chrome trykker du på ⋮ → Legg til på startskjermen → Installer.|Bruk installasjonsvalget i Chrome eller Edge. Velg Arkiv → Legg til i Dock i Safari.|Avstand|Daglig avstand',
sv:'Svenska|Valuta|Installera|Öppna webbappen|Integritet|Användarvillkor|Återställ exempel|Tillgänglig offline|Offlineläge saknas|Uppskattningar. Anpassa fordonsuppgifter och elpris.|Annons|Timmar|Minuter|Tid efter avslutad laddning|Merkostnad|månad|år|Funktioner|Gratis|Ljust och mörkt|Dator|Skanna QR-koden för att öppna kalkylatorn på telefonen.|I Safari trycker du på Dela → Lägg till på hemskärmen → Lägg till.|I Chrome trycker du på ⋮ → Lägg till på startskärmen → Installera.|Använd installationsalternativet i Chrome eller Edge. I Safari väljer du Arkiv → Lägg till i Dock.|Avstånd|Daglig körsträcka',
ja:'日本語|通貨|インストール|ウェブ版を開く|プライバシー|利用規約|例をリセット|オフラインで利用可能|オフライン利用不可|概算です。車両データと電気料金を調整してください。|広告|時間|分|充電完了後の滞在時間|追加費用|月|年|機能|無料|ライト・ダーク|パソコン|QRコードを読み取るとスマートフォンで開けます。|Safariで「共有」→「ホーム画面に追加」→「追加」をタップします。|Chromeで ⋮ →「ホーム画面に追加」→「インストール」をタップします。|Chrome または Edge のインストール機能を使います。Safariでは「ファイル」→「Dockに追加」を選択します。|走行距離|1日の走行距離',
ko:'한국어|통화|설치|웹 앱 열기|개인정보 처리방침|이용 약관|예시 초기화|오프라인 사용 가능|오프라인 사용 불가|예상값입니다. 차량 정보와 전기 요금을 조정하세요.|광고|시간|분|충전 후 대기 시간|추가 비용|월|년|기능|무료|라이트 및 다크 모드|컴퓨터|QR 코드를 스캔하여 휴대폰에서 계산기를 여세요.|Safari에서 공유 → 홈 화면에 추가 → 추가를 누르세요.|Chrome에서 ⋮ → 홈 화면에 추가 → 설치를 누르세요.|Chrome 또는 Edge의 설치 기능을 사용하세요. Safari에서는 파일 → Dock에 추가를 선택하세요.|거리|일일 주행 거리'
}
function pref(key,value){
 try{if(value)localStorage.setItem('ev-'+key,value)
 return localStorage.getItem('ev-'+key)}catch{return null}
}
const codes=Object.keys(locales)
const params=new URLSearchParams(location.search)
const supported=v=>codes.includes(v)
const browserLanguages=(navigator.languages||[navigator.language]).map(s=>s.split('-')[0].replace(/^n[bn]$/,'no'))
export const lang=[params.get('lang'),pref('lang'),...browserLanguages].find(supported)||'en'
const currencies={pt:'BRL',en:'USD',es:'EUR',fr:'EUR',it:'EUR',de:'EUR',nl:'EUR',ja:'JPY',ko:'KRW',sv:'SEK',no:'NOK'}
const options=[...new Set([...Object.values(currencies),'GBP','CAD','AUD','MXN','CHF','INR','CLP','COP','ARS'])]
export const currency=options.includes(pref('currency'))?pref('currency'):currencies[lang]
export const miles=pref('distance')==='mi'
export const locale=lang==='pt'?'pt-BR':lang
export const L={...locales[lang],...Object.fromEntries(webCopy[lang].split('|').map((v,i)=>[labels[i],v]))}
export const cash=v=>v.toLocaleString(locale,{style:'currency',currency})
export function selectors(parent,full){
 document.documentElement.lang=locale
 if(location.protocol.startsWith('http')){
  const root=location.origin+location.pathname
  for(const code of [...codes,'x-default']){
   const alt=document.createElement('link')
   alt.rel='alternate'
   alt.hreflang=code
   alt.href=code==='x-default'?root:root+'?lang='+code
   document.head.append(alt)
  }
  const canonical=document.querySelector('link[rel="canonical"]')||document.createElement('link')
  canonical.rel='canonical'
  canonical.href=root+(supported(params.get('lang'))?'?lang='+lang:'')
  document.head.append(canonical)
 }
 function select(key,list,current,title,display){
  const el=document.createElement('select')
  el.setAttribute('aria-label',title)
  el.title=title
  for(const item of list)el.add(new Option(display?display(item):item,item))
  el.value=current
  el.onchange=()=>{
   pref(key,el.value)
   const url=new URL(location.href)
   if(key==='lang')url.searchParams.set('lang',el.value)
   if(url.href===location.href)location.reload()
   else location.assign(url.href)
  }
  parent.append(el)
 }
 select('lang',codes,lang,'Language · '+L.language,k=>webCopy[k].split('|')[0])
 select('currency',options,currency,L.currency)
 if(full)select('distance',['km','mi'],miles?'mi':'km',L.distance)
 for(const a of document.querySelectorAll('a[href="calc/"],a[href="calc/#instalar"],a[href="../"]')){
  const dest=new URL(a.href);dest.searchParams.set('lang',lang);a.href=dest.href
 }
}
const region=codes.find(code=>currencies[code]===currency)
export const examples=currencies[lang]===currency?L.defaults:locales[region||lang].defaults
export const factor=miles?1.609344:1
export const unit=miles?'mi':'km'
