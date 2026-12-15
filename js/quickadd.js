// quickadd.js
// 快速添人：
// 1) 名帖與族譜上的「快速添子女」：選兒子或女兒、選另一位父母，名字依家族字輩自動取好，可換一個或直接改，確定就入譜。
// 2) 「建立人物」表單姓名旁的「快速取名」：依所選家族、性別（新增子女時連同父母字輩）產生名字，填進欄位後仍可修改。

(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? Y() - p.birthYear : null;
  const famLabel = f => { if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const WIFE = ["婚配", "正妻", "正室", "繼室", "入贅"];
  const N = () => window.zongzuNaming;

  // 配偶（不含退親、離異；已故的也列入，孩子可能是遺腹子或早年所生）
  function mates(p) {
    return (p.spouseRelations || []).filter(r => r.matchStage !== "已離異" && r.type !== "訂婚" && r.matchStage !== "婚期籌備")
      .map(r => ({ r, w: P(r.id) })).filter(x => x.w);
  }
  function defaultMate(p) {
    const ms = mates(p).filter(x => !x.w.deceased);
    return (ms.find(x => WIFE.includes(x.r.type)) || ms[0] || mates(p)[0] || {}).w || null;
  }
  // 依父母決定家族與名分
  function shape(parent, mate) {
    const dad = parent.gender === "男" ? parent : (mate && mate.gender === "男" ? mate : null);
    const mom = parent.gender === "女" ? parent : (mate && mate.gender === "女" ? mate : null);
    const famId = (dad && dad.familyId) || (mom && mom.familyId) || parent.familyId || null;
    let role = "嫡支子女";
    if (dad && mom) { const r = (dad.spouseRelations || []).find(x => x.id === mom.id); if (r && !WIFE.includes(r.type)) role = "庶出子女"; }
    return { dad, mom, famId, role };
  }
  function names(famId, gender, dad, mom, n) {
    const out = new Set();
    for (let i = 0; i < n * 6 && out.size < n; i++) out.add(N().makeName(famId, gender, dad, mom));
    return [...out];
  }

  // ---------- 快速添子女 ----------
  let qa = null;
  function open(parentId) {
    const parent = P(parentId); if (!parent || !N()) return;
    const mate = defaultMate(parent); sp = null;
    qa = { parent, mateId: mate ? mate.id : "", gender: "男", age: "0" };
    qa.list = gen(); qa.name = qa.list[0];
    draw();
  }
  function gen() { const s = shape(qa.parent, P(qa.mateId)); return names(s.famId, qa.gender, s.dad, s.mom, 5); }
  function draw() {
    const { parent } = qa, s = shape(parent, P(qa.mateId)), ms = mates(parent);
    const fam = F(s.famId);
    box(`<div class="h-k">快速添子女</div><h3>${esc(parent.name)}</h3>
      <div class="qa-form">
        <div class="qa-row"><span class="qa-l">性別</span>
          <div class="qa-seg">${["男", "女"].map(g => `<button type="button" data-qa-g="${g}" class="${qa.gender === g ? "on" : ""}">${g === "男" ? "兒子" : "女兒"}</button>`).join("")}</div></div>
        <label class="qa-row"><span class="qa-l">${parent.gender === "女" ? "父親" : "母親"}</span>
          <select id="qaMate">${ms.map(x => `<option value="${x.w.id}"${String(x.w.id) === String(qa.mateId) ? " selected" : ""}>${esc(x.w.name)}（${esc(x.r.type || "配偶")}${x.w.deceased ? "・已故" : ""}）</option>`).join("")}<option value=""${qa.mateId === "" ? " selected" : ""}>不詳／未載入族譜</option></select></label>
        <label class="qa-row"><span class="qa-l">姓名</span>
          <span class="qa-name"><input id="qaName" type="text" value="${esc(qa.name)}" autocomplete="off"><button type="button" data-qa-re>換一批</button></span></label>
        <div class="qa-alts">${qa.list.map(n => `<button type="button" data-qa-pick="${esc(n)}" class="${n === qa.name ? "on" : ""}">${esc(n)}</button>`).join("")}</div>
        <label class="qa-row"><span class="qa-l">年齡或出生年</span><input id="qaAge" type="text" inputmode="numeric" value="${esc(qa.age)}" placeholder="0 或 ${Y()}"></label>
        <p class="hint">入${esc(famLabel(fam))}・${esc(s.role)}${s.dad ? `・父 ${esc(s.dad.name)}` : ""}${s.mom ? `・母 ${esc(s.mom.name)}` : ""}。名字依${fam && fam.genPoem ? "家族字輩" : "同輩兄姊、堂兄姊的輩字"}取，直接改也可以。</p>
      </div>
      <div class="h-opts"><button data-qa-ok>確定入譜</button><button data-qa-more>入譜，再添一位</button><button data-qa-x class="g-sub">取消</button></div>`);
  }
  function commit(again) {
    const name = (document.getElementById("qaName").value || "").trim();
    if (!name) { advisorSay("請先取個名字。"); return; }
    let ageIn = (document.getElementById("qaAge").value || "0").trim();
    const n = Number(ageIn); if (!Number.isNaN(n) && n >= 0 && n < 150) ageIn = String(Y() - Math.round(n));   // 年齡換成出生年（0 歲＝今年出生）
    const { parent } = qa, s = shape(parent, P(qa.mateId));
    const keepChildMode = state.childModeParentId; state.childModeParentId = null;
    const p = addPerson({ name, ageOrBirthInput: ageIn, gender: qa.gender, role: s.role, familyId: s.famId, occupation: "", residence: parent.residence || "", notes: "" });
    state.childModeParentId = keepChildMode;
    if (!p) return;
    [s.dad, s.mom].filter(Boolean).forEach(x => linkParentChild(x, p, { ignoreRule: true, silent: true }));
    try { normalizeRelations(); } catch (e) {}
    if (p.birthYear === Y()) { try { recordChronicle({ year: Y(), kind: "birth", personId: p.id, name: p.name, motherId: s.mom ? s.mom.id : null, fatherId: s.dad ? s.dad.id : null }); } catch (e) {} }
    // 族譜停在父母身上，方便接著看、接著添
    state.selectedPersonId = parent.id; state.selectedFamilyId = parent.familyId || null;
    saveState();
    try { renderFamilies(); renderFamilyDetail(); renderPersonDetail(); } catch (e) {}
    advisorSay(`${parent.name}${qa.gender === "男" ? "添了一子" : "添了一女"}：${p.name}。`);
    if (again) { qa.list = gen(); qa.name = qa.list[0]; draw(); }
    else document.getElementById("gameSheet").classList.remove("on");
  }
  function box(html) { document.getElementById("gameBox").innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; document.getElementById("gameSheet").classList.add("on"); }

  // ---------- 快速新增配偶 ----------
  // 直接新建一位配偶：家族從現有家族挑，名字依姓氏快速取好，可換、可改，確定就結親並寫入族譜。
  const STANDS = ["上品世家", "中品仕宦", "尋常人家", "寒微之家"];
  const standIdx = f => { const i = STANDS.indexOf(f && f.standing); return i < 0 ? 2 : i; };
  let sp = null;
  function spouseNames(famId, gender, n) {
    const fam = F(famId), sur = fam ? fam.name : "", pool = N().poolOf(gender), taken = new Set(state.persons.map(p => p.name)), out = new Set();
    const pick = L => L[Math.floor(Math.random() * L.length)];
    for (let i = 0; i < 200 && out.size < n; i++) {
      const g = Math.random() < .35 ? pick(pool) : pick(pool) + pick(pool);
      if (g.length === 2 && g[0] === g[1]) continue;
      if (!taken.has(sur + g)) out.add(sur + g);
    }
    return [...out];
  }
  function typesFor(p) { return p.gender === "女" ? ["婚配", "入贅"] : ["婚配", "繼室", "平妻", "妾"]; }
  function openSpouse(pid) {
    const p = P(pid); if (!p || !N()) return;
    const g = p.gender === "女" ? "男" : "女";
    const hasWife = mates(p).some(x => !x.w.deceased && WIFE.includes(x.r.type));
    const near = state.families.filter(f => f.id !== p.familyId && Math.abs(standIdx(f) - standIdx(F(p.familyId))) <= 1);
    const fam = near[Math.floor(Math.random() * near.length)] || state.families.find(f => f.id !== p.familyId) || state.families[0];
    const a = age(p);
    sp = { p, gender: g, famId: fam ? fam.id : null, type: p.gender !== "男" ? "婚配" : hasWife ? "妾" : mates(p).some(x => x.w.deceased && WIFE.includes(x.r.type)) ? "繼室" : "婚配", age: a == null ? "" : String(Math.max(14, g === "女" ? a - 2 : a + 2)), year: String(Y()) };
    sp.list = spouseNames(sp.famId, g, 5); sp.name = sp.list[0];
    drawSpouse();
  }
  function drawSpouse() {
    const { p } = sp;
    const opts = state.families.slice().sort((x, y) => (x.id === p.familyId) - (y.id === p.familyId) || standIdx(x) - standIdx(y))
      .map(f => `<option value="${f.id}"${f.id === sp.famId ? " selected" : ""}>${esc(famLabel(f))}・${esc(f.standing || "尋常人家")}${f.id === p.familyId ? "（同族）" : ""}</option>`).join("");
    box(`<div class="h-k">快速新增配偶</div><h3>${esc(p.name)}</h3>
      <div class="qa-form">
        <div class="qa-row qa-stack"><span class="qa-l">出身家族</span><select id="spFam">${opts}</select></div>
        <div class="qa-row"><span class="qa-l">名分</span>
          <div class="qa-seg">${typesFor(p).map(t => `<button type="button" data-sp-t="${t}" class="${sp.type === t ? "on" : ""}">${p.gender === "女" ? (t === "婚配" ? "出嫁" : "招贅") : t === "婚配" ? "正室" : t}</button>`).join("")}</div></div>
        <label class="qa-row"><span class="qa-l">姓名</span>
          <span class="qa-name"><input id="spName" type="text" value="${esc(sp.name)}" autocomplete="off"><button type="button" data-sp-re>換一批</button></span></label>
        <div class="qa-alts" id="spAlts">${altsHtml()}</div>
        <label class="qa-row"><span class="qa-l">年齡或出生年</span><input id="spAge" type="text" inputmode="numeric" value="${esc(sp.age)}"></label>
        <label class="qa-row"><span class="qa-l">成婚年份</span><input id="spYear" type="text" inputmode="numeric" value="${esc(sp.year)}" placeholder="可留空"></label>
        <p class="hint" id="spLine">${esc(spouseLine())}名字可點選替換或直接修改。</p>
      </div>
      <div class="h-opts"><button data-sp-ok>確定結親</button><button data-sp-x class="g-sub">取消</button></div>`);
  }
  // 說明一句話：女子新增配偶時是「她嫁給誰」，男子是「誰嫁給他、什麼名分」
  function spouseLine() {
    const { p } = sp, fam = famLabel(F(sp.famId)), nm = sp.name || "新人";
    if (p.gender === "女") return sp.type === "入贅" ? `${fam}的${nm}入贅，為${p.name}之夫。` : `${p.name}嫁與${fam}的${nm}為正室。`;
    const role = { 婚配: "正室", 繼室: "繼室", 平妻: "平妻", 妾: "妾" }[sp.type] || sp.type;
    return `${fam}的${nm}${sp.type === "妾" ? "入門" : "嫁入"}，為${p.name}之${role}。`;
  }
  function altsHtml() { return sp.list.map(n => `<button type="button" data-sp-pick="${esc(n)}" class="${n === sp.name ? "on" : ""}">${esc(n)}</button>`).join(""); }
  // 換家族時只更新名字與說明，不重畫整個視窗（家族篩選框打字時才不會被清掉）
  function refreshSpNames() { const a = document.getElementById("spAlts"), n = document.getElementById("spName"); if (a) a.innerHTML = altsHtml(); if (n) n.value = sp.name; refreshSpLine(); }
  function refreshSpLine() { const el = document.getElementById("spLine"); if (el && sp) el.textContent = spouseLine() + "名字可點選替換或直接修改。"; }
  function keepSpInputs() { sp.age = document.getElementById("spAge").value; sp.year = document.getElementById("spYear").value; sp.name = document.getElementById("spName").value; }
  function commitSpouse() {
    keepSpInputs();
    const { p } = sp, name = (sp.name || "").trim();
    if (!name) { advisorSay("請先取個名字。"); return; }
    let ageIn = (sp.age || "").trim(); const n = Number(ageIn);
    if (ageIn !== "" && !Number.isNaN(n) && n >= 0 && n < 150) ageIn = String(Y() - Math.round(n));
    // 成婚年份可留空（不詳）；留空時不寫進大事記
    const yv = (sp.year || "").trim(), my = Number(yv); const marryYear = yv === "" || Number.isNaN(my) ? null : Math.round(my);
    const keep = state.childModeParentId; state.childModeParentId = null;
    const w = addPerson({ name, ageOrBirthInput: ageIn, gender: sp.gender, role: "內眷（內郎）", familyId: sp.famId, occupation: "", residence: p.residence || "", notes: "" });
    state.childModeParentId = keep;
    if (!w) return;
    [[p, w], [w, p]].forEach(([x, y]) => {
      x.spouseIds = x.spouseIds || []; if (!x.spouseIds.includes(y.id)) x.spouseIds.push(y.id);
      x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push(Object.assign({ id: y.id, type: sp.type, marryYear, matchStage: "已婚" }, marryYear == null ? { chronPending: true } : {}));
    });
    try { normalizeRelations(); } catch (e) {}
    const man = p.gender === "女" ? w : p, wo = man === p ? w : p;
    const verb = sp.type === "妾" ? "納妾" : sp.type === "平妻" ? "娶平妻" : sp.type === "入贅" ? "入贅" : sp.type === "繼室" ? "續娶" : "成婚";
    if (marryYear != null) try { (state.chronicle = state.chronicle || []).push({ year: marryYear, kind: "event", eventKind: "marriage", decision: `${verb}：${man.name} × ${wo.name}`, actors: { person1Id: man.id, person2Id: wo.id } }); } catch (e) {}
    state.selectedPersonId = p.id; state.selectedFamilyId = p.familyId || null;
    saveState();
    try { renderFamilies(); renderFamilyDetail(); renderPersonDetail(); } catch (e) {}
    advisorSay(`${verb}：${man.name} × ${wo.name}（${famLabel(F(w.familyId))}）。`);
    sp = null; document.getElementById("gameSheet").classList.remove("on");
  }

  // ---------- 表單的快速取名 ----------
  function formName() {
    const fs = document.getElementById("personFamily"), gs = document.getElementById("personGender"), nm = document.getElementById("personName");
    if (!nm || !N()) return;
    const famId = fs && fs.value ? Number(fs.value) : null;
    let gender = gs ? gs.value : "";
    let dad = null, mom = null;
    const parent = P(state.childModeParentId);
    if (parent) { const s = shape(parent, defaultMate(parent)); dad = s.dad; mom = s.mom; }
    if (!famId) { advisorSay("請先選擇隸屬家族，才能依姓氏取名。"); return; }
    const list = names(famId, gender, dad, mom, 5);
    nm.value = list[0];
    const alts = document.getElementById("personNameAlts");
    if (alts) alts.innerHTML = list.map(n => `<button type="button" data-qa-fill="${esc(n)}" class="${n === list[0] ? "on" : ""}">${esc(n)}</button>`).join("") + `<span class="hint">${gender ? "" : "未選性別，字從男女字庫混取。"}點選即換，也可直接修改。</span>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sheet = document.getElementById("gameSheet");
    sheet.addEventListener("click", e => {
      if (sp) {
        const t = e.target.closest("[data-sp-t]"); if (t) { keepSpInputs(); sp.type = t.dataset.spT; return drawSpouse(); }
        if (e.target.closest("[data-sp-re]")) { keepSpInputs(); sp.list = spouseNames(sp.famId, sp.gender, 5); sp.name = sp.list[0]; return drawSpouse(); }
        const pk = e.target.closest("[data-sp-pick]"); if (pk) { sp.name = pk.dataset.spPick; document.getElementById("spName").value = sp.name; refreshSpLine(); sheet.querySelectorAll("[data-sp-pick]").forEach(b => b.classList.toggle("on", b === pk)); return; }
        if (e.target.closest("[data-sp-ok]")) return commitSpouse();
        if (e.target.closest("[data-sp-x]")) { sp = null; sheet.classList.remove("on"); return; }
      }
      if (!qa) return;
      const g = e.target.closest("[data-qa-g]"); if (g) { qa.gender = g.dataset.qaG; qa.list = gen(); qa.name = qa.list[0]; return draw(); }
      if (e.target.closest("[data-qa-re]")) { qa.age = document.getElementById("qaAge").value; qa.list = gen(); qa.name = qa.list[0]; return draw(); }
      const pk = e.target.closest("[data-qa-pick]"); if (pk) { qa.name = pk.dataset.qaPick; document.getElementById("qaName").value = qa.name; sheet.querySelectorAll("[data-qa-pick]").forEach(b => b.classList.toggle("on", b === pk)); return; }
      if (e.target.closest("[data-qa-ok]")) return commit(false);
      if (e.target.closest("[data-qa-more]")) return commit(true);
      if (e.target.closest("[data-qa-x]")) { qa = null; sheet.classList.remove("on"); }
    });
    sheet.addEventListener("change", e => {
      if (sp && e.target.id === "spFam") { keepSpInputs(); const v = Number(e.target.value); if (!v || v === sp.famId) return; const old = F(sp.famId); sp.famId = v; if (!old || (sp.name || "").indexOf(old.name) === 0) { sp.list = spouseNames(sp.famId, sp.gender, 5); sp.name = sp.list[0]; } refreshSpNames(); }
      if (qa && e.target.id === "qaMate") { qa.mateId = e.target.value; qa.age = document.getElementById("qaAge").value; qa.list = gen(); qa.name = qa.list[0]; draw(); }
    });
    sheet.addEventListener("input", e => { if (sp && e.target.id === "spName") { sp.name = e.target.value; refreshSpLine(); } });
    sheet.addEventListener("input", e => { if (qa && e.target.id === "qaName") qa.name = e.target.value; if (qa && e.target.id === "qaAge") qa.age = e.target.value; });

    const btn = document.getElementById("personQuickName"); if (btn) btn.addEventListener("click", formName);
    const alts = document.getElementById("personNameAlts");
    if (alts) alts.addEventListener("click", e => { const b = e.target.closest("[data-qa-fill]"); if (!b) return; document.getElementById("personName").value = b.dataset.qaFill; alts.querySelectorAll("[data-qa-fill]").forEach(x => x.classList.toggle("on", x === b)); });
    const form = document.getElementById("personForm"); if (form) form.addEventListener("reset", () => { if (alts) alts.innerHTML = ""; });
    // 族譜、名帖上的「快速添子女」
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-quick-child]"); if (b) { e.preventDefault(); e.stopPropagation(); sp = null; return open(Number(b.dataset.quickChild)); }
      const s2 = e.target.closest("[data-quick-spouse]"); if (s2) { e.preventDefault(); e.stopPropagation(); qa = null; return openSpouse(Number(s2.dataset.quickSpouse)); }
    }, true);
  });

  window.zongzuQuickAdd = { open, openSpouse, formName };
})();
