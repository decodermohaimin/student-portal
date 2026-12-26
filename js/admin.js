/* Admin panel: notices, students, results, fees and payments */
const GRADE_LIST = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'];
const CATEGORIES = ['Registration', 'Exam', 'Payment', 'Academic'];
const TABS = ['Notices', 'Students', 'Results', 'Fees', 'Payments'];
let view = 'Notices';
let students = [];
let student = '';
let semester = 11;

const say = (text) => ($('#msg').textContent = text);
const option = (value, label, selected) =>
  `<option value="${esc(value)}" ${String(value) === String(selected) ? 'selected' : ''}>${esc(label)}</option>`;
const field = (label, control) => `<div><label>${label}</label>${control}</div>`;
const list = (head, rows) =>
  `<div class="scroll"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}<th></th></tr></thead><tbody>${
    rows.join('') || `<tr><td colspan="${head.length + 1}">Nothing here yet</td></tr>`
  }</tbody></table></div>`;
const row = (cells, table, id) =>
  `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}<td><button class="btn ghost" data-del="${table}" data-id="${esc(id)}">Delete</button></td></tr>`;
const picker = () =>
  `<div class="fields">${field('Student', `<select id="student">${students.map((s) => option(s.id, s.student_id + ' · ' + s.name, student)).join('')}</select>`)}${field(
    'Semester',
    `<select id="semester">${SEM.slice(0, 12)
      .map((s, i) => option(i, s, semester))
      .join('')}</select>`,
  )}</div>`;
const panel = (title, body) => `<section class="card"><h3>${title}</h3>${body}</section>`;
const own = () => `&student=eq.${student}&semester=eq.${semester}`;

const VIEWS = {
  async Notices() {
    const notices = await db.list('notices', '&order=published.desc,id.desc');
    return (
      panel(
        'Publish a notice',
        `<form data-form="notice" class="fields">${field('Category', `<select name="category">${CATEGORIES.map((c) => option(c, c)).join('')}</select>`)}${field('Title', '<input name="title" required maxlength="150">')}${field('Details', '<input name="body" maxlength="500">')}<button class="btn">Publish</button></form>`,
      ) +
      panel(
        'Notices',
        list(
          ['Date', 'Category', 'Title'],
          notices.map((n) => row([dmy(n.published), n.category, n.title], 'notices', n.id)),
        ),
      )
    );
  },
  async Students() {
    const s = students.find((x) => x.id === student);
    if (!s) return panel('Students', 'No students yet.');
    const text = (name, label) =>
      field(
        label,
        `<input name="${name}" value="${esc(s[name])}" ${name === 'name' || name === 'student_id' ? 'required' : ''}>`,
      );
    return panel(
      'Edit student',
      `${field('Choose student', `<select id="student">${students.map((x) => option(x.id, `${x.student_id} · ${x.name} (${x.email})`, student)).join('')}</select>`)}<br>
      <form data-form="student" class="fields">${text('student_id', 'Student ID')}${text('name', 'Name')}${text('phone', 'Phone')}${text('address', 'Address')}<button class="btn">Save</button></form><br>
      <button class="btn ghost" data-sample>Load sample data for this student</button>
      <p class="disc">Replaces this student's results, fees and payments with made-up sample data.</p>`,
    );
  },
  async Results() {
    if (!student) return panel('Results', 'No students yet.');
    const rows = await db.list('results', own() + '&order=course_code');
    return (
      panel(
        'Add or change a grade',
        picker() +
          `<br><form data-form="result" class="fields">${field('Course', `<select name="course_code">${PLAN[semester].map((c) => option(c.code, c.code + ' · ' + c.title)).join('')}</select>`)}${field('Grade', `<select name="grade">${GRADE_LIST.map((g) => option(g, g)).join('')}</select>`)}<button class="btn">Save grade</button></form>`,
      ) +
      panel(
        'Grades',
        list(
          ['Course', 'Grade'],
          rows.map((r) => row([r.course_code, r.grade], 'results', r.id)),
        ),
      )
    );
  },
  async Fees() {
    if (!student) return panel('Fees', 'No students yet.');
    const rows = await db.list('fees', own() + '&order=id');
    return (
      panel(
        'Add a fee line',
        picker() +
          `<br><form data-form="fee" class="fields">${field('Cost head', '<input name="head" required>')}${field('Amount (negative for waiver)', '<input name="amount" type="number" step="1" required>')}<button class="btn">Add</button></form>`,
      ) +
      panel(
        'Fee lines',
        list(
          ['Cost head', 'Amount'],
          rows.map((r) => row([r.head, r.amount], 'fees', r.id)),
        ),
      )
    );
  },
  async Payments() {
    if (!student) return panel('Payments', 'No students yet.');
    const rows = await db.list('payments', own() + '&order=paid_on');
    return (
      panel(
        'Record a payment',
        picker() +
          `<br><form data-form="payment" class="fields">${field('Amount', '<input name="amount" type="number" min="1" step="1" required>')}<button class="btn">Record</button></form>`,
      ) +
      panel(
        'Payments',
        list(
          ['Date', 'Receipt', 'Amount'],
          rows.map((r) => row([dmy(r.paid_on), r.receipt, r.amount], 'payments', r.id)),
        ),
      )
    );
  },
};

