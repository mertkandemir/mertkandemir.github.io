"""Build the public interface. Never bundle the private reference corpus."""
from build import head, footer, write


def domains():
    return head('tr', 'Canias Domains | Mert Kandemir',
                'ERP bağlamına uygun çok dilli domain etiketleri hazırlayın ve Canias için kopyalayın.',
                '/canias-domains/', 'og-home-tr.jpg', theme='#0c0f12', body_class='home-page domains-page',
                extra='<link rel="stylesheet" href="/assets/css/home.css?v=7">\n<link rel="stylesheet" href="/assets/css/domains.css?v=8">\n<script type="module" src="/assets/js/domains.js?v=7"></script>\n') + '''
<a class="skip" href="#main">İçeriğe geç</a>
<header class="home-header"><div class="home-wrap home-navigation">
  <a class="home-brand" href="/"><span aria-hidden="true">MK</span>Mert Kandemir</a>
  <nav aria-label="Ana menü"><a href="/#atelier">Code Atelier</a><a href="/canias-domains/" aria-current="page">Canias Domains</a><a href="/#iletisim">İletişim</a></nav>
</div></header>
<main id="main" class="domains-wrap">
  <header class="domains-intro"><p class="home-label">ERP TERMINOLOGY WORKSPACE</p>
    <h1>Canias <em>Domains</em></h1>
    <p class="domains-lead">ERP bağlamını belirt, etiketleri gözden geçir ve Canias'a hazır satırları kopyala.</p>
  </header>
  <div class="domains-layout">
    <section class="domain-brief" aria-labelledby="brief-title">
      <h2 id="brief-title">Terimi tanımla</h2>
      <form id="domain-form" method="post" action="#results" aria-labelledby="brief-title">
        <label for="term">Çevrilecek ifade <span>(zorunlu)</span></label>
        <input id="term" name="term" required maxlength="160" placeholder="Örn. Campaign Wins" aria-describedby="term-hint">
        <p class="field-hint" id="term-hint">Bir ekran etiketi veya domain kodu gir.</p>
        <div class="brief-pair">
          <div><label for="source-language">Kaynak dil</label><select id="source-language" name="sourceLanguage"><option value="en">İngilizce</option><option value="tr">Türkçe</option><option value="de">Almanca</option><option value="fr">Fransızca</option><option value="it">İtalyanca</option><option value="ar">Arapça</option></select></div>
          <div><label for="module">ERP modülü</label><select id="module" name="module"><option value="GENERAL">Genel</option><option value="PRD">PRD · Üretim</option><option value="INV">INV · Stok</option><option value="MRP">MRP · Planlama</option><option value="PUR">PUR · Satın alma</option><option value="SAL">SAL · Satış</option><option value="CRM">CRM · Müşteri ilişkileri</option><option value="FIN">FIN · Finans</option><option value="HCM">HCM · İnsan kaynakları</option><option value="QLT">QLT · Kalite</option><option value="MNT">MNT · Bakım</option></select></div>
        </div>
        <label for="context">Kullanım açıklaması</label>
        <textarea id="context" name="context" rows="2" maxlength="600" placeholder="Örn. Kampanya sonucunda kazanılan satış fırsatlarının sayısı."></textarea>
        <p class="field-hint">“Issue” gibi çok anlamlı ifadelerde bağlam çeviriyi belirler.</p>
        <details class="language-picker" open><summary>Hedef diller <span id="language-summary">3 dil seçili</span></summary><fieldset class="language-options"><legend class="sr-only">Hedef diller</legend><div id="languages"></div><button type="button" class="quiet-button" id="select-languages">Tümünü seç</button></fieldset></details>
        <details class="label-settings"><summary>Etiket uzunlukları ve kopyalama ayarları</summary>
          <p class="field-hint">Bunlar başlangıç sınırlarıdır. Kullandığın Canias alanlarına göre düzenle.</p>
          <div class="limits-grid">
            <div><label for="limit-short">Short</label><input id="limit-short" name="shortLimit" type="number" min="1" max="255" value="20" required></div>
            <div><label for="limit-medium">Medium</label><input id="limit-medium" name="mediumLimit" type="number" min="1" max="255" value="40" required></div>
            <div><label for="limit-long">Long</label><input id="limit-long" name="longLimit" type="number" min="1" max="255" value="80" required></div>
            <div><label for="limit-header">Header</label><input id="limit-header" name="headerLimit" type="number" min="1" max="255" value="80" required></div>
          </div>
          <label class="check-label"><input type="checkbox" id="include-headers" name="includeHeaders">Kopyalamaya sütun başlıklarını ekle</label>
          <p class="field-hint">Sıra: Language, Short, Medium, Long, Header, Field value options, FYI, Help, Created By, Created At, Changed By, Changed At. Son yedi alan boş bırakılır.</p>
        </details>
        <button class="primary-button" type="submit" id="translate">ERP çevirisini hazırla</button>
        <button class="secondary-button" type="button" id="manual">Boş düzenleme tablosu aç</button>
        <p class="service-status" id="service-status">Çeviri servisi kontrol ediliyor.</p>
      </form>
    </section>
    <section class="domain-results" id="results" aria-labelledby="results-title">
      <header class="results-heading"><div><p class="eyebrow">DOMAIN LABELS</p><h2 id="results-title">Etiket çalışma alanı</h2></div><span id="result-count">Henüz sonuç yok</span></header>
      <div class="empty-state" id="empty-state"><span aria-hidden="true">Aa</span><h3>Her terimin bir bağlamı var.</h3><p>İfadeyi ve modülünü belirterek başla. Çeviriler burada düzenlenebilir bir tablo olarak görünecek.</p></div>
      <div id="result-content" hidden>
        <p class="result-note" id="result-note"></p>
        <div class="domain-table-wrap" tabindex="0" role="region" aria-labelledby="results-title">
          <table id="label-table"><caption class="sr-only">Düzenlenebilir Canias domain etiketleri</caption><thead><tr><th scope="col">Language</th><th scope="col">Dil Kodu</th><th scope="col">Domain</th><th scope="col">Short Label</th><th scope="col">Medium Label</th><th scope="col">Long Label</th><th scope="col">Header Label</th><th scope="col">Kontrol</th></tr></thead><tbody id="label-rows"></tbody></table>
        </div>
        <div class="copy-dock">\n        <fieldset class="copy-format"><legend>Kopyalama biçimi</legend>
          <label class="check-label" for="copy-full"><input type="radio" id="copy-full" name="copy-format" value="full" checked><span>Tüm alanlar · 12 sütun</span></label>
          <label class="check-label" for="copy-compact"><input type="radio" id="copy-compact" name="copy-format" value="langu-stext"><span>Langu / Stext · 2 sütun</span></label>
          <p class="field-hint">Langu = dil kodu, Stext = Medium Label. İki alanlı biçimde yalnızca bu değerler kopyalanır.</p>
        </fieldset>
        <div class="copy-toolbar"><label class="check-label"><input type="checkbox" id="reviewed">Etiketleri ve dil kodlarını gözden geçirdim</label><button type="button" class="primary-button" id="copy">Canias için kopyala</button></div>
        </div>\n        <p class="field-hint">Dil kodları düzenlenebilir. İlk kullanımda boş bir Canias satırında sütun eşleşmesini kontrol et.</p>
        <details id="tsv-details"><summary>Kopyalanacak metni göster</summary><label for="tsv" class="sr-only">Sekmeyle ayrılmış Canias çıktısı</label><textarea id="tsv" readonly rows="7" spellcheck="false"></textarea></details>
      </div>
      <p id="domain-status" role="status" aria-live="polite"></p>
      <noscript><p>Bu aracı kullanmak için JavaScript'i etkinleştir.</p></noscript>
    </section>
  </div>
  <aside class="domain-footnote"><p>Canias Domains, Mert Kandemir tarafından geliştirilen bağımsız bir yardımcı araçtır. Yapay zekâ önerileri aktarılmadan önce kontrol edilmelidir.</p></aside>
</main>
''' + footer('tr')


if __name__ == '__main__':
    write('canias-domains/index.html', domains())
