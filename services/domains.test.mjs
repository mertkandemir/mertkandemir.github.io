import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGES,toTsv,validateRows} from '../assets/js/domains-core.mjs';
import worker,{validateRequest,validateOutput,references} from './domains-worker.mjs';
const limits={short:20,medium:40,long:80,header:80};
const request={term:'Issue',sourceLanguage:'en',module:'INV',context:'Stock movement',languages:['en','tr'],limits};

test('Canias TSV keeps twelve columns, trailing blanks, Unicode and editable language codes',()=>{
 const row={language:'ar',name:'Arapça',code:'AR',short:'صرف',medium:'صرف مخزون',long:'صرف مخزون',header:'صرف مخزون'};
 const out=toTsv([row]);assert.equal(out.split('\t').length,12);assert.equal(out.split('\t')[4],'صرف مخزون');assert.equal(out.split('\t')[11],'');assert.ok(out.endsWith('\t'.repeat(7)));
 assert.equal(toTsv([row],true).split('\r\n').length,2);
});
test('Missing values, duplicate language codes and long labels block copying',()=>{
 const row={name:'Türkçe',code:'T',short:'x'.repeat(21),medium:'Miktar',long:'Miktar',header:'Miktar'};
 assert.ok(validateRows([row],limits).some(message=>message.includes('sınırı')));
 assert.ok(validateRows([{...row,short:''}],limits).some(message=>message.includes('boş')));
 assert.ok(validateRows([row,row],limits).some(message=>message.includes('mükerrer')));
 assert.equal(LANGUAGES.length,13);
});
test('Langu / Stext exports exactly two fields using Medium Label, including Unicode',()=>{
 const rows=[{name:'Türkçe',code:'T',short:'',medium:'Stok Çıkışı',long:'',header:''},{name:'Arapça',code:'AR',short:'',medium:'صرف مخزون',long:'',header:''}];
 assert.equal(toTsv(rows,false,'langu-stext'),'T\tStok Çıkışı\r\nAR\tصرف مخزون');
 assert.equal(toTsv(rows,true,'langu-stext').split('\r\n')[0],'Langu\tStext');
 assert.ok(toTsv(rows,false,'langu-stext').split('\r\n').every(row=>row.split('\t').length===2));
 assert.deepEqual(validateRows(rows,limits,'langu-stext'),[]);
 assert.ok(validateRows(rows,limits).length>0);
 assert.ok(validateRows([{...rows[0],medium:''}],limits,'langu-stext').length>0);
});
test('Server validates inputs and structured translations independently of the browser',()=>{
 assert.equal(validateRequest(request).module,'INV');
 assert.throws(()=>validateRequest({...request,languages:['xx']}));
 assert.throws(()=>validateRequest({...request,limits:{...limits,short:0}}));
 assert.throws(()=>validateOutput({rows:[{language:'tr',short:'x',medium:'x',long:'x',header:'x'}]},request));
 assert.throws(()=>validateOutput({rows:Array(2).fill({language:'tr',short:'x',medium:'x',long:'x',header:'x'})},request));
});
test('Private references match identifiers and labels, never an unbounded dump',()=>{
 const data=Array.from({length:30},(_,i)=>['PRD'+i,'Production Order','','*']);
 assert.equal(references(data,'Production Order').length,8);
 assert.equal(references(data,'PRD12')[0].domain,'PRD12');
 assert.equal(references(data,'zzzz').length,0);
});
test('Worker exposes no corpus endpoint and denies foreign origins',async()=>{
 const blocked=await worker.fetch(new Request('https://api.test/translate',{method:'POST',headers:{Origin:'https://evil.test','Content-Type':'application/json'},body:JSON.stringify(request)}),{});
 assert.equal(blocked.status,403);
 assert.equal((await worker.fetch(new Request('https://api.test/corpus'),{})).status,404);
 const health=await worker.fetch(new Request('https://api.test/health'),{});assert.equal((await health.json()).ready,false);
});

test('Thirteen languages are generated in bounded groups with validated final rows',async()=>{
 const calls=[];
 const db={prepare(){return {bind(){return this;},async first(){return {count:1};},async run(){return {};},async all(){return {results:[]};}};}};
 const ai={async run(model,payload){
   const input=JSON.parse(payload.messages[1].content).request;
   calls.push(input.languages);
   return {choices:[{message:{content:JSON.stringify({note:'Öneri',rows:input.languages.map(language=>({language,short:'X',medium:'X',long:'X',header:'X',note:'Kontrol et'}))})}}]};
 }};
 const input={...request,languages:LANGUAGES.map(language=>language.language)};
 const response=await worker.fetch(new Request('https://api.test/translate',{method:'POST',headers:{Origin:'https://mkandemir.com.tr','Content-Type':'application/json'},body:JSON.stringify(input)}),{DB:db,AI:ai});
 assert.equal(response.status,200);
 assert.deepEqual(calls.map(group=>group.length),[3,3,3,3,1]);
 assert.deepEqual((await response.json()).rows.map(row=>row.language),input.languages);
});
