(() => {
  const fmt = (n, d = 2) => (n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: d }));
  const sign = (n) => (n >= 0 ? '+' : '');
  const cls = (n) => (n >= 0 ? 'up' : 'down');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function marketOpen() {
    const d = new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60e3); // IST
    const m = d.getHours() * 60 + d.getMinutes();
    return d.getDay() >= 1 && d.getDay() <= 5 && m >= 555 && m <= 930;
  }

  function setCell(el, text, change) {
    if (!el || el.textContent === text) return;
    const old = parseFloat(el.textContent.replace(/[^\d.-]/g, ''));
    const now = parseFloat(text.replace(/[^\d.-]/g, ''));
    el.textContent = text;
    if (!isNaN(old) && !isNaN(now) && old !== now) {
      el.classList.remove('flash-up', 'flash-down'); void el.offsetWidth;
      el.classList.add(now > old ? 'flash-up' : 'flash-down');
    }
    if (change !== undefined) { el.classList.remove('up', 'down'); el.classList.add(cls(change)); }
  }

  function render(d) {
    const st = document.getElementById('mktStatus');
    if (st) { const open = marketOpen(); st.textContent = open ? 'Market open' : 'Market closed'; st.classList.toggle('live', open); }
    const t = document.getElementById('tickerItems');
    const items = [...d.indices, ...d.stocks];
    if (t && items.length) {
      t.innerHTML = items.map((q) => `<a href="/stocks/${encodeURIComponent(q.symbol)}">${esc(q.symbol)} <b>${fmt(q.price)}</b> <span class="${cls(q.change)}">${sign(q.change)}${fmt(q.pchange)}%</span></a>`).join('');
    }
    const bySym = Object.fromEntries(items.map((q) => [q.symbol, q]));
    document.querySelectorAll('[data-sym]').forEach((row) => {
      const q = bySym[row.dataset.sym]; if (!q) return;
      setCell(row.querySelector('.price'), fmt(q.price));
      const chg = row.querySelector('.chg');
      if (chg) {
        const inIdx = row.classList.contains('idx');
        const isPct = chg.textContent.trim().endsWith('%') && !inIdx;
        setCell(chg, isPct ? `${sign(q.pchange)}${fmt(q.pchange)}%` : inIdx ? `${sign(q.change)}${fmt(q.change)} (${fmt(q.pchange)}%)` : `${sign(q.change)}${fmt(q.change)}`, q.change);
      }
      const p = row.querySelector('.pchg'); if (p) setCell(p, `${fmt(q.pchange)}%`, q.change);
    });
    const sp = document.querySelector('.stock-head');
    if (sp && bySym[sp.dataset.sym]) {
      const q = bySym[sp.dataset.sym];
      setCell(document.getElementById('spPrice'), fmt(q.price));
      setCell(document.getElementById('spChg'), `${sign(q.change)}${fmt(q.change)} (${fmt(q.pchange)}%)`, q.change);
    }
    const side = document.querySelector('#sideIndices tbody');
    if (side && d.indices.length && side.querySelector('.empty')) {
      side.innerHTML = d.indices.map((q) => `<tr data-sym="${esc(q.symbol)}"><td><a href="/stocks/${encodeURIComponent(q.symbol)}">${esc(q.symbol)}</a></td><td class="r price">${fmt(q.price)}</td><td class="r chg ${cls(q.change)}">${sign(q.pchange)}${fmt(q.pchange)}%</td></tr>`).join('');
    }
    const lu = document.getElementById('lastUpd');
    if (lu && d.updated) lu.textContent = 'Last updated ' + new Date(d.updated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  async function poll() {
    try { const r = await fetch('/api/market', { cache: 'no-store' }); if (r.ok) render(await r.json()); } catch { /* offline */ }
    setTimeout(poll, marketOpen() ? 15000 : 120000);
  }
  poll();

  // Simple SVG line chart for /stocks/:symbol
  const chartEl = document.getElementById('chart');
  if (chartEl) {
    const draw = async (range) => {
      chartEl.innerHTML = '<span class="muted">Loading chart…</span>';
      try {
        const r = await fetch(`/api/chart/${encodeURIComponent(chartEl.dataset.symbol)}?range=${range}`);
        const d = await r.json();
        if (!r.ok || !d.points?.length) throw new Error(d.error || 'No data');
        const W = 1000, H = 300, P = 8;
        const ys = d.points.map((p) => p[1]);
        const base = range === '1d' && d.prev_close ? d.prev_close : ys[0];
        const min = Math.min(...ys, base), max = Math.max(...ys, base);
        const x = (i) => P + (i / (d.points.length - 1 || 1)) * (W - 2 * P);
        const y = (v) => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P);
        const line = d.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
        const up = ys[ys.length - 1] >= base;
        const col = up ? '#15803d' : '#dc2626';
        const t0 = new Date(d.points[0][0]), t1 = new Date(d.points[d.points.length - 1][0]);
        const lbl = (t) => (range === '1d' ? t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
        chartEl.innerHTML = `<svg viewBox="0 0 ${W} ${H + 22}" preserveAspectRatio="none" role="img" aria-label="Price chart">
          <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".18"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
          <line x1="${P}" x2="${W - P}" y1="${y(base)}" y2="${y(base)}" stroke="#94a3b8" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
          <path d="${line}L${x(d.points.length - 1)},${H - P}L${x(0)},${H - P}Z" fill="url(#g)"/>
          <path d="${line}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/>
          <text x="${P}" y="${H + 18}" font-size="13" fill="#64748b">${lbl(t0)}</text>
          <text x="${W - P}" y="${H + 18}" font-size="13" fill="#64748b" text-anchor="end">${lbl(t1)}</text>
          <text x="${W - P}" y="16" font-size="13" fill="#64748b" text-anchor="end">H ${fmt(max)} · L ${fmt(min)}</text>
        </svg>`;
      } catch (e) {
        chartEl.innerHTML = `<span class="muted">Chart unavailable (${esc(e.message)})</span>`;
      }
    };
    document.querySelectorAll('#ranges a').forEach((a) => a.addEventListener('click', () => {
      document.querySelectorAll('#ranges a').forEach((b) => b.classList.toggle('on', b === a));
      draw(a.dataset.r);
    }));
    draw('1d');
  }
})();
