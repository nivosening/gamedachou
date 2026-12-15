// advisor-delete.js：在輔佐官刪除人物
// 輸入姓名（或指令「刪除 某某」）→ 同名時列出讓家主挑 → 遊戲內確認 → 刪除並清掉相關紀錄。刪錯了可以按頂部「↶ 復原」。
(function () {
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const famName = p => { const f = p && p.familyId != null && state.families.find(f => f.id === p.familyId); return f ? f.name + "家" : "無家族"; };
  const ageTxt = p => p.birthYear == null ? "年歲不詳" : p.deceased ? `已故（享年 ${(p.deathYear ?? state.gameYear) - p.birthYear}）` : `${state.gameYear - p.birthYear}歲`;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function find(name) {
    const n = name.trim(); if (!n) return [];
    const exact = state.persons.filter(p => p.name === n);
    return exact.length ? exact : state.persons.filter(p => (p.name || "").includes(n));
  }

  function ask(name) {
    const list = find(name);
    if (!list.length) return advisorSay(`查無「${name}」此人。`);
    if (list.length === 1) return confirmDelete(list[0].id);
    advisorSay(`有 ${list.length} 位符合「${name}」，請家主指明要刪除哪一位：`);
    const log = document.getElementById("advisorLog"), div = document.createElement("div");
    div.className = "adv-people adv-del-list";
    div.innerHTML = list.slice(0, 20).map(p => `<button type="button" data-adv-del="${p.id}"><b>${esc(p.name)}</b><span>${esc(famName(p))}・${esc(p.gender || "")}・${esc(ageTxt(p))}${p.role ? "・" + esc(p.role) : ""}</span></button>`).join("");
    log.appendChild(div); log.scrollTop = log.scrollHeight;
  }

  function confirmDelete(id) {
    const p = P(id); if (!p) return;
    const sp = (p.spouseRelations || []).length, ch = (p.childIds || []).length || state.persons.filter(q => (q.parentIds || []).includes(p.id)).length, pa = (p.parentIds || []).length;
    const rel = [sp && `配偶 ${sp} 位`, ch && `子女 ${ch} 位`, pa && `父母 ${pa} 位`].filter(Boolean).join("、");
    const go = ok => { if (ok) remove(id); else advisorSay(`已取消，「${p.name}」的記錄保留。`); };
    const opt = { title: `刪除「${p.name}」`, body: `${famName(p)}・${p.gender || ""}・${ageTxt(p)}\n${rel ? `與${rel}的關係會一併解除，` : ""}後宮、太醫院、私情、議親裡關於此人的紀錄也會清掉。\n刪錯了，可以按頂部「↶ 復原」。`, ok: "刪除" };
    (window.zongzuAsk ? window.zongzuAsk(opt) : Promise.resolve(confirm(opt.body))).then(go);
  }

  // 清掉其他系統裡指向此人的資料，再交給原本的 deletePerson（解除親屬關係、存檔、重畫）
  function remove(id) {
    id = Number(id);
    state.persons.forEach(q => { if (q.secretFather === id) delete q.secretFather; });
    const H = state.harem;
    if (H) {
      if (H.lord === id) H.lord = null;
      ["fav", "cnt", "preg", "rest", "last", "bed", "bedWith"].forEach(k => { if (H[k]) delete H[k][id]; });
      Object.values(H.preg || {}).forEach(pg => { if (pg && pg.father === id) delete pg.father; });
      Object.values(H.bedWith || {}).forEach(days => { if (days) Object.keys(days).forEach(d => { if (Number(days[d]) === id) delete days[d]; }); });
      if (Array.isArray(H.lv)) H.lv = H.lv.filter(l => l.a !== id && l.b !== id);
    }
    if (state.pairScores) Object.keys(state.pairScores).forEach(k => { if (k.split("__").map(Number).includes(id)) delete state.pairScores[k]; });
    if (state.selectedPersonId === id) state.selectedPersonId = null;
    deletePerson(id);
    try { window.zongzuGame && window.zongzuGame.refresh && window.zongzuGame.refresh(); } catch (e) {}
    try { window.zongzuRedraw && window.zongzuRedraw(); } catch (e) {}
  }

  // ---------- 介面：輔佐官面板多一列「刪除人物」 ----------
  function mount() {
    const age = document.getElementById("advisorAgeBtn"); if (!age || document.getElementById("advisorDelBtn")) return;
    const row = document.createElement("div"); row.className = "sh-formrow";
    row.innerHTML = `<input type="text" id="advisorDelName" placeholder="輸入姓名刪除人物" /><button id="advisorDelBtn" class="btn btn-small btn-danger">刪除人物</button>`;
    age.closest(".sh-formrow").after(row);
    const run = () => { const i = document.getElementById("advisorDelName"), n = i.value.trim(); if (!n) return advisorSay("請家主輸入要刪除的人物姓名。"); userSay(`刪除 ${n}`); i.value = ""; ask(n); };
    document.getElementById("advisorDelBtn").addEventListener("click", run);
    document.getElementById("advisorDelName").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); run(); } });
    const log = document.getElementById("advisorLog");
    if (log) log.addEventListener("click", e => { const b = e.target.closest("[data-adv-del]"); if (b) { e.stopPropagation(); confirmDelete(b.dataset.advDel); } }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

  // 指令：「刪除 某某」「刪除人物 某某」
  const orig = window.handleAdvisorCommand;
  window.handleAdvisorCommand = function (cmd) {
    const m = (cmd || "").trim().match(/^刪除(?:人物)?\s*(.+)$/);
    if (m && !/^家族/.test(m[1])) { userSay(cmd.trim()); const i = document.getElementById("advisorCommand"); if (i) i.value = ""; return ask(m[1]); }
    return orig.apply(this, arguments);
  };
  window.zongzuDeletePerson = { ask, confirmDelete, remove };
})();
