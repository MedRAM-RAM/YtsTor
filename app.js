(() => {
  'use strict';
  const KEY = 'ytstor.addons.v1';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const addDialog = $('#add-dialog'), streamsDialog = $('#streams-dialog');
  let addons = loadAddons(), toastTimer;
  function loadAddons() { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(addons)); render(); }
  function safeUrl(raw) {
    let value = raw.trim();
    if (/^stremio:\/\//i.test(value)) {
      const match = value.match(/^stremio:\/\/addon\/(https?:\/\/.*)$/i);
      if (!match) throw new Error('رابط stremio غير صالح. استخدم رابط manifest.json مباشرة.');
      value = decodeURIComponent(match[1]);
    }
    const u = new URL(value);
    if (!['http:', 'https:'].includes(u.protocol)) throw new Error('يُسمح فقط بروابط HTTP أو HTTPS.');
    return u.href;
  }
  function showToast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3000); }
  function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function render() {
    $('#addon-count').textContent = addons.length;
    $('#library-total').textContent = `${addons.length} ${addons.length === 1 ? 'إضافة' : 'إضافات'}`;
    $('#sidebar-addons').innerHTML = addons.length ? addons.map(a => `<div class="addon-side" title="${escapeHtml(a.name)}"><i></i><span>${escapeHtml(a.name)}</span></div>`).join('') : '<div class="empty-side">أضف أول إضافة لتبدأ</div>';
    $('#library-list').innerHTML = addons.length ? addons.map((a, i) => `<article class="addon-card"><div class="addon-card-head"><div class="addon-logo">✦</div><div><h3>${escapeHtml(a.name)}</h3><small>${escapeHtml(a.version || 'إضافة Stremio')}</small></div></div><p>${escapeHtml(a.description || 'إضافة محفوظة على هذا الجهاز.')}</p><div class="addon-url">${escapeHtml(a.url)}</div><div class="card-actions"><button class="small-btn" data-catalog="${i}">عرض الكتالوجات</button><button class="small-btn danger" data-remove="${i}">إزالة</button></div></article>`).join('') : '<div class="blank-state" style="grid-column:1/-1"><span class="blank-icon">＋</span><h3>لا توجد إضافات مثبتة</h3><p>أضف رابط manifest لبدء تخصيص مكتبتك.</p><button class="btn-primary" data-open-add>＋ أضف إضافة</button></div>';
    renderCatalogs();
  }
  function renderCatalogs() {
    const host = $('#catalogs');
    if (!addons.length) { host.innerHTML = '<div class="blank-state" style="grid-column:1/-1"><span class="blank-icon">◉</span><h3>مكتبتك بانتظارك</h3><p>لا توجد كتالوجات بعد. أضف إضافة Stremio لعرض محتواها هنا.</p><button class="btn-primary" data-open-add>＋ أضف إضافة الآن</button></div>'; return; }
    const catalogs = addons.flatMap((a, ai) => (a.manifest?.catalogs || []).map((c, ci) => ({a, ai, c, ci})));
    if (!catalogs.length) { host.innerHTML = '<div class="blank-state" style="grid-column:1/-1"><span class="blank-icon">▤</span><h3>لم تُعلن الإضافات عن كتالوجات</h3><p>يمكنك استعراض الإضافة وإعادة المحاولة عند توفر اتصال أو كتالوجات.</p></div>'; return; }
    const query = $('#catalog-search').value.trim().toLowerCase();
    host.innerHTML = catalogs.map(({a, ai, c, ci}) => `<section class="catalog-card"><div class="meta">${escapeHtml(a.name)}</div><h3 class="catalog-title">${escapeHtml(c.name || c.id)}</h3><div class="catalog-items" data-items="${ai}|${ci}"><div class="meta">جارٍ تحميل العناوين…</div></div></section>`).join('');
    catalogs.forEach(async ({a, ai, c, ci}) => {
      const target = $(`[data-items="${ai}|${ci}"]`); if (!target) return;
      try {
        const type = c.type || 'movie';
        const url = new URL(`catalog/${encodeURIComponent(type)}/${encodeURIComponent(c.id)}.json`, a.url);
        const response = await fetch(url, {headers:{Accept:'application/json'}});
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json(), metas = data.metas || [];
        const filtered = metas.filter(m => !query || (m.name || '').toLowerCase().includes(query));
        target.innerHTML = filtered.length ? filtered.map(m => `<div class="movie" data-meta="${escapeHtml(JSON.stringify({ai,type,id:m.id,name:m.name}))}"><div class="poster">${m.poster ? `<img src="${escapeHtml(m.poster)}" loading="lazy" alt="" onerror="this.remove()">` : '✦'}</div><div class="movie-title">${escapeHtml(m.name || 'بدون عنوان')}</div></div>`).join('') : '<div class="meta">لا توجد نتائج مطابقة.</div>';
      } catch (e) { target.innerHTML = `<div class="meta">تعذّر تحميل الكتالوج (${escapeHtml(e.message)}). تحقق من CORS والاتصال.</div>`; }
    });
  }
  function openAdd() { $('#form-error').textContent = ''; $('#addon-url').value = ''; $('#addon-name').value = ''; addDialog.showModal(); }
  document.addEventListener('click', e => {
    const viewBtn = e.target.closest('[data-view]'); if (viewBtn) { $$('.view').forEach(v => v.classList.remove('active')); $(`#view-${viewBtn.dataset.view}`).classList.add('active'); $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === viewBtn.dataset.view)); $('#crumb').textContent = ({home:'الرئيسية',discover:'استكشف الإضافات',library:'إضافاتي'})[viewBtn.dataset.view]; }
    if (e.target.closest('[data-open-add]') || e.target.closest('#side-add')) openAdd();
    if (e.target.closest('[data-close]')) { addDialog.close(); streamsDialog.close(); }
    const remove = e.target.closest('[data-remove]'); if (remove) { const i = Number(remove.dataset.remove); const name = addons[i]?.name; addons.splice(i,1); save(); showToast(`تمت إزالة ${name || 'الإضافة'}`); }
    const cat = e.target.closest('[data-catalog]'); if (cat) { $$('.nav-item').find(n=>n.dataset.view==='discover')?.click(); }
    const movie = e.target.closest('[data-meta]'); if (movie) { try { const data=JSON.parse(movie.dataset.meta); loadStreams(data); } catch { showToast('تعذر قراءة بيانات المحتوى'); } }
    const stream = e.target.closest('[data-stream]'); if (stream) playStream(stream.dataset.stream, stream.dataset.title);
  });
  $('#addon-form').addEventListener('submit', async e => {
    e.preventDefault(); const error = $('#form-error'), label = $('#submit-label'); error.textContent = '';
    let url; try { url = safeUrl($('#addon-url').value); } catch (err) { error.textContent = err.message; return; }
    if (addons.some(a => a.url === url)) { error.textContent = 'هذه الإضافة موجودة بالفعل.'; return; }
    label.textContent = 'جارٍ التحقق…';
    try {
      const res = await fetch(url, {headers:{Accept:'application/json'}}); if (!res.ok) throw new Error(`استجابة الخادم ${res.status}`);
      const manifest = await res.json(); if (!manifest || !manifest.id || !manifest.name) throw new Error('الملف لا يبدو كـ manifest صالح لإضافة Stremio.');
      addons.unshift({url, name:$('#addon-name').value.trim() || manifest.name, version:manifest.version || '', description:manifest.description || '', manifest, addedAt:Date.now()});
      save(); addDialog.close(); showToast(`تمت إضافة ${manifest.name} بنجاح`);
    } catch (err) { error.textContent = /fetch|network|Failed to fetch/i.test(err.message) ? 'تعذر الاتصال. قد تمنع سياسة CORS القراءة من المتصفح؛ استخدم استضافة تسمح بـ CORS.' : err.message; }
    finally { label.textContent = 'تحقق وأضف الإضافة'; }
  });
  async function loadStreams(meta) {
    const addon = addons[meta.ai]; if (!addon) return;
    $('#streams-title').textContent = meta.name; $('#stream-list').innerHTML = '<div class="meta">جارٍ البحث عن المصادر…</div>'; streamsDialog.showModal();
    const streamAddons = addons.filter(a => a.manifest?.resources?.some(r => r.name === 'stream' || (Array.isArray(r) && r.includes('stream'))));
    // Request stream results from each installed stream-capable add-on using its declared resource URL.
    const results = await Promise.allSettled(streamAddons.map(async a => {
      const base = a.url; const manifest = a.manifest;
      const resource = (manifest.resources || []).find(r => r.name === 'stream');
      let path = `stream/${encodeURIComponent(meta.type)}/${encodeURIComponent(meta.id)}.json`;
      if (resource && typeof resource === 'object' && resource.name === 'stream' && Array.isArray(resource.types) && !resource.types.includes(meta.type)) return [];
      // Stremio stream resource URL follows /stream/{type}/{id}.json; parameterized manifests may use placeholders.
      if (manifest.behaviorHints?.configurable && false) return [];
      const response = await fetch(new URL(path, base), {headers:{Accept:'application/json'}});
      if (!response.ok) throw new Error('stream unavailable'); const json = await response.json();
      return (json.streams || []).map(s => ({...s, source:a.name}));
    }));
    const streams = results.flatMap(r => r.status === 'fulfilled' ? r.value : []);
    const host = $('#stream-list');
    if (!streams.length) { host.innerHTML = '<div class="blank-state" style="min-height:150px"><span class="blank-icon">▶</span><h3>لا توجد مصادر متاحة</h3><p>لم تُرجع الإضافات المثبتة مصادر لهذا العنوان. تحقق من الإضافات أو جرّب لاحقاً.</p></div>'; return; }
    host.innerHTML = streams.map((s,i) => `<div class="stream-row"><div class="stream-info"><b>${escapeHtml(s.name || s.title || `مصدر ${i+1}`)}</b><small>${escapeHtml(s.source)}${s.behaviorHints?.notWebReady ? ' • قد لا يعمل في المتصفح' : ''}</small></div><button data-stream="${escapeHtml(s.url || s.externalUrl || '')}" data-title="${escapeHtml(meta.name)}">تشغيل ▶</button></div>`).join('');
  }
  function playStream(url, title) {
    if (!url) { showToast('هذا المصدر لا يوفر رابط تشغيل مباشر.'); return; }
    const parsed = new URL(url, location.href);
    if (!['http:','https:','blob:'].includes(parsed.protocol)) { showToast('نوع رابط التشغيل غير مدعوم في المتصفح.'); return; }
    const win = window.open('', '_blank'); if (!win) { showToast('اسمح بالنوافذ المنبثقة لتشغيل المصدر.'); return; }
    win.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>body{margin:0;background:#09090c;color:white;font:14px sans-serif;display:grid;place-items:center;min-height:100vh}main{width:min(100%,1000px);text-align:center}video{width:100%;max-height:85vh;background:#000}p{color:#aaa}</style><main><video controls autoplay playsinline src="${escapeHtml(parsed.href)}"></video><p>${escapeHtml(title)} — يعتمد دعم التشغيل على تنسيق المصدر والمتصفح.</p></main></html>`);
    win.document.close();
  }
  $('#catalog-search').addEventListener('input', () => renderCatalogs());
  render();
})();