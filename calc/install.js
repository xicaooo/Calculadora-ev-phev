const guide=document.querySelector('#guide')
const install=document.querySelector('#install')
install.onclick=event=>{
 event.preventDefault()
 guide.showModal()
}
if(location.hash==='#instalar'){
 history.replaceState(null,'',location.pathname+location.search)
 guide.showModal()
}
