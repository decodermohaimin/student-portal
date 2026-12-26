/* One render function per page, plus the menu */
/* ---------- pages ---------- */
const V = {
  notices: () => noticeView(),
  calendar: () => calendarView(),
  calculator: () => calcView(),
  dashboard() {
    const all = RES.flat(),
      L = ledger(),
      due = Math.max(totalDue(), 0),
      paid = sum(L, (l) => l.paid),
      pct = paid + due ? Math.floor((paid / (paid + due)) * 100) : 0;
    const stat2 = (i, v, l) =>
      `<div class="card stat"><i>${ic(i)}</i><div><b>${v}</b><span>${l}</span></div></div>`;
    const now = new Date(),
      today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const soon = [
      ["26/12/2026", "Spring 2027 registration closes", "registration"],
      ["26/12/2026", "Fall 2026 final exams end", "schedule"],
      ["09/01/2027", "Spring 2027 classes start", "schedule"],
      ["20/01/2027", "Spring 2027 first instalment (40%)", "payments"],
    ]
      .map(([d, t, r]) => {
        const [a, b, c] = d.split("/");
        return {
          d,
          t,
          r,
          n: Math.round((Date.UTC(c, b - 1, a) - today) / 864e5),
        };
      })
      .filter((x) => x.n >= 0);
    return `<div class="grid">${stat2("cap", gpa(all).toFixed(3), "CGPA")}${stat2(
      "book",
      sum(
        all.filter((c) => c.gp > 0),
        (c) => c.cr,
      ),
      "Credits completed",
    )}${stat2("wallet", tk(due), due ? "Outstanding dues" : "No dues")}${stat2("cal", "Fall 2026", "Current semester")}</div>
${card("Fee status", `<div class="meter" role="progressbar" aria-label="Fees paid" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><div class="row"><span><span class="tag ok">Paid ${tk(paid)}</span> <span class="tag ${due ? "bad" : "ok"}">Due ${tk(due)}</span></span><b>${pct}% paid</b></div>`)}
${card("Deadlines", soon.length ? soon.map((x) => `<a class="due" href="#${x.r}" style="color:inherit"><span><b>${x.t}</b><small>${x.d}</small></span><span class="tag ${x.n <= 3 ? "bad" : x.n <= 15 ? "warn" : ""}">${x.n == 0 ? "Today" : x.n + (x.n == 1 ? " day" : " days") + " left"}</span></a>`).join("") : empty("No upcoming deadlines"))}
<div class="grid">${[
      ["schedule", "cal", "Semester schedule"],
      ["registration", "edit", "Registration"],
      ["result", "chart", "Results"],
      ["routine", "clock", "Class routine"],
      ["waiver", "percent", "Waiver info"],
      ["payable", "list", "Payable list"],
      ["payments", "card", "Payments"],
      ["clearance", "check", "Clearance"],
    ]
      .map(
        ([r, i, t]) =>
          `<a class="card tile" href="#${r}"><i>${ic(i)}</i>${t}</a>`,
      )
      .join("")}</div>
${card("GPA by semester", `<div class="bars">${RES.map((r, i) => `<div>${gpa(r).toFixed(2)}<i style="height:${Math.max(4, (gpa(r) - 2) * 55)}px"></i>${SEM[i].replace(/(\w{2})\w+ 20/, "$1 ’")}</div>`).join("")}</div>`)}`;
  },
  waiver: () =>
    card(
      "Current waiver",
      kv({
        "Waiver Code": "STUDENT-WAIVER-DEMO-0001",
        "Waiver Name": "WAIVER-FOR-" + esc(SID),
        "Total Allowed Waiver": WAIVER,
        "Is Active": "Yes",
      }),
    ),
  cost: () =>
    card(
      "Show cost package",
      kv({
        "Package Code": "0651",
        "Package Name": "0651",
        "Serial Number": "651",
        Currency: "Taka",
        "Is Active": "Yes",
      }),
    ) +
    card(
      "Cost rates",
      table(
        ["#", "Cost head", "Frequency type", "Cost amount"],
        [
          ["Computer Lab & Library Fee", "One Time", RATE.lab],
          ["Per Credit Fee", "Per Credit", RATE.credit],
          ["Semester Fee", "Per Semester", RATE.sem],
          ["Foundation Course Fee", "Per Non-Credit", RATE.found],
          ["Admission Fee", "One Time", RATE.adm],
        ].map((r, i) => [i + 1, r[0], r[1], tk(r[2])]),
        [3],
      ),
    ),
  courses() {
    const all = [...new Map(PLAN.flat().map((c) => [c.code, c])).values()].sort(
        (a, b) => a.code.localeCompare(b.code),
      ),
      done = new Set(
        RES.flat()
          .filter((c) => c.gp > 0)
          .map((c) => c.code),
      );
    const rows = all
      .map((c) => [
        c.code,
        esc(c.title),
        c.cr,
        done.has(c.code)
          ? '<span class="tag ok">Completed</span>'
          : '<span class="tag warn">Not completed</span>',
      ])
      .filter((r) =>
        (r[0] + r[1]).toLowerCase().includes(pick.q.toLowerCase()),
      );
    return card(
      "Course structure",
      `<input id="q" placeholder="Search by code or title" aria-label="Search courses" value="${esc(pick.q)}" style="max-width:320px;margin-bottom:10px">` +
        table(["Code", "Title", "Credit", "Status"], rows, [2]),
    );
  },
  schedule: () =>
    `<div style="margin-bottom:12px">${printBtn}</div>` +
    SCHED.map((s) =>
      card(
        s,
        table(
          ["Event", "Date"],
          DN.map((n, i) => [n, DATES[s][i] == "-" ? "" : DATES[s][i]]),
        ),
      ),
    ).join(""),
  registration() {
    const t = tabs("reg", ["Current", "New registration", "History"]);
    let b;
    const cr = (i) => sum(courses(i), (c) => c.cr);
    if (tab.reg == 0)
      b = card(
        "Last registration",
        kv({
          Semester: "Fall 2026",
          "Semester No": 12,
          "Registration Type": "Regular",
          "Is Approved By Advisor": "—",
          "Total Credit Taken": cr(11),
        }) +
          "<br>" +
          table(
            ["Serial", "Course code", "Course title", "Section", "Credit hour"],
            PLAN[11].map((c, i) => [i + 1, c.code, c.title, c.sec, c.cr]),
            [4],
          ),
      );
    else if (tab.reg == 1) {
      const info = card(
        "Semester registration information",
        kv({
          Semester: "Spring 2027",
          "Registration Start Date": "06/12/2026",
          "Registration End Date": "26/12/2026",
          "Class Start Date": "09/01/2027",
          "Advisor Name": "Demo Advisor",
          "Advisor Contact Number": "01XXX-XXXXXX",
        }),
      );
      b =
        info +
        (S.reg
          ? card(
              "Spring 2027 registration submitted",
              table(
                ["Code", "Title", "Section", "Credit"],
                S.reg.courses.map((c) => [c.code, c.title, c.sec, c.cr]),
                [3],
              ) +
                `<p style="margin:12px 0">Payable: <b>${tk(ledger()[12].total)}</b> · <span class="tag warn">Waiting for advisor</span></p>${S.pays.some((p) => p.s == 12) ? "" : '<button class="btn ghost" data-act="unreg">Cancel registration</button>'}`,
            )
          : card(
              `Course registration: offered courses (${PLAN[12].length} in total)`,
              `<form data-form="reg">${table(
                ["#", "Course code", "Course title", "Credit", "Section"],
                PLAN[12].map((c, i) => [
                  `<input type="checkbox" name="c" value="${i}" style="width:auto" aria-label="Take ${c.code}">`,
                  c.code,
                  c.title,
                  c.cr,
                  `<select name="s${i}" aria-label="Section" style="min-width:70px"><option>A</option><option>B</option><option>C</option></select>`,
                ]),
                [3],
              )}<p id="est" style="margin:12px 0"></p><button class="btn">Submit</button></form>`,
            ));
    } else
      b = Array.from({ length: semCount() }, (_, i) =>
        card(
          SEM[i],
          kv({
            "Semester No": i + 1,
            "Registration Type": "Regular",
            "Has Accounts Clearance":
              i == 12 ? "No" : [2, 7, 11].includes(i) ? "Yes" : "No",
          }) +
            "<br>" +
            table(
              [
                "Serial",
                "Course code",
                "Course title",
                "Section",
                "Credit hour",
                "TER fill up",
                "TER fill at",
                "Result status",
              ],
              courses(i).map((c, j) => [
                j + 1,
                c.code,
                c.title,
                c.sec,
                c.cr,
                c.ter ? "Done" : "Not Done Yet",
                c.ter || "",
                i < 11 && c.code != "CSE 4000" ? "Result Published" : "",
              ]),
              [4],
            ),
        ),
      ).join("");
    return t + b;
  },
  routine() {
    return (
      tabs("rt", ["Current semester", "Previous semester", "Next semester"]) +
      card(SEM[[11, 10, 12][tab.rt]], routine(courses([11, 10, 12][tab.rt])))
    );
  },
  ter() {
    return card(
      "Teacher evaluation · Fall 2026",
      PLAN[11]
        .map((c) =>
          S.ter[c.code]
            ? `<p style="padding:8px 0"><b>${c.code}</b> ${c.title} <span class="tag ok">Submitted (${S.ter[c.code]}/5)</span></p>`
            : `<form data-form="ter" data-code="${c.code}" class="fields" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${c.code}</b><br>${c.title}</div><div><label>Rating</label><select name="r" required><option value="">Choose</option>${opts(
                [
                  [5, "5 · Excellent"],
                  [4, "4 · Good"],
                  [3, "3 · Average"],
                  [2, "2 · Weak"],
                  [1, "1 · Poor"],
                ],
              )}</select></div><div><label>Comment (optional)</label><input name="m"></div><button class="btn">Submit</button></form>`,
        )
        .join(""),
    );
  },
  clearance() {
    let h = card(
      "Clearance for assessment",
      `<form data-form="clr" class="fields noprint"><div><label>Semester</label><select name="s">${opts(
        SEM.slice(0, 12).map((s, i) => [i, s]),
        pick.clr,
      )}</select></div><div><label>Exam type</label><select name="e">${opts(
        [
          ["Mid Term", "Mid Term"],
          ["Final", "Final"],
        ],
        pick.exam,
      )}</select></div><button class="btn">Show clearance</button></form>`,
    );
    if (!pick.slip) return h;
    const l = ledger()[pick.clr];
    const owed = sum(ledger().slice(0, pick.clr + 1), (x) => x.due);
    if (owed > 0)
      return (
        h +
        card(
          "",
          `<span class="tag bad">Blocked</span><p style="margin:10px 0">${l.name} has dues of <b>${tk(owed)}</b>. Pay them to get clearance.</p><a class="btn" href="#payments">Go to payments</a>`,
        )
      );
    return (
      h +
      card(
        "",
        `<div class="slip"><h3>Aurora Demo University · Clearance for Assessment</h3><p>ID: <b>${esc(SID)}</b> · Name: <b>${esc(S.prof.name)}</b><br>Program: BSc in Computer Science and Engineering<br>${pick.exam} assessment, ${l.name}</p><br>${table(
          ["Course code", "Course title", "Section"],
          courses(pick.clr).map((c) => [c.code, c.title, c.sec || "A"]),
        )}<p style="margin-top:40px">Sample document from a demonstration project.</p></div><br>${printBtn}`,
      )
    );
  },
  result() {
    const t = tabs("rs", [
      "Academic transcript",
      "Semester-wise transcript",
      "Single semester",
    ]);
    const rows = (a) =>
        a.map((c) => [
          c.code,
          c.title,
          c.cr,
          c.g,
          c.gp.toFixed(2),
          (c.gp * c.cr).toFixed(2),
        ]),
      H = ["Code", "Title", "Credit", "Grade", "GP", "TGP"],
      N = [2, 4, 5];
    const block = (i) =>
      card(
        SEM[i],
        table(H, rows(RES[i]), N),
        `<span class="tag">GPA ${gpa(RES[i]).toFixed(3)} · CGPA ${gpa(RES.slice(0, i + 1).flat()).toFixed(3)}</span>`,
      );
    if (tab.rs == 0) {
      const a = RES.flat();
      return (
        t +
        `<div style="margin-bottom:12px">${printBtn}</div>` +
        card(
          "Transcript (demo)",
          table(H, rows(a), N, [
            "Total",
            "",
            sum(a, (c) => c.cr),
            "",
            "",
            sum(a, (c) => c.gp * c.cr).toFixed(2),
          ]) + `<p style="margin:12px 0"><b>CGPA ${gpa(a).toFixed(3)}</b></p>`,
        )
      );
    }
    const dl = `<div style="margin-bottom:12px">${printBtn}</div>`;
    if (tab.rs == 1) return t + dl + RES.map((_, i) => block(i)).join("");
    return (
      t +
      dl +
      `<div style="max-width:260px;margin-bottom:12px"><select id="ressem" aria-label="Semester">${opts(
        RES.map((_, i) => [i, SEM[i]]),
        pick.res,
      )}</select></div>` +
      block(pick.res)
    );
  },
  credential() {
    return (
      card(
        "Request an academic credential",
        `<form data-form="cred" class="fields"><div><label>Document</label><select name="d"><option>Official transcript</option><option>Studentship certificate</option><option>Provisional certificate</option><option>Medium of instruction certificate</option></select></div><div><label>Copies</label><input name="n" type="number" min="1" max="5" value="1" required></div><div><label>Purpose</label><input name="p" required></div><button class="btn">Send request</button></form>`,
      ) +
      card(
        "My requests",
        (S.cred.length
          ? ""
          : empty(
              "No requests yet. Use the form above to send your first one.",
            )) +
          (S.cred.length ? table : () => "")(
            ["Date", "Document", "Copies", "Purpose", "Status"],
            S.cred.map((r) => [
              r.date,
              esc(r.d),
              esc(r.n),
              esc(r.p),
              '<span class="tag warn">Processing</span>',
            ]),
          ),
      )
    );
  },
  payable: () => {
    let prev = 0;
    return ledger()
      .map((l) => {
        const recv = l.total + prev,
          paidNow = l.paid,
          dues = recv - paidNow,
          c = sum(courses(l.i), (x) => x.cr);
        const pre = prev;
        prev = dues;
        return card(
          l.name,
          kv({
            "Cost Package": "651",
            "Per Credit Fee": tk(RATE.credit),
            "Waiver (%)": WAIVER,
            "Dues Upto Previous Semester": tk(pre),
            "Charge of Present Semester": tk(l.total),
            "Total Receivable Amount": tk(recv),
            "Total Received Amount": tk(paidNow),
            "Present Dues": tk(dues),
            "40 Percent Payable (During Registration)": tk(l.total * 0.4 + pre),
            "40 Percent Dues": tk(0),
            "30 Percent Payable (Before Mid term)": tk(l.total * 0.3 + pre),
            "30 Percent Dues": tk(0),
            "30 Percent Payable (Before Final)": tk(l.total * 0.3 + pre),
            "30 Percent/Present Dues": tk(dues),
          }) +
            "<br>" +
            table(
              ["Cost head", "Credit taken", "Cost amount", "Deductive amount"],
              l.all.map((h) => [
                h[0],
                /Course Fee/.test(h[0]) && h[0] != "Foundation Course Fee"
                  ? l.i == 11
                    ? 1
                    : c
                  : "N/A",
                tk(Math.max(h[1], 0)),
                tk(Math.max(-h[1], 0)),
              ]),
              [2, 3],
            ),
          `<span class="tag ${dues > 0 ? "bad" : "ok"}">${dues > 0 ? "Due " + tk(dues) : "Paid"}</span>`,
        );
      })
      .join("");
  },
  payments() {
    const due = totalDue() > 0 ? ledger().filter((l) => l.due > 0) : [];
    const list = S.pays.filter((p) => pick.paysem === "" || p.s == pick.paysem);
    return (
      (ONLINE && due.length
        ? card(
            "",
            '<span class="tag warn">Payments are recorded by the accounts office.</span>',
          )
        : due.length
          ? card(
              "Make a payment (simulation, no real money)",
              `<form data-form="pay" class="fields"><div><label>Semester</label><select name="s">${opts(due.map((l) => [l.i, l.name + " · due " + tk(l.due)]))}</select></div><div><label>Amount (৳)</label><input name="a" type="number" min="1" step="1" required></div><div><label>Method</label><select name="m"><option>Demo mobile wallet</option><option>Demo bank counter</option></select></div><button class="btn">Pay</button></form>`,
            )
          : card("", `<span class="tag ok">All dues cleared</span>`)) +
      card(
        "Payment history",
        `<div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select id="paysem" style="max-width:220px" aria-label="Filter by semester"><option value="">All semesters</option>${opts(
          SEM.slice(0, semCount()).map((s, i) => [i, s]),
          pick.paysem,
        )}</select><button class="btn ghost" data-act="csv">Export CSV</button></div>` +
          table(
            ["#", "Semester", "Date", "Receipt no", "Amount"],
            list.map((p, i) => [i + 1, SEM[p.s], p.date, p.no, tk(p.amt)]),
            [4],
            ["", "Total", "", "", tk(sum(list, (p) => p.amt))],
          ),
      )
    );
  },
  summary() {
    let c = 0;
    const L = ledger();
    return card(
      "Financial summary",
      table(
        ["Semester", "Payable", "Paid", "Dues", "Cumulative dues"],
        L.map((l) => [
          l.name,
          tk(l.total),
          tk(l.paid),
          tk(l.due),
          tk((c += l.due)),
        ]),
        [1, 2, 3, 4],
        [
          "Total",
          tk(sum(L, (l) => l.total)),
          tk(sum(L, (l) => l.paid)),
          tk(c),
          "",
        ],
      ),
      printBtn,
    );
  },
  details: () =>
    `<div style="margin-bottom:12px">${printBtn}</div>` +
    '<div class="noprint">' +
    card(
      "",
      kv({
        "Student ID": esc(SID),
        Name: esc(S.prof.name),
        Program: "BSc in CSE",
      }),
      "",
    ) +
    "</div>" +
    ledger()
      .map((l) =>
        card(
          l.name,
          `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));margin:0"><div>${table(["Cost head / waiver", "Amount"], [...l.heads.map((h) => [h[0], tk(h[1])]), ...l.all.filter((h) => h[1] < 0).map((h) => [h[0], "− " + tk(-h[1])])], [1], ["Payable", tk(l.total)])}</div><div>${table(
            ["Date", "Receipt", "Paid"],
            S.pays
              .filter((p) => p.s == l.i)
              .map((p) => [p.date, p.no, tk(p.amt)]),
            [2],
            ["Total paid", "", tk(l.paid)],
          )}</div></div>`,
          `<span class="tag ${l.due > 0 ? "bad" : "ok"}">Dues ${tk(l.due)}</span>`,
        ),
      )
      .join(""),
  notifications() {
    return card(
      "All notifications",
      table(
        ["Message", ""],
        NOTES.map((n) => [n[0], `<a href="#${n[1]}">Open</a>`]),
      ),
    );
  },
  profile() {
    const p = S.prof;
    return (
      card(
        "Student profile",
        `<div class="av" style="width:90px;height:90px;font-size:28px;margin-bottom:16px">${avatar()}</div>` +
          kv({
            "Student ID": esc(SID),
            "Full name": esc(p.name),
            Email: esc(p.email),
            Phone: esc(p.phone),
            Address: esc(p.address),
            Program: "BSc in CSE",
            Admitted: "Spring 2023",
            Status: '<span class="tag ok">Running</span>',
          }),
        '<a class="btn" href="#edit">Edit profile</a>',
      ) +
      (ONLINE
        ? ""
        : card(
            "Academic history (sample)",
            table(
              ["Exam", "Group", "Year", "GPA"],
              [
                ["SSC", "Science", "2019", "5.00"],
                ["HSC", "Science", "2021", "5.00"],
              ],
            ),
          ))
    );
  },
  edit() {
    const p = S.prof;
    return card(
      "Edit profile",
      `<form data-form="edit" class="fields">${[
        ["name", "Full name", "text"],
        ["email", "Email", "email"],
        ["phone", "Phone", "text"],
        ["address", "Address", "text"],
      ]
        .map(
          ([n, l, t]) =>
            `<div><label>${l}</label><input name="${n}" type="${t}" value="${esc(p[n])}" required ${ONLINE && (n == "name" || n == "email") ? 'readonly title="Only an admin can change this"' : ""}></div>`,
        )
        .join(
          "",
        )}<div><label>Photo (under 500 KB)</label><input name="photo" type="file" accept="image/*"></div><button class="btn">Save changes</button></form>`,
    );
  },
  password: () =>
    card(
      ONLINE ? "Change password" : "Change demo password",
      `<div class="demo" style="margin-bottom:12px">${ONLINE ? "This changes the password of your sign-in account." : "Use a made-up password. It is stored in plain text in this browser."}</div><form data-form="pw" style="display:grid;gap:12px;max-width:340px">${[
        ["o", "Current password"],
        ["n", "New password (6+ characters)"],
        ["c", "Confirm new password"],
      ]
        .map(
          ([n, l]) =>
            `<div><label>${l}</label><input name="${n}" type="password" autocomplete="off" required></div>`,
        )
        .join(
          "",
        )}<button class="btn">Save password</button></form><br><button class="btn ghost" data-act="reset">Reset all demo data</button>`,
    ),
};
const NAV = [
  [
    "",
    ["dashboard", "home", "Dashboard"],
    ["waiver", "percent", "Waiver info"],
    ["cost", "box", "Cost package"],
    ["courses", "book", "Course structure"],
    ["notices", "megaphone", "Notice board"],
  ],
  [
    "Academics",
    ["schedule", "cal", "Semester schedule"],
    ["calendar", "cal", "Academic calendar"],
    ["registration", "edit", "Registration"],
    ["routine", "clock", "Class routine"],
    ["ter", "star", "TER fill up"],
  ],
  [
    "Exams & results",
    ["clearance", "check", "Clearance"],
    ["result", "chart", "Result"],
    ["calculator", "calc", "CGPA calculator"],
    ["credential", "file", "Credential request"],
  ],
  [
    "Finance",
    ["payable", "list", "Payable list"],
    ["payments", "card", "Payments"],
    ["summary", "pie", "Financial summary"],
    ["details", "wallet", "Financial details"],
  ],
];
const TITLES = Object.fromEntries(
  NAV.flatMap((g) => g.slice(1))
    .map((x) => [x[0], x[2]])
    .concat([
      ["notifications", "Notifications"],
      ["profile", "My profile"],
      ["edit", "Edit profile"],
      ["password", "Change password"],
    ]),
);
