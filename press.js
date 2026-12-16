'use strict'
const $ = id => document.getElementById(id)
const V = window.Vinyl
const sample = V.sample()
$('banner').checked = new URLSearchParams(location.search).get('layout')==='banner'
$('square').checked = !$('banner').checked
const layout = () => $('banner').checked ? 'banner' : 'square'
const options = () => ({title:$('title').value,theme,lang:zh?'zh':'en',utc:$('utc').checked,demo:demo(),layout:layout()})
let zh = location.hash === '#zh' || (location.hash !== '#en' && navigator.language.startsWith('zh'))
let theme = 'cayenne', years, stats, art, version=0, saveVersion=0, loading=false, currentError=''
const words = {
  stamp:['OFFLINE RECORD PRESS','本地唱片工坊'],
  lede:['Turn a year of Git history into a record sleeve or a banner for your GitHub profile.','把一年的 Git 提交刻成唱片，做成方形封面或 GitHub 主页横幅。'],
  layout:['Layout','版式'], square:['Square sleeve','方形封面'], banner:['README banner','README 横幅'],
  paste:['README Markdown','README 代码'], format:['Image','图片格式'],
  placement:['Save the image next to README.md, then paste this snippet into the file.','将下载的图片与 README.md 放在同一目录，再把下方代码粘贴到 README.md。'],
  credit:['Add a credit link','附上工具链接'],copyMarkdown:['Copy Markdown','复制 Markdown'],
  manual:['Text selected. Copy it with your keyboard or the selection menu.','已选中代码，请用快捷键或长按菜单复制。'],
  monthly:['The bars compare monthly commit totals.','横幅下方的柱形图显示每月的提交总数。'],
  source:['Commit dates','提交日期'], how:['Run this inside a repository. Paste the output below.','在仓库里执行这条命令，把输出粘贴到下方。'],
  copy:['Copy','复制'], copied:['Copied','已复制'], file:['Open file','打开文件'], restore:['Reset sample','恢复示例'],
  local:['Local only','仅本地处理'], project:['Title','标题'], year:['Year','年份'],ink:['Ink','配色'], utc:['Group by UTC','按 UTC 分组'],
  png:['Save PNG','下载 PNG'],svg:['Save SVG','下载 SVG'],vector:['Vector','矢量图'],
  footer:['Made from dates, ink and a little math.','用日期、油墨和一点数学制成。'],
  legend:['How to read the record','怎么读这张唱片'],
  explain:['January starts at the top. Move clockwise or scrub the slider to inspect a date. Each long line is a day with commits. Length follows the square root of the count, relative to the busiest day. The inner grooves show a trailing seven-day mean. Dates use the author’s calendar unless UTC is checked. Each line counts once, including merges and other authors on this branch.',
  '从正上方的一月开始，沿顺时针移动指针，或拖动滑块查看每天的提交数。每条长线代表有提交的一天，长度按提交次数的平方根缩放，最忙的一天最长。内侧曲线显示近七天的平均值。默认按作者当地日期统计。每行计一次，默认命令包含当前分支历史内的合并提交和其他作者的提交。'],
  sample:['SAMPLE','示例数据'], own:['YOUR DATES','本地数据'], error:['CHECK INPUT','请检查输入'],
  empty:['The file is empty.','文件里没有日期。'], size:['Choose a file under 16 MiB.','请选择不超过 16 MiB 的文件。'],
  broken:['Could not open that file. Choose a UTF-8 text file.','读取失败，请选择 UTF-8 文本。'],
  waiting:['Reading dates…','正在读取日期…'], date:['Inspect a date','查看日期'],
  download:['PNG could not be saved. Try SVG.','PNG 导出失败，请尝试 SVG。'],
  cayenne:['Cayenne','辣椒红'],lagoon:['Lagoon','潟湖绿'],citrus:['Citrus','柠檬黄'],nocturne:['Nocturne','夜曲蓝']
}
const t = key => words[key][Number(zh)]
const demo = () => $('dates').value.length === 0
const inks = Array.from(document.querySelectorAll('[data-ink]'))
function inspect(i) {
  if (!stats) return
  const date=V.iso(stats.year,i)
  const n=stats.days[i]
  const unit = zh ? ' 次提交' : n===1 ? ' commit' : ' commits'
  $('spot').textContent=date
  $('hits').textContent=n+unit
  $('day').value=i
  $('day').setAttribute('aria-valuetext',date+' · '+n+unit)
  $('hover').textContent=date+' · '+n+unit
}
function snippet() {
  saveVersion++
  $('copyStatus').textContent=''
  $('markdown').value = stats && !loading && layout()==='banner'
    ? V.markdown(stats,{...options(),format:$('format').value,credit:$('credit').checked}) : ''
  $('markdown').rows = $('credit').checked ? 6 : 4
}
function controls(valid) {
  for (const id of ['svg','png','day','year','markdown','copyMarkdown','credit','format','square','banner']) $(id).disabled=!valid
  $('sourceBadge').textContent = t(valid ? demo()?'sample':'own' : 'error')
  $('sleeve').dataset.invalid=String(!valid)
  $('copyStatus').textContent=''
  if (!valid) $('markdown').value=''
}
function fail(message) {
  currentError=message
  stats=art=years=null
  controls(false)
  $('year').replaceChildren()
  $('spot').textContent=$('hits').textContent='—'
  $('hover').hidden=true
  $('message').textContent=message.startsWith('line ') ?
    (zh?'第 '+message.slice(5)+' 行有误，请每行只放一个 ISO 日期。':'Check line '+message.slice(5)+'. Use one ISO date per line.') : t(message)
}
function draw(resetDay=false) {
  if (!years || loading) return
  const year=Number($('year').value)
  stats=V.summary(year,years.get(year))
  const settings=options()
  const {width,height}=V.frame(settings.layout)
  art=V.render(stats,settings)
  $('sleeve').dataset.layout=settings.layout
  $('readme').hidden=settings.layout!=='banner'
  $('pixels').textContent=(width*2)+' × '+(height*2)
  $('hover').hidden=true
  $('explain').textContent=t('explain')+($('readme').hidden?'':' '+t('monthly'))
  $('sleeve').replaceChildren(document.importNode(new DOMParser().parseFromString(art,'image/svg+xml').documentElement,true))
  $('sleeve').setAttribute('aria-label',V.alt(stats,settings))
  snippet()
  $('day').max=stats.days.length-1
  inspect(resetDay ? stats.peakDay : Number($('day').value))
  controls(true)
}
function read(keepYear=false) {
  const prev=Number($('year').value)
  if (loading) return
  try { years=V.dates(demo()?sample:$('dates').value,$('utc').checked) }
  catch (err) { fail(err.message); return }
  $('year').replaceChildren(...Array.from(years.keys()).sort((a,b)=>b-a).map(y=>new Option(y,y)))
  if (keepYear && years.has(prev)) $('year').value=prev
  currentError=''
  $('message').textContent=''
  draw(true)
}
function language() {
  document.documentElement.lang=zh?'zh-CN':'en'
  document.title=zh?'Commit Vinyl · 把一年刻成唱片':'Commit Vinyl — Press a year of Git history'
  $('language').lang=zh?'en':'zh-CN'
  $('language').textContent=zh?'English':'中文'
  document.querySelectorAll('[data-t]').forEach(el=>{
    if (el.dataset.t!=='hero') el.textContent=t(el.dataset.t)
    else el.replaceChildren(zh?'把一年':'Your year ',document.createElement('br'),zh?'刻成唱片。':'on vinyl.')
  })
  $('dates').setAttribute('aria-label',t('source'))
  $('day').setAttribute('aria-label',t('date'))
  for (const el of inks) el.setAttribute('aria-label',el.title=t(el.dataset.ink))
  if (currentError) fail(currentError)
  else draw()
}
$('language').onclick=()=>{zh=!zh;language()}
$('square').onchange=$('banner').onchange=()=>draw()
$('format').onchange=$('credit').onchange=snippet
$('copyMarkdown').onclick=async()=>{
  const field=$('markdown'), text=field.value
  if (!text || field.disabled) return
  try {
    await navigator.clipboard.writeText(text)
    if (field.value===text) $('copyStatus').textContent=t('copied')
  } catch {
    if (field.value!==text) return
    field.focus()
    field.select()
    $('copyStatus').textContent=t('manual')
  }
}
$('dates').oninput=()=>{version++;loading=false;read()}
$('utc').onchange=()=>{if(!currentError || currentError.startsWith('line ')) read(true)}
$('year').onchange=()=>draw(true)
$('title').oninput=()=>draw()
$('day').oninput=()=>inspect(Number($('day').value))
$('stage').onpointermove=e=>{
  if (!stats || loading || e.pointerType==='touch') return
  const r=$('stage').getBoundingClientRect()
  const day=V.dayAt(layout(),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,stats.days.length)
  if (day<0) { $('hover').hidden=true; return }
  inspect(day)
  $('hover').hidden=false
}
$('stage').onpointerleave=()=>{$('hover').hidden=true}
$('restore').onclick=()=>{
  version++
  loading=false
  $('dates').value=''
  $('utc').checked=false
  $('title').value='Night shift'
  chooseInk(inks[0])
  read()
}
function chooseInk(el) {
  theme=el.dataset.ink
  for(const node of inks) node.setAttribute('aria-pressed',String(node===el))
}
for (const button of inks) button.onclick=()=>{chooseInk(button);draw()}
$('fileOpen').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0]
  $('file').value=''
  if (!file) return
  const request=++version
  loading=false
  if (file.size>V.LIMIT) return fail('size')
  controls(false)
  loading=true
  $('message').textContent=t('waiting')
  try {
    const data=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if (request!==version) return
    loading=false
    if(!data.trim()) return fail('empty')
    $('dates').value=data
    read()
  } catch {
    if (request===version) { loading=false;fail('broken') }
  }
}
$('copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText($('command').textContent)
    $('copy').textContent=t('copied')
    setTimeout(()=>{$('copy').textContent=t('copy')},1600)
  } catch {
    const range=document.createRange()
    range.selectNodeContents($('command'))
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    $('message').textContent=zh?'已选中命令，请手动复制。':'Command selected. Copy it with your keyboard.'
  }
}
function save(blob,name) {
  const a=document.createElement('a')
  const url=URL.createObjectURL(blob)
  a.href=url
  a.download=name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
const svgBlob=()=>new Blob([art],{type:'image/svg+xml;charset=utf-8'})
function savedFormat(format) {
  if (layout()!=='banner') return
  $('format').value=format
  snippet()
}
$('svg').onclick=()=>{
  save(svgBlob(),V.name(stats.year,layout(),'svg'))
  savedFormat('svg')
}
$('png').onclick=async()=>{
  const image=new Image()
  const svg=URL.createObjectURL(svgBlob())
  const name=V.name(stats.year,layout(),'png')
  const {width,height}=V.frame(layout())
  const request=++saveVersion
  try {
    image.src=svg
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=width*2
    canvas.height=height*2
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if (!blob) throw Error()
    save(blob,name)
    if (request===saveVersion && stats && !loading) savedFormat('png')
  } catch { if (request===saveVersion && stats && !loading) $('message').textContent=t('download') }
  finally { URL.revokeObjectURL(svg) }
}
language()
read()
