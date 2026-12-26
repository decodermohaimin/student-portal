/* PDF download without a library */
/* ---------- PDF download (no external library) ---------- */
function makePDF() {
  const W = 842,
    H = 595,
    M = 36,
    pages = [];
  let cur, y;
  const clean = (t) =>
    t
      .replace(/৳/g, 'Tk ')
      .replace(/[−—–]/g, '-')
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ')
      .replace(/[^\x20-\x7e\xb7]/g, '?')
      .trim();
  const lit = (t) => t.replace(/[\\()]/g, '\\$&').replace(/\xb7/g, '\\267');
  const cv = document.createElement('canvas').getContext('2d');
  const wid = (t, sz, b) => {
    cv.font = (b ? 'bold ' : '') + '100px Helvetica,Arial,sans-serif';
    return ((cv.measureText(t).width * sz) / 100) * 1.04;
  };
  const text = (t, x, yy, sz, b) =>
    cur.push(`BT /F${b ? 2 : 1} ${sz} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${lit(t)}) Tj ET`);
  const page = () => {
    cur = [`q .88 g BT /F2 64 Tf .866 .5 -.5 .866 170 120 Tm (DEMO - NOT VALID) Tj ET Q`];
    pages.push(cur);
    y = H - M;
  };
  const need = (h) => {
    if (y - h < M) page();
  };
  const wrap = (t, max, sz, b) => {
    const out = [''];
    for (const w of t.split(' ')) {
      const l = out.at(-1),
        n = l ? l + ' ' + w : w;
      if (wid(n, sz, b) <= max || !l) out[out.length - 1] = n;
      else out.push(w);
    }
    return out;
  };
  const para = (t, sz = 10, b = false, gap = 6) => {
    if (!t) return;
    for (const l of wrap(t, W - 2 * M, sz, b)) {
      need(sz + 4);
      y -= sz + 3;
      text(l, M, y, sz, b);
    }
    y -= gap;
  };
  const table = (el) => {
    y -= 6;
    const rows = [...el.rows].map((r) => ({
      b: r.parentNode.tagName == 'THEAD' || r.classList.contains('sum'),
      h: r.parentNode.tagName == 'THEAD',
      c: [...r.cells].map((c) => clean(c.dataset?.en ?? c.innerText.replace(/ [↕↑↓]$/, ''))),
    }));
    if (!rows.length) return;
    const n = rows[0].c.length;
    const nat = Array.from(
      { length: n },
      (_, i) => Math.max(...rows.map((r) => wid(r.c[i] || '', 9, r.b))) + 10,
    );
    const total = nat.reduce((a, b) => a + b, 0),
      ws = nat.map((w) => (w * (W - 2 * M)) / total);
    const draw = (r) => {
      const ls = r.c.map((c, i) => wrap(c, ws[i] - 8, 9, r.b)),
        h = Math.max(...ls.map((l) => l.length)) * 11 + 6;
      if (y - h < M) {
        page();
        if (!r.h && rows[0].h) draw(rows[0]);
      }
      if (r.b) cur.push(`q .92 g ${M} ${y - h} ${W - 2 * M} ${h} re f Q`);
      let x = M;
      ls.forEach((l, i) => {
        l.forEach((s, j) => text(s, x + 4, y - 11 - j * 11, 9, r.b));
        x += ws[i];
      });
      y -= h;
      cur.push(`q .75 G .5 w ${M} ${y} m ${W - M} ${y} l S Q`);
    };
    rows.forEach(draw);
    y -= 10;
  };
  const walk = (el) => {
    for (const c of el.children) {
      if (c.matches('.noprint,form,button,a.btn,.tabs,select,input')) continue;
      if (c.tagName == 'TABLE') table(c);
      else if (c.matches('.head')) {
        need(70);
        y -= 4;
        para(
          [...c.children]
            .filter((x) => !x.matches('.noprint'))
            .map((x) => clean(x.innerText))
            .join('   |   '),
          12,
          true,
          4,
        );
      } else if (c.matches('.kv'))
        para(
          [...c.children]
            .map(
              (d) =>
                clean(d.querySelector('span').innerText) +
                ': ' +
                clean(d.querySelector('b').innerText),
            )
            .join('   \xb7   '),
          10,
          false,
          8,
        );
      else if (c.tagName == 'H3') para(clean(c.innerText), 14, true);
      else if (c.tagName == 'P') {
        if (c.querySelector('br'))
          c.innerText.split('\n').forEach((l) => para(clean(l), 10, false, 1));
        else para(clean(c.innerText));
      } else walk(c);
    }
  };
  page();
  para('Aurora Demo University - ' + TITLES[route], 16, true, 4);
  const info = [
    ['Student ID', SID],
    ['Student Name', S.prof.name],
    ['Program', 'BSc in Computer Science and Engineering'],
    ['Admission Semester', 'Spring 2023'],
    ['Current Semester', 'Fall 2026'],
    ['Email', S.prof.email],
    ['Phone', S.prof.phone],
    ['Address', S.prof.address],
  ];
  table({
    rows: [0, 2, 4, 6].map((i) => ({
      parentNode: { tagName: 'TBODY' },
      classList: { contains: () => false },
      cells: [...info[i], ...info[i + 1]].map((v) => ({ innerText: String(v) })),
    })),
  });
  walk($('#view'));
  const objs = [
      '<</Type/Catalog/Pages 2 0 R>>',
      '',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
    ],
    kids = [];
  for (const p of pages) {
    const s = p.join('\n'),
      n = objs.length + 1;
    kids.push(n + ' 0 R');
    objs.push(
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${n + 1} 0 R>>`,
      `<</Length ${s.length}>>\nstream\n${s}\nendstream`,
    );
  }
  objs[1] = `<</Type/Pages/Kids[${kids.join(' ')}]/Count ${kids.length}>>`;
  let out = '%PDF-1.4\n';
  const off = objs.map((o, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const x = out.length;
  out +=
    `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') +
    `trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
function downloadPDF() {
  const u = URL.createObjectURL(makePDF()),
    a = document.createElement('a');
  a.href = u;
  a.download = route + '.pdf';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
  toast('PDF downloaded');
}
