const files=Object.entries({
 home:'00_main_.csv',
 menus:'00_main_menu.csv',
 members:'01_member_.csv',
 professor:'01_member_professor.csv',
 research:'02_research_.csv',
 journal:'03_publication_journal.csv',
 patent:'03_publication_patent.csv',
 conference:'03_publication_conference.csv',
 software:'03_publication_software.csv',
 lectures:'04_lecture_.csv',
 facilities:'05_facility_.csv',
 links:'06_link_.csv',
 news:'07_community_news.csv',
 photos:'07_community_photo.csv',
 contact:'08_contact_.csv'
})
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function parseCSV(text){
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 const rows=[],sep=text.split('\n')[0].includes(';')?';':','
 let row=[],field='',quoted=false
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted
  }else if(!quoted&&(c===sep||c==='\n')){
   row.push(field.trim());field=''
   if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else field+=c
 }
 const keys=rows.shift()
 if(quoted||!keys||new Set(keys).size!==keys.length)throw Error('Check headers and quotes')
 return rows.map((r,i)=>{
  if(r.length!==keys.length)throw Error('Check row '+(i+2))
  return Object.fromEntries(keys.map((k,j)=>{
   let value=r[j]
   if(['url','photo'].includes(k)&&/^(?:[a-z][\w+.-]*:|[/\\]{2})/i.test(value)&&!/^https?:\/\//i.test(value))value=''
   return [k,escapeText(value)]
  }))
 })
}
async function loadData(local){
 return Object.fromEntries(await Promise.all(files.map(async ([name,filename])=>{
  try{
   const source=local?local.find(f=>f.name===filename):await fetch('data/'+filename,{cache:'no-store'})
   if(!source||source.ok===false)throw Error('File missing')
   const rows=parseCSV(await source.text())
   if(['home','contact','menus'].includes(name)&&!rows.length)throw Error('No data')
   return [name,rows]
   }catch(e){
   if(name==='professor'){console.warn(filename,e);return [name,[]]}
   throw Error(filename+' — '+e.message)}
 })))
}
