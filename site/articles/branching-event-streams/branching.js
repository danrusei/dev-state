// The illustration models two independent appends. Moving the cut starts a new run.
(() => {
  const byId = id => document.getElementById(id);
  const cut = byId('cut');
  const live = [101, 102, 103, 104, 105];
  const tests = [];

  function append(group, id, index, y) {
    const node = byId('orders').firstElementChild.cloneNode(true);
    node.setAttribute('transform', 'translate(' + (44 + index * 92) + ' ' + y + ')');
    node.querySelector('text').textContent = id;
    node.classList.add('new');
    byId(group).append(node);
  }

  function describe() {
    const n = Number(cut.value) + 1;
    const experiment = live.slice(0, n).concat(tests);
    const summary = 'Production: ' + live.join(', ') + '. Experiment: ' + experiment.join(', ') + '.';
    byId('result').textContent = summary;
    byId('stream-desc').textContent = summary;
    byId('publish').disabled = live.length >= 7;
    byId('test').disabled = tests.length >= 2;
  }

  function branch() {
    live.length = 5;
    tests.length = 0;
    byId('extra').replaceChildren();
    byId('orders').querySelectorAll('.new').forEach(node => node.remove());
    const x = 44 + Number(cut.value) * 92;
    byId('offset').value = cut.value;
    byId('point').setAttribute('cx', x);
    byId('split').setAttribute('d', 'M' + x + ' 70c0 46 46 46 46 88H612m-9 -7 9 7-9 7');
    describe();
  }

  byId('publish').onclick = () => {
    const id = 101 + live.length;
    append('orders', id, live.length, 70);
    live.push(id);
    describe();
  };
  byId('test').onclick = () => {
    const id = 900 + tests.length;
    append('extra', id, Number(cut.value) + 1 + tests.length, 158);
    tests.push(id);
    describe();
  };
  cut.oninput = branch;
  byId('reset').onclick = () => {
    cut.value = 2;
    branch();
  };
  branch();
  document.querySelectorAll('.story [hidden]').forEach(el => el.hidden = false);
})();
