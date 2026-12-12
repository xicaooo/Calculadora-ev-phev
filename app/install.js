const playStore='https://play.google.com/store/apps/details?id=com.calculadoraeletrico.app'
const android=/Android/i.test(navigator.userAgent)
const appleMobile=/iPad|iPhone|iPod/i.test(navigator.userAgent) ||
 (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
const installButton=document.querySelector('#install')
if(!installButton){
 for(const link of document.querySelectorAll('a[href="#download"]')){
  if(android) link.href=playStore
  if(appleMobile){
   link.href='app/#instalar'
   link.textContent='Instalar no iPhone'
  }
 }
 if(appleMobile){
  const web=document.querySelector('.store-btn[href="app/"]')
  web.href='app/#instalar'
  web.querySelector('span').textContent='Versão web'
  web.querySelector('strong').textContent='Adicionar à Tela de Início'
 }
}else{
 const dialog=document.querySelector('#guide')
 const installed=navigator.standalone || matchMedia('(display-mode: standalone)').matches
 if(installed) installButton.hidden=true
 if(android){
  installButton.href=playStore
  installButton.textContent='Google Play'
 }else{
  if(appleMobile){
   document.querySelector('#appleGuide').hidden=false
   document.querySelector('#desktopGuide').hidden=true
   document.querySelector('#guideTitle').textContent='Adicionar à Tela de Início'
  }
  let promptEvent
  window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault()
   promptEvent=event
  })
  window.addEventListener('appinstalled',()=>{installButton.hidden=true})
  installButton.onclick=async event=>{
   event.preventDefault()
   if(promptEvent){
    const request=promptEvent
    promptEvent=null
    try{await request.prompt();return}catch{}
   }
   dialog.showModal()
  }
  if(location.hash==='#instalar'){
   history.replaceState(null,'',location.pathname+location.search)
   if(!installed)dialog.showModal()
  }
 }
}
