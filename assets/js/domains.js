import {LANGUAGES,LABELS,characterCount,toTsv,validateRows} from './domains-core.mjs?v=2';

const API = 'https://canias-domains-api.mertkandemir01.workers.dev';
const form=document.querySelector('#domain-form');
const languageBox=document.querySelector('#languages');
const body=document.querySelector('#label-rows');
const status=document.querySelector('#domain-status');
const button=document.querySelector('#translate');
const serviceStatus=document.querySelector('#service-status');
let rows=[];
let busy=false;
let currentController;
let resultVersion=0;

for(const language of LANGUAGES){
  const wrapper=document.createElement('div'); wrapper.className='language-choice';
  const input=document.createElement('input'); input.type='checkbox'; input.name='languages'; input.id=`language-${language.language}`; input.value=language.language; input.checked=['en','de','tr'].includes(language.language);
  const label=document.createElement('label'); label.htmlFor=input.id; label.textContent=language.name;
  wrapper.append(input,label); languageBox.append(wrapper);
}
const selectedLanguages=()=>LANGUAGES.filter(lang=>form.querySelector(`#language-${lang.language}`).checked);
const limits=()=>Object.fromEntries(LABELS.map(key=>[key,Number(form.elements.namedItem(`${key}Limit`).value)]));
const copyFormat=()=>document.querySelector('input[name="copy-format"]:checked').value;
function updateLanguageSummary(){
  const selected=selectedLanguages();
  document.querySelector('#language-summary').textContent=selected.length<=3?selected.map(lang=>lang.name).join(', ')||'Dil seç':`${selected.length} dil seçili`;
}
languageBox.addEventListener('change',updateLanguageSummary);
updateLanguageSummary();
document.querySelector('#select-languages').addEventListener('click',()=>{
  const all=selectedLanguages().length===LANGUAGES.length;
  languageBox.querySelectorAll('input').forEach(input=>{input.checked=!all;});
  document.querySelector('#select-languages').textContent=all?'Tümünü seç':'Seçimi temizle';
  updateLanguageSummary();
});
function updatePreview(){
  document.querySelector('#results').dataset.format=copyFormat();
  document.querySelector('#tsv').value=toTsv(rows,document.querySelector('#include-headers').checked,copyFormat());
}
function renderRows(note){
  body.replaceChildren(); document.querySelector('#reviewed').checked=false;
  rows.forEach((row,index)=>{
    const tr=document.createElement('tr');
    const th=document.createElement('th'); th.scope='row';
    const name=document.createElement('span'); name.className='language-name'; name.textContent=row.name;
    const code=document.createElement('input'); code.value=row.code; code.dataset.code=''; code.maxLength=5; code.setAttribute('aria-label',`${row.name} dil kodu`); code.autocapitalize='characters'; code.spellcheck=false;
    code.addEventListener('input',()=>{row.code=code.value.trim().toUpperCase();document.querySelector('#reviewed').checked=false;updatePreview();});
    th.append(name); tr.append(th);
    const codeTd=document.createElement('td');codeTd.className='domain-code-cell';codeTd.append(code);tr.append(codeTd);
    const domainTd=document.createElement('td');domainTd.className='domain-translation-cell';
    const domainText=document.createElement('span');domainText.textContent=row.medium;domainText.dir='auto';domainTd.append(domainText);tr.append(domainTd);
    for(const key of LABELS){
      const td=document.createElement('td');
      td.className='editable-label-cell';
      const display=document.createElement('button');display.type='button';display.className='cell-display';
      display.dir='auto';display.lang=row.language;display.textContent=row[key]||'—';
      display.setAttribute('aria-label',`${row.name} ${key} etiketini düzenle`);
      display.title='Düzenlemek için tıkla';
      const input=document.createElement('textarea'); input.value=row[key]; input.rows=2; input.dir='auto'; input.lang=row.language;
      input.hidden=true;input.className='cell-editor';input.setAttribute('aria-label',`${row.name} ${key} label`);
      const count=document.createElement('span'); count.className='label-count';
      const setCount=()=>{const size=characterCount(input.value);count.textContent=`${size} / ${limits()[key]}`;count.dataset.over=String(size>limits()[key]);td.dataset.over=String(size>limits()[key]);};
      const resize=()=>{input.style.height='auto';input.style.height=`${Math.max(72,input.scrollHeight+4)}px`;};
      const finish=()=>{input.hidden=true;display.hidden=false;display.textContent=input.value||'—';};
      display.addEventListener('click',()=>{display.hidden=true;input.hidden=false;resize();input.focus();input.setSelectionRange(input.value.length,input.value.length);});
      input.addEventListener('input',()=>{row[key]=input.value;if(key==='medium')domainText.textContent=input.value;document.querySelector('#reviewed').checked=false;setCount();resize();updatePreview();});
      input.addEventListener('blur',finish);
      input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();input.blur();display.focus();}if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();input.blur();display.focus();}});
      setCount();td.append(display,input,count);tr.append(td);
    }
    const td=document.createElement('td');td.className='row-warning';const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Kontrol notu';const note=document.createElement('p');note.textContent=row.note || 'Gözden geçir';details.append(summary,note);td.append(details);tr.append(td);body.append(tr);
  });
  document.querySelector('#empty-state').hidden=true;document.querySelector('#result-content').hidden=false;
  document.querySelector('#result-count').textContent=`${rows.length} dil`;
  document.querySelector('#result-note').textContent=note;
  updatePreview();
}
form.addEventListener('input',()=>{
  if(busy){currentController?.abort();resultVersion++;}
  if(rows.length){document.querySelector('#reviewed').checked=false;}
});
document.querySelector('#include-headers').addEventListener('change',updatePreview);
document.querySelectorAll('input[name="copy-format"]').forEach(input=>input.addEventListener('change',()=>{
  document.querySelector('#reviewed').checked=false;
  status.textContent='';
  updatePreview();
}));
document.querySelector('#manual').addEventListener('click',()=>{
  if(!selectedLanguages().length){status.textContent='En az bir hedef dil seç.';return;}
  currentController?.abort();resultVersion++;
  rows=selectedLanguages().map(lang=>({...lang,...Object.fromEntries(LABELS.map(key=>[key,'']))}));
  renderRows('Elle düzenleme modu. Bu tabloda otomatik çeviri bulunmuyor.');status.textContent='Seçili diller için boş tablo açıldı.';
});
form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;
  const languages=selectedLanguages();
  if(!languages.length){status.textContent='En az bir hedef dil seç.';return;}
  currentController=new AbortController();const version=++resultVersion;busy=true;button.disabled=true;button.textContent='Çeviri hazırlanıyor…';status.textContent='';
  const timeout=setTimeout(()=>currentController.abort(),120000);
  try{
    const response=await fetch(`${API}/translate`,{method:'POST',headers:{'Content-Type':'application/json'},signal:currentController.signal,body:JSON.stringify({term:form.elements.term.value.trim(),sourceLanguage:form.elements.sourceLanguage.value,module:form.elements.module.value,context:form.elements.context.value.trim(),languages:languages.map(l=>l.language),limits:limits()})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error || 'Çeviri servisi yanıt veremedi.');
    if(version!==resultVersion)return;
    if(!Array.isArray(data.rows)||data.rows.length!==languages.length)throw new Error('Eksik çeviri yanıtı alındı. Lütfen tekrar dene.');
    rows=languages.map(lang=>{const match=data.rows.find(row=>row.language===lang.language);if(!match||LABELS.some(key=>typeof match[key]!=='string'))throw new Error('Geçersiz çeviri yanıtı alındı.');return {...lang,...Object.fromEntries(LABELS.map(key=>[key,match[key]])),note:match.note||'Yapay zekâ önerisi'};});
    renderRows(data.note || 'ERP bağlamıyla hazırlanmış yapay zekâ önerileri. Aktarmadan önce etiketleri kontrol et.');
    status.textContent=`${rows.length} dil için etiketler hazırlandı.`;
  }catch(error){if(version===resultVersion)status.textContent=error.name==='AbortError'?'İstek durduruldu veya zaman aşımına uğradı. Tekrar deneyebilirsin.':error.message;}
  finally{clearTimeout(timeout);busy=false;button.disabled=false;button.textContent='ERP çevirisini hazırla';}
});
document.querySelector('#copy').addEventListener('click',async()=>{
  const errors=validateRows(rows,limits(),copyFormat());
  if(errors.length){status.textContent=errors.slice(0,3).join(' ');return;}
  if(!document.querySelector('#reviewed').checked){status.textContent='Kopyalamadan önce etiketleri ve dil kodlarını gözden geçirdiğini onayla.';document.querySelector('#reviewed').focus();return;}
  updatePreview();
  try{await navigator.clipboard.writeText(document.querySelector('#tsv').value);status.textContent=`${rows.length} satır, ${copyFormat()==='langu-stext'?2:12} sütun olarak kopyalandı.`;}
  catch{document.querySelector('#tsv-details').open=true;const text=document.querySelector('#tsv');text.focus();text.select();status.textContent='Panoya erişilemedi. Seçili metni Ctrl/⌘ + C ile kopyala.';}
});
fetch(`${API}/health`).then(async response=>{const data=await response.json();serviceStatus.textContent=response.ok&&data.ready?'Çeviri servisi hazır. Kaynak sözlük sunucuda saklanır.':'Çeviri servisi henüz hazır değil. Elle düzenleme kullanılabilir.';}).catch(()=>{serviceStatus.textContent='Çeviri servisine ulaşılamıyor. Elle düzenleme kullanılabilir.';});
