(() => {
  const asset = new URL('missing-feed.html',document.currentScript.src);
  const board = document.querySelector('.market-board');
  const frame = board.querySelector('iframe');
  const status = board.querySelector('.quote-loading');
  const reload = board.querySelector('.quote-reload');
  const rate = document.querySelector('.yield-line');
  let timeout, requestId = 0;

  // Only use sizing messages from our own sandbox. The quote data stays with the provider.
  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow || e.origin !== 'null') return;
    const h = e.data?.marketHeight;
    if (!Number.isInteger(h) || h < 32 || h > 1500) return;
    frame.style.setProperty('--quote-height',h+'px');
    clearTimeout(timeout);
    status.textContent = '';
    frame.classList.add('ready');
  });

  async function loadYield() {
    const id = ++requestId;
    const value = rate.querySelector('.yield-value');
    const note = rate.querySelector('small');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 11000);
    try {
      const response = await fetch(new URL('missing-yield',asset),{signal:ctrl.signal});
      if (!response.ok) throw Error();
      const [latest, prior] = await response.json();
      if (!latest || !Number.isFinite(latest.yieldPct) || !Number.isFinite(Date.parse(latest.date))) throw Error();
      if (id !== requestId) return;
      const fmt = day => new Date(day).toLocaleDateString('en-AU',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
      let text = (Date.now()-Date.parse(latest.date)>5*86400000?'Older observation · ':'')+fmt(latest.date);
      if (prior && Number.isFinite(prior.yieldPct) && prior.date < latest.date) {
        const bp = Math.round((latest.yieldPct-prior.yieldPct)*100);
        text += ' · ' + (bp ? (bp>0?'+':'')+bp+' basis point'+(Math.abs(bp)===1?'':'s') : 'Unchanged') + ' since '+fmt(prior.date);
      }
      value.textContent = latest.yieldPct.toFixed(2)+'%';
      note.textContent = text;
    } catch {
      if (id !== requestId) return;
      if (!value.textContent) note.textContent = 'Yield unavailable. Check the Treasury link.';
      else if (!note.textContent.includes('Refresh failed')) note.textContent += ' · Refresh failed';
    } finally { clearTimeout(timer); }
  }

  function refresh() {
    clearTimeout(timeout);
    status.textContent = 'Loading index levels…';
    frame.classList.remove('ready');
    frame.src = asset.href;
    timeout = setTimeout(() => {
      status.textContent = 'Quotes are slow to load. Try again or open a chart below.';
    }, 12000);
    if (rate) loadYield();
  }
  reload.hidden = false;
  reload.addEventListener('click',refresh);
  window.addEventListener('pageshow',e=>{ if(e.persisted) refresh(); });
  refresh();
})();