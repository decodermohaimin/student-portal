/* Search, confirmation, routing and events (load last) */
/* ---------- global search ---------- */
let found = [];
function search(q) {
  const h = $('#hits');
  q = q.trim().toLowerCase();
  if (!q) {
    h.style.display = 'none';
    found = [];
    return;
  }
  const has = (t) => t.toLowerCase().includes(q);
  found = [
    ...Object.entries(TITLES)
      .filter(([, t]) => has(t))
      .map(([r, t]) => ({ label: t, kind: 'Page', to: r })),
    ...[...new Map(PLAN.flat().map((c) => [c.code, c])).values()]
      .filter((c) => has(c.code + ' ' + c.title))
      .map((c) => ({ label: c.code + ' · ' + c.title, kind: 'Course', to: 'courses', q: c.code })),
    ...S.pays
      .filter((p) => has(p.no))
      .map((p) => ({
        label: p.no + ' · ' + SEM[p.s] + ' · ' + tk(p.amt),
        kind: 'Receipt',
        to: 'payments',
        find: p.no,
      })),
  ].slice(0, 8);
  h.innerHTML = found.length
    ? found
        .map(
          (x, i) =>
            `<button type="button" data-hit="${i}"><span>${esc(x.label)}</span><small>${x.kind}</small></button>`,
        )
        .join('')
    : empty('No match found');
  h.style.display = 'block';
  translate(h);
}
function openHit(x) {
  if (!x) return;
  $('#gs').value = '';
  search('');
  $('#gs').blur();
  if (x.kind == 'Course') pick.q = x.q;
  if (x.find) pick.paysem = '';
  go(x.to);
  if (x.find) {
    const f = $('#view .find');
    if (f) {
      f.value = x.find;
      f.dispatchEvent(new Event('input'));
      f.scrollIntoView({ block: 'center' });
    }
  }
}
document.addEventListener('input', (e) => {
  if (e.target.id == 'gs') search(e.target.value);
});
document.addEventListener('keydown', (e) => {
  if (e.target.id != 'gs') return;
  if (e.key == 'Enter') openHit(found[0]);
  if (e.key == 'Escape') {
    e.target.value = '';
    search('');
  }
});

/* ---------- confirmation ---------- */
function confirmFirst(form, message) {
  if (form.dataset.ok) {
    delete form.dataset.ok;
    return false;
  }
  const d = $('#ask');
  $('#askm').textContent = tr(message);
  d.returnValue = '';
  d.onclose = () => {
    if (d.returnValue == 'yes' && form.isConnected) {
      form.dataset.ok = '1';
      form.requestSubmit();
    }
  };
  d.showModal();
  return true;
}

/* ---------- routing and events ---------- */
const SES = 'portal-session';
const session = (v) => {
  try {
    if (v === undefined) return sessionStorage.getItem(SES) == '1';
    v ? sessionStorage.setItem(SES, '1') : sessionStorage.removeItem(SES);
  } catch (e) {}
  return false;
};
const fromHash = () => {
  const r = location.hash.slice(1);
  return Object.hasOwn(TITLES, r) ? r : 'dashboard';
};
const setHash = (h, replace) => {
  try {
    history[replace ? 'replaceState' : 'pushState'](null, '', h);
  } catch (e) {}
};
let logged = session(),
  route = fromHash();
const avatar = () =>
  S.prof.photo
    ? `<img src="${esc(S.prof.photo)}" alt="">`
    : esc(
        S.prof.name
          .split(/\s+/)
          .map((w) => w[0])
          .slice(0, 2)
          .join(''),
      );
