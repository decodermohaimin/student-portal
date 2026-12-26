/* Notice board, calendar and CGPA calculator */
/* ---------- notice board ---------- */
const BOARD = [
  [
    '24/12/2026',
    'Registration',
    'Spring 2027 registration closes on 26 December',
    'Submit your courses and get advisor approval before the last date.',
  ],
  [
    '20/12/2026',
    'Exam',
    'Fall 2026 final examinations are running',
    'Bring your clearance slip to every exam.',
  ],
  [
    '15/12/2026',
    'Payment',
    'Third instalment date for Fall 2026',
    'Check the payment page to see your current dues.',
  ],
  [
    '10/12/2026',
    'Academic',
    'Spring 2027 classes start on 9 January',
    'The class routine appears after registration.',
  ],
  [
    '25/11/2026',
    'Academic',
    'Teacher evaluation is open',
    'Fill up the TER form for each registered course.',
  ],
];
const isNew = (d) => {
  const [a, b, c] = d.split('/'),
    n = new Date(),
    age = (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(c, b - 1, a)) / 864e5;
  return age >= 0 && age <= 7;
};
function noticeView() {
  const cats = ['All', 'Registration', 'Exam', 'Payment', 'Academic'];
  const t = tabs('nb', cats);
  const list = BOARD.filter((n) => !tab.nb || n[1] == cats[tab.nb]);
  return (
    t +
    (list.length
      ? list
          .map(([d, c, h, x]) =>
            card(
              '',
              `<div class="row"><span><span class="tag">${c}</span> ${isNew(d) ? '<span class="tag bad">New</span>' : ''}</span><small>${d}</small></div><h3 style="margin:10px 0 4px">${h}</h3><p>${x}</p>`,
            ),
          )
          .join('')
      : empty('No notices in this category'))
  );
}

/* ---------- academic calendar ---------- */
const FULL =
  'January February March April May June July August September October November December'.split(
    ' ',
  );
let calAt = null;
const kind = (i) =>
  i < 2
    ? ['Registration', '']
    : i >= 4 && i <= 6
      ? ['Payment', 'warn']
      : i >= 10 && i <= 13
        ? ['Exam', 'bad']
        : ['Class', 'ok'];
const events = () =>
  SCHED.flatMap((s) =>
    DATES[s].map((d, i) => ({ d, s, name: DN[i], k: kind(i) })).filter((e) => e.d != '-'),
  );
function calendarView() {
  if (!calAt) {
    const n = new Date();
    calAt = [n.getFullYear(), n.getMonth()];
  }
  const [y, m] = calAt,
    first = new Date(y, m, 1).getDay(),
    days = new Date(y, m + 1, 0).getDate(),
    now = new Date();
  const list = events()
    .filter((e) => +e.d.slice(3, 5) == m + 1 && +e.d.slice(6) == y)
    .sort((a, b) => a.d.slice(0, 2) - b.d.slice(0, 2));
  const cells = Array(first)
    .fill('<div></div>')
    .concat(
      Array.from({ length: days }, (_, i) => {
        const ev = list.filter((e) => +e.d.slice(0, 2) == i + 1),
          today = now.getDate() == i + 1 && now.getMonth() == m && now.getFullYear() == y;
        return `<div class="day${today ? ' today' : ''}"><b>${i + 1}</b>${ev.map((e) => `<i class="dot ${e.k[1]}" title="${e.name} (${e.s})"></i>`).join('')}</div>`;
      }),
    );
  return (
    card(
      `${FULL[m]} ${y}`,
      `<div class="cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<small>${d}</small>`).join('')}${cells.join('')}</div><p class="legend">${[
        ['', 'Registration'],
        ['ok', 'Class'],
        ['bad', 'Exam'],
        ['warn', 'Payment'],
      ]
        .map(([c, l]) => `<span class="tag ${c}">${l}</span>`)
        .join(' ')}</p>`,
      '<span><button class="btn ghost" data-cal="-1" aria-label="Previous month">‹</button> <button class="btn ghost" data-cal="0">Today</button> <button class="btn ghost" data-cal="1" aria-label="Next month">›</button></span>',
    ) +
    card(
      'Events this month',
      list.length
        ? table(
            ['Date', 'Event', 'Semester', 'Type'],
            list.map((e) => [e.d, e.name, e.s, `<span class="tag ${e.k[1]}">${e.k[0]}</span>`]),
          )
        : empty('No events this month'),
    )
  );
}

/* ---------- CGPA calculator ---------- */
const SCALE = [
  ['A+', 4],
  ['A', 3.75],
  ['A-', 3.5],
  ['B+', 3.25],
  ['B', 3],
  ['B-', 2.75],
  ['C+', 2.5],
  ['C', 2.25],
  ['D', 2],
  ['F', 0],
];
let calc = null;
const calcStart = () => {
  const all = RES.flat();
  return {
    cgpa: gpa(all).toFixed(3),
    credit: sum(all, (c) => c.cr),
    rows: [
      { name: 'CSE 4000', cr: 4, gp: 4 },
      { name: 'CSE 4389', cr: 1, gp: 4 },
    ],
  };
};
function calcResult() {
  const rows = calc.rows.filter((r) => r.cr > 0),
    cr = sum(rows, (r) => +r.cr),
    pts = sum(rows, (r) => r.cr * r.gp),
    base = Math.min(4, Math.max(0, +calc.cgpa || 0)),
    done = Math.max(0, +calc.credit || 0);
  return {
    semester: cr ? (pts / cr).toFixed(3) : '—',
    total: done + cr ? ((base * done + pts) / (done + cr)).toFixed(3) : '—',
    credit: done + cr,
  };
}
function calcView() {
  calc ??= calcStart();
  const r = calcResult();
  return (
    `<div class="grid"><div class="card stat"><div><b id="c-sem">${r.semester}</b><span>Expected semester GPA</span></div></div><div class="card stat"><div><b id="c-all">${r.total}</b><span>Expected CGPA</span></div></div><div class="card stat"><div><b id="c-cr">${r.credit}</b><span>Total credits</span></div></div></div>` +
    card(
      'Your current record',
      `<div class="fields"><div><label for="c-g">Current CGPA</label><input id="c-g" data-calc="cgpa" type="number" min="0" max="4" step="0.001" value="${esc(calc.cgpa)}"></div><div><label for="c-c">Completed credits</label><input id="c-c" data-calc="credit" type="number" min="0" value="${esc(calc.credit)}"></div></div>`,
    ) +
    card(
      'Next semester courses',
      calc.rows
        .map(
          (x, i) =>
            `<div class="fields" style="margin-bottom:10px"><div><label>Course</label><input data-row="${i}" data-f="name" value="${esc(x.name)}" aria-label="Course"></div><div><label>Credit</label><input data-row="${i}" data-f="cr" type="number" min="0" max="12" value="${esc(x.cr)}" aria-label="Credit"></div><div><label>Expected grade</label><select data-row="${i}" data-f="gp" aria-label="Expected grade">${opts(
              SCALE.map(([g, p]) => [p, g + ' (' + p.toFixed(2) + ')']),
              x.gp,
            )}</select></div><button class="btn ghost" data-del="${i}">Remove</button></div>`,
        )
        .join('') +
        '<button class="btn" data-act="addrow">Add course</button> <button class="btn ghost" data-act="calcreset">Reset</button><p style="margin-top:10px;color:var(--muted)">For new courses only. A retake replaces the old grade, so it is not counted here.</p>',
    )
  );
}
