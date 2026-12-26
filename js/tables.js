/* Search and sort for tables */
/* ---------- search and sort on payment and result tables ---------- */
const key = (t) => {
  const d = t.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/);
  if (d) return d[3] * 10000 + MON.indexOf(d[2]) * 100 + +d[1];
  const n = t.replace(/−/g, '-').replace(/[৳,\s]/g, '');
  return /^-?\d+(\.\d+)?$/.test(n) ? +n : t;
};
function enhance() {
  if (route != 'payments' && route != 'result') return;
  document.querySelectorAll('#view .card table').forEach((t) => {
    const body = t.tBodies[0],
      rows = [...body.rows].filter((r) => !r.classList.contains('sum') && r.cells.length > 1);
    if (!rows.length) return;
    const q = document.createElement('input');
    q.type = 'search';
    q.className = 'find noprint';
    q.placeholder = 'Search this table';
    q.setAttribute('aria-label', q.placeholder);
    q.oninput = () => {
      const v = q.value.trim().toLowerCase();
      rows.forEach((r) => (r.hidden = !r.textContent.toLowerCase().includes(v)));
      body.querySelectorAll('.sum').forEach((r) => (r.hidden = !!v));
    };
    t.parentNode.before(q);
    [...t.tHead.rows[0].cells].forEach((th, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = th.textContent + ' ↕';
      const name = th.textContent;
      th.dataset.en = th.firstChild?._en || name;
      th.replaceChildren(b);
      b.onclick = () => {
        const up = th.getAttribute('aria-sort') != 'ascending';
        [...t.tHead.rows[0].cells].forEach((c) => {
          c.removeAttribute('aria-sort');
          const x = c.firstChild;
          x.textContent = x.textContent.slice(0, -1) + '↕';
        });
        th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
        b.textContent = name + (up ? ' ↑' : ' ↓');
        rows.sort((x, y) => {
          const a = key(x.cells[i].textContent),
            c = key(y.cells[i].textContent);
          const r =
            typeof a == 'number' && typeof c == 'number'
              ? a - c
              : String(a).localeCompare(String(c), undefined, { numeric: true });
          return up ? r : -r;
        });
        const foot = body.querySelector('.sum');
        rows.forEach((r) => body.insertBefore(r, foot));
      };
    });
  });
}
