// academy.js
// 書院：族中子女入學累積學識；童試每年、鄉試會試每三年。功名寫在人物身上（p.study、p.degree），隨存檔匯出。

(function () {
  const DEG = ["秀才", "舉人", "進士", "狀元"];
  const DEG_P = { 秀才: 1, 舉人: 3, 進士: 6, 狀元: 10 };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p.birthYear == null ? null : Y() - p.birthYear;
  const G = () => window.zongzuGame || {};
  const famLabel = f => { if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const examYear = y => y % 3 === 2;
  const nextExam = () => { let y = Y(); while (!examYear(y)) y++; return y; };
  const degIdx = p => DEG.indexOf(p.degree);
  const learning = p => (p.study && p.study.learn) || 0;
  const enrolled = p => !!(p.study && p.study.on) && !p.deceased;
  const say = t => { try { advisorSay(t); } catch (e) {} };

  function enroll(id) {
    const p = P(id), f = F(p.familyId);
    if (G().stats && f && G().stats(f).wealth < 2) return say(`${famLabel(f)}財帛不足，付不起束脩。`);
    if (G().bump && f) G().bump(f, "wealth", -2);
    const base = /書香|皇室貴族/.test((f && f.origin) || "") ? 15 : 5;
    p.study = Object.assign({ learn: base + Math.floor(Math.random() * 8) }, p.study || {}, { on: true, since: Y() });
    recordChronicle({ year: Y(), kind: "event", eventKind: "academy", decision: `${p.name}入書院讀書`, actors: { person1Id: p.id } });
    saveState(); render(); say(`${p.name}入了書院，束脩財帛 −2。`);
  }
  // ---------- 入學規矩 ----------
  // 皇室貴族：子女滿六歲，不分男女直接入書院。書香世家、名門望族：男子滿六歲直接入書院。
  const schoolRule = f => !f ? null : f.origin === "皇室貴族" ? "all" : /^(書香世家|名門望族)$/.test(f.origin || "") ? "boys" : null;
  const mustEnroll = p => { const r = schoolRule(F(p.familyId)); return !!r && !p.deceased && (r === "all" || p.gender === "男"); };
  function autoEnroll(p, lines) {
    if (p.study) return false;   // 讀過書（含退學）的人不再自動入學
    const f = F(p.familyId);
    if (G().stats && f && G().stats(f).wealth < 2) { lines && lines.push(`${famLabel(f)}付不起束脩，${p.name}未能入學。`); return false; }
    if (G().bump && f) G().bump(f, "wealth", -2);
    const base = /書香|皇室貴族/.test((f && f.origin) || "") ? 15 : 5;
    p.study = { learn: base + Math.floor(Math.random() * 8), on: true, since: Y(), auto: true };
    recordChronicle({ year: Y(), kind: "event", eventKind: "academy", decision: `${p.name}依家規入書院讀書`, actors: { person1Id: p.id } });
    lines && lines.push(`${p.name}滿六歲，依家規入書院。`);
    return true;
  }
  // 第一次啟用這條規矩時，替 6–12 歲還沒讀過書的孩子補辦入學（每個家族只做一次）
  function catchUp() {
    let n = 0;
    state.families.forEach(f => {
      if (!schoolRule(f) || f.autoSchool) return;
      state.persons.filter(p => p.familyId === f.id && mustEnroll(p) && (age(p) ?? -1) >= 6 && (age(p) ?? 99) <= 12).forEach(p => { if (autoEnroll(p)) n++; });
      f.autoSchool = 1;
    });
    if (n) { saveState(); try { window.zongzuGame && window.zongzuGame.refresh && window.zongzuGame.refresh(); } catch (e) {} }
  }
  window.zongzuAcademy = { schoolRule, catchUp };

  function leave(id) { const p = P(id); if (p.study) p.study.on = false; saveState(); render(); say(`${p.name}離開書院。`); }
  function tutor(id) {
    const p = P(id);
    if (p.study.tutorYear === Y()) return say(`${p.name}今年已請過名師。`);
    p.study.tutorYear = Y();
    const g = 8 + Math.floor(Math.random() * 6);
    p.study.learn = Math.min(100, learning(p) + g);
    saveState(); render(); say(`延請名師指點${p.name}，學識 +${g}。`);
  }

  // ---------- 過一年：學識增長與考試 ----------
  function yearly() {
    const lines = [], newDeg = [];
    state.persons.filter(p => mustEnroll(p) && age(p) === 6).forEach(p => autoEnroll(p, lines));
    state.persons.filter(enrolled).forEach(p => {
      const f = F(p.familyId);
      if ((age(p) ?? 0) > 24) { p.study.on = false; lines.push(`${p.name}年過二十四，離開書院。`); return; }
      if (G().bump && f) G().bump(f, "wealth", -1);
      p.study.learn = Math.min(100, learning(p) + 6 + Math.floor(Math.random() * 7) + (/書香/.test((f && f.origin) || "") ? 2 : 0));
    });
    const pass = (p, deg) => { p.degree = deg; const f = F(p.familyId); if (G().bump && f) G().bump(f, "prestige", DEG_P[deg]); newDeg.push(p); recordChronicle({ year: Y(), kind: "event", eventKind: "academy", decision: `${p.name}考取${deg}`, actors: { person1Id: p.id } }); };
    // 童試：每年
    state.persons.filter(p => enrolled(p) && degIdx(p) < 0 && (age(p) ?? 0) >= 12 && learning(p) >= 30).forEach(p => { if (Math.random() < (learning(p) - 20) / 60) { pass(p, "秀才"); lines.push(`${p.name}童試得中，成了秀才。`); } });
    if (examYear(Y())) {
      const cands = state.persons.filter(p => !p.deceased && degIdx(p) === 0 && (age(p) ?? 0) >= 15 && learning(p) >= 50);
      cands.forEach(p => { if (Math.random() < (learning(p) - 40) / 60) { pass(p, "舉人"); lines.push(`${p.name}鄉試中舉。`); } });
      const jinshi = [];
      state.persons.filter(p => !p.deceased && degIdx(p) === 1 && learning(p) >= 70 && p.degreeYear !== Y()).forEach(p => { if (Math.random() < (learning(p) - 60) / 50) { pass(p, "進士"); jinshi.push(p); } });
      if (jinshi.length) {
        const top = jinshi.slice().sort((a, b) => learning(b) - learning(a))[0];
        if (learning(top) >= 88) { pass(top, "狀元"); lines.push(`金榜題名：${top.name}高中狀元！`); }
        jinshi.filter(p => p.degree === "進士").forEach(p => lines.push(`${p.name}會試得中，賜進士出身。`));
      }
      if (!cands.length) lines.push("今年科舉，各家無人應試。");
    }
    newDeg.forEach(p => p.degreeYear = Y());
    return lines;
  }

  // ---------- 畫面 ----------
  let scope = "fam", famId = null;
  function render() {
    const el = document.getElementById("academyView"); if (!el) return;
    const fams = state.families.filter(x => state.persons.some(p => p.familyId === x.id && !p.deceased && ((age(p) ?? 0) >= 6 && (age(p) ?? 99) <= 24 || enrolled(p))));
    if (!famId || !F(famId)) { const ff = window.zongzuFocusFamily && window.zongzuFocusFamily(); famId = ff ? ff.id : (fams[0] && fams[0].id); }
    const f = F(famId);
    const cnt = x => state.persons.filter(p => p.familyId === x.id && enrolled(p)).length;
    const inScope = p => scope === "all" || (f && p.familyId === f.id);
    const students = state.persons.filter(p => enrolled(p) && inScope(p)).sort((a, b) => learning(b) - learning(a));
    const can = f ? state.persons.filter(p => p.familyId === f.id && !p.deceased && !enrolled(p) && (age(p) ?? 0) >= 6 && (age(p) ?? 99) <= 20 && degIdx(p) < 2).sort((a, b) => (a.birthYear ?? 0) - (b.birthYear ?? 0)) : [];
    const honors = state.persons.filter(p => p.degree && !p.deceased).sort((a, b) => degIdx(b) - degIdx(a) || learning(b) - learning(a));
    const ny = nextExam(), left = ny - Y();
    el.innerHTML = `
      <section class="a-hero">
        <div class="g-kicker">書院・星曆 ${Y()} 年</div>
        <h1 class="g-h1">${left === 0 ? "今年大比之年" : `距下次科舉還有 ${left} 年`}</h1>
        <p class="g-dek">子女六歲起可入學，每年束脩財帛 1，學識逐年增長。皇室貴族子女、書香世家與名門望族的男子滿六歲自動入學；書香、名門的男子未入學家聲 −1，女子入學家聲 +1。童試每年舉行；鄉試、會試三年一次，下次在星曆 ${ny} 年。考取功名，家族家聲隨之上升。</p>
      </section>
      <div class="a-pick"><label>家族<select id="aFam">${fams.map(x => `<option value="${x.id}"${f && x.id === f.id ? " selected" : ""}>${esc(famLabel(x))}${cnt(x) ? `（在學 ${cnt(x)}）` : ""}</option>`).join("")}</select></label>
        <span class="a-scope"><button data-a-scope="fam" class="${scope === "fam" ? "on" : ""}">只看此家</button><button data-a-scope="all" class="${scope === "all" ? "on" : ""}">天下各家在學</button></span></div>
      <section class="a-sec"><h3>在學・${students.length} 人</h3>
        ${students.map(p => `<div class="a-row"><button class="a-who" data-a-pick="${p.id}"><b>${esc(p.name)}</b><span>${age(p)}歲・${esc(famLabel(F(p.familyId)))}${p.degree ? "・" + esc(p.degree) : ""}・學識 ${learning(p)}</span></button>
          <span class="a-bar"><i style="width:${learning(p)}%"></i></span><span class="a-num">${learning(p)}</span>
          <span class="a-acts"><button data-a-tutor="${p.id}"${p.study.tutorYear === Y() ? " disabled" : ""}>${p.study.tutorYear === Y() ? "今年已請" : "延請名師"}</button><button data-a-leave="${p.id}">退學</button></span></div>`).join("") || `<p class="hint">目前沒有人在書院讀書。</p>`}
      </section>
      ${f ? `<section class="a-sec"><h3>${esc(famLabel(f))}可入學・${can.length} 人</h3>
        ${can.map(p => `<div class="a-row"><button class="a-who" data-a-pick="${p.id}"><b>${esc(p.name)}</b><span>${age(p)}歲・${esc(p.gender || "")}${p.degree ? "・" + esc(p.degree) : ""}${learning(p) ? "・學識 " + learning(p) : ""}</span></button><span class="a-acts"><button class="pri" data-a-enroll="${p.id}">入學・財帛 −2</button></span></div>`).join("") || `<p class="hint">族中暫無適齡的人（6–20 歲）。</p>`}
      </section>` : ""}
      <section class="a-sec"><h3>功名榜・天下</h3>
        ${honors.map(p => `<div class="a-row"><button class="a-who" data-a-pick="${p.id}"><b>${esc(p.name)}</b><span>${esc(famLabel(F(p.familyId)))}・${p.degreeYear ? p.degreeYear + " 年" : ""}</span></button><span class="a-deg">${esc(p.degree)}</span></div>`).join("") || `<p class="hint">還沒有人考取功名。</p>`}
      </section>
      <p class="hint">延請名師每人每年一次，學識立刻 +8 到 +13。超過二十四歲會自動離開書院。</p>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { catchUp(); render(); }, 0);
    document.addEventListener("zongzu:tab", e => { catchUp(); if (e.detail.tab === "academy") render(); });
    const v = document.getElementById("academyView");
    v.addEventListener("change", e => { if (e.target.id === "aFam") { famId = Number(e.target.value); scope = "fam"; render(); } });
    v.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.aScope) { scope = b.dataset.aScope; return render(); }
      if (b.dataset.aEnroll) return enroll(Number(b.dataset.aEnroll));
      if (b.dataset.aLeave) return leave(Number(b.dataset.aLeave));
      if (b.dataset.aTutor) return tutor(Number(b.dataset.aTutor));
      if (b.dataset.aPick && window.zongzuSelect) return window.zongzuSelect(Number(b.dataset.aPick));
    });
    const adv = window.advanceYear;
    window.advanceYear = function () {
      const r = adv.apply(this, arguments);
      const lines = yearly();
      saveState(); render();
      const rep = document.querySelector("#gameBox .g-report");
      if (rep && lines.length) rep.insertAdjacentHTML("beforeend", lines.map(l => `<p><b class="a-tag">書院</b>${esc(l)}</p>`).join(""));
      return r;
    };
  });
})();
