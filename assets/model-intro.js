// Run before the 3D modules so the gallery and back links also work on a slow connection.
;(() => {
 const key = document.currentScript.dataset.project
 const hospital = key === 'hospital',nafas = key === 'nafas'
 const params = new URLSearchParams(location.search)
 const exterior = nafas ? [location.hash] : hospital ? ['', '#site'] : ['', '#home', '#tower']
 if(self !== top || params.has('embed') || params.has('embedded') || params.has('roads') ||
    params.get('look') === 'film' || !exterior.includes(location.hash)) return
 const en = params.has('en') || params.get('lang') === 'en'
 const language = en ? 'en' : 'ar'
 const t = (ar, english) => en ? english : ar
 const project = nafas ? t('نَفَس','Nafas') : hospital ? t('مستشفى العمود الفقري','The Spine Hospital') : t('برج الزمن','Tower of Time')
 const locationName = nafas ? t('الرصافة، بغداد','Al Rusafa, Baghdad') : hospital ? t('العطيفية، بغداد','Al Atifiya, Baghdad') : t('المنصور، بغداد','Al Mansour, Baghdad')
 const photo = hospital ? 'site-1280-fc88ad8e76.webp' : 'northface-1280-2098231ab6.webp'
 const cover = nafas ? '../img/projects/nafas/site.webp' : '../img/projects/'+key+'/gallery/'+photo
 const preview = nafas ? '../img/projects/nafas/site-mobile.webp' : cover.replace('-1280-','-840-')
 const wrapper = document.createElement('section')
 wrapper.id = 'project-opening'
 wrapper.lang = language
 wrapper.dir = en ? 'ltr' : 'rtl'
 wrapper.setAttribute('aria-label',project)
 wrapper.style.setProperty('--photo',hospital || nafas ? '64 / 29' : '16 / 9')
 wrapper.style.setProperty('--shape',hospital || nafas ? '2.207' : '1.778')
 const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 wrapper.innerHTML =
  '<div class="opening-links"><a href="https://mhmdtaqi.me/?lang='+language+'#work">'+
  icon('M20 12H4m7 7-7-7 7-7')+t('المشاريع','Projects')+'</a>'+
  '<a href="https://mhmdtaqi.me/review/?lang='+language+'#'+key+'/site">'+
  icon('M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M10 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0')+
  t('معرض الصور','Gallery')+'</a></div>'+
  '<div class="opening-body"><div class="opening-label"><span>'+locationName+'</span></div>'+
  '<h2>'+project+'</h2>'+
  '<div class="opening-plate"><picture><source media="(max-width: 480px), (max-width: 959px) and (max-resolution: 1.5dppx)" srcset="'+preview+'">'+
  '<img alt="" fetchpriority="high" decoding="async" src="'+cover+'"></picture></div>'+
  '<div class="opening-progress"><div class="opening-line"><span role="status">'+t('تهيئة العرض','Preparing the viewer')+'</span>'+
  '<bdi dir="ltr" aria-hidden="true"></bdi></div>'+
  '<div class="opening-track" role="progressbar" aria-label="'+t('تحميل المجسّم','Loading the model')+'"><i></i></div>'+
  '<button type="button" hidden>'+t('إعادة المحاولة','Try again')+'</button></div></div>'
 const get = selector => wrapper.querySelector(selector)
 const status = get('[role=status]'), percent = get('bdi'), track = get('.opening-track')
 const retry = get('button')
 retry.onclick = () => location.reload()
 if(nafas)get('img').style.objectFit='cover'
 get('img').onerror = () => {
  if(nafas){get('img').onerror=null;get('source').remove();get('img').src=cover;return}
  get('.opening-plate').classList.add('line-art')
  get('picture').hidden = true
  get('.opening-plate').style.backgroundImage = 'url(../img/'+(hospital?'spine':'time')+'-elevation.svg)'
 }
 const viewers = [...document.querySelectorAll(nafas?'body > :is(header,footer,#places,#tools,#mini,#pad,#view)':'body > header,body > main,body > nav')].filter(el => !el.inert)
 for(const view of viewers) view.inert = true
 document.body.append(wrapper)
 if(nafas)document.getElementById('intro').hidden=true

 let disposed = false, frame = 0, active = true
 const records = new Map()
 const mark = text => {if(status.textContent !== text) status.textContent = text}
 function report(){
  frame = 0
  if(!active || disposed || !records.size) return
  const files = [...records.values()]
  if(files.some(file => !file.total)) return
  const size = files.reduce((n,f) => n + f.total,0)
  const loaded = files.reduce((n,f) => n + Math.min(f.read,f.total),0)
  const amount = Math.floor(loaded * 100 / size)
  if(amount === 100) mark(t('تجهيز المشهد','Preparing the scene'))
  percent.textContent = amount+'%'
  track.setAttribute('aria-valuenow',String(amount))
  track.firstChild.style.transform = 'scaleX('+(amount / 100)+')'
 }
 const update = () => {if(!frame && active && !disposed) frame = requestAnimationFrame(report)}
 function begin(ids){
  records.clear()
  for(const id of ids) records.set(id,{total:0,read:0})
  mark(t('تحميل المجسّم','Loading the model'))
 }
 // Measure the incoming chunks once, before decompression. Never buffer a second copy.
 function stream(id,response){
  const file = records.get(id)
  if(!active || !file || !response.body || typeof TransformStream === 'undefined' ||
     response.headers.get('Content-Encoding')) return response.body
  file.total = Number(response.headers.get('Content-Length'))
  if(!(file.total > 0))return response.body
  return response.body.pipeThrough(new TransformStream({
   transform(chunk,controller){file.read += chunk.byteLength; update(); controller.enqueue(chunk)}
  }))
 }
 function dismiss(immediate=false){
  if(disposed)return
  disposed=true
  cancelAnimationFrame(frame)
  clearTimeout(stall)
  removeEventListener('error',onError,true)
  removeEventListener('hashchange',change)
  for(const view of viewers)view.inert=false
  delete window.modelIntro
  if(immediate || matchMedia('(prefers-reduced-motion: reduce)').matches){wrapper.remove();return}
  wrapper.inert = true
  wrapper.classList.add('leaving')
  setTimeout(()=>wrapper.remove(),400)
 }
 function failed(){
  if(disposed)return
  active=false
  mark(t('تعذّر فتح المجسّم','The model could not open'))
  percent.textContent=''
  track.hidden=true
  retry.hidden=false
 }
 const change = () => {if(!exterior.includes(location.hash))dismiss(true)}
 const onError = event => {
  if(event.target instanceof HTMLScriptElement && /\/(bank|maquette|model(?:-[A-Z0-9]+)?)\.js(\?|$)/.test(event.target.src))failed()
 }
 // Retry is optional. A very slow connection can still complete normally.
 const stall = setTimeout(()=>{retry.hidden=false},20000)
 addEventListener('error',onError,true)
 addEventListener('hashchange',change)
 window.modelIntro={begin,stream,failed,ready:()=>dismiss(),cancel:()=>dismiss(true)}
 if(nafas)begin([])
})()
