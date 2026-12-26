/* Saved state and calculations */
/* ---------- state (kept in this browser) ---------- */
function initial() {
  const pays = [
    { s: 0, date: '14/11/2022', no: 'DEMO-0001', amt: 12500 },
    { s: 0, date: '06/02/2023', no: 'DEMO-0002', amt: 8900 },
    { s: 0, date: '20/02/2023', no: 'DEMO-0003', amt: 6600 },
    { s: 0, date: '02/05/2023', no: 'DEMO-0004', amt: 6700 },
    { s: 1, date: '07/06/2023', no: 'DEMO-0005', amt: 6700 },
    { s: 1, date: '06/07/2023', no: 'DEMO-0006', amt: 5000 },
    { s: 1, date: '27/08/2023', no: 'DEMO-0007', amt: 5000 },
    { s: 2, date: '10/10/2023', no: 'DEMO-0008', amt: 12950 },
    { s: 2, date: '09/12/2023', no: 'DEMO-0009', amt: 5600 },
    { s: 3, date: '30/01/2024', no: 'DEMO-0010', amt: 8500 },
    { s: 3, date: '27/02/2024', no: 'DEMO-0011', amt: 6300 },
    { s: 3, date: '02/05/2024', no: 'DEMO-0012', amt: 6350 },
    { s: 4, date: '02/06/2024', no: 'DEMO-0013', amt: 8500 },
    { s: 4, date: '04/07/2024', no: 'DEMO-0014', amt: 6340 },
    { s: 4, date: '02/10/2024', no: 'DEMO-0015', amt: 11000 },
    { s: 5, date: '04/12/2024', no: 'DEMO-0016', amt: 6500 },
    { s: 5, date: '09/01/2025', no: 'DEMO-0017', amt: 5920 },
    { s: 6, date: '13/02/2025', no: 'DEMO-0018', amt: 7200 },
    { s: 6, date: '12/04/2025', no: 'DEMO-0019', amt: 13100 },
    { s: 7, date: '10/07/2025', no: 'DEMO-0020', amt: 7700 },
    { s: 7, date: '12/08/2025', no: 'DEMO-0021', amt: 6800 },
    { s: 7, date: '15/09/2025', no: 'DEMO-0022', amt: 4900 },
    { s: 8, date: '13/10/2025', no: 'DEMO-0023', amt: 8000 },
    { s: 8, date: '14/12/2025', no: 'DEMO-0024', amt: 3500 },
    { s: 8, date: '05/01/2026', no: 'DEMO-0025', amt: 4300 },
    { s: 9, date: '03/03/2026', no: 'DEMO-0026', amt: 6000 },
    { s: 9, date: '07/05/2026', no: 'DEMO-0027', amt: 8900 },
    { s: 10, date: '12/08/2026', no: 'DEMO-0028', amt: 6000 },
    { s: 10, date: '05/09/2026', no: 'DEMO-0029', amt: 7100 },
    { s: 11, date: '13/12/2026', no: 'DEMO-0030', amt: 5630 },
  ];
  return {
    pays,
    reg: null,
    ter: {},
    cred: [],
    read: false,
    pw: 'demo123',
    dark: false,
    prof: {
      name: 'Ayaan Rahman',
      email: 'ayaan.demo@example.com',
      phone: '01XXX-XXXXXX',
      address: 'Sample Road, Dhaka',
      photo: '',
    },
  };
}
let KEY = 'aurora-demo-v3';
let SID = 'DEMO-2023-001'; // replaced by the signed-in student's ID in online mode
let S = initial();
try {
  const v = JSON.parse(localStorage.getItem(KEY));
  if (v && v.pays && v.prof) S = v;
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    toast('Could not save in this browser. Changes last until you close the page.');
  }
};
function toast(m) {
  const t = $('#toast');
  t.textContent = tr(m);
  t.style.opacity = 1;
  clearTimeout(t._t);
  t._t = setTimeout(() => (t.style.opacity = 0), 2800);
}

const semCount = () => (S.reg ? 13 : 12);
const courses = (i) => (i == 12 ? (S.reg ? S.reg.courses : []) : PLAN[i]);
const ledger = () =>
  Array.from({ length: semCount() }, (_, i) => {
    const f = fee(
        i,
        sum(courses(i), (c) => c.cr),
      ),
      paid = sum(
        S.pays.filter((p) => p.s == i),
        (p) => p.amt,
      );
    return { i, name: SEM[i], ...f, paid, due: f.total - paid };
  });
const totalDue = () => sum(ledger(), (l) => l.due);
const NOTES = [
  ['Spring 2027 registration closes on 26/12/2026', 'registration'],
  ['Fall 2026 final exams: 17–26 December', 'clearance'],
  ['Fall 2026 payments are cleared', 'payments'],
  ['Summer 2026 results are published', 'result'],
];

/* ---------- helpers ---------- */
const empty = (m) => `<div class="empty"><i>${ic('inbox')}</i>${m}</div>`;
const table = (head, rows, num = [], foot) =>
  `<div class="scroll"><table><thead><tr>${head.map((h, i) => `<th class="${num.includes(i) ? 'n' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map((r) => `<tr>${r.map((c, i) => `<td class="${num.includes(i) ? 'n' : ''}">${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}">${empty('Nothing here yet')}</td></tr>`}${foot ? `<tr class="sum">${foot.map((c, i) => `<td class="${num.includes(i) ? 'n' : ''}">${c}</td>`).join('')}</tr>` : ''}</tbody></table></div>`;
const card = (t, body, right = '') =>
  `<section class="card">${t ? `<div class="head"><h3>${t}</h3>${right}</div>` : ''}${body}</section>`;
const kv = (o) =>
  `<div class="kv">${Object.entries(o)
    .map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`)
    .join('')}</div>`;
const stat = (v, l) => `<div class="card stat"><b>${v}</b><span>${l}</span></div>`;
let tab = {};
const tabs = (id, names) => {
  tab[id] ??= 0;
  return `<div class="tabs noprint">${names.map((n, i) => `<button class="${tab[id] == i ? 'on' : ''}" data-tab="${id}" data-n="${i}">${n}</button>`).join('')}</div>`;
};
const opts = (a, sel) =>
  a
    .map(
      ([v, l]) =>
        `<option value="${v}" ${String(v) === String(sel) ? 'selected' : ''}>${l}</option>`,
    )
    .join('');
const printBtn = `<button class="btn ghost noprint" data-act="pdf">Download PDF</button>`;
let pick = { res: 10, clr: 11, exam: 'Final', slip: false, q: '', paysem: '' };

const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  TIMES = ['09:00–10:30', '10:40–12:10', '12:20–13:50', '14:30–16:00'];
const routine = (list) =>
  list.length
    ? table(
        ['Time', ...DAYS],
        TIMES.map((t, r) => [
          t,
          ...DAYS.map((d, c) => {
            const x = list.filter(
              (_, j) => j % 4 == r && ((j * 2) % 6 == c || (j * 2 + 3) % 6 == c),
            );
            return x.length
              ? x
                  .map((y) => `<b>${y.code}</b><br><small>Room ${301 + list.indexOf(y)}</small>`)
                  .join('<br>')
              : '—';
          }),
        ]),
      )
    : empty('No classes yet. Register courses to see your routine.');
