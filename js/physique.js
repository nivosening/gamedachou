// physique.js：體能（0–100）
// 每個人都有體能。第一次查看時依年紀、性別、是否行伍自動決定，之後每年「過一年」時增減：
// 兒時漸長，六到二十歲成長最快（在書院的長得更快），二十到三十五歲大致持平，之後逐年下降；
// 軍職、武職的人體能較高，下降也較慢。可在名帖上手動調整。
(function () {
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? Y() - p.birthYear : null;
  const POS = id => (state.positions || []).find(x => x.id === id);
  const MIL_OCC = /軍|兵|將|武|侍衛|校尉|鏢|捕/;
  function military(p) {
    if (!p) return false;
    if (MIL_OCC.test(p.occupation || "")) return true;
    return (p.appointments || []).some(a => { if (a.endYear != null) return false; const x = POS(a.positionId); return x && (x.category === "軍職" || /將軍|武|衛|校尉|都尉|總兵|提督|守備|千總|把總/.test(x.position || "")); });
  }
  // 人物編號決定的個人差異（−12 到 +12），同一人每次一樣
  const jitter = p => ((p.id * 37 + 17) % 25) - 12;
  // 依年紀推算的基準體能
  function baseFor(p) {
    const g = age(p) ?? 30, mil = military(p);
    let v = g < 6 ? 10 + g * 3 : g <= 20 ? 28 + (g - 6) * 2.4 : g <= 35 ? 62 : g <= 50 ? 62 - (g - 35) * (mil ? .5 : 1) : 62 - 15 * (mil ? .5 : 1) - (g - 50) * (mil ? .9 : 1.6);
    if (p.gender === "男") v += 5;
    if (mil) v += 15;
    return v + jitter(p);
  }
  const clamp = v => Math.max(3, Math.min(100, Math.round(v)));
  function of(p) {
    if (!p) return 50;
    if (p.phys == null) p.phys = clamp(baseFor(p));
    return p.phys;
  }
  function word(v) { return v >= 90 ? "矯健過人" : v >= 75 ? "身強體健" : v >= 60 ? "身體康健" : v >= 45 ? "體質尋常" : v >= 30 ? "體弱" : "弱不禁風"; }
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  // 每年的增減
  function yearly() {
    const lines = [];
    state.persons.forEach(p => {
      if (p.deceased) return;
      const g = age(p); if (g == null) return;
      const v0 = of(p), mil = military(p), school = !!(p.study && p.study.on);
      let d;
      if (g < 6) d = rnd(2, 4);
      else if (g <= 20) d = school ? rnd(3, 6) : rnd(1, 3);
      else if (g <= 30) d = mil ? rnd(1, 2) : rnd(0, 1);
      else if (g <= 40) d = mil ? rnd(0, 1) : rnd(-1, 0);
      else if (g <= 50) d = mil ? rnd(-1, 0) : rnd(-2, -1);
      else if (g <= 60) d = mil ? rnd(-2, -1) : rnd(-3, -2);
      else d = mil ? rnd(-3, -2) : rnd(-4, -3);
      if (mil && g >= 16 && g <= 30) d += 1;   // 行伍操練
      p.phys = clamp(v0 + d);
      // 體能影響壽數：五十歲後體能極差的，壽數可能縮短；極好的可能延長
      if (g >= 50 && p.deathYear != null && !p.lifeManual) {
        if (p.phys < 20 && Math.random() < .12) { p.deathYear = Math.max(Y() + 1, p.deathYear - 1); }
        else if (p.phys >= 80 && Math.random() < .12) { p.deathYear += 1; }
      }
    });
    return lines;
  }
  // 過一年時一起結算；打開遊戲時，替還沒有體能的人補上（議親室等其他頁面直接讀 p.phys）
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { try { let n = 0; state.persons.forEach(p => { if (p.phys == null) { of(p); n++; } }); if (n) saveState(); } catch (e) {} }, 300);
    const adv = window.advanceYear;
    if (typeof adv === "function") window.advanceYear = function () { const r = adv.apply(this, arguments); try { yearly(); saveState(); } catch (e) { console.warn(e); } return r; };
  });
  window.zongzuPhys = { of, word, military, yearly };
})();
