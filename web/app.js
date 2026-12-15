const el=s=>document.querySelector(s)
let key=''
async function run(fn){
  el('#error').textContent=''
  try{await fn()}catch(e){el('#error').textContent=e.message}
}
run(async()=>{document.title=el('h1').textContent=(await (await fetch('/config')).json()).name})
async function api(path='',method='GET',title){
  const r=await fetch('/tasks'+path,{method,headers:{'X-Team-Key':key,'Content-Type':'application/json'},body:title===undefined?undefined:JSON.stringify({title})})
  const data=await r.json()
  if(!r.ok)throw Error(data.error)
  return data
}
async function refresh(){
  const {team,tasks}=await api()
  el('#login').hidden=true
  el('section').hidden=false
  el('h2').textContent='Tim '+team
  el('#count').textContent=tasks.length?tasks.filter(t=>t.done).length+' dari '+tasks.length+' tugas selesai':'Belum ada tugas. Tambahkan tugas pertama tim.'
  el('ul').replaceChildren()
  for(const t of tasks){
    const row=document.createElement('li')
    const info=document.createElement('div')
    const title=document.createElement(t.done?'s':'strong')
    title.textContent=t.title
    const date=document.createElement('small')
    date.textContent=dayjs(t.created).format('DD/MM/YYYY HH:mm')
    info.append(title,date)
    row.append(info)
    for(const [method,label] of [['PATCH',t.done?'Buka lagi':'Selesai'],['DELETE','Hapus']]){
      const b=document.createElement('button')
      b.textContent=label
      b.onclick=()=>run(async()=>{
        if(method==='DELETE'&&!confirm('Hapus tugas ini?'))return
        await api('/'+t.id,method)
        await refresh()
      })
      row.append(b)
    }
    el('ul').append(row)
  }
}
el('#login').onsubmit=e=>{
  e.preventDefault()
  key=el('#login input').value
  run(refresh)
}
el('#add').onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
    await api('','POST',el('#add input').value)
    el('#add').reset()
    await refresh()
  })
}
el('#exit').onclick=()=>location.reload()
