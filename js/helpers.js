/* Icons, formatting and small helpers */
const P = {
  install: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  megaphone: 'M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 010 6M7 14l1 6h3',
  calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  find: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  inbox: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 3h4l1-3h5',
  eye: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeoff:
    'M3 3l18 18M10 5.200A10 10 0 0112 5c6.500 0 10 7 10 7a18 18 0 01-3 3.800M6 6.500C3.500 8.500 2 12 2 12s3.500 7 10 7a10 10 0 004-.800M10 10a3 3 0 004 4',
  mark: 'M12 9c-2-2-5-2.500-9-2v12c4-.500 7 0 9 2 2-2 5-2.500 9-2V7c-4-.500-7 0-9 2zM12 9v12M12 1.500l1 2 2 1-2 1-1 2-1-2-2-1 2-1z',
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  moon: 'M20 14A8 8 0 1110 4a7 7 0 0010 10z',
  bell: 'M6 9a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4',
  percent: 'M19 5L5 19M7 9a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  book: 'M4 5a2 2 0 012-2h14v15H6a2 2 0 00-2 2zM4 20a2 2 0 002 2h14v-4',
  cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  edit: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  star: 'M12 3l3 6 6 1-4.5 4.5 1 6.5-5.500-3-5.500 3 1-6.500L3 10l6-1z',
  check: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 5-5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  file: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',
  card: 'M3 6h18v13H3zM3 10h18M7 15h4',
  pie: 'M12 3v9h9a9 9 0 11-9-9zM16 3.500A9 9 0 0120.500 8H16z',
  wallet: 'M3 7h16v13H3zM3 7l13-3v3M15 13.500h4',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0',
  key: 'M8 19a4 4 0 100-8 4 4 0 000 8zM11 12l9-9M17 6l3 3M14 9l2 2',
  out: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
};
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const $ = (s) => document.querySelector(s);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const tk = (n) =>
  (Math.round(n) < 0 ? '−' : '') + '৳' + Math.abs(Math.round(n)).toLocaleString('en-IN');
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const niceDates = (el) => {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode()))
    n.nodeValue = n.nodeValue.replace(/\b(\d\d)\/(\d\d)\/(\d{4})\b/g, (m, d, mo, y) =>
      MON[mo - 1] ? +d + ' ' + MON[mo - 1] + ' ' + y : m,
    );
};
