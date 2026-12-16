const test=require('node:test')
const assert=require('node:assert/strict')
const v=require('./vinyl.js')
const fs=require('node:fs')
const {spawnSync}=require('node:child_process')
const path=require('node:path')
const os=require('node:os')

function cli(input,...args) {
  return spawnSync(process.execPath,[path.join(__dirname,'cli.cjs'),...args],{encoding:'utf8',input})
}
test('Leap day, repeated commits, and a streak over a month boundary',()=>{
  const s=v.summary(2024,v.dates('\ufeff2024-03-01\r\n2024-02-28\n2024-02-29\n2024-02-29\n\n').get(2024))
  assert.deepEqual([s.days.length,s.total,s.active,s.peak,s.best],[366,4,3,2,3])
  assert.equal(v.iso(s.year,s.peakDay),'2024-02-29')
  assert.equal(v.iso(s.year,s.ending),'2024-03-01')
})
test('Author dates preserve the local date in both directions across New Year',()=>{
  const source='2024-12-31T23:45:00-03:30\n2025-01-01T01:00:00+09:00\n2024-04-01'
  const local=v.dates(source)
  const utc=v.dates(source,true)
  assert.equal(local.get(2024)[365],1)
  assert.equal(local.get(2025)[0],1)
  assert.equal(utc.get(2024)[365],1)
  assert.equal(utc.get(2025)[0],1)
  assert.equal(v.dates(source.split('\n')[0],true).has(2024),false)
  assert.equal(v.dates(source.split('\n')[1],true).has(2025),false)
  assert.equal(utc.get(2024)[91],1)
})
test('An empty file, invalid dates, extra columns and bad times are rejected',()=>{
  assert.throws(()=>v.dates('\n '),/empty/)
  for (const s of ['2023-02-29','2021-04-31','2024-01-01T25:00:00Z','2026-12-08 author','2026-11-31','2009-00-01','1999-12-31T12:00:00+29:30']) {
    assert.throws(()=>v.dates('2020-01-01\n'+s),/line 2/)
  }
})
test('Stats are per year, reset at gaps and pick the earliest tied peak',()=>{
  const text='2020-12-31\n2021-01-01\n2021-01-03\n2021-01-04\n2021-01-01\n2021-01-04'
  const s=v.summary(2021,v.dates(text).get(2021))
  assert.equal(s.best,2)
  assert.equal(s.peakDay,0)
  assert.equal(s.total,5)
  assert.equal(s.active,3)
})
test('Times within one date produce identical artwork and labels are literal text',()=>{
  const art=input=>v.render(v.summary(2026,v.dates(input).get(2026)),{title:'<月亮> & 🌊',theme:'lagoon'})
  const a=art('2026-08-01T12:34:56-05:00')
  assert.equal(a,art('2026-08-01'))
  assert.doesNotMatch(a,/NaN|Infinity|12:34:56|<月亮>/)
  assert.match(a,/&lt;月亮&gt; &amp; 🌊/)
})
test('CLI chooses newest year by default and outputs standalone SVG',()=>{
  const r=cli('2023-01-01\n2024-08-09\n2022-02-01','--title','Arcade')
  assert.equal(r.status,0,r.stderr)
  assert.match(r.stdout,/^<svg /)
  assert.match(r.stdout,/<title>Arcade \/ 2024 \/ 1 commit<\/title>/)
  assert.equal(r.stderr,'')
})
test('CLI fails clearly without repeating input text',()=>{
  for(const [source,args] of [['private string',[]],['2026-01-03',['--year','2024']],['2026-01-03',['--theme','none']],['',[]]]){
    const r=cli(source,...args)
    assert.equal(r.status,2)
    assert.equal(r.stdout,'')
    assert.doesNotMatch(r.stderr,/private string/)
  }
})
test('New-file output cannot replace existing artwork',t=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'vinyl-check-'))
  const out=path.join(temp,'one.svg')
  t.after(()=>{ if(fs.existsSync(out)) fs.unlinkSync(out);fs.rmdirSync(temp) })
  assert.equal(cli('2022-02-28','--out',out).status,0)
  const bytes=fs.readFileSync(out)
  assert.equal(cli('2022-01-01','--out',out).status,2)
  assert.deepEqual(fs.readFileSync(out),bytes)
})
