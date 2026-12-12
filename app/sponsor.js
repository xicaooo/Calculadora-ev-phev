// Para exibir um banner, substitua null por um objeto como este e adicione a imagem local.
// {name: 'Nome do patrocinador', url: 'https://example.org/', image: './banner.webp'}
export const sponsor = null

// Para Google AdSense, use os identificadores web após aprovação do site,
// configuração de privacidade e consentimento. O patrocinador direto tem prioridade.
export const adsense = null // {client:'ca-pub-...', slot:'...'}
export function loadAd({client,slot}){
 if(!/^ca-pub-\d+$/.test(client)||!/^\d+$/.test(slot))return
 const box=document.querySelector('aside')
 const ad=document.createElement('ins')
 ad.className='adsbygoogle'
 ad.style.display='block'
 Object.assign(ad.dataset,{adClient:client,adSlot:slot,adFormat:'horizontal',fullWidthResponsive:'true'})
 box.querySelector('a').replaceWith(ad)
 const script=document.createElement('script')
 script.async=true
 script.crossOrigin='anonymous'
 script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client
 script.onload=()=>{
  box.hidden=false
  try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{box.hidden=true}
 }
 document.head.append(script)
}
