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

test('Banner labels, calendar bars and peak ties use the same dates, including leap day',()=>{
  const s=v.summary(2024,v.dates('2024-02-29\n2024-02-29\n2024-03-01\n2024-04-30\n2024-04-30').get(2024))
  const art=v.render(s,{layout:'banner',title:'二月 & <雨>',lang:'zh'})
  assert.match(art,/viewBox="0 0 1440 480"/)
  assert.match(art,/二月 &amp; &lt;雨&gt; · 2024 年 Git 唱片，5 次提交，活跃 3 天，最长连续 2 天，峰值日 2024-02-29 有 2 次提交。/)
  assert.match(art,/作者当地日期 \/ 366 天/)
  const bars=Array.from(art.matchAll(/<rect x="(\d+)"[^>]* height="(\d+)"/g),m=>[Number(m[1]),Number(m[2])])
  assert.equal(bars.length,3)
  assert.equal(bars[0][1],bars[2][1])
  assert.ok(Math.abs(bars[0][1]-bars[1][1]*2)<=1)
  assert.equal(bars[2][0]-bars[1][0],bars[1][0]-bars[0][0])
})
test('Banner output is standalone across themes and never embeds source timestamps or a credit',()=>{
  const s=v.summary(2025,v.dates('2024-12-31T23:01:02-04:00',true).get(2025))
  for (const theme of Object.keys(v.themes)) {
    const art=v.render(s,{layout:'banner',title:'Night 🦉',theme,utc:true,credit:true})
    assert.ok(art.includes(v.themes[theme][0]))
    assert.match(art,/UTC \/ 365 DAYS/)
    assert.match(art,/1 commit, 1 active day, longest streak of 1 day, peak of 1 commit on 2025-01-01/)
    assert.doesNotMatch(art,/NaN|Infinity|23:01:02|github\.com|commit vinyl|<image|href=|<script/i)
  }
})
test('Markdown protects punctuation, keeps the downloaded name and makes credit opt-in',()=>{
  const s=v.summary(2026,v.dates('2026-07-01').get(2026))
  const title='a [x](abc) *!_ | <&> \\'
  const md=v.markdown(s,{title})
  assert.ok(md.startsWith('![a \\[x\\](abc) \\*\\!\\_ \\| &lt;&amp;&gt; \\\\'))
  assert.ok(md.endsWith('](./commit-vinyl-2026-banner.svg)'))
  assert.doesNotMatch(md,/https?:|\n/)
  const zh=v.markdown(s,{title:'晚风',format:'png',lang:'zh',credit:true})
  assert.match(zh,/晚风 · 2026 年 Git 唱片，1 次提交/)
  assert.ok(zh.includes('](./commit-vinyl-2026-banner.png)\n\n使用 [Commit Vinyl](https://github.com/technology1521/commit-vinyl) 制作。'))
  assert.equal(v.name(2026,'square','png'),'commit-vinyl-2026.png')
})
test('Inspecting the grooves respects both dial centers and ignores the year and spindle',()=>{
  assert.equal(v.dayAt('banner',246/1440,80/480,365),0)
  assert.equal(v.dayAt('banner',406/1440,.5,366),91)
  assert.equal(v.dayAt('banner',.5,.5,365),-1)
  assert.equal(v.dayAt('banner',246/1440,.5,365),-1)
  assert.equal(v.dayAt('square',.5,.75,366),183)
  assert.equal(v.dayAt('square',.25,.5025,365),273)
})
test('CLI --banner writes localized SVG with an explicit year and a Chinese title',()=>{
  const r=cli('2024-02-29\n2025-03-04','--year','2024','--title','春雨','--zh','--theme','lagoon','--banner')
  assert.equal(r.status,0,r.stderr)
  assert.match(r.stdout,/viewBox="0 0 1440 480"/)
  assert.match(r.stdout,/<title>春雨 · 2024 年 Git 唱片/)
  assert.doesNotMatch(r.stdout,/2025 年 Git/)
})

