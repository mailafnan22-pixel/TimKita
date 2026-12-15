require('dotenv').config()
const http = require('node:http')
const fs = require('node:fs')
const {DatabaseSync} = require('node:sqlite')

function createApp(env) {
  const {KEY_A, KEY_B, APP_NAME, DB_PATH, NODE_ENV} = env
  if (!KEY_A || !KEY_B || KEY_A === KEY_B || !APP_NAME || !DB_PATH)
    throw Error('Periksa .env dan gunakan dua kunci berbeda.')
  if (NODE_ENV !== 'development' && [KEY_A,KEY_B].some(k=>k.startsWith('demo-')))
    throw Error('Kunci demo hanya untuk pengembangan.')
  const teams = new Map([[KEY_A,'Anggrek'],[KEY_B,'Melati']])
  const db = new DatabaseSync(DB_PATH)
  db.exec('CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY, team TEXT, title TEXT, done INTEGER DEFAULT 0, created TEXT)')
  const assets = new Map([
    ['/', ['text/html','../web/index.html']],
    ['/app.js',['text/javascript','../web/app.js']],
    ['/dayjs.js',['text/javascript','dayjs/dayjs.min.js']]
  ])
  const server = http.createServer(async (req,res)=>{
    const {url,method}=req
    const send=(status,data)=>{
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(data))
    }
    try {
      if(method==='GET' && assets.has(url)){
        const [type,file]=assets.get(url)
        const data=fs.readFileSync(require.resolve(file))
        res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
        return res.end(data)
      }
      if(url==='/config' && method==='GET') return send(200,{name:APP_NAME})
      const team=teams.get(req.headers['x-team-key'])
      if(!team) return send(401,{error:'Kunci tim tidak sesuai.'})
      if(url==='/tasks' && method==='GET')
        return send(200,{team,tasks:db.prepare('SELECT id,title,done,created FROM tasks WHERE team=? ORDER BY id DESC').all(team)})
      if(url==='/tasks' && method==='POST'){
        let body=''
        req.setEncoding('utf8')
        for await(const part of req){
          body+=part
          if(body.length>2048) return send(413,{error:'Data terlalu besar.'})
        }
        const title=JSON.parse(body)?.title
        if(typeof title!=='string'||!title.trim()||title.trim().length>120)
          return send(400,{error:'Isi judul dengan 1–120 karakter.'})
        const result=db.prepare('INSERT INTO tasks(team,title,created) VALUES(?,?,?)').run(team,title.trim(),new Date().toISOString())
        return send(201,{id:result.lastInsertRowid})
      }
      const match=url.match(/^\/tasks\/(\d+)$/)
      if(match && ['PATCH','DELETE'].includes(method)){
        const sql=method==='PATCH'?'UPDATE tasks SET done=1-done':'DELETE FROM tasks'
        const result=db.prepare(sql+' WHERE team=? AND id=?').run(team,match[1])
        if(result.changes) return send(200,{ok:true})
      }
      send(404,{error:'Data tidak ditemukan.'})
    }catch(e){
      if(e instanceof SyntaxError) return send(400,{error:'JSON tidak valid.'})
      console.error(e.message)
      send(500,{error:'Kesalahan server.'})
    }
  })
  server.on('close',()=>db.close())
  return server
}
module.exports=createApp
if(require.main===module){
  const port=Number(process.env.PORT)
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Periksa PORT di .env')
  createApp(process.env).listen(port,'127.0.0.1',()=>console.log('Buka http://127.0.0.1:'+port))
}
