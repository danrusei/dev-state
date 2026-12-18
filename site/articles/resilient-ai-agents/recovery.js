// Replay the two observed runs locally. No broker or API calls in the browser.
(() => {
  const panel = document.querySelector('.lab');
  const crash = panel.querySelector('#crash');
  const reset = panel.querySelector('#reset');

  function render(failed) {
    panel.querySelector('#waiting').style.display = failed ? 'none' : '';
    panel.querySelector('#paths').style.display = failed ? '' : 'none';
    panel.querySelector('#phase').textContent = failed ? 'Crashed at 73' : '73 complete';
    panel.querySelector('#status').textContent = failed
      ? 'Danube redelivered the batch to worker B. Starting over took 73 + 100 analyses. Resuming took 73 + 27. Both reports were identical.'
      : 'Crash worker A to compare the two recovery paths. Totals include both workers.';
    panel.querySelector('#trace-desc').textContent = failed
      ? 'Worker B analyzes all 100 documents without a checkpoint or just 74 through 100 after restoring the saved results.'
      : 'Worker A has analyzed 73 of the 100 documents.';
    crash.disabled = failed;
    reset.disabled = !failed;
  }
  crash.onclick = () => { render(true); reset.focus({preventScroll:true}); };
  reset.onclick = () => { render(false); crash.focus({preventScroll:true}); };
  panel.querySelector('.controls').hidden = false;
  render(false);
})();
