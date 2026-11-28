// GMP alert bell and browser notification opt-in
(() => {
  const btn = document.getElementById('bellBtn');
  const panel = document.getElementById('bellPanel');
  if (!btn || !panel) return;
  const badge = document.getElementById('bellBadge');
  const list = document.getElementById('bellList');
  const pushBtn = document.getElementById('pushBtn');
  const note = document.getElementById('pushNote');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  let cfg = {};
  let alerts = [];
  let firstLoad = true;

  const ago = (t) => {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(t.replace(' ', 'T') + 'Z')) / 60e3));
    return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} d ago`;
  };
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; x.textContent = text; return x; };

  function render() {
    const seen = Number(store.get('alertSeen') || 0);
    const unread = alerts.filter((a) => a.id > seen).length;
    badge.hidden = !unread;
    badge.textContent = unread > 9 ? '9+' : unread;
    btn.setAttribute('aria-label', unread ? `GMP alerts, ${unread} new` : 'GMP alerts');
    list.replaceChildren(...(alerts.length ? alerts.map((a) => {
      const link = el('a', a.id > seen ? 'bell-item new' : 'bell-item', '');
      link.href = a.url;
      link.append(el('b', '', a.title), el('span', '', a.body), el('small', '', ago(a.created_at)));
      return link;
    }) : [el('p', 'bell-empty', 'No GMP alerts yet. New GMP changes will show here.')]));
  }

  async function load() {
    try {
      const r = await fetch('/api/alerts', { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      alerts = d.alerts; cfg = d;
      render();
      if (firstLoad) { firstLoad = false; setupPush(); }
    } catch { /* try again on the next poll */ }
  }

  const toBytes = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const post = async (url, body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Something went wrong. Please try again.');
  };
  const supported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const current = async () => (await navigator.serviceWorker.getRegistration('/'))?.pushManager.getSubscription();

  async function setupPush() {
    if (!cfg.push) return;
    if (!supported()) {
      const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
      note.textContent = !window.isSecureContext ? 'Browser notifications will work once this site uses HTTPS.'
        : iphone ? 'On iPhone: tap Share, then Add to Home Screen. Open the site from there to turn on notifications.'
          : 'This browser does not support notifications.';
      return;
    }
    const sub = await current();
    // Save it again in case the server's copy was lost
    if (sub && Notification.permission === 'granted') post('/api/alerts/subscribe', { subscription: sub }).catch(() => {});
    showState(!!sub);
  }
  function showState(isOn) {
    pushBtn.hidden = false;
    pushBtn.disabled = false;
    pushBtn.dataset.on = isOn ? '1' : '';
    pushBtn.textContent = isOn ? 'Turn off notifications' : '🔔 Get GMP notifications';
    note.textContent = isOn ? 'Notifications are on for this browser.' : '';
    if (!isOn && Notification.permission === 'denied') {
      pushBtn.hidden = true;
      note.textContent = 'Notifications are blocked. Allow them for this site in your browser settings, then reload.';
    }
  }

  pushBtn.addEventListener('click', async () => {
    pushBtn.disabled = true;
    try {
      if (pushBtn.dataset.on) {
        const sub = await current();
        if (sub) { await post('/api/alerts/unsubscribe', { endpoint: sub.endpoint }); await sub.unsubscribe(); }
        return showState(false);
      }
      if (await Notification.requestPermission() !== 'granted') return showState(false);
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(cfg.key) });
      try { await post('/api/alerts/subscribe', { subscription: sub }); } catch (e) { await sub.unsubscribe(); throw e; }
      showState(true);
    } catch (e) {
      pushBtn.disabled = false;
      note.textContent = e.message || 'Could not change notifications.';
    }
  });

  const toggle = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) return;
    if (alerts[0]) store.set('alertSeen', alerts[0].id); // keep "new" highlights until the panel closes
    render();
  };
  btn.addEventListener('click', () => toggle(panel.hidden));
  document.addEventListener('click', (e) => { if (!panel.hidden && !e.target.closest('.bell')) toggle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); btn.focus(); } });
  window.addEventListener('pagehide', () => { if (!panel.hidden && alerts[0]) store.set('alertSeen', alerts[0].id); });

  load();
  setInterval(() => { if (!document.hidden) load(); }, 60e3);
})();
