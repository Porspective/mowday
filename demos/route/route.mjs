import { DatabaseSync } from 'node:sqlite'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const [booking, duplicate, rain, invalid] = JSON.parse(
  readFileSync(new URL('events.json', import.meta.url)))
export function openRoute(path = ':memory:') {
  const db = new DatabaseSync(path)
  db.exec(`CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, body TEXT);
    CREATE TABLE IF NOT EXISTS route (job TEXT PRIMARY KEY, day TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reports (day TEXT PRIMARY KEY, stops TEXT NOT NULL);`)
  const stops = day => db.prepare('SELECT job FROM route WHERE day=? ORDER BY job').all(day).map(x=>x.job)
  function receive(body) {
    if (!body || typeof body !== 'object' || Object.keys(body).sort().join() !== 'day,id,job,type'
        || !Object.values(body).every(x=>typeof x==='string')
        || !/^EV-\d{3}$/.test(body.id) || !/^MW-\d{3}$/.test(body.job)
        || !['book','move'].includes(body.type) || !/^\d{4}-\d\d-\d\d$/.test(body.day)
        || !Number.isFinite(Date.parse(body.day)) || new Date(body.day).toISOString().slice(0,10)!==body.day)
      return [422,'Invalid booking']
    const {id, job, day, type}=body
    const key = JSON.stringify([type,job,day])
    db.exec('BEGIN IMMEDIATE')
    try {
      const old = db.prepare('SELECT body FROM events WHERE id=?').get(id)
      const exists = db.prepare('SELECT day FROM route WHERE job=?').get(job)
      let result
      if (old) result = old.body===key ? [200,'Duplicate ignored'] : [409,'Reused event ID']
      else if (type==='book' && exists) result = [409,'Already booked']
      else if (type==='move' && !exists) result = [409,'Unknown stop']
      else {
        db.prepare('INSERT INTO events VALUES (?,?)').run(id,key)
        db.prepare('INSERT INTO route VALUES (?,?) ON CONFLICT(job) DO UPDATE SET day=excluded.day').run(job,day)
        result = type==='book' ? [201,'Booked'] : [200,'Moved for rain']
      }
      db.exec('COMMIT')
      return result
    } catch (err) { db.exec('ROLLBACK'); throw err }
  }
  function report(day) {
    const list = stops(day)
    const saved = db.prepare('INSERT INTO reports VALUES (?,?) ON CONFLICT(day) DO UPDATE SET stops=excluded.stops WHERE reports.stops<>excluded.stops').run(day,JSON.stringify(list))
    return {day,stops:list,written:saved.changes===1}
  }
  return {db,stops,receive,report}
}
export async function replay(route) {
  const server = createServer(async (req,res)=>{
    const send = (code,message)=>res.writeHead(code,{'content-type':'application/json'}).end(JSON.stringify({message}))
    if (req.method!=='POST' || req.url!=='/bookings') return send(404,'Unknown route')
    if (req.headers['content-type']!=='application/json') return send(415,'Expected JSON')
    let text=''
    for await (const chunk of req) {
      text+=chunk
      if(text.length>4096) return send(413,'Too large')
    }
    let body
    try {body=JSON.parse(text)} catch {return send(400,'Invalid JSON')}
    send(...route.receive(body))
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const results=[]
  try {
    for(const event of [booking,duplicate,rain,invalid]){
      const r = await fetch('http://127.0.0.1:'+server.address().port+'/bookings',
        {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(event)})
      results.push({event,status:r.status,...await r.json(),friday:route.stops(booking.day),saturday:route.stops(rain.day)})
    }
  } finally {server.close()}
  return results
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const route=openRoute(process.argv[3] || 'demo.db')
  if(process.argv[2]==='report') console.log(JSON.stringify(route.report(process.argv[4] || rain.day)))
  else console.log(JSON.stringify(await replay(route),null,2))
  route.db.close()
}
