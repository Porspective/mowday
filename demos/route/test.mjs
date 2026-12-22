import { openRoute, replay, booking, rain } from './route.mjs'
import assert from 'node:assert/strict'
import { Cron } from 'croner'
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { unlinkSync } from 'node:fs'
const dbfile=join(tmpdir(), 'mowday-'+randomUUID()+'.db')
const route=openRoute(dbfile)
const events=await replay(route)
assert.deepEqual(events.map(x=>x.status),[201,200,200,422])
assert.deepEqual(events.map(x=>x.friday.length),[1,1,0,0])
assert.deepEqual(events.map(x=>x.saturday.length),[0,0,1,1])
assert.equal(route.receive({...booking,day:rain.day})[0],409)
assert.equal(route.receive({...rain,job:'MW-888',id:'EV-888'})[0],409)
assert.equal(route.receive(null)[0],422)
assert.equal(route.receive(booking)[0],200)
assert.deepEqual(route.stops(rain.day),['MW-018'])
route.db.close()
const report=()=>JSON.parse(execFileSync(process.execPath, ['route.mjs','report',dbfile,rain.day],{cwd:fileURLToPath(new URL('.',import.meta.url))}))
if(process.argv.includes('--schedule')) {
  const job=new Cron('* * * * *',{paused:true,maxRuns:1,timezone:'UTC'},()=>{
    const started=new Date().toISOString()
    const first=report()
    assert.deepEqual(first,{day:rain.day,stops:['MW-018'],written:true})
    const copy=openRoute(dbfile)
    // Delete the test summary to simulate a missed run, leaving the booking intact.
    copy.db.prepare('DELETE FROM reports WHERE day=?').run(rain.day)
    const retry=report(), repeat=report()
    assert.deepEqual(first,retry)
    assert.equal(repeat.written,false)
    assert.equal(copy.db.prepare('SELECT count(*) AS n FROM reports').get().n,1)
    copy.db.close()
    const log={events,cron:{engine:'Croner 9.1.0',pattern:'* * * * *',scheduled,started,first},simulatedMiss:{retry,repeat}}
    writeFileSync('result.json',JSON.stringify(log,null,2)+'\n')
    console.log(JSON.stringify(log.cron),'PASS',log.simulatedMiss)
    unlinkSync(dbfile)
    job.stop()
  })
  const scheduled=job.nextRun().toISOString()
  console.log('Waiting for',scheduled)
  job.resume()
} else {
  assert.deepEqual(report().stops,[booking.job])
  assert.equal(report().written,false)
  unlinkSync(dbfile)
  console.log('PASS: HTTP deliveries, conflict handling, persistence and repeat summary')
}
