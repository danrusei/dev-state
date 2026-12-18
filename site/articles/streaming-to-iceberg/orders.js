(() => {
  const panel = document.querySelector('.journey');
  const stages = panel.querySelectorAll('.stage');
  const play = panel.querySelector('#play');
  const next = panel.querySelector('#next');
  const notes = [
    'Checkout publishes order 1042 once, with a quantity of two keyboards.',
    'Danube records the event in the reliable orders topic using the orders-value schema.',
    'Fulfillment receives and acknowledges order 1042. Its acknowledgement does not trigger export.',
    'Independently, the broker seals a log segment and uploads it to shared storage.',
    'The exporter writes typed Parquet files and commits a snapshot through the Iceberg catalog.',
    'DuckDB reads the snapshot. Order 1042 now contributes two units to the keyboard total.'
  ];
  let step = 0;
  let timer;
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = step === notes.length - 1 ? 'Replay' : 'Play';
  }
  function show(index) {
    step = index;
    stages.forEach((stage, i) => stage.classList.toggle('current', i === step));
    panel.querySelector('#counter').textContent = (step + 1) + ' / ' + notes.length;
    panel.querySelector('#explain').textContent = notes[step];
    next.disabled = step === notes.length - 1;
    if (next.disabled) pause();
  }
  play.onclick = () => {
    if (timer) return pause();
    show(next.disabled ? 0 : step + 1);
    if (!next.disabled) {
      play.textContent = 'Pause';
      timer = setInterval(() => show(step + 1), 3800);
    }
  };
  next.onclick = () => { pause(); show(step + 1); };
  panel.querySelector('#reset').onclick = () => { show(0); pause(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  show(0);
  panel.querySelector('.playback').hidden = false;
})();
