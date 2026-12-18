// A replay of the example's observed deliveries, without a remote broker.
(() => {
  const panel = document.querySelector('.trace');
  const get = id => panel.querySelector('#' + id);
  const stages = [
    ['Run three jobs', 0, 'An ACK confirms success. A NACK reports failure. Run the jobs to see which ones Danube retries.'],
    ['First retry', 1, '101 succeeds. The index is unavailable for 102. The parser rejects the pipe in 103. Both failures are eligible for retry.'],
    ['Retry 103 again', 2, 'The index recovered. 102 succeeds without any change to the message. The parser still rejects 103.'],
    ['Apply DLQ policy', 2, '103 has failed three times. The initial delivery and two retries have used its entire retry budget.'],
    ['Inspect DLQ', 2, 'Danube stores 103 at offset 0 in the dead-letter topic. Automatic retries for this record have stopped.'],
    ['Fix parser', 2, 'The failure reason and payload point to the pipe character. The original parser only accepts commas.'],
    ['Replay one record', 2, 'The replacement worker accepts both delimiters. It is listening on indexers. Replay just DLQ offset 0.'],
    ['Run again', 3, '103 succeeds at source offset 3. The audit reader sees four records for three jobs. The DLQ entry remains available.']
  ];
  let step = 0;
  function show(index) {
    step = index;
    const [label, done, summary] = stages[index];
    panel.querySelectorAll('.event').forEach(el => {
      el.style.display = Number(el.dataset.step) <= step ? '' : 'none';
    });
    get('advance').textContent = label;
    get('reset').disabled = index === 0;
    get('count').textContent = done + ' of 3 indexed';
    get('status').textContent = summary;
    get('inspection').hidden = step < 5;
    get('trace-description').textContent = summary;
  }
  get('advance').onclick = () => show((step + 1) % stages.length);
  get('reset').onclick = () => { show(0); get('advance').focus({preventScroll:true}); };
  panel.querySelector('.tools').hidden = false;
  show(0);
})();
