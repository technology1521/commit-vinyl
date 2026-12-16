#!/usr/bin/env node
'use strict'
const { parseArgs } = require('node:util')
const fs = require('node:fs')
const vinyl = require('./vinyl.js')
const help = 'git log --format=%aI | node cli.cjs [--title NAME] [--year YYYY] [--utc] [--theme cayenne|lagoon|citrus|nocturne] [--out record.svg] [--banner | --compare YYYY [--through MM-DD]] [--zh]\n'+
  'node cli.cjs --sample --out example.svg\n'+
  'Reads one ISO author date per line from stdin. Newest input year by default. SVG on stdout unless --out is set.'
async function main() {
  const {values:v} = parseArgs({ options: {
    title:{type:'string'}, year:{type:'string'}, theme:{type:'string',default:'cayenne'},
    compare:{type:'string'}, through:{type:'string'}, banner:{type:'boolean'}, out:{type:'string'}, utc:{type:'boolean'}, sample:{type:'boolean'}, zh:{type:'boolean'}, help:{type:'boolean',short:'h'}
  }})
  if (v.help) return console.log(help)
  if (v.year !== undefined && !/^[1-9]\d{3}$/.test(v.year)) throw Error('Expected --year YYYY')
  if (v.compare !== undefined && !/^[1-9]\d{3}$/.test(v.compare)) throw Error('Expected --compare YYYY')
  if (v.banner && v.compare) throw Error('Choose --banner or --compare')
  if (v.through !== undefined && !v.compare) throw Error('--through requires --compare YYYY')
  if (!Object.hasOwn(vinyl.themes,v.theme)) throw Error('Unknown palette. Try --help.')
  if (v.out !== undefined && !/\.svg$/i.test(v.out)) throw Error('Provide a new .svg file')
  let source=''
  if (v.sample) source=vinyl.sample()
  else {
    if (process.stdin.isTTY) throw Error(help)
    process.stdin.setEncoding('utf8')
    for await (const chunk of process.stdin) {
      source+=chunk
      if (source.length>vinyl.LIMIT) throw Error('Input exceeds 16 MiB')
    }
  }
  const all=vinyl.dates(source,v.utc)
  const year=Number(v.year)||Math.max(...all.keys())
  if (!all.has(year)) throw Error('No dates for that year')
  const stats=v.compare ? vinyl.compare(all,Number(v.compare),year,v.through) : vinyl.summary(year,all.get(year))
  const svg=vinyl.render(stats,{...v, layout:v.compare?'compare':v.banner?'banner':'square', demo:v.sample, lang:v.zh?'zh':'en'})
  if (v.out) fs.writeFileSync(v.out,svg,{flag:'wx'})
  else process.stdout.write(svg)
}
main().catch(err=>{
  const msg = /^line \d+$/.test(err.message) ? 'Invalid ISO date at '+err.message :
    err.message==='pair' ? 'Choose two distinct years in the input with --compare and --year.' :
    err.message==='cutoff' ? 'Use --through MM-DD with a date valid in both years.' :
    err.message==='empty' ? 'No dates. Try --sample or pipe git log --format=%aI into the CLI.' :
    err.message==='size' ? 'Input exceeds 16 MiB' :
    err.code==='EEXIST' ? 'File already exists. Choose a new filename.' :
    err.code==='ERR_PARSE_ARGS_UNKNOWN_OPTION' ? 'Unknown option. Try --help.' : err.message
  console.error('Commit Vinyl • '+msg)
  process.exitCode=2
})
