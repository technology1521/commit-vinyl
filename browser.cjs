// Optional smoke test. Requires Playwright and a local Chromium browser.
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const path=require('node:path')
const {pathToFileURL}=require('node:url')

async function check() {
  const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'index.html'))).href
  const browser=await chromium.launch({channel:process.env.VINYL_BROWSER||undefined})
  try {
    const context=await browser.newContext({offline:true,acceptDownloads:true,locale:'en-US'})
    const errors=[]
    context.on('request',r=>{if(/^https?:/.test(r.url())) errors.push(r.url())})
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
    page.setDefaultTimeout(5000)
    const el=id=>page.locator('#'+id)
    const snippet=()=>el('markdown').inputValue()
    async function download(format,expectedName) {
      const [file]=await Promise.all([
        page.waitForEvent('download',{timeout:15000}),el(format).click()
      ])
      assert.equal(file.suggestedFilename(),expectedName)
      return fs.readFile(await file.path())
    }
    for (const [width,language] of [[320,'en'],[390,'zh'],[800,'zh'],[1440,'en']]) {
      await page.setViewportSize({width,height:960})
      await page.goto(url+'?layout=banner#'+language)
      await page.reload()
      assert.equal(await page.locator('html').getAttribute('lang'),language==='zh'?'zh-CN':'en')
      assert.equal(await el('banner').isChecked(),true)
      assert.ok(await el('readme').isVisible())
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      assert.match(await snippet(),language==='zh'?/954 次提交/:/954 commits/)
      assert.doesNotMatch(await snippet(),/https?:/)
      assert.match(await snippet(),/\]\(\.\/commit-vinyl-2026-banner\.svg\)$/)
    }
    await el('banner').press('ArrowLeft')
    assert.equal(await el('readme').isHidden(),true)
    assert.equal(await page.locator('#sleeve title').textContent(),'Night shift / 2026 / 954 commits')
    await el('square').press('ArrowRight')
    const r=await el('sleeve').boundingBox()
    await page.mouse.move(r.x+r.width*246/1440+1,r.y+r.height/6)
    assert.equal(await el('spot').textContent(),'2026-01-01')
    await page.mouse.move(r.x+r.width*.7,r.y+r.height*.5)
    assert.ok(await el('hover').isHidden())
    for (const title of ['Æ'.repeat(30),'春日潮汐'.repeat(4),'W'.repeat(30)]) {
      await el('title').fill(title)
      const space=await el('sleeve').evaluate(node=>{
        const [name,year]=Array.from(node.querySelectorAll('text')).slice(2,4).map(element=>element.getBBox())
        return year.x-name.x-name.width
      })
      assert.ok(space>0,'Long title overlaps the year')
    }
    await el('language').click()
    await el('dates').fill('2024-12-31T23:20:00-02:00\n2024-02-29')
    await el('utc').check()
    await el('year').selectOption('2025')
    await el('title').fill('春日 [live] & <浪> 🦉')
    await page.locator('[data-ink=nocturne]').click()
    const svg=(await download('svg','commit-vinyl-2025-banner.svg')).toString()
    assert.match(svg,/viewBox="0 0 1440 480"/)
    assert.ok(svg.includes('春日 [live] &amp; &lt;浪&gt; 🦉'))
    assert.match(svg,/2025 年 Git 唱片，1 次提交/)
    assert.doesNotMatch(svg,/23:20|https:\/\/|Commit Vinyl/i)
    const png=await download('png','commit-vinyl-2025-banner.png')
    assert.equal(png.subarray(1,4).toString(),'PNG')
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[2880,960])
    assert.ok((await snippet()).includes('春日 \\[live\\] &amp; &lt;浪&gt; 🦉'))
    assert.ok((await snippet()).endsWith('](./commit-vinyl-2025-banner.png)'))
    await el('format').selectOption('svg')
    await el('credit').check()
    assert.match(await snippet(),/\.svg\)\n\n使用 \[Commit Vinyl\]/)
    // Exercise both clipboard branches without touching the system clipboard.
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{
      configurable:true,value:{writeText:async value=>{window.copiedText=value}}
    }))
    await el('copyMarkdown').click()
    assert.equal(await page.evaluate(()=>window.copiedText),await snippet())
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await el('credit').uncheck()
    await el('copyMarkdown').click()
    assert.equal(await el('markdown').evaluate(field=>field.value.slice(field.selectionStart,field.selectionEnd)),await snippet())
    assert.match(await el('copyStatus').textContent(),/选中/)
    await el('dates').fill('2025-02-29')
    assert.equal(await snippet(),'')
    for (const id of ['copyMarkdown','png','svg']) assert.ok(await el(id).isDisabled())
    await el('restore').click()
    assert.ok(await el('copyMarkdown').isEnabled())
    assert.match(await snippet(),/954 次提交/)
    await el('square').check()
    const square=await download('png','commit-vinyl-2026.png')
    assert.deepEqual([square.readUInt32BE(16),square.readUInt32BE(20)],[2400,2400])
    assert.deepEqual(errors,[])
    console.log('PASS offline layouts, Markdown, localization, keyboard, fallback selection and actual downloads')
  } finally {
    await browser.close()
  }
}
check().catch(error=>{console.error(error); process.exitCode=1})
