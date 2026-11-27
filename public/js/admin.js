(() => {
  const csrf = document.querySelector('meta[name=csrf]')?.content || '';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const post = (url, body) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'x-csrf-token': csrf },
    body: JSON.stringify(body || {}),
  });

  function toast(msg, type = 'ok') {
    $$('.toast').forEach((t) => t.remove());
    const t = document.createElement('div');
    t.className = 'toast ' + type; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 6000);
  }
  $$('.toast').forEach((t) => setTimeout(() => t.remove(), 5000));

  // Dropdown menus
  document.addEventListener('click', (e) => {
    $$('.create.open').forEach((m) => { if (!m.contains(e.target)) m.classList.remove('open'); });
  });

  // Sync IPOs from NSE/BSE
  $$('[data-sync]').forEach((b) => b.addEventListener('click', async () => {
    const label = b.textContent; b.disabled = true; b.textContent = 'Syncing…';
    try {
      const r = await post('/admin/ipos/sync');
      const d = await r.json();
      toast(d.message || 'Done', d.ok ? 'ok' : 'error');
      setTimeout(() => location.reload(), 1600);
    } catch (e) { toast('Sync failed: ' + e.message, 'error'); }
    b.disabled = false; b.textContent = label;
  }));

  // Bulk selection
  const all = $('[data-all]');
  const bar = $('#bulkbar');
  const update = () => {
    const n = $$('input[name=ids]:checked').length;
    if (bar) { bar.classList.toggle('show', n > 0); $('#selCount').textContent = `${n} selected`; }
  };
  all?.addEventListener('change', () => { $$('input[name=ids]').forEach((c) => (c.checked = all.checked)); update(); });
  $$('input[name=ids]').forEach((c) => c.addEventListener('change', update));

  // Inline GMP / subscription edit
  $$('[data-quick]').forEach((inp) => {
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    inp.addEventListener('change', async () => {
      const r = await post(`/admin/ipos/${inp.dataset.quick}/quick`, { [inp.dataset.field]: inp.value });
      if (r.ok) { inp.classList.add('saved'); setTimeout(() => inp.classList.remove('saved'), 1200); toast('Saved'); }
      else toast('Could not save', 'error');
    });
  });

  // Status mode toggle
  const mode = $('[data-toggle-status]');
  if (mode) { const f = () => ($('#statusField').style.display = mode.value === 'manual' ? '' : 'none'); mode.addEventListener('change', f); f(); }

  // Uploads (logo / cover)
  async function upload(file) {
    const fd = new FormData(); fd.append('_csrf', csrf); fd.append('files', file);
    const r = await fetch('/admin/media/upload', { method: 'POST', body: fd, headers: { Accept: 'application/json', 'x-csrf-token': csrf } });
    if (!r.ok) throw new Error('Upload failed');
    const d = await r.json();
    if (!d.urls?.length) throw new Error('File type not allowed');
    return d.urls[0];
  }
  const setPreview = (inp) => {
    const box = inp.closest('.card')?.querySelector(inp.dataset.preview);
    if (box) box.innerHTML = inp.value ? `<img src="${inp.value.replace(/"/g, '&quot;')}" alt="">` : '<span class="muted">No image</span>';
  };
  $$('[data-preview]').forEach((inp) => inp.addEventListener('change', () => setPreview(inp)));
  $$('[data-upload-to]').forEach((f) => f.addEventListener('change', async () => {
    if (!f.files[0]) return;
    try {
      const url = await upload(f.files[0]);
      const target = $(`[name="${f.dataset.uploadTo}"]`);
      target.value = url; setPreview(target); toast('Uploaded');
    } catch (e) { toast(e.message, 'error'); }
  }));

  // Rich text editors (Quill) with an HTML source toggle
  if (window.Quill) {
    $$('.editor[data-for]').forEach((el) => {
      const ta = $(`textarea[name="${el.dataset.for}"]`);
      const q = new Quill(el, {
        theme: 'snow',
        modules: {
          toolbar: {
            container: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline', 'link'], [{ list: 'ordered' }, { list: 'bullet' }], ['blockquote', 'image', 'clean']],
            handlers: {
              image() {
                const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
                inp.onchange = async () => {
                  try { const url = await upload(inp.files[0]); const r = q.getSelection(true); q.insertEmbed(r.index, 'image', url); } catch (e) { toast(e.message, 'error'); }
                };
                inp.click();
              },
            },
          },
        },
      });
      q.root.innerHTML = ta.value || ''; // set without focusing (dangerouslyPasteHTML scrolls the page)
      q.history.clear();
      el._quill = q;
      // HTML mode lets you paste tables or embed code that Quill would strip
      const tog = document.createElement('button');
      tog.type = 'button'; tog.className = 'btn-text html-toggle'; tog.textContent = '</> Edit HTML';
      const src = document.createElement('textarea'); src.className = 'html-src'; src.hidden = true;
      el.parentNode.insertBefore(tog, el.previousElementSibling);
      el.after(src);
      el._html = () => (src.hidden ? q.root.innerHTML : src.value);
      // Keep raw HTML when the stored content has markup Quill can't represent (tables etc.)
      if (/<(table|iframe|script|div|figure)/i.test(ta.value)) { src.value = ta.value; src.hidden = false; el.previousElementSibling.style.display = 'none'; el.style.display = 'none'; tog.textContent = 'Visual editor'; }
      tog.addEventListener('click', () => {
        const toolbar = el.previousElementSibling;
        if (src.hidden) { src.value = q.root.innerHTML; src.hidden = false; el.style.display = toolbar.style.display = 'none'; tog.textContent = 'Visual editor'; }
        else { q.clipboard.dangerouslyPasteHTML(src.value); src.hidden = true; el.style.display = toolbar.style.display = ''; tog.textContent = '</> Edit HTML'; }
      });
    });
    $$('[data-editor-form]').forEach((form) => form.addEventListener('submit', () => {
      $$('.editor[data-for]', form).forEach((el) => {
        const html = el._html();
        $(`textarea[name="${el.dataset.for}"]`, form).value = html === '<p><br></p>' ? '' : html;
      });
    }));
  }

  // API tests
  $$('[data-test]').forEach((b) => b.addEventListener('click', async () => {
    const out = $('#testOut');
    out.textContent = 'Running…';
    const r = await post('/admin/api/test', { what: b.dataset.test, id: b.dataset.id, symbol: $('#testSymbol')?.value });
    const d = await r.json();
    out.textContent = (d.ok ? `✔ OK in ${d.ms} ms\n\n` + JSON.stringify(d.sample, null, 2) : `✖ Failed in ${d.ms} ms\n\n${d.error}`);
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));

  // Copy URL
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const url = location.origin + b.dataset.copy;
    try { await navigator.clipboard.writeText(url); toast('URL copied'); } catch { prompt('Copy this URL', url); }
  }));

  // Drag & drop upload
  const dz = $('#dropForm');
  if (dz) {
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', async (e) => {
      const files = [...e.dataTransfer.files];
      let n = 0;
      for (const f of files) { try { await upload(f); n++; } catch { /* skip */ } }
      toast(`Uploaded ${n} of ${files.length}`); setTimeout(() => location.reload(), 800);
    });
  }

  // Watchlist drag-to-reorder
  const tbody = $('#watchTable tbody');
  if (tbody) {
    let dragging;
    tbody.addEventListener('dragstart', (e) => { dragging = e.target.closest('tr'); dragging?.classList.add('dragging'); });
    tbody.addEventListener('dragover', (e) => {
      e.preventDefault();
      const over = e.target.closest('tr');
      if (!dragging || !over || over === dragging) return;
      const after = e.clientY > over.getBoundingClientRect().top + over.offsetHeight / 2;
      over.parentNode.insertBefore(dragging, after ? over.nextSibling : over);
    });
    tbody.addEventListener('dragend', async () => {
      dragging?.classList.remove('dragging'); dragging = null;
      await post('/admin/stocks/order', { order: $$('tr[data-id]', tbody).map((t) => t.dataset.id) });
      toast('Order saved');
    });
  }
})();
