// advisor-plus.js
// 輔佐官新增指令：查容貌、記事、查記事；人物名帖下方的「輔佐官手記」。
// 手記存在 person.diary = [{ year, text }]，隨存檔匯出。

(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const G = () => window.zongzuGame || {};
  const ageOf = p => p.birthYear == null ? null : (p.deceased && p.deathYear ? p.deathYear : state.gameYear) - p.birthYear;
  const famLabel = p => { const f = state.families.find(x => x.id === p.familyId); if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };

  // 在輔佐官對話裡放一串可點的人名（點了打開名帖）
  function sayPeople(intro, list, line) {
    advisorSay(intro);
    const log = document.getElementById("advisorLog"); if (!log || !list.length) return;
    const div = document.createElement("div");
    div.className = "adv-people";
    div.innerHTML = list.map(p => `<button type="button" data-adv-pid="${p.id}"><b>${esc(p.name)}</b><span>${esc(line(p))}</span></button>`).join("");
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    try { window.advisorReveal && window.advisorReveal(); } catch (e) {}
  }

  window.advisorSayPeople = sayPeople;
  // 在輔佐官頁按下調取時，把結果區捲進畫面（其他頁借用輔佐官說話時不動）
  window.advisorReveal = () => {
    const log = document.getElementById("advisorLog"), pane = log && log.closest(".sh-pane");
    if (!log || !pane || getComputedStyle(pane).display === "none" || pane.offsetParent === null) return;
    const r = log.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight - 80) log.scrollIntoView({ block: "end", behavior: "smooth" });
    // 結果區內捲到這次回覆的開頭（名單很長時，先看到「共有幾位」那一句）
    const starts = log.querySelectorAll(".adv-start"), st = starts[starts.length - 1];
    if (st) log.scrollTop += st.getBoundingClientRect().top - log.getBoundingClientRect().top - 4;
    [...log.children].slice([...log.children].indexOf(st)).forEach(el => { el.classList.remove("adv-new"); void el.offsetWidth; el.classList.add("adv-new"); });
  };

  // 找人：完全同名優先，否則名字包含
  function findPerson(name) {
    const n = (name || "").trim();
    const exact = state.persons.filter(p => p.name === n);
    if (exact.length) return exact;
    return state.persons.filter(p => (p.name || "").includes(n));
  }

  // 查容貌 80｜查容貌 70 到 89｜可加 男／女、家族名
  function queryLooks(text) {
    const m = text.match(/^查容貌\s*(\d+)?(?:\s*(?:到|~|-|～)\s*(\d+))?((?:\s+\S+)*)$/);
    if (!m) return false;
    const lo = m[1] != null ? Number(m[1]) : 80, hi = m[2] != null ? Number(m[2]) : 100;
    const extra = (m[3] || "").trim().split(/\s+/).filter(Boolean);
    const gender = extra.find(x => x === "男" || x === "女");
    const famKey = extra.find(x => x !== "男" && x !== "女");
    const Gm = G(); if (!Gm.looksOf) { advisorSay("容貌資料尚未就緒。"); return true; }
    const list = state.persons.filter(p => !p.deceased && (!gender || p.gender === gender) && (!famKey || famLabel(p).includes(famKey)))
      .map(p => ({ p, v: Gm.looksOf(p) })).filter(x => x.v >= Math.min(lo, hi) && x.v <= Math.max(lo, hi))
      .sort((a, b) => b.v - a.v);
    if (!list.length) { advisorSay(`容貌 ${lo}${m[2] ? "–" + hi : " 以上"}${gender ? "的" + gender + "子" : ""}${famKey ? "（" + famKey + "）" : ""}：查無此人。`); return true; }
    sayPeople(`容貌 ${Math.min(lo, hi)}${m[2] || hi !== 100 ? "–" + Math.max(lo, hi) : " 以上"}${gender ? "的" + gender + "子" : ""}${famKey ? "（" + famKey + "）" : ""}共 ${list.length} 人，由高至低：`,
      list.slice(0, 40).map(x => x.p),
      p => `容貌 ${Gm.looksOf(p)}・${Gm.looksWord ? Gm.looksWord(Gm.looksOf(p)) : ""}・${p.gender || ""}・${ageOf(p) ?? "?"}歲・${famLabel(p)}`);
    if (list.length > 40) advisorSay(`另有 ${list.length - 40} 人未列出，可縮小範圍或加上男／女、家族名。`);
    try { saveState(); } catch (e) {}
    return true;
  }

  // 查體能 80｜查體能 30 到 50｜可加 男／女、家族名、行伍
  function queryPhys(text) {
    const m = text.match(/^查體能\s*(\d+)?(?:\s*(?:到|~|-|～)\s*(\d+))?((?:\s+\S+)*)$/);
    if (!m) return false;
    const PH = window.zongzuPhys; if (!PH) { advisorSay("體能資料尚未就緒。"); return true; }
    const lo = m[1] != null ? Number(m[1]) : 75, hi = m[2] != null ? Number(m[2]) : 100;
    const extra = (m[3] || "").trim().split(/\s+/).filter(Boolean);
    const gender = extra.find(x => x === "男" || x === "女"), mil = extra.includes("行伍");
    const famKey = extra.find(x => x !== "男" && x !== "女" && x !== "行伍");
    const a = Math.min(lo, hi), b = Math.max(lo, hi);
    const list = state.persons.filter(p => !p.deceased && (!gender || p.gender === gender) && (!mil || PH.military(p)) && (!famKey || famLabel(p).includes(famKey)))
      .map(p => ({ p, v: PH.of(p) })).filter(x => x.v >= a && x.v <= b).sort((x, y) => y.v - x.v);
    const tag = `體能 ${a}${m[2] || b !== 100 ? "–" + b : " 以上"}${gender ? "的" + gender + "子" : ""}${mil ? "（行伍）" : ""}${famKey ? "（" + famKey + "）" : ""}`;
    if (!list.length) { advisorSay(`${tag}：查無此人。`); return true; }
    sayPeople(`${tag}共 ${list.length} 人，由高至低：`, list.slice(0, 40).map(x => x.p),
      p => `體能 ${PH.of(p)}・${PH.word(PH.of(p))}${PH.military(p) ? "・行伍" : ""}・${p.gender || ""}・${ageOf(p) ?? "?"}歲・${famLabel(p)}`);
    if (list.length > 40) advisorSay(`另有 ${list.length - 40} 人未列出，可縮小範圍或加上男／女、家族名。`);
    try { saveState(); } catch (e) {}
    return true;
  }

  // 記事 姓名 內容
  function addNote(text) {
    const m = text.match(/^記事\s+(\S+)\s+([\s\S]+)$/);
    if (!m) { if (/^記事/.test(text)) { advisorSay("請用「記事 姓名 內容」，例如：記事 慕容世華 一心尋找絕色美女為妻，故至今未娶。"); return true; } return false; }
    const ps = findPerson(m[1]);
    if (!ps.length) { advisorSay(`族譜中找不到「${m[1]}」。`); return true; }
    if (ps.length > 1) { sayPeople(`「${m[1]}」有 ${ps.length} 人，請用完整姓名：`, ps.slice(0, 12), p => `${ageOf(p) ?? "?"}歲・${famLabel(p)}`); return true; }
    const p = ps[0];
    (p.diary = p.diary || []).push({ year: state.gameYear, text: m[2].trim() });
    saveState();
    sayPeople(`已記入${p.name}的手記（星曆 ${state.gameYear} 年）。`, [p], () => "點名字可看全部手記");
    try { window.zongzuRedraw && window.zongzuRedraw(); } catch (e) {}
    return true;
  }

  // 查記事 姓名（不加姓名：列出有手記的人）
  function listNotes(text) {
    const m = text.match(/^查記事(?:\s+(\S+))?$/);
    if (!m) return false;
    if (!m[1]) {
      const ps = state.persons.filter(p => (p.diary || []).length);
      if (!ps.length) { advisorSay("目前還沒有任何手記。用「記事 姓名 內容」新增。"); return true; }
      sayPeople(`有手記的人共 ${ps.length} 位：`, ps, p => `${p.diary.length} 則・最近：${p.diary[p.diary.length - 1].text.slice(0, 18)}`);
      return true;
    }
    const ps = findPerson(m[1]);
    if (!ps.length) { advisorSay(`族譜中找不到「${m[1]}」。`); return true; }
    if (ps.length > 1) { sayPeople(`「${m[1]}」有 ${ps.length} 人，請用完整姓名：`, ps.slice(0, 12), p => `${ageOf(p) ?? "?"}歲・${famLabel(p)}`); return true; }
    const p = ps[0], d = p.diary || [];
    if (!d.length) { advisorSay(`${p.name}尚無手記。`); return true; }
    advisorSay(`${p.name}的手記：` + d.map(x => `〔${x.year}〕${x.text}`).join("　"));
    return true;
  }

  // ---------- 記事本：所有手記一覽 ----------
  let nbQ = "", nbYear = "";
  function openNotebook() {
    const box = document.getElementById("gameBox"), sh = document.getElementById("gameSheet"); if (!box || !sh) return;
    const all = [];
    state.persons.forEach(p => (p.diary || []).forEach((d, i) => all.push({ p, d, i })));
    const years = [...new Set(all.map(x => x.d.year))].sort((a, b) => b - a);
    const q = nbQ.trim();
    const hit = all.filter(x => (!nbYear || String(x.d.year) === nbYear) && (!q || x.p.name.includes(q) || x.d.text.includes(q) || famLabel(x.p).includes(q)))
      .sort((a, b) => b.d.year - a.d.year || a.p.name.localeCompare(b.p.name, "zh-Hant"));
    const byYear = {};
    hit.forEach(x => (byYear[x.d.year] = byYear[x.d.year] || []).push(x));
    box.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>
      <div class="g-box-k">輔佐官</div><h3>記事本</h3>
      <p class="hint">共 ${all.length} 則手記、${new Set(all.map(x => x.p.id)).size} 位人物。點名字打開名帖，可在名帖裡修改或刪除。</p>
      <div class="nb-tools"><input id="nbQ" type="search" placeholder="搜尋人名、家族或內容" value="${esc(q)}" autocomplete="off">
        <select id="nbYear"><option value="">全部年份</option>${years.map(y => `<option${String(y) === nbYear ? " selected" : ""}>${y}</option>`).join("")}</select></div>
      ${Object.keys(byYear).sort((a, b) => b - a).map(y => `<div class="nb-year">星曆 ${y} 年</div>${byYear[y].map(x => `<div class="nb-row"><button data-adv-pid="${x.p.id}">${esc(x.p.name)}</button><span class="nb-fam">${esc(famLabel(x.p))}</span><p>${esc(x.d.text)}</p></div>`).join("")}`).join("")
        || `<p class="hint">${all.length ? "找不到符合的手記。" : "還沒有任何手記。用「記事 姓名 內容」，或在人物名帖的「輔佐官手記」裡寫。"}</p>`}`;
    sh.classList.add("on");
    const qi = document.getElementById("nbQ");
    if (q && qi) { qi.focus(); qi.setSelectionRange(q.length, q.length); }
  }
  window.zongzuNotebook = openNotebook;
  document.addEventListener("DOMContentLoaded", () => {
    const box = document.getElementById("gameBox"); if (!box) return;
    box.addEventListener("input", e => { if (e.target.id === "nbQ") { nbQ = e.target.value; openNotebook(); } });
    box.addEventListener("change", e => { if (e.target.id === "nbYear") { nbYear = e.target.value; openNotebook(); } });
    box.addEventListener("click", e => { const b = e.target.closest("[data-adv-pid]"); if (b && window.zongzuSelect) { document.getElementById("gameSheet").classList.remove("on"); window.zongzuSelect(Number(b.dataset.advPid)); } });
  });

  const orig = window.handleAdvisorCommand;
  window.handleAdvisorCommand = function (cmd) {
    const text = (cmd || "").trim();
    if (text === "記事本") { userSay(text); advisorSay("已打開記事本。"); const i = document.getElementById("advisorCommand"); if (i) i.value = ""; openNotebook(); return; }
    if (/^(查容貌|查體能|記事|查記事)/.test(text)) {
      userSay(text);
      const ok = queryLooks(text) || queryPhys(text) || listNotes(text) || addNote(text);
      if (ok) { const i = document.getElementById("advisorCommand"); if (i) i.value = ""; return; }
    }
    return orig.apply(this, arguments);
  };

  // ---------- 名帖下方的手記 ----------
  let editing = null;
  function renderDiary(id) {
    const aside = document.getElementById("shAside"); if (!aside) return;
    let box = document.getElementById("shDiary");
    if (!box) { box = document.createElement("section"); box.id = "shDiary"; box.className = "sh-diary"; const full = document.getElementById("fullDetail"); aside.insertBefore(box, full || null); }
    const p = P(id); if (!p) { box.innerHTML = ""; return; }
    const d = p.diary || [];
    box.innerHTML = `<div class="g-kicker">輔佐官手記</div>
      ${d.length ? d.map((x, i) => `<div class="dy-row">${editing === i
        ? `<textarea data-dy-text="${i}" rows="3">${esc(x.text)}</textarea><div class="dy-acts"><button data-dy-save="${i}">存</button><button data-dy-cancel>取消</button></div>`
        : `<span class="dy-y">${x.year}</span><p>${esc(x.text)}</p><div class="dy-acts"><button data-dy-edit="${i}">改</button><button data-dy-del="${i}">刪</button></div>`}</div>`).join("") : `<p class="hint">尚無手記。</p>`}
      <div class="dy-add"><textarea id="dyNew" rows="2" placeholder="記下關於${esc(p.name)}的事，例如性情、心願、私下的安排"></textarea><button data-dy-add>記下</button></div>`;
  }
  document.addEventListener("zongzu:quick", e => { editing = null; renderDiary(e.detail.id); });
  document.addEventListener("DOMContentLoaded", () => {
    const aside = document.getElementById("shAside");
    if (aside) aside.addEventListener("click", e => {
      const p = P(state.selectedPersonId); if (!p) return;
      const t = e.target;
      if (t.closest("[data-dy-add]")) { const v = (document.getElementById("dyNew").value || "").trim(); if (!v) return; (p.diary = p.diary || []).push({ year: state.gameYear, text: v }); saveState(); renderDiary(p.id); return; }
      const ed = t.closest("[data-dy-edit]"); if (ed) { editing = Number(ed.dataset.dyEdit); renderDiary(p.id); return; }
      if (t.closest("[data-dy-cancel]")) { editing = null; renderDiary(p.id); return; }
      const sv = t.closest("[data-dy-save]"); if (sv) { const i = Number(sv.dataset.dySave), v = (document.querySelector(`[data-dy-text="${i}"]`).value || "").trim(); if (v) p.diary[i].text = v; editing = null; saveState(); renderDiary(p.id); return; }
      const dl = t.closest("[data-dy-del]"); if (dl) { const i = Number(dl.dataset.dyDel); if (!confirm("刪除這則手記？")) return; p.diary.splice(i, 1); saveState(); renderDiary(p.id); }
    });
    const log = document.getElementById("advisorLog");
    if (log) log.addEventListener("click", e => { const b = e.target.closest("[data-adv-pid]"); if (b && window.zongzuSelect) window.zongzuSelect(Number(b.dataset.advPid)); });
  });

  // ---------- 18禁劇情開關（放在輔佐官最上面） ----------
  function adultBar() {
    const el = document.getElementById("advAdult"), A = window.ZONGZU_ADULT; if (!el || !A) return;
    const on = A.on();
    el.innerHTML = `<button type="button" class="adv-adult-btn${on ? " on" : ""}" data-adv-adult><b>18禁劇情・${on ? "開" : "關"}</b><span>${on ? "滿十八歲的人物同房、私情、說書人、春社秋社祭典會出現 18禁段落。按一下關閉。" : "打開後，同房、私情、說書人奇聞與春社、秋社祭典會出現 18禁段落（只限滿十八歲的人物）。"}</span></button>`;
  }
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-adv-adult]")) return;
    const A = window.ZONGZU_ADULT; if (!A || !A.toggle()) return;
    adultBar();
    try { window.zongzuHarem && window.zongzuHarem.render(); } catch (err) {}
    try { window.zongzuShrine && window.zongzuShrine.render(); } catch (err) {}
    try { advisorSay(A.on() ? "已打開 18禁劇情。" : "已關閉 18禁劇情。"); } catch (err) {}
  });
  document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "world") adultBar(); });
  window.addEventListener("load", adultBar);
})();
