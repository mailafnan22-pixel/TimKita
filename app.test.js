const test=require('node:test')
const assert=require('node:assert/strict')
const create=require('./api/server')
const env={APP_NAME:'Uji',KEY_A:'a',KEY_B:'b',DB_PATH:':memory:'}
async function setup(t){
  const app=create(env)
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve))
  t.after(()=>app.close())
  return (key,path='/tasks',method='GET',title)=>fetch('http://127.0.0.1:'+app.address().port+path,{
    method,headers:{'x-team-key':key},body:title===undefined?undefined:JSON.stringify({title,team:'Melati'})})
}
test('Halaman, skrip, tanggal dan konfigurasi publik',async t=>{
  const req=await setup(t)
  for(const p of ['/','/app.js','/dayjs.js'])assert.equal((await req('',p)).status,200)
  assert.deepEqual(await (await req('','/config')).json(),{name:'Uji'})
})
test('Kunci tidak valid dan judul kosong ditolak',async t=>{
  const req=await setup(t)
  assert.equal((await req('x')).status,401)
  assert.equal((await req('a','/tasks','POST',' ')).status,400)
})
test('Menambah, menyelesaikan dan menghapus tugas',async t=>{
  const req=await setup(t)
  const result=await req('a','/tasks','POST','Diskusi')
  assert.equal(result.status,201)
  const path='/tasks/'+(await result.json()).id
  assert.equal((await req('a',path,'PATCH')).status,200)
  assert.equal((await (await req('a')).json()).tasks[0].done,1)
  assert.equal((await req('a',path,'DELETE')).status,200)
  assert.deepEqual((await (await req('a')).json()).tasks,[])
})
test('Tim B tidak dapat membaca, mengubah atau menghapus tugas A',async t=>{
  const req=await setup(t)
  const {id}=await (await req('a','/tasks','POST','Laporan')).json()
  assert.deepEqual((await (await req('b')).json()).tasks,[])
  for(const method of ['PATCH','DELETE'])assert.equal((await req('b','/tasks/'+id,method)).status,404)
  assert.equal((await (await req('a')).json()).tasks[0].done,0)
})
test('Konfigurasi dengan kunci sama ditolak',()=>assert.throws(()=>create({...env,KEY_B:'a'})))