function render() {
  document.body.classList.toggle('dark', S.dark);
  document.documentElement.lang = S.lang == 'bn' ? 'bn' : 'en';
  $('#lang').textContent = $('#lang2').textContent = S.lang == 'bn' ? 'EN' : 'বাং';
  $('#login').style.display = logged ? 'none' : 'grid';
  $('#tabbar').hidden = !logged;
  $('#app').style.display = logged ? 'block' : 'none';
  if (!logged) {
    translate($('#login'));
    return;
  }
  $('#side').innerHTML =
    `<div class="brand"><span class="logo">${ic('mark')}</span>Student Portal</div>` +
    NAV.map(
      (g) =>
        (g[0] ? `<div class="grp">${g[0]}</div>` : '') +
        g
          .slice(1)
          .map(
            ([r, i, t]) =>
              `<a href="#${r}" data-go="${r}" class="${r == route ? 'on' : ''}">${ic(i)}${t}</a>`,
          )
          .join(''),
    ).join('');
  $('#bell').innerHTML = ic('bell') + (S.read ? '' : `<span class="badge">${NOTES.length}</span>`);
  $('#av').innerHTML = avatar();
  $('#view').innerHTML = `<h2>${TITLES[route]}</h2>` + V[route]();
  estimate();
  niceDates($('#view'));
  translate($('#login'));
  translate($('#app'));
  translate($('#ask'));
  enhance();
  $('#tabbar').innerHTML = [
    ['dashboard', 'home', 'Home'],
    ['result', 'chart', 'Result'],
    ['payments', 'card', 'Payment'],
    ['profile', 'user', 'Profile'],
  ]
    .map(
      ([r, i, t]) =>
        `<a href="#${r}" class="${r == route ? 'on' : ''}" ${r == route ? 'aria-current="page"' : ''}>${ic(i)}${t}</a>`,
    )
    .join('');
  translate($('#tabbar'));
}
function show(r) {
  route = Object.hasOwn(V, r) ? r : 'dashboard';
  document.body.classList.remove('open');
  $('#menu').style.display = 'none';
  render();
  const v = $('#view');
  v.classList.remove('fade');
  void v.offsetWidth;
  v.classList.add('fade');
  scrollTo(0, 0);
}
function go(r) {
  const to = Object.hasOwn(V, r) ? r : 'dashboard';
  if (location.hash != '#' + to) setHash('#' + to);
  show(to);
}
addEventListener('popstate', () => show(fromHash()));
function estimate() {
  const f = $('[data-form=reg]');
  if (!f) return;
  const cr = sum([...f.querySelectorAll('[name=c]:checked')], (x) => PLAN[12][x.value].cr);
  $('#est').innerHTML =
    `Credits: <b>${cr}</b> · Estimated payable after waiver: <b>${tk(fee(12, cr).total)}</b>`;
}
function menu(kind) {
  const m = $('#menu');
  if (m.style.display == 'block' && m.dataset.k == kind) {
    m.style.display = 'none';
    return;
  }
  m.dataset.k = kind;
  m.style.display = 'block';
  setTimeout(() => translate(m));
  if (kind == 'bell') {
    S.read = true;
    save();
    $('#bell').innerHTML = ic('bell');
    m.innerHTML =
      NOTES.map((n) => `<a href="#${n[1]}" data-go="${n[1]}">${n[0]}</a>`).join('') +
      '<a href="#notifications" data-go="notifications"><b>See all</b></a>';
  } else
    m.innerHTML =
      `<div style="padding:8px 10px"><b>${esc(S.prof.name)}</b><br><small>${esc(S.prof.email)}</small></div>` +
      [
        ['profile', 'user', 'My profile'],
        ['edit', 'edit', 'Edit profile'],
        ['password', 'key', 'Change password'],
      ]
        .map(([r, i, t]) => `<a href="#${r}" data-go="${r}">${ic(i)}${t}</a>`)
        .join('') +
      `<a href="#" data-act="logout">${ic('out')}Log out</a>`;
}