test('daily totals and repeated lines represent the same history, including UTC dates',()=>{
  const counted=v.dates('2024-12-31,2\n2025-01-01T02:00:00+03:00\n2025-01-01,3',true)
  const expanded=v.dates('2024-12-31\n'.repeat(3)+'2025-01-01\n'.repeat(3))
  assert.deepEqual(counted,expanded)
  for(const invalid of ['2024-01-01,0','2024-01-01,7.5','2024-01-01,4294967296','2024-01-01,4294967295\n2024-01-01','2024-02-30,1','2024-02-01,1,author']) {
    assert.throws(()=>v.dates(invalid),/line [12]/)
  }
})
test('a leap day stays separate while March 1 and both streaks line up',()=>{
  const years=v.dates('2024-02-28\n2024-02-29,8\n2024-03-01,2\n2024-03-02,99\n2025-02-28\n2025-03-01,3')
  const s=v.compare(years,2024,2025)
  assert.equal(s.through,'03-01')
  assert.deepEqual(s.sides.map(x=>[x.days.length,x.total,x.active,x.best]),[[61,11,3,3],[60,4,2,2]])
  assert.deepEqual(s.sides[0].dial.slice(-3),[1,8,2])
  assert.deepEqual(s.sides[1].dial.slice(-3),[1,null,3])
  assert.equal(s.peak,8)
  assert.deepEqual(s.changes,[-7,-1,-1])
  assert.equal(years.get(2024)[61],99)
  assert.equal(v.compare(years,2025,2024,'12-31').sides[1].total,110)
  assert.throws(()=>v.compare(years,2024,2025,'02-29'),/cutoff/)
  const leap=v.dates('2020-02-29,3\n2024-02-29,1\n2025-03-01,2')
  assert.equal(v.compare(leap,2020,2024).through,'02-29')
  assert.equal(v.compare(leap,2020,2025).through,'02-28')
})
test('no activity before a cutoff has zero counts, finite geometry and no exposed later activity',()=>{
  const input=v.dates('2023-04-01,12\n2025-04-01,13')
  const comparison=v.compare(input,2023,2025,'01-01')
  assert.equal(comparison.peak,0)
  assert.deepEqual(comparison.changes,[0,0,0])
  assert.deepEqual(comparison.sides.map(x=>x.dial),[[0],[0]])
  assert.doesNotMatch(v.render(comparison),/NaN|Infinity|undefined/)
  const other=v.compare(v.dates('2023-10-02\n2025-04-01,999999'),2023,2025,'01-01')
  assert.equal(v.render(comparison),v.render(other))
  for (const bad of ['01-00','02-30','12-32','04-31','1-01','2025-03-01',null]) {
    assert.throws(()=>v.compare(input,2023,2025,bad),/cutoff/)
  }
  assert.throws(()=>v.compare(input,2023,2023),/pair/)
  assert.throws(()=>v.compare(input,2024,2025),/pair/)
})
test('both dials use one calendar. Comparison artwork is standalone in each ink',()=>{
  const years=v.dates('2025-03-05T23:59:22Z\n2026-03-05,3')
  const s=v.compare(years,2025,2026)
  for (const theme of Object.keys(v.themes)) {
    const options={lang:'zh',title:'深夜 [A] <&>',theme,format:'png'}
    const svg=v.render(s,options)
    assert.match(svg,/viewBox="0 0 1440 820"/)
    assert.match(svg,/深夜 \[A\] &lt;&amp;&gt;/)
    assert.doesNotMatch(svg,/T23:59:22|NaN|Infinity|href=|Commit Vinyl|2026-03-05/)
    assert.equal((svg.match(/stroke-linecap="round"/g)||[]).length,2)
    assert.match(v.markdown(s,options),/年度对照.*\.\/commit-vinyl-2025-vs-2026-through-03-05\.png\)$/)
  }
  for (const x of [365,1075]) assert.equal(v.dayAt('compare',x/1440,155/820,365),0)
})
test('CLI comparison supports nonconsecutive years, strict options and a local cutoff',()=>{
  const source='2020-02-29,3\n2025-03-01,4\n2026-01-01'
  const output=cli(source,'--compare','2020','--year','2025','--through','03-01')
  assert.equal(output.status,0,output.stderr)
  assert.match(output.stdout,/2020 \(61 days\), 3 commits/)
  assert.match(output.stdout,/2025 \(60 days\), 4 commits/)
  for (const args of [['--compare','2020','--banner'],['--through','10-01'],['--compare','2026'],['--compare','2020','--through','02-29']]) {
    const bad=cli(source,...args)
    assert.equal(bad.status,2)
    assert.equal(bad.stdout,'')
  }
})

