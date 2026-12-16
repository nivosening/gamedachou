// advisor-chart.js
// 輔佐官「分布圖」：分布 年齡／容貌／體能／學識／男女／功名，可加 男、女、行伍、含已故、家族名。
// 圖畫在輔佐官對話裡；點任一長條，列出該區間的人。

(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ageOf = p => p.birthYear == null ? null : (p.deceased && p.deathYear ? p.deathYear : state.gameYear) - p.birthYear;
  const famLabel = p => { const f = state.families.find(x => x.id === p.familyId); if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const G = () => window.zongzuGame || {};
  const PH = () => window.zongzuPhys;
  const learnOf = p => (p.study && p.study.learn) || 0;
  const DEG = ["秀才", "舉人", "進士", "狀元"];
  const KINDS = ["年齡", "容貌", "體能", "學識", "藝能", "風月", "男女", "功名"];
  const adultOn = () => !!(window.ZONGZU_ADULT && window.ZONGZU_ADULT.on());
  const TL = () => window.zongzuTalent;

  const charts = {}; let seq = 0;

  const scoreBins = () => [[0, 19, "0–19"], [20, 29, "20–29"], [30, 39, "30–39"], [40, 49, "40–49"], [50, 59, "50–59"], [60, 69, "60–69"], [70, 79, "70–79"], [80, 89, "80–89"], [90, 100, "90–100"]];
  const ageBins = () => { const b = []; for (let a = 0; a < 80; a += 10) b.push([a, a + 9, `${a}–${a + 9} 歲`]); b.push([80, 999, "80 歲以上"]); return b; };

  function stats(vals) {
    if (!vals.length) return "";
    const s = vals.slice().sort((a, b) => a - b), avg = s.reduce((x, y) => x + y, 0) / s.length;
    const med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    return `平均 ${avg.toFixed(1)}・中位數 ${Math.round(med)}・最低 ${s[0]}・最高 ${s[s.length - 1]}`;
  }

  // 依指令算出 { title, sub, rows:[{label, m:[人], f:[人]}], unit, note }
  function build(kind, opt) {
    let pool = state.persons.filter(p => (opt.dead || !p.deceased) && (!opt.gender || p.gender === opt.gender) && (!opt.fam || famLabel(p).includes(opt.fam)));
    if (opt.mil) { const ph = PH(); pool = pool.filter(p => ph && ph.military(p)); }
    let valOf, bins, note = "", sub = "";
    if (kind === "年齡") { valOf = ageOf; bins = ageBins(); }
    else if (kind === "容貌") { const g = G(); if (!g.looksOf) return null; valOf = p => g.looksOf(p); bins = scoreBins(); }
    else if (kind === "體能") { const ph = PH(); if (!ph) return null; valOf = p => ph.of(p); bins = scoreBins(); }
    else if (kind === "藝能") { const t = TL(); if (!t) return null; valOf = p => t.arts(p); bins = scoreBins(); }
    else if (kind === "風月") { const t = TL(); if (!t || !adultOn()) return null; pool = pool.filter(p => (ageOf(p) ?? 0) >= 18); valOf = p => t.love(p); bins = scoreBins(); note = "只算滿十八歲的人。"; }
    else if (kind === "學識") {
      const none = pool.filter(p => !learnOf(p)).length;
      pool = pool.filter(p => learnOf(p) > 0); valOf = learnOf; bins = scoreBins();
      if (none) note = `另有 ${none} 人未曾讀書，不列入。`;
    }
    if (valOf) {
      const known = pool.filter(p => valOf(p) != null);
      const rows = bins.map(([a, b, label]) => { const ps = known.filter(p => { const v = valOf(p); return v >= a && v <= b; }); return { label, m: ps.filter(p => p.gender === "男"), f: ps.filter(p => p.gender !== "男") }; });
      sub = stats(known.map(valOf));
      if (pool.length - known.length) note += `另有 ${pool.length - known.length} 人年歲不詳。`;
      return { rows, sub, note, valOf, total: known.length };
    }
    if (kind === "男女") {
      const rows = ageBins().map(([a, b, label]) => { const ps = pool.filter(p => { const v = ageOf(p); return v != null && v >= a && v <= b; }); return { label, m: ps.filter(p => p.gender === "男"), f: ps.filter(p => p.gender !== "男") }; });
      const un = pool.filter(p => ageOf(p) == null); if (un.length) rows.push({ label: "年歲不詳", m: un.filter(p => p.gender === "男"), f: un.filter(p => p.gender !== "男") });
      const mm = pool.filter(p => p.gender === "男").length, ff = pool.length - mm;
      sub = `男 ${mm} 人・女 ${ff} 人・男女比 ${ff ? (mm / ff * 100).toFixed(0) : "—"}：100`;
      return { rows, sub, note, total: pool.length };
    }
    if (kind === "功名") {
      const adults = pool.filter(p => (ageOf(p) ?? 0) >= 12);
      const rows = ["無功名", ...DEG].map(d => { const ps = adults.filter(p => d === "無功名" ? !DEG.includes(p.degree) : p.degree === d); return { label: d, m: ps.filter(p => p.gender === "男"), f: ps.filter(p => p.gender !== "男") }; });
      const got = adults.filter(p => DEG.includes(p.degree)).length;
      sub = `十二歲以上 ${adults.length} 人，有功名 ${got} 人（${adults.length ? (got / adults.length * 100).toFixed(1) : 0}%）`;
      return { rows, sub, note, total: adults.length };
    }
    return null;
  }

  function render(kind, opt) {
    const r = build(kind, opt);
    const scope = `${opt.gender ? opt.gender + "子" : ""}${opt.mil ? "・行伍" : ""}${opt.fam ? "・" + opt.fam : ""}${opt.dead ? "・含已故" : "・在世"}`.replace(/^・/, "");
    if (!r) { advisorSay(kind === "風月" && !adultOn() ? "風月要先打開 18禁劇情才看得到。" : `${kind}資料尚未就緒。`); return; }
    if (!r.total) { advisorSay(`${kind}分布（${scope}）：查無此人。`); return; }
    const id = ++seq; charts[id] = { kind, opt, r };
    const max = Math.max(1, ...r.rows.map(x => x.m.length + x.f.length));
    const split = !opt.gender;
    const rows = r.rows.map((x, i) => {
      const n = x.m.length + x.f.length, wm = x.m.length / max * 100, wf = x.f.length / max * 100;
      return `<button type="button" class="ac-row" data-ac="${id}:${i}"${n ? "" : " disabled"}><span class="ac-lab">${esc(x.label)}</span><span class="ac-bar">${split ? `<i class="ac-m" style="width:${wm}%"></i><i class="ac-f" style="width:${wf}%"></i>` : `<i class="${opt.gender === "男" ? "ac-m" : "ac-f"}" style="width:${wm + wf}%"></i>`}</span><span class="ac-n">${n}${split && n ? `<small>${x.m.length}／${x.f.length}</small>` : ""}</span></button>`;
    }).join("");
    advisorSay(`${kind}分布（${scope}）共 ${r.total} 人：`);
    const log = document.getElementById("advisorLog"); if (!log) return;
    const div = document.createElement("div");
    div.className = "adv-chart";
    div.innerHTML = `<p class="ac-sub">${esc(r.sub)}</p>${split ? `<p class="ac-key"><i class="ac-m"></i>男　<i class="ac-f"></i>女　（右側小字：男／女）</p>` : ""}${rows}${r.note ? `<p class="ac-note">${esc(r.note)}</p>` : ""}<p class="ac-note">點任一長條，列出該區間的人。</p>`;
    log.appendChild(div); log.scrollTop = log.scrollHeight;
    try { window.advisorReveal && window.advisorReveal(); } catch (e) {}
  }

  function listBin(id, i) {
    const c = charts[id]; if (!c) return; const x = c.r.rows[i]; if (!x) return;
    const ps = [...x.m, ...x.f];
    const v = c.r.valOf;
    if (v) ps.sort((a, b) => (v(b) ?? 0) - (v(a) ?? 0)); else ps.sort((a, b) => (ageOf(b) ?? 0) - (ageOf(a) ?? 0));
    const g = G(), ph = PH();
    const line = p => [p.gender || "", `${ageOf(p) ?? "?"}歲`, c.kind === "容貌" && g.looksOf ? `容貌 ${g.looksOf(p)}` : "", c.kind === "體能" && ph ? `體能 ${ph.of(p)}` : "", c.kind === "學識" ? `學識 ${learnOf(p)}` : "", c.kind === "藝能" && TL() ? `藝能 ${TL().arts(p)}` : "", c.kind === "風月" && TL() ? `風月 ${TL().love(p)}` : "", c.kind === "功名" && p.degree ? p.degree : "", p.deceased ? "已故" : "", famLabel(p)].filter(Boolean).join("・");
    userSay(`${c.kind}分布：${x.label}`);
    window.advisorSayPeople(`${c.kind}「${x.label}」共 ${ps.length} 人${ps.length > 40 ? "，先列前 40 位" : ""}：`, ps.slice(0, 40), line);
  }

  function menu() {
    advisorSay("要看哪一種分布？也可以直接輸入，例如「分布 容貌 女」「分布 體能 行伍」「分布 年齡 慕容」「分布 男女 含已故」。");
    const log = document.getElementById("advisorLog"); if (!log) return;
    const div = document.createElement("div");
    div.className = "adv-chart-menu";
    div.innerHTML = KINDS.filter(k => k !== "風月" || adultOn()).map(k => `<button type="button" data-ac-kind="${k}">${k}</button>`).join("");
    log.appendChild(div); log.scrollTop = log.scrollHeight;
    try { window.advisorReveal && window.advisorReveal(); } catch (e) {}
  }

  function parse(text) {
    const m = text.match(/^(?:分布|分佈)圖?\s*(.*)$/); if (!m) return null;
    const words = m[1].trim().split(/\s+/).filter(Boolean);
    const kind = words.includes("性別") ? "男女" : (words.find(w => KINDS.includes(w)) || null);
    const rest = words.filter(w => !KINDS.includes(w) && w !== "性別");
    const opt = { gender: rest.find(w => w === "男" || w === "女") || null, mil: rest.includes("行伍"), dead: rest.includes("含已故") };
    opt.fam = rest.find(w => !["男", "女", "行伍", "含已故"].includes(w)) || null;
    return { kind, opt };
  }

  const orig = window.handleAdvisorCommand;
  window.handleAdvisorCommand = function (cmd) {
    const text = (cmd || "").trim();
    const q = parse(text);
    if (q) {
      userSay(text);
      const i = document.getElementById("advisorCommand"); if (i) i.value = "";
      if (!q.kind) menu(); else render(q.kind, q.opt);
      return;
    }
    return orig.apply(this, arguments);
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ac]");
    if (b) { const [id, i] = b.dataset.ac.split(":").map(Number); listBin(id, i); return; }
    const k = e.target.closest("[data-ac-kind]");
    if (k) { userSay(`分布 ${k.dataset.acKind}`); render(k.dataset.acKind, { gender: null, mil: false, dead: false, fam: null }); }
  });
})();
