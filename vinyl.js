/* One input line per commit. Shared by the browser, CLI and tests. */
(function (root, make) {
  'use strict'
  const vinyl = make()
  if (typeof module === 'object' && module.exports) module.exports = vinyl
  else root.Vinyl = vinyl
})(globalThis, function () {
  'use strict'
  const themes = {
    cayenne: ['#fb582e', '#211e1a', '#f9edd7', '#ff9e69'],
    lagoon: ['#c8e8d5', '#142d31', '#fcf0ce', '#81c6c0'],
    citrus: ['#f4d859', '#221f32', '#fffbec', '#f9a94a'],
    nocturne: ['#191d28', '#f4edd7', '#202339', '#7560ca']
  }
  const LIMIT = 16 * 1024 * 1024
  const DAY = 86400000
  const datePattern = /^([1-9]\d{3})-(\d\d)-(\d\d)(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/
  function dates(source, utc = false) {
    if (typeof source !== 'string' || source.length > LIMIT ||
      new TextEncoder().encode(source).byteLength > LIMIT) throw Error('size')
    const years = new Map()
    let line = 0
    for (const row of source.split(/\r\n?|\n/)) {
      line++
      const value = row.trim()
      if (!value) continue
      if (!datePattern.test(value)) throw Error('line ' + line)
      const date = new Date(value.slice(0, 10) + 'T00:00:00Z')
      if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== value.slice(0,10)) throw Error('line ' + line)
      const day = utc ? new Date(value) : date
      const year = day.getUTCFullYear()
      if (year < 1000 || year > 9999 || !Number.isFinite(year)) throw Error('line ' + line)
      if (!years.has(year)) years.set(year, new Uint32Array((Date.UTC(year+1,0)-Date.UTC(year,0))/DAY))
      years.get(year)[Math.floor((day-Date.UTC(year,0))/DAY)]++
    }
    if (!years.size) throw Error('empty')
    return years
  }
  function summary(year, values) {
    const days = Array.from(values)
    const total = days.reduce((a,b) => a+b, 0)
    const peak = Math.max(...days)
    let streak = 0, active = 0, best = 0, ending = -1
    for (const [i, n] of days.entries()) {
      if (n) active++
      streak = n ? streak + 1 : 0
      if (streak > best) { best = streak; ending = i }
    }
    return { year, days, total, peak, active, best, ending, peakDay: days.indexOf(peak) }
  }
  function iso(year, day) {
    return new Date(Date.UTC(year,0,1+day)).toISOString().slice(0,10)
  }
  function sample() {
    let seed = 24681357
    function rand() { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed / 4294967296 }
    const rows = []
    for (let y = 2025; y <= 2026; y++) {
      for (let i = 0; i < 365; i++) {
        const weekend = new Date(Date.UTC(y,0,1+i)).getUTCDay()%6===0
        if (rand() < (weekend ? 0.65 : 0.15) || (i>175 && i<186)) continue
        const n = 1+Math.floor((2+9*Math.pow(Math.sin((i+y)/17),2))*rand())
        for (let j = 0; j < n; j++) rows.push(iso(y,i)+'T'+String(j+6).padStart(2,'0')+':25:00+08:00')
      }
    }
    return rows.join('\n')
  }
  function cleanTitle(input) {
    const value = String(input || '').normalize('NFC')
      .replace(/[\u0000-\u001f\u007f-\u009f\ufffe\uffff\ud800-\udfff\u202a-\u202e\u2066-\u2069]/gu,' ')
      .trim().replace(/\s+/g,' ')
    let width = 0, title = ''
    for (const c of value) {
      width += c.codePointAt(0)>255 ? 2 : 1
      if (width > 30) break
      title += c
    }
    return title || 'Untitled sessions'
  }
  function escape(value) {
    return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  }
  const fixed = x => Number(x.toFixed(2))
  const angle = turn => Math.PI * 2 * (turn - 0.25)
  const xy = (turn, r) => [fixed(r*Math.cos(angle(turn))), fixed(r*Math.sin(angle(turn)))]
  const point = (turn, r) => xy(turn, r).join(' ')
  const sleeve = Object.freeze({width:1200,height:1200,cx:600,cy:603,scale:1})
  const banner = Object.freeze({width:1440,height:480,cx:246,cy:240,scale:.54})
  const frame = layout => layout==='banner' ? banner : sleeve
  function dayAt(layout, u, v, count) {
    const {width,height,cx,cy,scale} = frame(layout)
    const x = (u*width-cx)/scale, y = (v*height-cy)/scale
    const radius = Math.hypot(x,y)
    if (radius<126 || radius>420) return -1
    const turn = (Math.atan2(y,x)/(2*Math.PI)+1.25)%1
    return Math.floor(turn*count)
  }
  function name(year, layout, format) {
    return 'commit-vinyl-'+year+(layout==='banner'?'-banner':'')+(format==='png'?'.png':'.svg')
  }
  const plural = (n,unit) => n+' '+unit+(n===1?'':'s')
  function alt(s, options = {}) {
    const {year,total,active,best,peak,peakDay} = s
    const title = cleanTitle(options.title)
    const peakDate = iso(year, peakDay)
    if (options.lang==='zh') {
      return title+' · '+year+' 年 Git 唱片，'+total+' 次提交，活跃 '+active+' 天，最长连续 '+best+
        ' 天，峰值日 '+peakDate+' 有 '+peak+' 次提交。'
    }
    return title+' · '+year+' Git record with '+plural(total,'commit')+', '+plural(active,'active day')+
      ', longest streak of '+plural(best,'day')+', peak of '+plural(peak,'commit')+' on '+peakDate+'.'
  }
  function markdown(s, options = {}) {
    const description = escape(alt(s,options)).replace(/[\\[\]*_~|!`]/g,c=>'\\'+c)
    const image = '!['+description+'](./'+name(s.year,'banner',options.format)+')'
    if (!options.credit) return image
    return image+'\n\n'+(options.lang==='zh'?'使用 [Commit Vinyl](https://github.com/technology1521/commit-vinyl) 制作。':
      'Made with [Commit Vinyl](https://github.com/technology1521/commit-vinyl).')
  }
  function render(s, options = {}) {
    const { year, days, peak, active, best, total, peakDay } = s
    const title = cleanTitle(options.title)
    const [paper, ink, milk, tint] = Object.hasOwn(themes, options.theme) ? themes[options.theme] : themes.cayenne
    const mono = 'Consolas,Menlo,monospace'
    const sans = 'Helvetica Neue,Helvetica,Arial,Microsoft YaHei,sans-serif'
    const zh = options.lang === 'zh'
    function label(x,y,t,size,anchor='start',color=ink,bold=600,face=mono,more='') {
      return '<text x="'+x+'" y="'+y+'" font-family="'+face+'" font-size="'+size+'" font-weight="'+bold+'" text-anchor="'+anchor+'" fill="'+color+'" '+more+'>'+escape(t)+'</text>'
    }
    const wide = options.layout==='banner'
    const {width,height,cx,cy,scale} = frame(options.layout)
    const headline = wide ? alt(s,options) : title+' / '+year+' / '+plural(total,'commit')
    const description = zh ? '从十二点顺时针，每天一条，长度按当天提交次数的平方根缩放。' :
      'Each mark is one day, clockwise from January 1 at noon on the dial. Length scales with the square root of daily commit count.'
    const bars = zh ? '下方柱形图显示各月的提交总数。' : ' The bars compare monthly commit totals.'
    const a = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" role="img">',
      '<title>'+escape(headline)+'</title>',
      '<desc>'+description+(wide?bars:'')+'</desc>',
      '<rect width="'+width+'" height="'+height+'" fill="'+paper+'"/>'
    ]
    const letters = Array.from(title).reduce((w,c)=>{
      if (c.codePointAt(0)>255) return w+1.12
      if (wide && /[A-Zmw@%&\x80-\xff]/.test(c)) return w+1.08
      return w+(/[MW@]/.test(c)?0.98:0.72)
    },0)
    if (wide) {
      const groupBy = options.utc?'UTC':zh?'作者当地日期':'AUTHOR DATE'
      const kind = options.demo ? (zh?'示例数据':'SAMPLE') : (zh?'提交记录':'HISTORY')
      a.push(
        '<path d="M510 32h10l-9 25h-10zm17 0h10l-9 25h-10zm17 0h10l-9 25h-10z" fill="'+ink+'"/>',
        label(568,53,'GIT / '+kind,25),
        label(1396,53,groupBy+' / '+days.length+(zh?' 天':' DAYS'),24,'end'),
        label(502,149,title,Math.min(91,Math.floor(640/letters)),'start',ink,800,sans,'letter-spacing="-1.5"'),
        label(1398,149,year,91,'end',ink,800,sans,'letter-spacing="-4"'),
        '<path d="M504 173H1396" stroke="'+ink+'" stroke-width="3"/>'
      )
    } else {
      const size=Math.min(84, Math.floor(820/letters))
      a.push(
        '<path d="M54 62H1146 M54 1042H1146 M54 1151H1146" stroke="'+ink+'" stroke-width="3"/>',
        label(54,45,'CV     /     '+(options.demo?'SAMPLE':'GIT')+'     '+year,22),
        label(1146,45,zh?'按日记录     /     立体声':'DAILY RECORD     /     STEREO',21,'end'),
        label(52,148,title,size,'start',ink,800,sans,'letter-spacing="-1.5"'),
        label(1148,148,year,86,'end',ink,800,sans,'letter-spacing="-4"')
      )
    }
    a.push('<g transform="translate('+cx+' '+cy+')'+(wide?' scale('+scale+')':'')+'">','<circle r="401" fill="'+ink+'"/>')
    for (let r=135; r<401; r+=6) {
      a.push('<circle r="'+r+'" fill="none" stroke="'+milk+'" stroke-opacity="'+((r-135)%30===0?.24:.105)+'" stroke-width="1"/>')
    }
    // Sparse, smooth rings connect adjacent active days. Bar tips retain the actual daily scale.
    const count = days.length
    const lengths = days.map(n=>216*Math.sqrt(n/peak))
    for (let i=0; i<count; i++) {
      const t=(i+.5)/count
      if (days[i]) a.push('<path d="M'+point(t,153)+'L'+point(t,153+lengths[i])+'" fill="none" stroke="'+
        (days[i]===peak ? paper : milk)+'" stroke-width="'+(wide?3.15:2.25)+'" stroke-linecap="round"/>')
      a.push('<path d="M'+point(t,377)+'L'+point(t,days[i]?390:383)+'" stroke="'+
        (days[i]?paper:milk)+'" stroke-opacity="'+(days[i]?1:.35)+'" stroke-width="1.8"/>')
    }
    // The inner groove is a seven-day trailing mean, reset at Jan 1.
    const smooth = days.map((_,i) => {
      const n=Math.min(i+1,7)
      return Math.sqrt(days.slice(i+1-n,i+1).reduce((a,b)=>a+b,0)/(peak*n))
    })
    for (let k=0; k<6; k++) {
      const p=smooth.map((v,i)=>point((i+.5)/count,137+k*(2+v*13)))
      a.push('<path d="M'+p.join('L')+'Z" stroke="'+tint+'" stroke-width="1.65" fill="none"/>')
    }
    const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
    for (let i=0; i<12; i++) {
      const t=(Date.UTC(year,i,1)-Date.UTC(year,0,1))/DAY/count
      const [x,y] = xy(t,425)
      a.push('<path d="M'+point(t,368)+'L'+point(t,405)+'" stroke="'+milk+'" stroke-width="2"/>')
      if (!wide) a.push(label(x,y+6,zh ? (i+1)+'月' : months[i],18,'middle'))
    }
    a.push('<circle r="126" fill="'+paper+'"/><circle r="115" stroke="'+ink+'" stroke-width="1.3" fill="none"/>')
    a.push(label(0,wide?-55:-53,wide&&zh?'A 面':'SIDE   A',wide?25:17,'middle'),label(0,-23,year,wide?34:28,'middle',ink,800,sans))
    a.push('<circle r="12" fill="'+ink+'"/><circle r="5" fill="'+milk+'"/>')
    a.push(label(0,47,(count+'   /   33⅓'),wide?22:17,'middle'))
    a.push('<path d="M-44 65H44 M-28 72H28 M-12 79H12" fill="none" stroke="'+ink+'" stroke-width="3"/></g>')
    if (wide) {
      const entries=zh?['总提交','活跃天数','最长连续天数','单日峰值']:['COMMITS','ACTIVE DAYS','BEST STREAK','PEAK DAY']
      const values=[total,active,best,peak]
      for (const [i,x] of [504,745,978,1215].entries()) {
        const size=Math.min(67,Math.floor((i===3?175:220)/(.62*String(values[i]).length)))
        a.push(label(x,215,entries[i],24),label(x-2,288,values[i],size,'start',ink,800,sans))
      }
      const peakDate=iso(year,peakDay).slice(5)
      a.push(label(1396,peak<100?286:316,peakDate,24,'end'))
      // Twelve bars show monthly commit totals. Leave inactive months blank.
      const sums = months.map((_,i)=>{
        const start = (Date.UTC(year,i)-Date.UTC(year,0))/DAY
        const end = (Date.UTC(year,i+1)-Date.UTC(year,0))/DAY
        return days.slice(start,end).reduce((a,b)=>a+b,0)
      })
      const most = Math.max(...sums)
      a.push('<path d="M504 406H1396" stroke="'+ink+'" stroke-width="2"/>')
      for (const [i,n] of sums.entries()) {
        const x=504+i*75, h=n?Math.max(3,Math.round(77*n/most)):0
        if (h) a.push('<rect x="'+x+'" y="'+(405-h)+'" width="67" height="'+h+'" fill="'+ink+'" fill-opacity="'+(n===most?1:.75)+'"/>')
        a.push(label(x+33.5,444,zh?(i+1)+'月':months[i],23,'middle'))
      }
      return a.join('\n')+'\n</svg>\n'
    }
    const entries=zh?['总提交','活跃天数','最长连续天数','峰值日 / 次数']:['COMMITS','ACTIVE DAYS','LONGEST STREAK','PEAK DAY / COUNT']
    const values=[total,active,best,iso(year,peakDay).slice(5)+' / '+peak]
    for (const [i,x] of [54,300,555,843].entries()) {
      a.push(label(x,1074,entries[i],19),label(x,1133,values[i],48,'start',ink,800,sans))
    }
    a.push(label(54,1182,'COMMIT VINYL',18),label(1146,1182,options.utc?'UTC   /   '+count+' DAYS':'AUTHOR DATE   /   '+count+' DAYS',18,'end'))
    return a.join('\n')+'\n</svg>\n'
  }
  return Object.freeze({ dates,summary,render,iso,cleanTitle,sample,themes,LIMIT,frame,dayAt,name,alt,markdown })
})