document.addEventListener('click', (e) => {
  const hit = e.target.closest('[data-hit]');
  if (hit) {
    openHit(found[+hit.dataset.hit]);
    return;
  }
  if (!e.target.closest('#searchbox')) $('#hits').style.display = 'none';
  if (e.target.closest('#ask')) return;
  const g = e.target.closest('[data-go],a[href^="#"]:not([data-act])');
  if (g) {
    e.preventDefault();
    go(g.dataset.go || g.getAttribute('href').slice(1));
    return;
  }
  const t = e.target.closest('[data-tab]');
  if (t) {
    tab[t.dataset.tab] = +t.dataset.n;
    render();
    return;
  }
  const eye = e.target.closest('#eye');
  if (eye) {
    const i = $('#pw'),
      on = i.type == 'password';
    i.type = on ? 'text' : 'password';
    eye.innerHTML = ic(on ? 'eyeoff' : 'eye');
    eye.setAttribute('aria-pressed', on);
    eye.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
    return;
  }
  if (e.target.closest('#burger')) {
    document.body.classList.toggle(innerWidth <= 860 ? 'open' : 'shut');
    return;
  }
  if (e.target.closest('#theme')) {
    S.dark = !S.dark;
    save();
    render();
    return;
  }
  if (e.target.closest('#bell')) {
    menu('bell');
    return;
  }
  if (e.target.closest('#me')) {
    menu('me');
    return;
  }
  if (!e.target.closest('#menu')) $('#menu').style.display = 'none';
  const a = e.target.closest('[data-act]');
  if (!a) return;
  e.preventDefault();
  const act = a.dataset.act;
  if (act == 'logout') {
    logged = false;
    session(false);
    route = 'dashboard';
    setHash(location.pathname + location.search, true);
    $('#menu').style.display = 'none';
    $('#pw').value = '';
    render();
  }
  if (act == 'pdf') {
    translate($('#view'), true);
    try {
      downloadPDF();
    } finally {
      translate($('#view'));
    }
  }
  if (act == 'unreg') {
    S.reg = null;
    save();
    render();
    toast('Registration cancelled');
  }
  if (act == 'reset') {
    if (a.dataset.sure) {
      S = initial();
      save();
      pick.slip = false;
      render();
      toast('Demo data reset');
    } else {
      a.dataset.sure = 1;
      a.textContent = 'Click again to confirm reset';
    }
  }
  if (act == 'csv') {
    const csv = [
      'Semester,Date,Receipt,Amount',
      ...S.pays
        .filter((p) => pick.paysem === '' || p.s == pick.paysem)
        .map((p) => [SEM[p.s], p.date, p.no, p.amt].join(',')),
    ].join('\n');
    const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const l = document.createElement('a');
    l.href = u;
    l.download = 'payments.csv';
    document.body.append(l);
    l.addEventListener('click', (ev) => ev.stopPropagation());
    l.click();
    l.remove();
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id == 'ressem') {
    pick.res = +e.target.value;
    render();
  }
  if (e.target.id == 'paysem') {
    pick.paysem = e.target.value;
    render();
  }
  if (e.target.closest('[data-form=reg]')) estimate();
});
document.addEventListener('input', (e) => {
  if (e.target.id == 'q') {
    pick.q = e.target.value;
    const p = e.target.selectionStart;
    render();
    $('#q').focus();
    $('#q').setSelectionRange(p, p);
  }
});
document.addEventListener('submit', (e) => {
  if (e.target.closest('#ask')) return;
  e.preventDefault();
  const f = e.target,
    d = new FormData(f),
    k = f.dataset.form;
  if (f.id == 'lf') {
    if ($('#sid').value.trim() == 'DEMO-2023-001' && $('#pw').value == S.pw) {
      logged = true;
      session(true);
      $('#le').textContent = '';
      go(fromHash());
    } else $('#le').textContent = 'Use the demo ID and demo password shown above.';
    return;
  }
  if (k == 'reg') {
    const c = d.getAll('c').map((i) => ({ ...PLAN[12][i], sec: d.get('s' + i) }));
    if (!c.length) return toast('Choose at least one course');
    if (
      confirmFirst(
        f,
        `Submit ${c.length} course(s), ${sum(c, (x) => x.cr)} credits, for Spring 2027?`,
      )
    )
      return;
    S.reg = { courses: c };
    toast('Registration submitted');
  }
  if (k == 'ter') {
    S.ter[f.dataset.code] = d.get('r');
    toast('Evaluation submitted');
  }
  if (k == 'clr') {
    pick = { ...pick, clr: +d.get('s'), exam: d.get('e'), slip: true };
    return render();
  }
  if (k == 'cred') {
    S.cred.unshift({
      date: new Date().toLocaleDateString('en-GB'),
      d: d.get('d'),
      n: d.get('n'),
      p: d.get('p'),
    });
    toast('Request sent');
  }
  if (k == 'pay') {
    const s = +d.get('s'),
      amt = Math.round(+d.get('a')),
      due = ledger()[s].due;
    if (!(amt > 0) || amt > due) return toast('Enter an amount from 1 to ' + Math.round(due));
    if (confirmFirst(f, `Pay ${tk(amt)} for ${SEM[s]}? This is a simulation.`)) return;
    S.pays.push({
      s,
      amt,
      date: new Date().toLocaleDateString('en-GB'),
      no: 'DEMO-' + String(S.pays.length + 1).padStart(4, '0'),
    });
    S.pays.sort((a, b) => a.s - b.s);
    toast('Payment recorded (simulation)');
  }
  if (k == 'edit') {
    const file = d.get('photo');
    for (const n of ['name', 'email', 'phone', 'address']) S.prof[n] = d.get(n).trim() || S.prof[n];
    if (file && file.size) {
      if (file.size > 500000 || !file.type.startsWith('image/'))
        return toast('Choose an image under 500 KB');
      const r = new FileReader();
      r.onload = () => {
        S.prof.photo = r.result;
        save();
        go('profile');
      };
      r.readAsDataURL(file);
      return;
    }
    save();
    toast('Profile saved');
    return go('profile');
  }
  if (k == 'pw') {
    if (d.get('o') != S.pw) return toast('Current password is wrong');
    if (d.get('n').length < 6) return toast('New password needs 6 or more characters');
    if (d.get('n') != d.get('c')) return toast('New passwords do not match');
    S.pw = d.get('n');
    f.reset();
    toast('Password changed');
  }
  save();
  render();
});
document.querySelectorAll('[data-i]').forEach((el) => (el.innerHTML = ic(el.dataset.i)));
render();
