'use strict'
const $ = id => document.getElementById(id)
const V = window.Vinyl
const sample = V.sample()
const params = new URLSearchParams(location.search)
const initial = params.get('layout')
$('adaptive').open=params.get('picture')==='1'
$(initial==='compare'||initial==='banner'?initial:'square').checked=true
const layout = () => $('compare').checked ? 'compare' : $('banner').checked ? 'banner' : 'square'
let autoThrough=true
const options = () => ({title:$('title').value,theme,lang:zh?'zh':'en',utc:$('utc').checked,demo:demo(),layout:layout()})
let zh = location.hash === '#zh' || (location.hash !== '#en' && navigator.language.startsWith('zh'))
let theme = 'cayenne', years, stats, art, version=0, saveVersion=0, loading=false, currentError=''
const words = {
  stamp:['OFFLINE RECORD PRESS','本地唱片工坊'],
  lede:['Press a year of Git activity or compare two years on a pair of records for your GitHub profile.','把 Git 提交刻成唱片，或做一张双唱片对照图，放在 GitHub 主页。'],
  layout:['Layout','版式'], square:['Square sleeve','方形封面'], banner:['README banner','README 横幅'],
  daily:['Daily totals also work, e.g. 2025-03-01,7','也可输入每日汇总，例如 2025-03-01,7'],
  compare:['Compare','年度对照'], leftYear:['Side A','A 面年份'], rightYear:['Side B','B 面年份'],
  through:['Through','截止日'], auto:['Auto','自动'],
  pair:['Add dates from two different years to compare.','输入两个不同年份的日期即可对照。'],
  cutoff:['Use MM-DD and a date valid in both years.','请输入两年均有的月日，格式为 MM-DD。'],
  inferred:['Using the earlier of the two last activity dates. Edit MM-DD or enter 12-31 for full years.','默认取两年最后一次提交中较早的月日。可改为其他月日，12-31 表示全年。'],
  chosen:['Both sides include the cutoff. Auto uses the earlier last activity date.','两年均包含截止日。点“自动”恢复为两年最后一次提交中较早的月日。'],
  comparison:['Both records start at January 1 and use the same daily peak for scale. Drag the slider to inspect both years on the same calendar date. A dash marks a missing leap day. Each year includes its actual days through the cutoff. Changes at the bottom are B minus A.','两张唱片从 1 月 1 日开始，刻纹共用两年同期的单日峰值刻度。拖动滑块可查看同一天的两年数据，平年在 2 月 29 日显示横线。每年统计实际天数，底栏显示 B 面减 A 面。'],
  paste:['README Markdown','README 代码'], format:['Image','图片格式'],
  placement:['Save the image next to README.md, then paste this snippet into the file.','将下载的图片与 README.md 放在同一目录，再把下方代码粘贴到 README.md。'],
  credit:['Add a credit link','附上工具链接'],copyMarkdown:['Copy Markdown','复制 Markdown'],
  adaptive:['Light & dark README','README 明暗双图'],
  pairHelp:['Match the reader’s theme. The light SVG uses your chosen ink, or Lagoon if you chose Nocturne. The dark SVG uses Nocturne.','让图片跟随读者的明暗偏好。浅色图采用选中的配色，选了夜曲蓝时改用潟湖绿。深色图使用夜曲蓝。'],
  fileBase:['File name without extension','文件名，不含扩展名'],
  filename:['Start with a letter or number. Use up to 60 letters, digits, internal spaces, hyphens or underscores.','以文字或数字开头，最多 60 个字符。可用文字、数字、连字符、下划线，空格只能放在中间。'],
  lightSvg:['Save light SVG','下载浅色 SVG'], darkSvg:['Save dark SVG','下载深色 SVG'],
  zipHelp:['Unzip both SVGs next to README.md. Paste the code below into your README. The ZIP also includes a copy of the code.','把两张 SVG 解压到 README.md 所在目录，再把下方代码粘贴进 README。压缩包里也有这段代码。'],
  saveZip:['Download ZIP','下载 ZIP'], copyPicture:['Copy Markdown','复制 Markdown'],
  pictureLabel:['README code for both themes','明暗双图 README 代码'],
  zipReady:['ZIP download requested','已请求下载压缩包'],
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
  const pair=stats.sides
  const date=pair?stats.dates[i]:V.iso(stats.year,i)
  const count=n=>n+(zh?' 次提交':n===1?' commit':' commits')
  const value=pair ? pair.map((s,j)=>(j?'B ':'A ')+(s.dial[i]??'—')).join(' · ') : count(stats.days[i])
  const full=pair ? pair.map(s=>s.dial[i]===null ? s.year+(zh?' 无闰日':' has no leap day') : s.year+'-'+date+' · '+count(s.dial[i])).join(' / ') : date+' · '+value
  $('spot').textContent=date
  $('hits').textContent=value
  $('day').value=i
  $('day').setAttribute('aria-valuetext',full)
  $('hover').textContent=date+' · '+value
}
let picture
function updatePicture(valid = stats && !loading) {
  picture = null
  $('pictureNotice').textContent=''
  $('baseError').textContent=''
  $('fileBase').removeAttribute('aria-invalid')
  $('fileBase').placeholder=valid ? V.name(stats,layout(),'svg').slice(0,-4) : ''
  if ($('adaptive').open && valid) {
    try {
      picture = V.picture(stats,{...options(),base:$('fileBase').value || undefined})
    } catch (error) {
      if (error.message!=='filename') throw error
      $('fileBase').setAttribute('aria-invalid','true')
      $('baseError').textContent=t('filename')
    }
  }
  for (const side of ['light','dark']) {
    const button=$(side+'Svg'), preview=button.querySelector('.proof')
    button.disabled=!picture
    button.querySelector('small').textContent=picture ? picture[side].file : ''
    preview.replaceChildren()
    if (picture) preview.append(document.importNode(new DOMParser().parseFromString(picture[side].svg,'image/svg+xml').documentElement,true))
  }
  $('saveZip').disabled=$('copyPicture').disabled=$('pictureText').disabled=!picture
  $('pictureText').value=picture?.markdown || ''
}
function snippet() {
  updatePicture()
  saveVersion++
  $('copyStatus').textContent=''
  $('markdown').value = stats && !loading && layout()!=='square'
    ? V.markdown(stats,{...options(),format:$('format').value,credit:$('credit').checked}) : ''
  $('markdown').rows = $('credit').checked ? 6 : 4
}
function controls(valid) {
  for (const id of ['svg','png','day','year','markdown','copyMarkdown','credit','format','square','banner','compare','leftYear','rightYear','through','auto']) $(id).disabled=!valid
  $('sourceBadge').textContent = t(valid ? demo()?'sample':'own' : 'error')
  $('sleeve').dataset.invalid=String(!valid)
  $('copyStatus').textContent=''
  if (!valid) {
    $('markdown').value=''
    updatePicture(false)
  }
}
function fail(message) {
  currentError=message
  stats=art=years=null
  controls(false)
  $('year').replaceChildren()
  $('leftYear').replaceChildren()
  $('rightYear').replaceChildren()
  $('pairNote').textContent=''
  $('spot').textContent=$('hits').textContent='—'
  $('hover').hidden=true
  $('message').textContent=message.startsWith('line ') ?
    (zh?'第 '+message.slice(5)+' 行有误，请每行填写 ISO 日期或日期,次数。':'Check line '+message.slice(5)+'. Use a date or YYYY-MM-DD,count.') : t(message)
}
function draw(resetDay=false) {
  if (!years || loading) return
  const year=Number($('year').value)
  const settings=options()
  const pair=settings.layout==='compare'
  const {width,height}=V.frame(settings.layout)
  $('pixels').textContent=(width*2)+' × '+(height*2)
  $('pairControls').hidden=!pair
  $('singleYear').hidden=pair
  $('readme').hidden=settings.layout==='square'
  $('sleeve').dataset.layout=settings.layout
  $('hover').hidden=true
  $('explain').textContent=pair?t('comparison'):t('explain')+($('readme').hidden?'':' '+t('monthly'))
  controls(true)
  if (pair) {
    try {
      stats=V.compare(years,Number($('leftYear').value),Number($('rightYear').value),autoThrough?undefined:$('through').value)
    } catch (error) {
      stats=art=null
      if (error.message!=='cutoff' && error.message!=='pair') throw error
      if (years.size<2) $('through').value=''
      $('pairNote').textContent=t(error.message)
      $('pairNote').dataset.error='true'
      $('sleeve').replaceChildren()
      $('sleeve').removeAttribute('aria-label')
      $('through').setAttribute('aria-invalid',String(error.message==='cutoff'))
      $('spot').textContent=$('hits').textContent='—'
      for(const id of ['day','png','svg','copyMarkdown','markdown','credit','format']) $(id).disabled=true
      for(const id of ['through','auto']) $(id).disabled=years.size<2
      snippet()
      return
    }
    $('through').value=stats.through
    $('through').removeAttribute('aria-invalid')
    $('pairNote').textContent=t(autoThrough?'inferred':'chosen')
    $('pairNote').dataset.error='false'
  } else stats=V.summary(year,years.get(year))
  art=V.render(stats,settings)
  $('sleeve').replaceChildren(document.importNode(new DOMParser().parseFromString(art,'image/svg+xml').documentElement,true))
  $('sleeve').setAttribute('aria-label',V.alt(stats,settings))
  snippet()
  $('day').max=(pair?stats.dates:stats.days).length-1
  inspect(resetDay ? stats.peakDay : Number($('day').value))
}
function read(keepYear=false) {
  const prev=Number($('year').value)
  if (loading) return
  try { years=V.dates(demo()?sample:$('dates').value,$('utc').checked) }
  catch (err) { fail(err.message); return }
  const list=Array.from(years.keys()).sort((a,b)=>b-a)
  const oldLeft=Number($('leftYear').value), oldRight=Number($('rightYear').value)
  for (const id of ['year','leftYear','rightYear']) $(id).replaceChildren(...list.map(y=>new Option(y,y)))
  if (keepYear && years.has(prev)) $('year').value=prev
  const b=keepYear&&years.has(oldRight)?oldRight:list[0]
  const a=keepYear&&years.has(oldLeft)&&oldLeft!==b ? oldLeft : list.find(y=>y!==b)
  $('rightYear').value=b
  $('leftYear').value=a??''
  if (!keepYear) autoThrough=true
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
$('square').onchange=$('banner').onchange=$('compare').onchange=()=>draw(true)
$('leftYear').onchange=$('rightYear').onchange=()=>draw(true)
$('through').oninput=()=>{autoThrough=false;draw(true)}
$('auto').onclick=()=>{autoThrough=true;draw(true)}
$('format').onchange=$('credit').onchange=snippet
async function copyFrom(field, status) {
  const text=field.value
  if (!text || field.disabled) return
  try {
    await navigator.clipboard.writeText(text)
    if (field.value===text) status.textContent=t('copied')
  } catch {
    if (field.value!==text) return
    field.focus()
    field.select()
    status.textContent=t('manual')
  }
}
$('copyMarkdown').onclick=()=>copyFrom($('markdown'),$('copyStatus'))
$('copyPicture').onclick=()=>copyFrom($('pictureText'),$('pictureNotice'))
$('adaptive').ontoggle=$('fileBase').oninput=()=>updatePicture()
for (const side of ['light','dark']) {
  $(side+'Svg').onclick=()=>{
    if (picture) save(new Blob([picture[side].svg],{type:'image/svg+xml;charset=utf-8'}),picture[side].file)
  }
}
$('saveZip').onclick=()=>{
  if (!picture) return
  save(V.pictureZip(picture),picture.base+'-picture.zip')
  $('pictureNotice').textContent=t('zipReady')
}
$('dates').oninput=()=>{version++;loading=false;read()}
$('utc').onchange=()=>{if(!currentError || currentError.startsWith('line ')) read(true)}
$('year').onchange=()=>draw(true)
$('title').oninput=()=>draw()
$('day').oninput=()=>inspect(Number($('day').value))
$('stage').onpointermove=e=>{
  if (!stats || loading || e.pointerType==='touch') return
  const r=$('stage').getBoundingClientRect()
  const day=V.dayAt(layout(),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,stats.slots||stats.days.length)
  if (day<0 || (stats.sides&&day>=stats.dates.length)) { $('hover').hidden=true; return }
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
  $('fileBase').value=''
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
  if (layout()==='square') return
  $('format').value=format
  snippet()
}
$('svg').onclick=()=>{
  save(svgBlob(),V.name(stats,layout(),'svg'))
  savedFormat('svg')
}
$('png').onclick=async()=>{
  const image=new Image()
  const svg=URL.createObjectURL(svgBlob())
  const name=V.name(stats,layout(),'png')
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
