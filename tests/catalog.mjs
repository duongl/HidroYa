import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {codes,lexicon,skills,languages} from '../src/data.ts'
import {chat,ids,voices} from '../src/voices.ts'
import {soundGlossary} from '../src/sound-words.ts'
import {readFileSync,existsSync} from 'node:fs'
const db=new DatabaseSync("database/catalog.sqlite",{readOnly:true})
const paths=JSON.parse(readFileSync('src/audio.json','utf8'))
const files=new Set()
assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
assert.equal(db.prepare('pragma foreign_key_check').all().length,0)
const size=(name)=>db.prepare('select count(*) as n from '+name).get().n
const n=codes.reduce((a,c)=>a+lexicon(c).length,0)
assert.equal(size('vocabulary'),n)
assert.equal(size('exercises'),skills.length*n)
assert.equal(size('voices'),ids.length)
const expected = chat.map(([line,translation])=>({line,translation}))
const review = db.prepare(`select d.line, d.translation from dialogues d
 join materials m on m.id=d.material_id
 where m.id='ja-textbook' and m.language='ja' and m.kind='supplement'
 and d.course_id is null order by d.position`).all()
assert.deepEqual(review.map(row=>({...row})),expected)
assert.equal(db.prepare("select count(*) n from courses where language='ja'").get().n,5)
assert.equal(new Set(expected.map(row=>row.translation)).size,expected.length)
for(const {line} of expected)assert(paths.ja[line],line)
for(const table of ['bookmarks','saved_glossary','progress','preferences','profiles'])assert.equal(size(table),0)
const extra = codes.flatMap(c=>soundGlossary(c).filter(g=>!lexicon(c).some(w=>w.word===g.word)).map(g=>c+g.word))
assert.deepEqual(db.prepare("select id from glossary").all().map(row=>row.id).sort(),extra.sort())
for(const voice of ids){
 const lang=voice.slice(0,2)
 const texts=[voices[voice].demo,languages[lang].sound,...lexicon(lang).flatMap(w=>[w.word,w.example])]
 for(const t of texts)assert(paths[voice][t],voice+' '+t)
 for(const [phrase,path] of Object.entries(paths[voice])){
  assert.equal(db.prepare('select path from speech where phrase=? and voice_id=?').get(phrase,voice).path,path)
  assert(existsSync('public'+path),path)
  const bytes=readFileSync('public'+path)
  assert(bytes.length>1000,path)
  files.add(path)
 }
}
db.close()
console.log(files.size,'audio files;',n,'entries')
if(process.argv[2]){
 const base=process.argv[2]
 const {source,catalog,audio,supplement}=await (await fetch(base+'/api/catalog')).json()
 assert.deepEqual(supplement,expected)
 console.log(source,audio.length)
 for (const c of codes)assert.equal(catalog[c].length,lexicon(c).length)
 assert.equal((await fetch(base+'/api/study')).status,401)
 assert.equal((await fetch(base+'/api/study',{method:'POST',headers:{origin:'https://invalid.example','content-type':'application/json'},body:'{}'})).status,403)
 const queue=Array.from(files)
 await Promise.all(Array.from({length:6},async()=>{
 while(queue.length){
 const path=queue.pop(),res=await fetch(base+path)
 assert.equal(res.status,200,path)
 assert.match(res.headers.get('content-type'),/^audio\//)
 assert.deepEqual(Buffer.from(await res.arrayBuffer()),readFileSync('public'+path))
 }
 }))
 console.log('HTTP audio and account guards OK')
}