test('theme pairs share accessible descriptions and local links on all layouts',()=>{
  const years=v.dates('2024-02-29T20:14:26Z\n2025-03-01,3')
  for (const layout of ['square','banner','compare']) {
    const stats=layout==='compare' ? v.compare(years,2024,2025,'03-01') : v.summary(2024,years.get(2024))
    const opts={layout,lang:'zh',title:'春 "A" & <月>',credit:true,theme:'nocturne',base:'封面 A'}
    const pair=v.picture(stats,opts)
    assert.match(pair.markdown,/alt="春 &quot;A&quot; &amp; &lt;月&gt; · /)
    assert.doesNotMatch(pair.markdown,/https?:|Commit Vinyl|20:14:26/)
    const paths=Array.from(pair.markdown.matchAll(/(?:src|srcset)="\.\/([^"]+)"/g),m=>decodeURIComponent(m[1]))
    assert.deepEqual(paths,['封面 A-dark.svg','封面 A-light.svg','封面 A-light.svg'])
    assert.equal(pair.light.svg,v.render(stats,{...opts,theme:'lagoon'}))
    assert.equal(pair.dark.svg,v.render(stats,opts))
    assert.equal(v.picture(stats,{layout}).base,v.name(stats,layout,'svg').slice(0,-4))
  }
})

test('picture file stems are portable, local and distinct from the artwork title',()=>{
  const s=v.summary(2024,v.dates('2024-05-13').get(2024))
  for (const base of ['','../year','C:\\file','my.svg',' leading','trailing ','two,files','a'.repeat(61)]) {
    assert.throws(()=>v.picture(s,{base}),/filename/)
  }
  const pair=v.picture(s,{title:'Tide & wind',base:'A-2_test'})
  assert.equal(pair.light.file,'A-2_test-light.svg')
  assert.equal(pair.dark.file,'A-2_test-dark.svg')
})

test('CLI prints only the picture snippet and rolls back a partial pair on a name clash',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vinyl pair '))
  const base=path.join(dir,'双年 A')
  const files=[base+'-light.svg',base+'-dark.svg']
  t.after(()=>{for(const file of files) if(fs.existsSync(file)) fs.unlinkSync(file);fs.rmdirSync(dir)})
  const args=['--picture',base,'--compare','2024','--year','2025','--through','04-30','--zh','--title','回声','--theme','citrus']
  const input='2024-03-01,7\n2025-04-30,4'
  fs.writeFileSync(files[1],'existing')
  assert.equal(cli(input,...args).status,2)
  assert.equal(fs.readFileSync(files[1],'utf8'),'existing')
  assert.equal(fs.existsSync(files[0]),false)
  fs.unlinkSync(files[1])
  assert.equal(cli(input,...args,'--out',files[0]).status,2)
  assert.equal(cli(input,'--picture',base+'.svg').status,2)
  assert.deepEqual(fs.readdirSync(dir),[])
  const run=cli(input,...args)
  assert.equal(run.status,0,run.stderr)
  assert.match(run.stdout,/^<picture>\n.*dark.*%20A-dark\.svg/)
  assert.match(run.stdout,/回声 · Git 年度对照.*04-30.*7 次提交.*4 次提交/)
  assert.doesNotMatch(run.stdout,/vinyl pair|https?:/)
  for (const [i,file] of files.entries()) {
    const svg=fs.readFileSync(file,'utf8')
    assert.match(svg,/viewBox="0 0 1440 820"/)
    assert.ok(svg.includes(i?'#191d28':'#f4d859'))
  }
  assert.equal(cli(input,...args).status,2)
})
