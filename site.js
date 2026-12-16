const main=document.querySelector('main'),nav=document.querySelector('nav'),button=document.querySelector('button')
let data,pages,research,members,mail
const link=(url,label)=>url?`<a href="${url}">${label} ↗</a>`:label
const picture=(src,title)=>src?`<img loading="lazy" src="${src}" alt="${title}">`:''
const storyList=n=>data.news.slice(0,n).map(({date,title,url})=>`<a class="row" href="${url||pages.Community.News||'#Community'}"><time>${date}</time><span>${title}</span>↗</a>`).join('')
async function start(local){
 try{
  data=await loadData(local)
  pages=Object.create(null)
  for(const {menu,category,url} of data.menus){
   pages[menu]??=Object.create(null)
   if(category)pages[menu][category]=url
  }
  members=Object.create(null)
  for(const m of data.members)(members[m.category]??=[]).push([m.name,m.position,m.photo,m.research])
  research=Object.fromEntries(data.research.map(r=>[r.category,[r.title,r.summary,r.example]]))
  for(const [menu,records] of [['Research',research],['Member',members]])for(const cat of Object.keys(records))pages[menu][cat]??=''
  const c=data.contact[0]
  mail=link('mailto:'+c.email,c.email)
  document.querySelector('footer .wrap div').innerHTML=c.department+'<br>'+c.address
  window.onhashchange=render
  render()
 }catch(e){
  main.innerHTML='<div class="wrap inside"><h2>Unable to load site data</h2><p></p></div>'
  main.querySelector('p').textContent=e.message
  if(local)chooseFiles()
 }
}
function chooseFiles(){
 const label=document.createElement('label')
 label.textContent='로컬 미리보기 · data 폴더의 CSV 파일 11개를 모두 선택하세요. '
 const input=document.createElement('input')
 input.type='file';input.multiple=true;input.accept='.csv'
 input.onchange=()=>start(Array.from(input.files))
 label.append(input);label.className='wrap picker';main.append(label)
}
function home(){const {affiliation,heading,lab,group,intro,joinTitle,joinText}=data.home[0];return `<section class="hero"><canvas aria-hidden="true"></canvas><div class="wrap"><small>${affiliation}</small>
<h1>${heading}<br>${lab.replace(/^YUK/,'<span>YUK</span>')}</h1><h2>${group}</h2><p>${intro}</p><a class="cta" href="#Research">Explore research <b>↗</b></a></div></section>
<div class="wrap columns"><section><h2>Research</h2>${Object.keys(research).map((k,i)=>`<a class="row topic" href="#Research/${k}"><time>0${i+1}</time><span>${k}</span>→</a>`).join('')}</section><section><h2>News <a href="#Community">View all ↗</a></h2>${storyList(4)}</section></div>
<section class="join"><div class="wrap"><h2>${joinTitle}</h2><p>${joinText}</p>${mail}</div></section>`}
function content(p,t){
 if(p==='Research'){
  if(!research[t])return '';const [title,summary,example]=research[t]
  const next=Object.keys(research)[(Object.keys(research).indexOf(t)+1)%Object.keys(research).length]
  return `<section class='study'><small>${t}</small><h2>${title}</h2><p>${summary}</p><p>${example}</p><a href='#Research/${next}'>Next research area · ${next} →</a></section>`
 }
 if(p==='Member'){
  const profiles=(members[t]||[]).map(([name,role,photo,focus])=>`<article>${photo?`<img src='${photo}' alt='${name}'>`:''}<div><h2>${name}</h2>${role?`<small>${role}</small>`:''}${focus?`<p>${focus}</p>`:''}${t==='Professor'?link('#Contact','Contact '+data.contact[0].name):''}</div></article>`).join('')
  return `<section class='directory ${t}'>${profiles}</section>`
 }
 if(p==='Publication')return data.publications.filter(r=>r.category===t).map(r=>`<section class="paper"><time>${r.journal}</time><h3>${link(r.url,r.title)}</h3>${r.authors}</section>`).join('')
 if(p==='Facility')return data.facilities.map(r=>`<div class="item">${picture(r.photo,r.name)}${r.name}<p>${r.description}</p></div>`).join('')
 if(p==='Community'&&t==='News')return storyList(data.news.length)
 if(p==='Community')return data.photos.map(r=>`<section class="item">${picture(r.photo,r.title)}${link(r.url,r.title)}</section>`).join('')
 if(p==='Link')return data.links.map(r=>`<p>${link(r.url,r.title)}</p>`).join('')
 if(p==='Lecture')return data.lectures.filter(r=>r.category===t).map(r=>`<p>${link(r.url||pages[p][t],r.title)}</p>`).join('')
 if(p==='Contact'){
  const c=data.contact[0]
  return `<h2>${c.name}</h2><p>${c.description}</p>${mail}<p>Office · ${c.office}<br>KAIST, ${c.address}</p><p>Office &nbsp; ${c.officePhone}<br>Lab &nbsp; ${c.labPhone}</p>`
 }
 return ''
}
function menu(open){nav.classList.toggle('open',open);button.setAttribute('aria-expanded',open)}
button.onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
nav.onclick=()=>menu(false)
function render(){
 let [p,...rest]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(pages,p))p='Home'
 const tabs=Object.keys(pages[p]||{}),t=tabs.find(k=>encodeURI(k)===rest.join('/'))||tabs[0]
 document.title=p+' · YUK Lab | KAIST'
 nav.innerHTML=Object.keys(pages).map(k=>`<a href="#${k}" ${k===p?'aria-current="page"':''}>${k}</a>`).join('')
 menu(false)
 main.innerHTML=p==='Home'?home():`<div class="banner"><div class="wrap"><a href="#Home">Home</a> &nbsp; / &nbsp; ${p}<h1>${p}</h1></div></div><div class="wrap inside"><div class="tabs">${tabs.length>1?tabs.map(k=>`<a href="#${p}/${k}" ${k===t?'aria-current="page"':''}>${k}</a>`).join(''):''}</div>${content(p,t)}${t&&pages[p][t]?`<div class="archive">${link(pages[p][t],'Original '+t+' archive')}</div>`:''}</div>`
 if(p==='Home')draw()
 main.focus({preventScroll:true});scrollTo(0,0)
}
window.onresize=draw
function draw(){
 const c=document.querySelector('canvas')
 if(!c)return
 const ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2)
 c.width=w*d;c.height=h*d
 ctx.scale(w*d/720,h*d/480)
 ctx.fillStyle='#a6c6ff'
 // A single folded sheet of dots, echoing the lattice in the lab mark.
 for(let row=0;row<56;row++){
  const v=row/55
  for(let col=0;col<104;col++){
   const u=col/103
   const x=10+u*630+v*105
   const y=132+v*205+88*Math.sin(6.5*u+v*2.6)-55*u+32*Math.cos(4*u+3*v)
   const light=.5+.5*Math.cos(6.5*u+v*2.6)
   ctx.globalAlpha=(.26+.72*light)*Math.min(1,u*5,(1-u)*9)
   ctx.beginPath()
   ctx.arc(x,y,.8+1.2*light+.38*v,0,Math.PI*2)
   ctx.fill()
  }
 }
}
if(location.protocol==='file:')chooseFiles();else start()
