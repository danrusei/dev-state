// Replay the verified checkpoints. The actual broker replicates in batches.
(() => {
  const panel = document.querySelector('.plant');
  const get = id => panel.querySelector('#' + id);
  const advance = get('advance');
  const stages = [
    [3, 3, 'Online', 'Disconnect uplink', 'Readings 1–3 reached the cloud. The sensor and dashboard both show 23°C.'],
    [7, 3, 'Offline', 'Restart edge offline', 'The edge acknowledged 4–7 on the factory network. The cloud still shows 23°C.'],
    [10, 3, 'Offline', 'Restore uplink', 'The edge reopened its log. It accepted 8–10 after restarting. The sensor reads 30°C, but seven readings are waiting.'],
    [10, 3, 'Retrying', 'Catching up…', 'The link is back. The edge retries from its checkpoint, then sends the buffered readings in batches.'],
    [10, 10, 'Online', 'Send 11 and 12', 'Readings 4–10 reached the cloud in order. The dashboard now shows 30°C.'],
    [12, 12, 'Online', 'Replay', 'All 12 readings arrived, including the seven buffered during the outage. The latest temperature is 32°C.']
  ];
  let step = 0;
  let timer;
  function show(index) {
    clearTimeout(timer);
    step = index;
    const [sent, received, link, action, summary] = stages[index];
    panel.dataset.link = link;
    get('break').style.display = link === 'Offline' ? '' : 'none';
    get('link-state').textContent = link;
    get('sent').textContent = sent;
    get('pending').textContent = sent - received;
    get('received').textContent = received;
    panel.querySelectorAll('.strip span').forEach((el, i) => {
      el.className = i < received ? 'there' : i < sent ? 'held' : 'future';
    });
    advance.textContent = action;
    advance.setAttribute('aria-disabled', String(index === 3));
    get('status').textContent = summary;
    get('flow-description').textContent = summary;
    if (index === 3) timer = setTimeout(() => show(4), 2600);
  }
  advance.onclick = () => {
    if (step !== 3) show((step + 1) % stages.length);
  };
  get('reset').onclick = () => show(0);
  show(0);
  panel.querySelector('.tools').hidden = false;
})();
