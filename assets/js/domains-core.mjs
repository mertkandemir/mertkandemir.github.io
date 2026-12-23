export const LANGUAGES = [
  ['en','E','İngilizce'],['de','D','Almanca'],['tr','T','Türkçe'],['fr','F','Fransızca'],
  ['lt','LT','Litvanca'],['fa','P','Farsça'],['ru','R','Rusça'],['it','I','İtalyanca'],
  ['ar','AR','Arapça'],['nl','N','Hollandaca'],['ko','KO','Korece'],['pt','PT','Portekizce'],['es','ES','İspanyolca'],
].map(([language, code, name]) => ({language, code, name}));
export const LABELS = ['short','medium','long','header'];
export const HEADERS = ['Language','Short Label','Medium Label','Long Label','Header Label','Field value options','FYI','Help','Created By','Created At','Changed By','Changed At'];
export const characterCount = (value) => Array.from(value).length;
const cell = (value) => String(value ?? '').replace(/[\t\r\n]/g,' ').trim();
export function toTsv(rows, includeHeaders = false) {
  const lines = rows.map((row) => [row.code,...LABELS.map(key => row[key]),...Array(7).fill('')].map(cell).join('\t'));
  return (includeHeaders ? [HEADERS.join('\t'),...lines] : lines).join('\r\n');
}
export function validateRows(rows, limits) {
  const errors=[];
  const codes=new Set();
  for(const row of rows) {
    if(!/^[A-Z0-9]{1,5}$/.test(row.code) || codes.has(row.code)) errors.push(`${row.name}: Dil kodu boş, geçersiz veya mükerrer.`);
    codes.add(row.code);
    for(const key of LABELS) {
      if(!String(row[key] || '').trim()) errors.push(`${row.name}: ${key} etiketi boş.`);
      else if(characterCount(row[key]) > limits[key]) errors.push(`${row.name}: ${key} etiketi sınırı aşıyor.`);
    }
  }
  return errors;
}
