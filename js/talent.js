// talent.js：藝能（p.arts）與風月（p.love），0–100。
// 藝能：琴棋書畫、歌舞、刺繡等才藝。每個人都有。
// 風月：帳中的手段與風情，只對滿十八歲的人有意義；18禁劇情關閉時不顯示、不學。
// 第一次查看時依年紀、容貌、學識等推算；之後每年「過一年」時增減，到神社跟神官學習可以再加。
// 神社的神官（神官長一男一女、神官兩男、女神官兩女）也在這裡安排：族譜裡的真實人物，二十五到三十五歲。
(function () {
  const sayT = m => { try { if (window.zongzuUndo && window.zongzuUndo.toast) window.zongzuUndo.toast(m); else advisorSay(m); } catch (e) {} };
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? Y() - p.birthYear : null;
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const adultOn = () => !!(window.ZONGZU_ADULT && window.ZONGZU_ADULT.on());
  const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const jit = (p, k) => ((p.id * k + 7) % 21) - 10;   // 依人物編號固定的個人差異（−10 到 +10）
  const looks = p => { try { return window.zongzuGame && window.zongzuGame.looksOf ? window.zongzuGame.looksOf(p) : 50; } catch (e) { return 50; } };
  const ART_OCC = /樂|伶|琴|畫|繡|舞|歌|戲|書法|神官/, LOVE_OCC = /風月|樓|妓|伶|花魁|頭牌|神官/;

  function artBase(p) {
    const g = age(p) ?? 30;
    let v = g < 6 ? 4 + g * 2 : g <= 20 ? 14 + (g - 6) * 2.3 : g <= 55 ? 46 : 46 - (g - 55) * .6;
    v += (looks(p) - 50) / 8 + ((p.study && p.study.learn) || 0) / 12 + jit(p, 41);
    if (ART_OCC.test(`${p.occupation || ""}${p.role || ""}`)) v += 22;
    return v;
  }
  function loveBase(p) {
    const g = age(p) ?? 30; if (g < 18) return 0;
    const wed = (p.spouseRelations || []).some(r => r.type !== "訂婚" && r.marryYear != null);
    let v = 15 + Math.min(22, (g - 18) * 1.4) + (wed ? 10 : 0) + (looks(p) - 50) / 6 + jit(p, 29);
    if (g > 55) v -= (g - 55) * .8;
    if (LOVE_OCC.test(`${p.occupation || ""}${p.role || ""}`)) v += 28;
    if (p.goddessYear || p.godsonYear) v += 12;
    return v;
  }
  function arts(p) { if (!p) return 0; if (p.arts == null) p.arts = clamp(artBase(p)); return p.arts; }
  function love(p) { if (!p) return 0; if ((age(p) ?? 0) < 18) return 0; if (p.love == null) p.love = clamp(loveBase(p)); return p.love; }
  const artWord = v => v >= 90 ? "名動一方" : v >= 75 ? "才藝出眾" : v >= 60 ? "頗有才情" : v >= 45 ? "略通才藝" : v >= 25 ? "才藝平平" : "一竅不通";
  const loveWord = v => v >= 90 ? "顛倒眾生" : v >= 75 ? "風情萬種" : v >= 60 ? "解得風情" : v >= 40 ? "尋常" : v >= 20 ? "生澀" : "不解風情";

  // 每年的增減
  function yearly() {
    state.persons.forEach(p => {
      if (p.deceased) return; const g = age(p); if (g == null) return;
      const a0 = arts(p);
      p.arts = clamp(a0 + (g < 6 ? rnd(1, 2) : g <= 20 ? rnd(1, 3) : g <= 50 ? rnd(0, 1) : g <= 65 ? rnd(-1, 0) : rnd(-2, -1)));
      if (g >= 18) {
        const wed = (p.spouseRelations || []).some(r => !r.endYear && r.type !== "訂婚");
        const l0 = p.love == null ? love(p) : p.love;
        p.love = clamp(l0 + (g <= 40 ? (wed ? rnd(0, 2) : rnd(0, 1)) : g <= 55 ? rnd(0, 1) : rnd(-2, 0)));
      }
    });
    try { staff(); } catch (e) { console.warn(e); }
  }
  // 同房、私會、祭典：兩人的風月各有約三成機會 +1
  function afterBed(a, b) { [a, b].forEach(p => { if (p && (age(p) ?? 0) >= 18 && Math.random() < .3) p.love = clamp(love(p) + 1); }); }

  // ---------- 神社的神官 ----------
  const POS_DEF = [
    { position: "神官長", rank: "社廟之首", quota: 2, note: "一男一女，主持春秋二社，總管社廟教習。", sex: i => i === 0 ? "男" : "女" },
    { position: "神官", rank: "社廟教習", quota: 2, note: "男神官，教習藝能與風月。", sex: () => "男" },
    { position: "女神官", rank: "社廟教習", quota: 2, note: "女神官，教習藝能與風月。", sex: () => "女" }
  ];
  function ensurePositions() {
    state.positions = state.positions || [];
    let mx = state.positions.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0), changed = false;
    const keyMax = state.positions.filter(p => p.category === "神社").reduce((n, p) => Math.max(n, p.sortKey || 0), 0);
    POS_DEF.forEach((d, i) => {
      if (state.positions.some(p => p.category === "神社" && p.position === d.position)) return;
      state.positions.push({ id: ++mx, category: "神社", system: "神社", position: d.position, rank: d.rank, quota: d.quota, note: d.note, sortKey: keyMax + i + 1 });
      changed = true;
    });
    return changed;
  }
  const posOf = name => (state.positions || []).find(p => p.category === "神社" && p.position === name);
  const holder = (pos, slot) => state.persons.find(p => !p.deceased && (p.appointments || []).some(a => a.positionId === pos.id && a.slotIndex === slot && a.endYear == null));
  const busy = p => (p.appointments || []).some(a => a.endYear == null);
  const isConsort = p => { try { const G = window.zongzuGame; return G && G.consortRank ? G.consortRank(p) < 99 : false; } catch (e) { return false; } };
  const emperor = () => { try { return window.zongzuGame && window.zongzuGame.emperor ? window.zongzuGame.emperor() : null; } catch (e) { return null; } };
  const SURN = ["白", "蘇", "雲", "柳", "沈", "顧", "葉", "秦", "梅", "江", "林", "溫"];
  function newOfficial(sex, title) {
    const mx = state.persons.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0); if (!(state.nextPersonId > mx)) state.nextPersonId = mx + 1;
    const nm = SURN[Math.floor(Math.random() * SURN.length)] + (window.generateGivenName ? window.generateGivenName(sex) : (sex === "女" ? "氏" : "某"));
    const ag = rnd(25, 35);
    const p = addPerson({ name: nm, gender: sex, role: title, familyId: null, occupation: "神官", residence: "社廟", ageOrBirthInput: String(ag), notes: `社廟${title}，自幼在社廟長大，精於祭儀與教習。` });
    if (p) { p.arts = rnd(72, 92); p.love = rnd(65, 90); p.looks = rnd(62, 88); p.deceased = false; if (p.deathYear == null || p.deathYear < Y() + 20) p.deathYear = p.birthYear + rnd(62, 80); }
    return p;
  }
  // 補齊神官：
  //   就任年齡二十五到三十五歲；過了三十五歲卸任（改掛「卸任神官」）；神官一成婚就必須辭職。
  //   空缺先由見習神官接手（同性別、本事最高的一位）；神官長出缺時，由同性別的神官（女神官）遞補，神官的空缺再由見習神官接手。
  //   都沒有人時，找族譜裡二十五到三十五歲、未婚、沒有職位、與社廟有淵源的人；再沒有，社廟派人（新增人物）。
  const wedNow = p => (p.spouseRelations || []).some(r => !r.endYear && r.type !== "訂婚" && r.matchStage !== "已離異");
  const appPos = () => (state.positions || []).find(p => p.category === "神社" && p.position === "見習神官");
  const openApp = (p, pos) => (p.appointments || []).find(a => a.positionId === pos.id && a.endYear == null);
  const say = m => { try { if (window.zongzuUndo && window.zongzuUndo.toast) window.zongzuUndo.toast(m); else if (window.advisorSay) window.advisorSay(m); } catch (e) {} };
  const diary = (p, t) => { if (p) (p.diary = p.diary || []).push({ year: Y(), text: t }); };
  function seat(who, pos, slot, note) {
    who.appointments = who.appointments || [];
    who.appointments.push({ positionId: pos.id, slotIndex: slot, startYear: Y(), endYear: null, note });
    if (!/神官/.test(who.occupation || "")) who.occupation = (who.occupation ? who.occupation + "・" : "") + "神官";
  }
  // 卸任神官：年過三十五卸任、成婚辭職的神官都記在這裡（名額隨人數增加）
  function retirePos() {
    let pos = posOf("卸任神官");
    if (!pos) { const mx = state.positions.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0), key = state.positions.filter(p => p.category === "神社").reduce((n, p) => Math.max(n, p.sortKey || 0), 0);
      pos = { id: mx + 1, category: "神社", system: "神社", position: "卸任神官", rank: "社廟耆宿", quota: 4, note: "年過三十五卸任、或成婚辭去神職的神官。", sortKey: key + 1 }; state.positions.push(pos); }
    return pos;
  }
  function toRetired(p, why) {
    const pos = retirePos(), used = state.persons.flatMap(q => (q.appointments || []).filter(a => a.positionId === pos.id && a.endYear == null).map(a => a.slotIndex));
    let slot = 0; while (used.includes(slot)) slot++;
    if (slot + 1 > (pos.quota || 0)) pos.quota = slot + 1;
    (p.appointments = p.appointments || []).push({ positionId: pos.id, slotIndex: slot, startYear: Y(), endYear: null, note: why });
    p.occupation = (p.occupation || "").replace(/・?(卸任)?神官/g, "").replace(/^・/, ""); p.occupation = (p.occupation ? p.occupation + "・" : "") + "卸任神官";
  }
  function staff() {
    let changed = ensurePositions(); const msgs = [];
    POS_DEF.forEach(d => {
      const pos = posOf(d.position); if (!pos) return;
      for (let i = 0; i < pos.quota; i++) {
        const sex = d.sex(i), cur = holder(pos, i);
        if (cur && (age(cur) ?? 0) <= 35 && !wedNow(cur)) continue;
        if (cur) { const wed = wedNow(cur), a = openApp(cur, pos); a.endYear = Y(); a.note = wed ? "成婚，辭去神職" : "年過三十五，卸任"; changed = true;
          toRetired(cur, wed ? `原任${d.position}，成婚辭職` : `原任${d.position}，年過三十五卸任`);
          diary(cur, wed ? `成婚，辭去社廟${d.position}。` : `年過三十五，卸任社廟${d.position}。`);
          msgs.push(wed ? `${d.position}${cur.name}成婚，辭去神職` : `${d.position}${cur.name}年過三十五卸任`); }
        let who = null, note = "神社";
        // 神官長出缺：同性別的神官（女神官）遞補
        if (d.position === "神官長") {
          const sub = posOf(sex === "男" ? "神官" : "女神官");
          if (sub) { const L = state.persons.filter(p => !p.deceased && p.gender === sex && openApp(p, sub) && !wedNow(p)).sort((a, b) => (arts(b) + love(b)) - (arts(a) + love(a)));
            if (L[0]) { const a = openApp(L[0], sub); a.endYear = Y(); a.note = "升任神官長"; who = L[0]; note = "由神官遞補"; } }
        } else {
          // 神官、女神官出缺：見習神官接手
          const ap = appPos();
          if (ap) { const L = state.persons.filter(p => !p.deceased && p.gender === sex && openApp(p, ap) && !wedNow(p)).sort((a, b) => (arts(b) + love(b)) - (arts(a) + love(a)));
            if (L[0]) { const a = openApp(L[0], ap); a.endYear = Y(); a.note = `升任${d.position}`; L[0].occupation = (L[0].occupation || "").replace(/・?見習神官/g, "").replace(/^・/, ""); who = L[0]; note = "由見習神官接手"; } }
        }
        if (!who) {
          const cands = state.persons.filter(p => !p.deceased && p.gender === sex && (age(p) ?? 0) >= 25 && (age(p) ?? 99) <= 35 && !busy(p) && !wedNow(p) && !isConsort(p) && p !== emperor()
            && (/神官|巫|祝|社廟|廟祝/.test(`${p.occupation || ""}${p.role || ""}`) || p.shrineRaised || p.goddessYear || p.godsonYear))
            .sort((a, b) => (arts(b) + love(b)) - (arts(a) + love(a)));
          who = cands[0] || newOfficial(sex, d.position);
        }
        if (!who) continue;
        seat(who, pos, i, note); diary(who, `${note === "神社" ? "就任" : note + "，就任"}社廟${d.position}。`);
        if (note !== "神社") msgs.push(`${who.name}${note}，就任${d.position}`);
        changed = true;
      }
    });
    if (changed) { try { saveState(); } catch (e) {} }
    if (msgs.length) say(`社廟：${msgs.join("；")}`);
    return msgs;
  }
  function officials() {
    const out = [];
    POS_DEF.forEach(d => { const pos = posOf(d.position); if (!pos) return; for (let i = 0; i < pos.quota; i++) { const h = holder(pos, i); if (h) out.push({ p: h, title: d.position }); } });
    return out;
  }

  // ---------- 名帖：體能下面多兩列 ----------
  let edit = null;
  function cardRows(id) {
    const tr = document.getElementById("shTraits"), p = P(id); if (!tr || !p) return;
    tr.querySelectorAll(".tr-arts, .tr-love, .tr-rel").forEach(e => e.remove());
    const row = (cls, k, label, v, word) => `<div class="${cls}"><span>${label}</span>${edit === p.id + k
      ? `<div class="tr-edit"><input id="tal-${k}" type="number" min="0" max="100" value="${v}" inputmode="numeric"><button data-tal="save" data-k="${k}">存</button><button data-tal="cancel">取消</button></div>`
      : `<b>${v}</b><small>${word}　<button class="tr-btn" data-tal="edit" data-k="${k}">調整</button></small>`}</div>`;
    let html = row("tr-arts", "arts", "藝能", arts(p), artWord(arts(p)));
    if (adultOn() && (age(p) ?? 0) >= 18) html += row("tr-love", "love", "風月", love(p), loveWord(love(p)));
    const ph = tr.querySelector(".tr-phys");
    if (ph) ph.insertAdjacentHTML("afterend", html); else tr.insertAdjacentHTML("beforeend", html);
    // 社廟交情：與神官、見習神官、同堂過的人（神社教習時累積）
    try { const S2 = window.zongzuShrine2, R = S2 ? S2.relList(p) : [];
      // 與神官（或見習神官）的交情到 60 才能私會；不到 60 按鈕是灰的
      const folk = q => S2.isOfficial(q), me = folk(p);   // 只有正式神官要交情門檻；見習神官的舊情人照一般私情
      const btn = x => { if (!adultOn() || (age(p) ?? 0) < 18 || (age(x.q) ?? 0) < 18 || me === folk(x.q)) return ""; const s = me ? x.q : p, o = me ? p : x.q, ok = S2.canTryst(s, o);
        return `<button class="tr-btn${ok ? "" : " tr-off"}" data-s2-tryst="${s.id}:${o.id}"${ok ? "" : ` disabled title="社廟交情要到 ${S2.TRYST_REL}"`}>私會</button>`; };
      if (R.length) tr.insertAdjacentHTML("beforeend", `<div class="tr-rel"><span>社廟交情</span><small>${R.slice(0, 6).map(x => `<span class="tr-relx"><b>${x.q.name.replace(/[&<>]/g, "")}</b>${x.v}${btn(x)}</span>`).join("")}</small>${adultOn() && R.some(x => btn(x)) ? `<small class="tr-relh">與神官的交情到 ${S2.TRYST_REL} 才能私會</small>` : ""}</div>`); } catch (e) { console.warn(e); }
  }
  document.addEventListener("zongzu:quick", e => { try { cardRows(e.detail.id); } catch (err) { console.warn(err); } });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-tal]"); if (!b) return;
    e.preventDefault();
    const p = P(state.selectedPersonId); if (!p) return;
    if (b.dataset.tal === "edit") { edit = p.id + b.dataset.k; cardRows(p.id); const i = document.getElementById("tal-" + b.dataset.k); if (i) { i.focus(); i.select(); } return; }
    if (b.dataset.tal === "save") {
      const k = b.dataset.k, v = Math.round(Number(document.getElementById("tal-" + k).value));
      if (Number.isNaN(v) || v < 0 || v > 100) { try { sayT("請輸入 0 到 100 之間的數字。"); } catch (err) {} return; }
      p[k] = v; try { saveState(); sayT(`${p.name}的${k === "arts" ? "藝能" : "風月"}設為 ${v}。`); } catch (err) {}
    }
    edit = null; cardRows(p.id);
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && /^tal-/.test(e.target.id || "")) { e.preventDefault(); const b = document.querySelector('[data-tal="save"]'); if (b) b.click(); } });

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      try { let n = 0; state.persons.forEach(p => { if (p.arts == null) { arts(p); n++; } if (p.love == null && (age(p) ?? 0) >= 18) { love(p); n++; } }); staff(); if (n) saveState(); } catch (e) { console.warn(e); }
    }, 400);
    const adv = window.advanceYear;
    if (typeof adv === "function") window.advanceYear = function () { const r = adv.apply(this, arguments); try { yearly(); saveState(); } catch (e) { console.warn(e); } return r; };
  });
  window.zongzuTalent = { arts, love, artWord, loveWord, yearly, afterBed, staff, officials, clamp };
})();
