// Theme toggle, home IPO board (tabs + grid/table) and GMP report filters/sorting
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

  document.getElementById('themeBtn')?.addEventListener('click', () => {
    const d = document.documentElement;
    const next = d.dataset.theme === 'dark' ? 'light' : 'dark';
    d.dataset.theme = next;
    store.set('theme', next);
  });

  const board = document.getElementById('board');
  if (board) {
    let cat = 'all';
    const apply = () => $$('tr[data-cat], a[data-cat]', board).forEach((el) => { el.hidden = cat !== 'all' && el.dataset.cat !== cat; });
    $$('.pills button', board).forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.cat;
      $$('.pills button', board).forEach((x) => x.classList.toggle('on', x === b));
      apply();
    }));
    const setView = (v) => {
      $$('[data-view]', board).forEach((x) => x.classList.toggle('on', x.dataset.view === v));
      $$('[data-pane]', board).forEach((p) => (p.hidden = p.dataset.pane !== v));
      store.set('boardView', v);
    };
    $$('[data-view]', board).forEach((b) => b.addEventListener('click', () => { board.classList.add('switched'); setView(b.dataset.view); }));
    setView(store.get('boardView') || 'table');
  }

  const rep = document.getElementById('gmpReport');
  if (rep) {
    const tbody = rep.querySelector('tbody');
    const rows = $$('tr[data-name]', tbody);
    const q = rep.querySelector('[data-q]');
    const boxes = $$('[data-f]', rep);
    const apply = () => {
      const on = Object.fromEntries(boxes.map((b) => [b.dataset.f, b.checked]));
      const statuses = ['open', 'closed', 'upcoming', 'listed'].filter((s) => on[s]);
      const term = (q.value || '').trim().toLowerCase();
      let n = 0;
      rows.forEach((r) => {
        const d = r.dataset;
        let ok = !term || d.name.includes(term);
        if (on.active && (d.gmp === '' || Number(d.gmp) === 0)) ok = false;
        if (on.mainboard !== on.sme) ok = ok && d.cat === (on.sme ? 'sme' : 'mainboard');
        if (statuses.length || on.ct) ok = ok && (statuses.includes(d.status) || (on.ct && d.ct === '1'));
        r.hidden = !ok;
        if (ok) n++;
      });
      rep.querySelector('[data-count]').textContent = n;
    };
    boxes.forEach((b) => b.addEventListener('change', apply));
    q.addEventListener('input', apply);
    rep.querySelector('[data-clear]').addEventListener('click', () => { boxes.forEach((b) => (b.checked = false)); q.value = ''; apply(); });

    let sortKey = null; let asc = true;
    $$('th[data-sort]', rep).forEach((th) => th.addEventListener('click', () => {
      const k = th.dataset.sort;
      asc = sortKey === k ? !asc : k === 'name';
      sortKey = k;
      $$('th[data-sort]', rep).forEach((x) => x.classList.toggle('sorted', x === th));
      const val = (r) => { const v = r.dataset[k]; return ['gmp', 'rating', 'price', 'size'].includes(k) ? (v === '' ? -Infinity : Number(v)) : v; };
      rows.sort((a, b) => { const x = val(a); const y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1); }).forEach((r) => tbody.appendChild(r));
    }));
  }
})();