async function draw() {
  students = await db.list('profiles', '&role=eq.student&order=student_id');
  if (!students.some((s) => s.id === student)) student = students[0]?.id || '';
  const body = await VIEWS[view]();
  $('#root').innerHTML =
    `<div class="tabs">${TABS.map((t) => `<button class="${t === view ? 'on' : ''}" data-view="${t}">${t}</button>`).join('')}</div>` +
    body;
  $('#out').hidden = false;
}

function showLogin() {
  $('#out').hidden = true;
  $('#root').innerHTML = panel(
    'Admin sign in',
    `<form data-form="login" class="fields">${field('Email', '<input name="email" type="email" required>')}${field('Password', '<input name="password" type="password" required>')}<button class="btn">Sign in</button></form>`,
  );
}

async function open_() {
  const me = await db.list('profiles', `&id=eq.${tokens.get().uid}`);
  if (me[0]?.role !== 'admin') {
    tokens.set(null);
    throw new Error('This account is not an admin');
  }
  await draw();
}

async function loadSample() {
  const filter = 'student=eq.' + student;
  for (const t of ['results', 'fees', 'payments']) await db.remove(t, filter);
  const results = PLAN.slice(0, 11).flatMap((courses, semester) =>
    courses
      .filter((c) => c.code !== 'CSE 4000' && c.code !== 'CSE 4389')
      .map((c) => ({ student, semester, course_code: c.code, grade: 'A+' })),
  );
  const fees = FEES.flatMap((heads, semester) =>
    heads.map(([head, amount]) => ({ student, semester, head, amount })),
  );
  const tag = student.slice(0, 4).toUpperCase();
  const payments = initial().pays.map((p) => ({
    student,
    semester: p.s,
    paid_on: p.date.split('/').reverse().join('-'),
    receipt: `${p.no}-${tag}`,
    amount: p.amt,
  }));
  await db.add('results', results);
  await db.add('fees', fees);
  await db.add('payments', payments);
}

async function run(task, done) {
  say('Working…');
  try {
    await task();
    say(done || '');
  } catch (error) {
    say(error.message);
  }
}

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const kind = form.dataset.form;
  const v = Object.fromEntries(new FormData(form));
  run(
    async () => {
      if (kind === 'login') {
        await signIn(v.email.trim(), v.password);
        return open_();
      }
      const who = { student, semester };
      if (kind === 'notice') await db.add('notices', v);
      if (kind === 'student') await db.edit('profiles', 'id=eq.' + student, v);
      if (kind === 'result')
        await db.add('results', { ...who, ...v }, 'student,semester,course_code');
      if (kind === 'fee') await db.add('fees', { ...who, head: v.head, amount: Number(v.amount) });
      if (kind === 'payment')
        await db.add('payments', {
          ...who,
          amount: Number(v.amount),
          receipt: 'DEMO-' + Date.now().toString(36).toUpperCase(),
        });
      await draw();
    },
    kind === 'login' ? '' : 'Saved',
  );
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'student') student = e.target.value;
  else if (e.target.id === 'semester') semester = Number(e.target.value);
  else return;
  run(draw);
});

document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-view]');
  if (tab) {
    view = tab.dataset.view;
    return run(draw);
  }
  const del = e.target.closest('[data-del]');
  if (del && confirm('Delete this item?'))
    return run(async () => {
      await db.remove(del.dataset.del, 'id=eq.' + Number(del.dataset.id));
      await draw();
    }, 'Deleted');
  if (
    e.target.closest('[data-sample]') &&
    confirm("Replace this student's results, fees and payments?")
  )
    return run(loadSample, 'Sample data loaded');
  if (e.target.closest('#out')) {
    tokens.set(null);
    location.reload();
  }
});

if (!ONLINE)
  $('#root').innerHTML = panel(
    'Not connected',
    'Add your Supabase URL and publishable key in <b>js/config.js</b> first.',
  );
else if (tokens.get()) run(open_).then(() => !$('#root').innerHTML && showLogin());
else showLogin();
