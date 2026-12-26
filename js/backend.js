/* Online mode: real login, data from Supabase. Does nothing while config.js is empty. */
if (ONLINE) {
  const GRADES = {
    "A+": 4,
    A: 3.75,
    "A-": 3.5,
    "B+": 3.25,
    B: 3,
    "B-": 2.75,
    "C+": 2.5,
    C: 2.25,
    D: 2,
    F: 0,
  };

  async function loadStudent() {
    const uid = tokens.get().uid;
    const [profiles, notices, results, fees, payments] = await Promise.all([
      db.list("profiles", `&id=eq.${uid}`),
      db.list("notices", "&order=published.desc,id.desc"),
      db.list("results", `&student=eq.${uid}`),
      db.list("fees", `&student=eq.${uid}&order=id`),
      db.list("payments", `&student=eq.${uid}&order=semester,paid_on`),
    ]);
    const me = profiles[0];
    if (!me) throw new Error("No student profile found for this login");

    SID = me.student_id;
    KEY = "portal-" + uid; // each account keeps its own local settings
    let local = null;
    try {
      local = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {}
    S = local?.prof ? local : { ...initial(), dark: S.dark, lang: S.lang };
    for (const k of ["name", "email", "phone", "address"]) S.prof[k] = me[k];
    S.pays = payments.map((p) => ({
      s: p.semester,
      date: dmy(p.paid_on),
      no: esc(p.receipt),
      amt: Number(p.amount),
    }));

    for (let i = 0; i < RES.length; i++) {
      const got = new Map(
        results
          .filter((r) => r.semester === i)
          .map((r) => [r.course_code, r.grade]),
      );
      RES[i] = PLAN[i]
        .filter((c) => got.has(c.code))
        .map((c) => ({
          ...c,
          g: got.get(c.code),
          gp: GRADES[got.get(c.code)],
        }));
    }
    for (let i = 0; i < 12; i++)
      FEES[i] = fees
        .filter((f) => f.semester === i)
        .map((f) => [esc(f.head), Number(f.amount)]);

    BOARD.splice(
      0,
      BOARD.length,
      ...notices.map((n) => [
        dmy(n.published),
        n.category,
        esc(n.title),
        esc(n.body),
      ]),
    );
    NOTES.splice(
      0,
      NOTES.length,
      ...notices.slice(0, 5).map((n) => [esc(n.title), "notices"]),
    );
    save();
  }

  const readImage = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read the image"));
      reader.readAsDataURL(file);
    });

  async function enter() {
    await loadStudent();
    logged = true;
    session(true);
    go(fromHash());
  }
  const fail = (message) => {
    tokens.set(null);
    logged = false;
    session(false);
    render();
    $("#le").textContent = message;
  };

  // login screen
  document.body.classList.add("online");
  $("#lf .demo").textContent =
    "Sign in with the account your admin created for you.";
  $("label[for=sid]").textContent = "Email";
  $("label[for=pw]").textContent = "Password";
  $("#sid").type = "email";
  $("#sid").value = "";
  $("#pw").value = "";

  // capture phase: handle these forms before the demo handlers in app.js
  addEventListener(
    "submit",
    async (e) => {
      const f = e.target;
      const kind = f.id === "lf" ? "login" : f.dataset.form;
      if (!["login", "edit", "pw"].includes(kind)) return;
      e.preventDefault();
      e.stopPropagation();
      const d = new FormData(f);
      try {
        if (kind === "login") {
          $("#le").textContent = "Signing in…";
          await signIn($("#sid").value.trim(), $("#pw").value);
          await enter();
          $("#le").textContent = "";
          $("#pw").value = "";
        }
        if (kind === "edit") {
          const values = {
            phone: d.get("phone").trim(),
            address: d.get("address").trim(),
          };
          const file = d.get("photo");
          if (
            file?.size &&
            (file.size > 500000 || !file.type.startsWith("image/"))
          )
            return toast("Choose an image under 500 KB");
          await db.edit("profiles", "id=eq." + tokens.get().uid, values);
          Object.assign(S.prof, values);
          // the photo stays in this browser only
          if (file?.size) S.prof.photo = await readImage(file);
          save();
          toast("Profile saved");
          go("profile");
        }
        if (kind === "pw") {
          if (d.get("n").length < 6)
            return toast("New password needs 6 or more characters");
          if (d.get("n") !== d.get("c"))
            return toast("New passwords do not match");
          await signIn(S.prof.email, d.get("o"));
          await authed("/auth/v1/user", {
            method: "PUT",
            body: { password: d.get("n") },
          });
          f.reset();
          toast("Password changed");
        }
      } catch (error) {
        kind === "login" ? fail(error.message) : toast(error.message);
      }
    },
    true,
  );
  addEventListener(
    "click",
    (e) => {
      if (!e.target.closest("[data-act=logout]")) return;
      const t = tokens.get();
      tokens.set(null);
      session(false);
      // reload so no data from this account stays in memory
      request("/auth/v1/logout?scope=local", {
        method: "POST",
        token: t?.access,
      })
        .catch(() => {})
        .finally(() => location.replace(location.pathname));
    },
    true,
  );

  // never show sample data while the real data is loading
  const wasSignedIn = session() && tokens.get();
  logged = false;
  render();
  if (wasSignedIn) enter().catch((error) => fail(error.message));
}
