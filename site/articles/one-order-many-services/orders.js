// Show one observed allocation. Shared does not promise round-robin routing.
(() => {
  const panel = document.querySelector('.shop');
  const get = id => panel.querySelector('#' + id);
  const assignment = ['a', 'b', 'c', 'a', 'b', 'c'];
  let total, emailed, paused;

  function render(note) {
    for (const id of ['orders', 'pay', 'mail', 'a', 'b', 'c']) {
      get('row-' + id).querySelectorAll('.ticket').forEach((ticket, i) => {
        let state = 'delivered';
        if (i >= total || (assignment.includes(id) && assignment[i] !== id)) state = 'empty';
        else if (id === 'mail' && i >= emailed) state = 'pending';
        ticket.setAttribute('class', 'ticket ' + state);
      });
    }
    get('publish').disabled = total === 6;
    get('publish').textContent = total === 6 ? '6 published' : 'Publish ' + (101 + total);
    get('pause').textContent = paused ? 'Resume notifications' : 'Pause notifications';
    get('pause').disabled = total === 6 && !paused;
    const history = assignment.slice(0, total).map((id, i) => (101 + i) + ' to stock-' + id);
    get('flow-description').textContent = 'Payments received ' + total + ' orders. Notifications received ' +
      emailed + '. Shared inventory deliveries: ' + history.join(', ') + '.';
    get('status').textContent = note + (paused ? ' Waiting for notifications: ' + (total - emailed) + ' (amber).' : '');
  }

  function reset() {
    total = emailed = 2;
    paused = false;
    render('Orders 101 and 102 have arrived. Pause notifications, publish four more orders, then resume to repeat the CLI run.');
  }
  get('pause').onclick = () => {
    paused = !paused;
    const missed = total - emailed;
    if (!paused) emailed = total;
    render(paused ? 'Notifications is offline. Payments and inventory can still receive orders.' :
      'Notifications resumed on its saved subscription and caught up on ' + missed + (missed === 1 ? ' order.' : ' orders.'));
  };
  get('publish').onclick = () => {
    const worker = assignment[total++];
    if (!paused) emailed++;
    render('Order ' + (100 + total) + ' reached payments, stock-' + worker +
      (paused ? ' and the notifications backlog.' : ' and notifications.'));
  };
  get('reset').onclick = reset;
  panel.querySelector('.tools').hidden = false;
  reset();
})();
