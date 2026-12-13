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
    const mate = defaultMate(parent);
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
      if (!qa) return;
      const g = e.target.closest("[data-qa-g]"); if (g) { qa.gender = g.dataset.qaG; qa.list = gen(); qa.name = qa.list[0]; return draw(); }
      if (e.target.closest("[data-qa-re]")) { qa.age = document.getElementById("qaAge").value; qa.list = gen(); qa.name = qa.list[0]; return draw(); }
      const pk = e.target.closest("[data-qa-pick]"); if (pk) { qa.name = pk.dataset.qaPick; document.getElementById("qaName").value = qa.name; sheet.querySelectorAll("[data-qa-pick]").forEach(b => b.classList.toggle("on", b === pk)); return; }
      if (e.target.closest("[data-qa-ok]")) return commit(false);
      if (e.target.closest("[data-qa-more]")) return commit(true);
      if (e.target.closest("[data-qa-x]")) { qa = null; sheet.classList.remove("on"); }
    });
    sheet.addEventListener("change", e => {
      if (qa && e.target.id === "qaMate") { qa.mateId = e.target.value; qa.age = document.getElementById("qaAge").value; qa.list = gen(); qa.name = qa.list[0]; draw(); }
    });
    sheet.addEventListener("input", e => { if (qa && e.target.id === "qaName") qa.name = e.target.value; if (qa && e.target.id === "qaAge") qa.age = e.target.value; });

    const btn = document.getElementById("personQuickName"); if (btn) btn.addEventListener("click", formName);
    const alts = document.getElementById("personNameAlts");
    if (alts) alts.addEventListener("click", e => { const b = e.target.closest("[data-qa-fill]"); if (!b) return; document.getElementById("personName").value = b.dataset.qaFill; alts.querySelectorAll("[data-qa-fill]").forEach(x => x.classList.toggle("on", x === b)); });
    const form = document.getElementById("personForm"); if (form) form.addEventListener("reset", () => { if (alts) alts.innerHTML = ""; });
    // 族譜、名帖上的「快速添子女」
    document.addEventListener("click", e => { const b = e.target.closest("[data-quick-child]"); if (b) { e.preventDefault(); e.stopPropagation(); open(Number(b.dataset.quickChild)); } }, true);
  });

  window.zongzuQuickAdd = { open, formName };
})();
