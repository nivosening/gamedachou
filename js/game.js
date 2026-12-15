// game.js
// 說書人模式：家族數值、目標、娶妻納妾、選秀晉位、歲末年報。
// 數值存在 family.stats（隨存檔匯出），筆墨存在 localStorage。

(function () {
  const GKEY = "zongzu_game_meta";
  const STAND = ["上品世家", "中品仕宦", "尋常人家", "寒微之家"];
  const HAREM_W = [20, 15, 12, 9, 6, 4, 3, 2, 1, 0]; // 皇后 → 官女子
  const GOAL_PRES = [40, 60, 80, 95], GOAL_POP = [10, 20, 40, 60];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p.birthYear == null ? null : Y() - p.birthYear;
  const rnd = n => Math.floor(Math.random() * n);
  const famLabel = f => {
    if (!f) return "未歸宗族";
    try { const n = getFamilyDisplayName(f); if (n) return n; } catch (e) {}
    return f.name + "氏";
  };
  const standIdx = f => { const i = STAND.indexOf(f && f.standing); return i < 0 ? 2 : i; };

  // ---------- 說書人筆墨 ----------
  function meta() {
    if (state.gameMeta) return state.gameMeta;
    let m = null; try { m = JSON.parse(localStorage.getItem(GKEY) || "null"); } catch (e) {}
    if (m) { state.gameMeta = m; try { localStorage.removeItem(GKEY); } catch (e) {} }
    return m || {};
  }
  function setMeta(m) { state.gameMeta = m; try { saveState(); } catch (e) {} }
  function ink() { const m = meta(); if (m.year !== Y()) { m.year = Y(); m.ink = 3; m.selected = false; setMeta(m); } return m.ink; }
  function spendInk() { return true; } // 已取消筆墨限制
  function spendInkOld() {
    const m = meta(); ink();
    const mm = meta();
    if (mm.ink <= 0) { toast("今年的筆墨已用盡，請「過一年」。"); return false; }
    mm.ink -= 1; setMeta(mm); renderInk(); return true;
  }
  function renderInk() {
    const el = document.getElementById("gameInk"); if (!el) return;
    const n = ink();
    el.innerHTML = "";
  }
  function toast(msg) { try { advisorSay(msg); } catch (e) {} }

  // ---------- 容貌（首次查看時依人物固定生成，存入存檔） ----------
  function looksOf(p) {
    if (p.looks == null) { let v = 35 + (p.id * 37 + 11) % 46; if (/公主|郡主|翁主/.test(p.name + (p.role || ""))) v += 5; p.looks = Math.max(10, Math.min(100, v)); }
    return p.looks;
  }
  const looksWord = v => v >= 90 ? "傾國傾城" : v >= 80 ? "姿容出眾" : v >= 65 ? "清秀端麗" : v >= 50 ? "容貌端正" : v >= 35 ? "相貌平平" : "其貌不揚";

  // ---------- 婚姻與後宮查詢 ----------
  const livingSpouses = p => (p.spouseRelations || []).filter(r => !r.endYear && r.matchStage !== "已離異" && r.type !== "訂婚" && P(r.id) && !P(r.id).deceased);
  const hasWife = p => livingSpouses(p).some(r => ["婚配", "繼室"].includes(r.type));
  const married = p => livingSpouses(p).length > 0 || (p.spouseIds || []).some(id => P(id) && !P(id).deceased);
  const betrothed = p => (p.spouseRelations || []).some(r => !r.endYear && (r.type === "訂婚" || r.matchStage === "婚期籌備"));
  const kin = (a, b) => a.id === b.id || (a.parentIds || []).includes(b.id) || (b.parentIds || []).includes(a.id) || (a.parentIds || []).some(x => (b.parentIds || []).includes(x));
  function haremPositions() { return (state.positions || []).filter(x => x.category === "後宮").sort((a, b) => (a.sortKey ?? a.id) - (b.sortKey ?? b.id)); }
  function activeAppts(p) { return (p.appointments || []).filter(a => !a.endYear); } // 與名位卷宗一致：無卸任年才算現任
  function consortRank(p) {
    const hp = haremPositions(); let best = 99;
    activeAppts(p).forEach(a => { const i = hp.findIndex(x => x.id === a.positionId); if (i >= 0 && i < best) best = i; });
    return best;
  }
  function holders(pos) { return state.persons.filter(p => !p.deceased && activeAppts(p).some(a => a.positionId === pos.id)); }
  function emperor() {
    const pos = (state.positions || []).find(x => x.position === "皇帝");
    return pos ? holders(pos)[0] || null : null;
  }
  const imperialClan = f => f && f.origin === "皇室貴族" && f.name === "周";

  // ---------- 家族數值 ----------
  function stats(f) {
    if (!f.stats) {
      const si = standIdx(f);
      const o = f.origin || "";
      f.stats = {
        prestige: [70, 50, 35, 20][si] + (o === "皇室貴族" ? 15 : 0),
        wealth: /商賈|海商/.test(o) ? 80 : o === "皇室貴族" ? 90 : /名門/.test(o) ? 60 : /書香|將門/.test(o) ? 45 : 30,
        done: []
      };
      // 開局時已經達成的目標直接記為完成，不在第一年一次結算
      for (let i = 0; i < 8; i++) {
        const ok = goals(f).filter(g => g.ok).map(g => g.key);
        if (!ok.length) break;
        f.stats.done.push(...ok);
      }
    }
    return f.stats;
  }
  const members = f => state.persons.filter(p => p.familyId === f.id);
  const pop = f => members(f).filter(p => !p.deceased).length;
  function favor(f) { return members(f).reduce((s, p) => { const r = consortRank(p); return s + (r < HAREM_W.length ? HAREM_W[r] : 0); }, 0); }
  function power(f) { const s = stats(f); return Math.round(pres(f) + s.wealth / 2 + favor(f) * 2 + pop(f)); }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function bump(f, k, d) { if (!f || !d) return; const s = stats(f); s[k] = clamp(Math.round(s[k] + d), 0, k === "wealth" ? 999 : 100); }
  const liveFams = () => state.families.filter(f => members(f).length);

  // ---------- 家聲修正（依家風即時計算，加在基礎家聲上） ----------
  const MARRIED = ["婚配", "繼室", "平妻", "妾", "入贅"];
  const foreignOf = f => (f && f.foreign && f.foreign !== "無") ? f.foreign : "";
  const isRoyal = f => !!f && f.origin === "皇室貴族";
  const wed = (a, b) => [[a, b], [b, a]].some(([x, y]) => (x.spouseRelations || []).some(r => r.id === y.id && MARRIED.includes(r.type)));
  function presInfo(f) {
    const s = stats(f), base = s.prestige, ms = members(f).filter(p => !p.deceased), emp = emperor(), items = [];
    // 私生子：父母俱在冊、但兩人並無婚姻名分
    const bastards = ms.filter(p => !p.riteBorn).filter(p => { const ps = (p.parentIds || []).map(P).filter(Boolean); const ds = ps.filter(x => x.gender === "男"), m = ps.find(x => x.gender === "女"); return ds.length && m && !ds.some(d => wed(d, m)); }); // 有一位父親與母親有婚姻名分（名義父），就不算私生
    if (bastards.length) items.push({ label: "私生子女", detail: bastards.map(p => p.name).join("、"), n: bastards.length, d: -bastards.length });
    // 社神子：春社、秋社所得的孩子，不算私生，反倒是福氣（至多 +3）
    const rites = ms.filter(p => p.riteBorn);
    if (rites.length) items.push({ label: "社神子", detail: rites.map(p => p.name).join("、"), n: rites.length, d: Math.min(3, rites.length) });
    // 妾室超過五名：每多一名 −1（皇帝除外）
    const concs = [];
    ms.filter(p => p.gender === "男" && !(emp && emp.id === p.id)).forEach(p => {
      const n = (p.spouseRelations || []).filter(r => r.type === "妾" && !r.endYear && (P(r.id) && !P(r.id).deceased)).length;
      if (n > 5) concs.push({ name: p.name, n, over: n - 5 });
    });
    const co = concs.reduce((a, c) => a + c.over, 0);
    if (co) items.push({ label: "妾室逾五", detail: concs.map(c => `${c.name}納妾 ${c.n} 名`).join("、"), n: co, d: -co });
    // 七十歲以上長者：每人 +1
    const elders = ms.filter(p => p.birthYear != null && Y() - p.birthYear >= 70);
    if (elders.length) items.push({ label: "高壽長者", detail: elders.map(p => `${p.name}（${Y() - p.birthYear}歲）`).join("、"), n: elders.length, d: elders.length });
    // 與異族通婚：雙方家族各 −5（每位通婚族人算一次；皇室貴族和親、皇帝不計）
    const mixed = [];
    ms.forEach(p => (p.spouseRelations || []).forEach(r => {
      if (!MARRIED.includes(r.type) || r.endYear) return;
      const sp = P(r.id); if (!sp || sp.deceased) return;
      const sf = F(sp.familyId); if (!sf || sf.id === f.id) return;
      if (foreignOf(f) === foreignOf(sf)) return;
      if (isRoyal(f) || isRoyal(sf) || (emp && (emp.id === p.id || emp.id === sp.id))) return;
      const m = mixed.find(x => x.id === p.id);
      if (m) m.with.push(sp.name); else mixed.push({ id: p.id, name: p.name, with: [sp.name], fo: foreignOf(sf) || foreignOf(f) });
    }));
    if (mixed.length) items.push({ label: "與異族通婚", detail: mixed.map(m => `${m.name}與${m.with.join("、")}`).join("；"), n: mixed.length, d: -5 * mixed.length });
    // 書香世家、名門望族：6–15 歲男子未在書院 −1；女子在書院 +1
    if (/^(書香世家|名門望族)$/.test(f.origin || "")) {
      const kid = p => p.birthYear != null && Y() - p.birthYear >= 6 && Y() - p.birthYear <= 15;
      const inSchool = p => !!(p.study && p.study.on);
      const boys = ms.filter(p => p.gender === "男" && kid(p) && !inSchool(p)), girls = ms.filter(p => p.gender === "女" && kid(p) && inSchool(p));
      if (boys.length) items.push({ label: "男子未入書院", detail: boys.map(p => p.name).join("、"), n: boys.length, d: -boys.length });
      if (girls.length) items.push({ label: "女子入書院", detail: girls.map(p => p.name).join("、"), n: girls.length, d: girls.length });
    }
    const mod = items.reduce((a, i) => a + i.d, 0);
    return { base, items, mod, total: clamp(base + mod, 0, 100) };
  }
  const pres = f => presInfo(f).total;
  function presHtml(f) {
    const I = presInfo(f);
    return `<div class="g-pres"><div class="g-pres-r"><span>基礎家聲</span><span class="hint">歷年事件累積</span><b>${I.base}</b></div>
      ${I.items.map(i => `<div class="g-pres-r"><span>${i.label}${i.n > 1 ? ` × ${i.n}` : ""}</span><span class="hint">${esc(i.detail)}</span><b class="${i.d < 0 ? "neg" : "pos"}">${i.d > 0 ? "+" : ""}${i.d}</b></div>`).join("")}
      <div class="g-pres-r g-pres-t"><span>目前家聲</span><span class="hint">${I.base + I.mod !== I.total ? "上限 100、下限 0" : ""}</span><b>${I.total}</b></div>
      <p class="hint">家風修正每年即時計算：私生子女每人 −1；男子妾室超過五名，每多一名 −1（皇帝除外）；七十歲以上長者每人 +1；族人與異族通婚，雙方家族各 −5，每位通婚族人算一次（皇室貴族和親、皇帝除外）；書香世家、名門望族 6–15 歲男子未入書院每人 −1，女子入書院每人 +1。</p></div>`;
  }
  function openPres(f) { if (!f) return; gameBox(`<div class="g-box-k">家聲怎麼算</div><h3>${esc(famLabel(f))}</h3>${presHtml(f)}`); }

  // ---------- 目標 ----------
  function headOf(f) {
    const ms = members(f);
    return ms.find(p => (p.role || "").indexOf("家主") === 0 && !p.deceased) || ms.filter(p => !p.deceased).sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999))[0] || null;
  }
  function heir(f) {
    const h = headOf(f); if (!h) return null;
    return (h.childIds || []).map(P).filter(c => c && !c.deceased && c.gender === "男" && c.familyId === f.id)
      .sort((a, b) => ((a.role || "").includes("嫡") ? 0 : 1) - ((b.role || "").includes("嫡") ? 0 : 1) || (a.birthYear ?? 9999) - (b.birthYear ?? 9999))[0] || null;
  }
  function goals(f) {
    const s = stats(f), out = [];
    const tp = GOAL_PRES.find(t => !s.done.includes("p" + t));
    if (tp) out.push({ key: "p" + tp, text: `家聲達到 ${tp}`, prog: `目前 ${pres(f)}`, ok: pres(f) >= tp, reward: { wealth: 10 } });
    if (!imperialClan(f)) {
      const best = Math.min(...members(f).map(consortRank), 99);
      if (!s.done.includes("palace")) out.push({ key: "palace", text: "族中女子入宮為妃嬪", prog: best < 99 ? "已達成" : "尚無人入宮", ok: best < 99, reward: { prestige: 5 } });
      else if (!s.done.includes("palace2")) out.push({ key: "palace2", text: "族女晉至妃位以上", prog: best < 99 ? `最高為${haremPositions()[best].position}` : "宮中已無族女", ok: best <= 3, reward: { prestige: 8 } });
    }
    const hr = heir(f);
    if (hr && !s.done.includes("heir")) {
      const w = livingSpouses(hr).map(r => P(r.id)).find(x => x && ["婚配", "繼室"].includes(livingSpouses(hr).find(r => r.id === x.id).type));
      out.push({ key: "heir", text: `為嗣子${hr.name}娶得門當戶對的正妻`, prog: w ? `已娶${w.name}` : "尚未娶妻", ok: !!w && standIdx(F(w.familyId)) <= standIdx(f), reward: { prestige: 4 } });
    }
    const tn = GOAL_POP.find(t => !s.done.includes("n" + t));
    if (tn) out.push({ key: "n" + tn, text: `人丁達到 ${tn} 人`, prog: `目前 ${pop(f)} 人`, ok: pop(f) >= tn, reward: { wealth: 8 } });
    return out.slice(0, 4);
  }
  function settleGoals(log) {
    liveFams().forEach(f => goals(f).forEach(g => {
      if (!g.ok) return;
      stats(f).done.push(g.key);
      Object.entries(g.reward).forEach(([k, v]) => bump(f, k, v));
      log.push(`${famLabel(f)}達成「${g.text}」，${g.reward.prestige ? "家聲 +" + g.reward.prestige : "財帛 +" + g.reward.wealth}。`);
      recordChronicle({ year: Y(), kind: "event", eventKind: "goal", decision: `${famLabel(f)}達成：${g.text}`, actors: {} });
    }));
  }

  // ---------- 婚配動作 ----------
  function pushRel(a, b, type) {
    a.spouseIds = a.spouseIds || []; b.spouseIds = b.spouseIds || [];
    a.spouseRelations = a.spouseRelations || []; b.spouseRelations = b.spouseRelations || [];
    if (!a.spouseIds.includes(b.id)) a.spouseIds.push(b.id);
    if (!b.spouseIds.includes(a.id)) b.spouseIds.push(a.id);
    const ra = a.spouseRelations.find(r => r.id === b.id && !r.endYear), rb = b.spouseRelations.find(r => r.id === a.id && !r.endYear);
    if (ra) Object.assign(ra, { type, marryYear: Y(), matchStage: "已婚" }); else a.spouseRelations.push({ id: b.id, type, marryYear: Y(), matchStage: "已婚" });
    if (rb) Object.assign(rb, { type, marryYear: Y(), matchStage: "已婚" }); else b.spouseRelations.push({ id: a.id, type, marryYear: Y(), matchStage: "已婚" });
  }
  function brideCands(man, kind) {
    return state.persons.filter(w => w.gender === "女" && !w.deceased && w.id !== man.id && !married(w) && !betrothed(w)
      && w.familyId !== man.familyId && !kin(man, w) && (age(w) ?? 0) >= 18 && (age(w) ?? 99) <= (kind === "妾" ? 32 : 30) && consortRank(w) === 99)
      .map(w => {
        const mf = F(man.familyId), wf = F(w.familyId);
        const d = standIdx(wf) - standIdx(mf);
        const fit = 70 - Math.abs(d) * 14 - Math.max(0, Math.abs((age(w) ?? 20) - (age(man) ?? 20)) - 4) * 3 + ((w.role || "").includes("嫡") ? 5 : 0) + Math.round((looksOf(w) - 50) / 8);
        return { w, fit: clamp(fit, 5, 95), d };
      })
      .sort((a, b) => kind === "妾" ? (b.d - a.d) || (b.fit - a.fit) : b.fit - a.fit).slice(0, 12);
  }
  function wedEffects(man, w, kind) {
    const mf = F(man.familyId), wf = F(w.familyId);
    const si = standIdx(mf), wi = standIdx(wf);
    if (kind === "妾") return { cost: 4, mine: wi < si ? -2 : 0, hers: wi <= 1 ? -3 : (si < wi ? 2 : 0) };
    if (kind === "平妻") return { cost: 8, mine: (si - wi) * 2, hers: si < wi ? 2 : 0 };
    return { cost: [20, 12, 6, 3][wi], mine: (si - wi) * 3, hers: si < wi ? 3 : 1 };
  }
  function openWed(manId, kind) {
    const man = P(manId), mf = F(man.familyId);
    if ((age(man) ?? 0) < 18) return toast(`${man.name}未滿十八，不能${kind === "妾" ? "納妾" : "娶妻"}。`);
    const list = brideCands(man, kind);
    const title = kind === "妾" ? `${man.name}納妾` : `為${man.name}娶妻`;
    gameBox(`<div class="g-box-k">${kind === "妾" ? "納妾" : "娶妻"}</div><h3>${esc(title)}</h3>
      <p class="hint">${esc(famLabel(mf))}現有財帛 ${stats(mf).wealth}。${kind === "妾" ? "納妾聘禮較輕，但高門之女為妾，娘家會失顏面。" : "聘禮依女方門第而定；娶得高門之女，夫家家聲上升。"}</p>
      <div class="g-list">${list.length ? list.map(x => { const e = wedEffects(man, x.w, kind);
        return `<button data-wed="${x.w.id}" data-kind="${kind}" data-man="${man.id}"><span class="g-l1"><b>${esc(x.w.name)}</b>　${age(x.w)}歲・${esc(famLabel(F(x.w.familyId)))}${F(x.w.familyId) && F(x.w.familyId).standing ? "・" + esc(F(x.w.familyId).standing) : ""}</span>
        <span class="g-l2">${esc((x.w.notes || "").slice(0, 34))}</span>
        <span class="g-l3">容貌 ${looksOf(x.w)}・合適度 ${x.fit}　聘禮 −${e.cost}${e.mine ? `　本家家聲 ${e.mine > 0 ? "+" : ""}${e.mine}` : ""}${e.hers ? `　女方家聲 ${e.hers > 0 ? "+" : ""}${e.hers}` : ""}</span></button>`; }).join("") : `<p class="hint">一時找不到適合的人選。</p>`}</div>`);
  }
  function doWed(manId, wId, kind) {
    const man = P(manId), w = P(wId), mf = F(man.familyId), wf = F(w.familyId);
    const e = wedEffects(man, w, kind);
    if (stats(mf).wealth < e.cost) return toast(`${famLabel(mf)}財帛不足，拿不出這份聘禮。`);
    if (!spendInk()) return;
    const type = kind === "妾" ? "妾" : kind === "平妻" ? "平妻" : ((man.spouseRelations || []).some(r => r.type === "婚配" && P(r.id) && P(r.id).deceased) ? "繼室" : "婚配");
    pushRel(man, w, type);
    if (man.residence) w.residence = man.residence;
    bump(mf, "wealth", -e.cost); bump(mf, "prestige", e.mine); bump(wf, "prestige", e.hers);
    normalizeRelations();
    recordChronicle({ year: Y(), kind: "event", eventKind: "marriage", decision: `${kind === "妾" ? "納妾" : "成婚"}：${man.name} × ${w.name}（${type === "婚配" ? "正配" : type}）`, actors: { person1Id: man.id, person2Id: w.id } });
    saveState(); closeGame(); refresh();
    toast(`${w.name}${kind === "妾" ? "入" + man.name + "府中為妾" : "嫁與" + man.name + "為" + (type === "繼室" ? "繼室" : type === "平妻" ? "平妻" : "正妻")}。`);
  }

  // ---------- 出嫁 ----------
  function groomCands(w) {
    return state.persons.filter(m => m.gender === "男" && !m.deceased && (age(m) ?? 0) >= 18 && (age(m) ?? 99) <= 55
      && m.familyId !== w.familyId && !kin(m, w) && !betrothed(m) && !(emperor() && m.id === emperor().id))
      .map(m => {
        const d = standIdx(F(w.familyId)) - standIdx(F(m.familyId));
        const fit = 70 - Math.abs(d) * 14 - Math.max(0, Math.abs((age(w) ?? 20) - (age(m) ?? 20)) - 6) * 3 + (hasWife(m) ? -10 : 5);
        return { m, fit: clamp(fit, 5, 95), wife: hasWife(m) };
      }).sort((a, b) => b.fit - a.fit).slice(0, 12);
  }
  function openMarry(wId) {
    const w = P(wId), wf = F(w.familyId), list = groomCands(w);
    gameBox(`<div class="g-box-k">出嫁</div><h3>為${esc(w.name)}擇婿</h3>
      <p class="hint">${esc(famLabel(wf))}・${age(w)}歲。對方若已有正室，只能嫁為平妻或妾室。聘禮由男方家族支出。</p>
      <div class="g-list">${list.length ? list.map(x => `<div class="g-row"><span class="g-l1"><b>${esc(x.m.name)}</b>　${age(x.m)}歲・${esc(famLabel(F(x.m.familyId)))}${F(x.m.familyId) && F(x.m.familyId).standing ? "・" + esc(F(x.m.familyId).standing) : ""}${x.wife ? "・已有正室" : "・未娶正室"}</span>
        <span class="g-l2">${esc((x.m.notes || "").slice(0, 34))}</span>
        <span class="g-l3">合適度 ${x.fit}</span>
        <span class="g-kinds">${x.wife ? "" : `<button data-wed="${w.id}" data-man="${x.m.id}" data-kind="婚配">嫁為正配</button>`}<button data-wed="${w.id}" data-man="${x.m.id}" data-kind="平妻">平妻</button><button data-wed="${w.id}" data-man="${x.m.id}" data-kind="妾">妾室</button></span></div>`).join("") : `<p class="hint">一時找不到適合的人選。</p>`}</div>`);
  }

  // ---------- 定親（十二歲起）、成婚、退親 ----------
  // 定親只是兩家約定；雙方都滿十八歲後才能成婚。
  const canBetroth = p => !p.deceased && (age(p) ?? 0) >= 12 && !married(p) && !betrothed(p) && consortRank(p) === 99;
  // 兩人過去的互動：節日／祭典緣分、私情、社祭同帳、議親室案卷
  const FST = { glimpse: "一面之緣", met: "節日相識", buried: "心事深埋", longing: "舊情難忘", denied: "親事曾被拒", caught: "私會被撞破", token: "互贈信物", tryst: "私下相會", betrothed: "節日定情", rite: "祭典同帳" };
  const FPT = { glimpse: 4, met: 6, buried: 5, longing: 6, denied: 3, caught: 8, token: 10, tryst: 12, betrothed: 12, rite: 12 };
  function pastWith(p, o) {
    const out = []; let pts = 0;
    const t = ((state.festival && state.festival.threads) || []).find(t => (t.a === p.id && t.b === o.id) || (t.a === o.id && t.b === p.id));
    if (t) { const rite = t.stage === "rite" || (t.hist || []).some(h => /春社|秋社|社神|穀場|桃花|學禮/.test(h[1] || "")); out.push(`${rite ? "祭典緣分" : "節日緣分"}：${FST[rite ? "rite" : t.stage] || t.stage}（${(t.hist || []).slice(-3).map(h => `${h[0]}年${h[1]}`).join(" → ")}）`); pts += FPT[rite ? "rite" : t.stage] || 0; }
    const man = p.gender === "男" ? p : o, w = man === p ? o : p;
    const lv = ((state.harem && state.harem.lv) || []).find(l => l.a === man.id && l.b === w.id);
    if (lv) { out.push(`私情：私會 ${lv.n || 1} 回・情意 ${lv.fav ?? 50}${lv.end ? "（已斷）" : ""}`); pts += lv.end ? 0 : 10; }
    if (!t && ((w.goddessMen || []).includes(man.id) || (man.godsonWomen || []).includes(w.id))) out.push((w.goddessMen || []).includes(man.id) ? `星曆 ${w.goddessYear} 年春社，${w.name}選過${man.name}入帳` : `星曆 ${man.godsonYear} 年秋社，${man.name}選過${w.name}入帳`);
    const pg = state.harem && state.harem.preg && state.harem.preg[w.id]; if (pg && (pg.secret === man.id || pg.father === man.id)) out.push("她懷著他的孩子");
    const pd = (state.pairScores || {})[[p.id, o.id].sort((x, y) => x - y).join("__")]; if (pd) out.push(`議親室已有案卷・合適度 ${pd.score ?? "?"}`);
    return { out, pts };
  }
  function betrothCands(p) {
    const minor = (age(p) ?? 0) < 18;
    const ok = o => o.gender && p.gender && o.gender !== p.gender && canBetroth(o) && o.familyId !== p.familyId && !kin(o, p) && !(emperor() && o.id === emperor().id);
    const fitOf = o => { const d = standIdx(F(o.familyId)) - standIdx(F(p.familyId)); return clamp(72 - Math.abs(d) * 14 - Math.abs((age(o) ?? 0) - (age(p) ?? 0)) * 2 + Math.round((looksOf(o) - 50) / 8), 5, 95); };
    // 有過互動的人：不論年紀差距都列在最前面（未成年仍限四歲內）
    const known = state.persons.filter(o => ok(o) && (!minor && (age(o) ?? 0) >= 18 || Math.abs((age(o) ?? 0) - (age(p) ?? 0)) <= 4)).map(o => ({ o, past: pastWith(p, o) })).filter(x => x.past.out.length)
      .map(x => ({ o: x.o, past: x.past, fit: clamp(fitOf(x.o) + x.past.pts, 5, 99) })).sort((a, b) => b.fit - a.fit);
    const rest = state.persons.filter(o => ok(o) && !known.some(k => k.o === o) && Math.abs((age(o) ?? 0) - (age(p) ?? 0)) <= (minor || (age(o) ?? 0) < 18 ? 4 : 10))
      .map(o => ({ o, past: null, fit: fitOf(o) })).sort((a, b) => b.fit - a.fit).slice(0, 12);
    return known.concat(rest);
  }
  function openBetroth(id) {
    const p = P(id), list = betrothCands(p);
    gameBox(`<div class="g-box-k">定親</div><h3>為${esc(p.name)}定親</h3>
      <p class="hint">${age(p)}歲・${esc(famLabel(F(p.familyId)))}。定親後兩家結為姻親，雙方都滿十八歲才能擇吉成婚；未成年者只與年齡相近（相差四歲內）的人定親。與${esc(p.name)}有過往來的人排在最前面，合適度已加上緣分。</p>
      <div class="g-list">${list.length ? list.map(x => `<button data-bet="${p.id}" data-with="${x.o.id}"><span class="g-l1"><b>${esc(x.o.name)}</b>　${age(x.o)}歲・${esc(famLabel(F(x.o.familyId)))}${F(x.o.familyId) && F(x.o.familyId).standing ? "・" + esc(F(x.o.familyId).standing) : ""}</span>${x.past ? x.past.out.map(t => `<span class="g-l2 g-past">${esc(t)}</span>`).join("") : `<span class="g-l2">${esc((x.o.notes || "").slice(0, 34))}</span>`}<span class="g-l3">合適度 ${x.fit}</span></button>`).join("") : `<p class="hint">一時找不到適合的人家。</p>`}</div>`);
  }
  function doBetroth(aId, bId) {
    const a = P(aId), b = P(bId), fa = F(a.familyId), fb = F(b.familyId);
    [[a, b], [b, a]].forEach(([x, y]) => { x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push({ id: y.id, type: "訂婚", marryYear: null, matchStage: "婚期籌備", betrothalYear: Y() }); });
    const d = standIdx(fa) - standIdx(fb);
    bump(fa, "prestige", d > 0 ? 2 : 1); bump(fb, "prestige", d < 0 ? 2 : 1);
    recordChronicle({ year: Y(), kind: "event", eventKind: "marriage", decision: `定親：${a.name} × ${b.name}`, actors: { person1Id: a.id, person2Id: b.id } });
    const past = pastWith(a, b).out;
    matchLog(a, b, "定親", "名帖・定親", `${a.name}與${b.name}定下親事，寫入族譜。${past.length ? "兩人過去：" + past.join("；") + "。" : ""}`, "定親");
    saveState(); closeGame(); refresh(); toast(`${famLabel(fa)}與${famLabel(fb)}定下親事：${a.name}與${b.name}。`);
  }
  const fiance = p => { const r = (p.spouseRelations || []).find(r => !r.endYear && (r.type === "訂婚" || r.matchStage === "婚期籌備")); return r ? P(r.id) : null; };
  function canWed(p) { const o = fiance(p); return o && !p.deceased && !o.deceased && (age(p) ?? 0) >= 18 && (age(o) ?? 0) >= 18; }
  // 名帖上直接定親、成婚：議親室的案卷與合適度紀錄一起更新
  function matchLog(a, b, title, label, text, stage) {
    state.matchChapters = state.matchChapters || [];
    state.matchChapters.unshift({ title: `${title}:${a.name} × ${b.name}`, actionLabel: label, immediate: text, next: "", hint: "由名帖直接辦理。", reactions: [], kind: "action", year: Y(), aId: a.id, bId: b.id, pair: `${a.name} × ${b.name}` });
    const k = [a.id, b.id].sort((x, y) => x - y).join("__"), pd = (state.pairScores = state.pairScores || {})[k];
    if (pd) { delete pd.oral; delete pd.paused; pd.stagesDone = pd.stagesDone || [];
      (stage === "成婚" ? ["提親", "議親", "定親", "婚前", "成婚"] : ["提親", "議親"]).forEach(s => { if (!pd.stagesDone.includes(s)) pd.stagesDone.push(s); });
      if (stage === "成婚") { pd.flags = (pd.flags || []).filter(f => f.name !== "圓滿成親" && f.name !== "勉強成親"); if (pd.score >= 70) pd.flags.push({ name: "圓滿成親", year: Y(), duration: null }); else if (pd.score >= 40) pd.flags.push({ name: "勉強成親", year: Y(), duration: null }); } }
    return pd;
  }
  // 門第：女方沒有家族，或家世比男方低兩級以上，只能為妾
  const wedTypeFor = (man, w) => { const fw = F(w.familyId), fm = F(man.familyId); if (!fw || standIdx(fw) - standIdx(fm) >= 2) return "妾"; return hasWife(man) ? "平妻" : "婚配"; };
  function doWedding(id) {
    const p = P(id), o = fiance(p); if (!canWed(p)) return;
    const man = p.gender === "男" ? p : o, w = man === p ? o : p, type = wedTypeFor(man, w);
    pushRel(man, w, type); normalizeRelations();
    { const pd = matchLog(man, w, "擇吉成婚", "名帖・擇吉成婚", `${man.name}與${w.name}擇吉成婚，名分記為${type === "婚配" ? "正配" : type}。`, "成婚");
      const hm = state.harem; if (hm && hm.fav && hm.fav[w.id] == null) hm.fav[w.id] = Math.max(0, Math.min(100, Math.round(35 + (pd ? pd.score : 50) * .45))); }
    bump(F(man.familyId), "wealth", -Math.min(stats(F(man.familyId)).wealth, [20, 12, 6, 3][standIdx(F(w.familyId))]));
    recordChronicle({ year: Y(), kind: "event", eventKind: "marriage", decision: `成婚：${man.name} × ${w.name}`, actors: { person1Id: man.id, person2Id: w.id } });
    saveState(); refresh(); toast(`${man.name}與${w.name}擇吉成婚。`);
  }
  function cancelBetroth(id) {
    const p = P(id), o = fiance(p); if (!o) return;
    [[p, o], [o, p]].forEach(([x, y]) => (x.spouseRelations || []).forEach(r => { if (r.id === y.id && !r.endYear) { r.endYear = Y(); r.matchStage = "已退親"; } }));
    bump(F(p.familyId), "prestige", -2); bump(F(o.familyId), "prestige", -2);
    recordChronicle({ year: Y(), kind: "event", eventKind: "marriage", decision: `退親：${p.name} × ${o.name}`, actors: { person1Id: p.id, person2Id: o.id } });
    saveState(); refresh(); toast(`${p.name}與${o.name}的親事作罷，兩家家聲各 −2。`);
  }

  // ---------- 選秀與晉位 ----------
  // 十六歲起可選秀、送入宮中；十六、十七歲冊封者列入「年幼妃嬪」學習禮儀，滿十八歲才開放同房。
  function palaceCands() {
    const emp = emperor();
    return state.persons.filter(w => w.gender === "女" && !w.deceased && !married(w) && !betrothed(w) && (age(w) ?? 0) >= 16 && (age(w) ?? 99) <= 26
      && consortRank(w) === 99 && !imperialClan(F(w.familyId)) && !(emp && kin(emp, w)))
      .sort((a, b) => standIdx(F(a.familyId)) - standIdx(F(b.familyId)) || (age(a) ?? 0) - (age(b) ?? 0));
  }
  function entryRank(w) {
    const si = standIdx(F(w.familyId)), hp = haremPositions();
    let want = si === 0 ? (Math.random() < .5 ? 4 : 5) : si === 1 ? (Math.random() < .5 ? 5 : 7) : (Math.random() < .5 ? 7 : 8);
    if (looksOf(w) >= 85) want = Math.max(3, want - 1);
    for (let i = want; i < hp.length; i++) { const q = Number(hp[i].quota) || 0; if (!q || holders(hp[i]).length < q) return i; }
    return hp.length - 1;
  }
  // 入宮位分建議：家聲＋容貌（滿分 200）決定，位分已滿則往下一級
  const ENTRY = [[175, "妃"], [150, "嬪"], [125, "貴人"], [100, "美人"], [75, "常在"], [50, "答應"], [0, "官女子"]];
  const rankFull = i => { const h = haremPositions()[i], q = h ? Number(h.quota) || 0 : 0; return !!q && holders(h).length >= q; };
  function suggestRank(w) {
    const hp = haremPositions(), f = F(w.familyId), pr = f ? pres(f) : 20, lk = looksOf(w), sc = pr + lk;
    const name = ENTRY.find(e => sc >= e[0])[1];
    let idx = hp.findIndex(h => h.position.includes(name)); if (idx < 0) idx = hp.length - 1;
    while (idx < hp.length - 1 && rankFull(idx)) idx++;
    return { idx, pr, lk, sc };
  }
  // 冊封視窗：先列出建議位分，可直接確定或逐一修改
  function openPalaceRank(ws, title, onDone) {
    const hp = haremPositions();
    const sug = ws.map(suggestRank);
    gameBox(`<div class="g-box-k">冊封</div><h3>${esc(title)}</h3>
      <p class="hint">位分依「家聲＋容貌」建議：175 以上妃、150 以上嬪、125 以上貴人、100 以上美人、75 以上常在、50 以上答應，其餘官女子；該位分已滿則降一級。可直接確定，或改成想要的位分。</p>
      <div class="g-list g-rank-list">${ws.map((w, i) => `<div class="g-rankrow"><span class="g-l1"><b>${esc(w.name)}</b>　${age(w)}歲・${esc(famLabel(F(w.familyId)))}</span>
        <span class="g-l2">家聲 ${sug[i].pr}＋容貌 ${sug[i].lk}（${looksWord(sug[i].lk)}）＝ ${sug[i].sc}・建議 <b>${esc(hp[sug[i].idx].position)}</b></span>
        <select data-g-rank="${w.id}">${hp.map((h, j) => { const full = rankFull(j); return `<option value="${j}"${j === sug[i].idx ? " selected" : ""}${full ? " disabled" : ""}>${esc(h.position)}${full ? "（已滿）" : h.quota ? `（${holders(h).length}／${h.quota}）` : ""}${j === sug[i].idx ? "・建議" : ""}</option>`; }).join("")}</select></div>`).join("")}</div>
      <div class="g-kinds"><button id="gRankOk">確定冊封</button><button data-close-game>取消</button></div>`);
    document.getElementById("gRankOk").onclick = () => {
      const picks = ws.map(w => Number(document.querySelector(`#gameBox [data-g-rank="${w.id}"]`).value));
      // 同一位分選太多人、超出定員時擋下
      const over = [...new Set(picks)].find(j => { const h = hp[j], q = Number(h.quota) || 0; return q && holders(h).length + picks.filter(x => x === j).length > q; });
      if (over != null) return toast(`${hp[over].position}名額不夠，請改選其他位分。`);
      onDone(picks);
    };
  }
  function appoint(p, idx) {
    const pos = haremPositions()[idx]; if (!pos) return;
    const used = holders(pos).flatMap(h => activeAppts(h).filter(a => a.positionId === pos.id).map(a => a.slotIndex));
    let slot = 0; while (used.includes(slot)) slot++;
    activeAppts(p).forEach(a => { if (haremPositions().some(h => h.id === a.positionId)) a.endYear = Y(); });
    p.appointments = p.appointments || [];
    p.appointments.push({ positionId: pos.id, slotIndex: slot, startYear: Y(), endYear: null, note: "" });
  }
  function openSelection() {
    const emp = emperor();
    if (!emp) return toast("宮中目前沒有在位的皇帝，無法選秀。（可在名位卷宗任命皇帝）");
    const list = palaceCands();
    gameBox(`<div class="g-box-k">宮中選秀</div><h3>選秀</h3>
      <p class="hint">${esc(emp.name)}在位。勾選要留牌子的秀女（最多五位），位分依門第而定。入宮的家族恩寵上升，家聲 +3。</p>
      <div class="g-list g-check">${list.map(w => `<label><input type="checkbox" value="${w.id}"><span class="g-l1"><b>${esc(w.name)}</b>　${age(w)}歲${(age(w) ?? 18) < 18 ? "（入宮後先習禮儀）" : ""}・${esc(famLabel(F(w.familyId)))}${F(w.familyId) && F(w.familyId).standing ? "・" + esc(F(w.familyId).standing) : ""}</span><span class="g-l2">容貌 ${looksOf(w)}（${looksWord(looksOf(w))}）・${esc((w.notes || "").slice(0, 28))}</span></label>`).join("") || `<p class="hint">各家暫無適齡待選的女子。</p>`}</div>
      ${list.length ? `<button class="g-primary" id="gSelOk">留牌子</button>` : ""}`);
    const ok = document.getElementById("gSelOk");
    if (ok) ok.onclick = () => {
      const ids = [...document.querySelectorAll("#gameBox .g-check input:checked")].map(i => Number(i.value)).slice(0, 5);
      if (!ids.length) return toast("請至少勾選一位。");
      if (!spendInk()) return;
      const ws = ids.map(P);
      openPalaceRank(ws, "選秀留牌子", picks => {
      const lines = [];
      ws.forEach((w, k) => {
        const idx = picks[k];
        pushRel(emp, w, "妾"); appoint(w, idx);
        w.residence = "皇宮"; w.occupation = "妃嬪";
        bump(F(w.familyId), "prestige", 3);
        lines.push(`${w.name}（${famLabel(F(w.familyId))}）封${haremPositions()[idx].position}`);
      });
      const m = meta(); m.selected = true; setMeta(m);
      normalizeRelations();
      recordChronicle({ year: Y(), kind: "event", eventKind: "palace", decision: "宮中選秀：" + lines.join("、"), actors: {} });
      saveState(); closeGame(); refresh(); toast("選秀已畢：" + lines.join("、") + "。");
      });
    };
  }
  function promoteTarget(p) {
    const r = consortRank(p), hp = haremPositions();
    if (r >= 99 || r === 0) return -1;
    for (let i = r - 1; i >= 1; i--) { const q = Number(hp[i].quota) || 0; if (!q || holders(hp[i]).length < q) return i; }
    return -1;
  }
  // 好感：以 50 為準，每高 10 點 +5%、每低 10 點 −5%
  const favFor = p => { try { return window.zongzuHarem && window.zongzuHarem.favOf ? window.zongzuHarem.favOf(p) : 50; } catch (e) { return 50; } };
  function promoteChance(p) {
    const f = F(p.familyId);
    return Math.max(.05, Math.min(.9, 0.3 + ((f && pres(f)) || 40) / 250 + (p.childIds || []).length * 0.05 + (looksOf(p) - 50) / 200 + (favFor(p) - 50) / 200));
  }
  function openPromote(id) {
    const p = P(id), r = consortRank(p), hp = haremPositions();
    if (r >= 99 || r === 0) return;
    const to = promoteTarget(p), done = p.promoteYear === Y();
    gameBox(`<div class="g-box-k">求晉位</div><h3>${esc(p.name)}</h3>
      <p class="hint">現為${esc(hp[r].position)}・${esc(famLabel(F(p.familyId)))}・膝下子女 ${(p.childIds || []).length}・容貌 ${looksOf(p)}（${looksWord(looksOf(p))}）・聖眷（好感）${favFor(p)}</p>
      ${done ? `<p>今年已經求過晉位，明年再議。</p>` : to < 0 ? `<p>${esc(hp[r - 1].position)}以上的位子都已滿，暫無可晉之位。</p>` :
        `<p>若晉位成功，將晉為<b>${esc(hp[to].position)}</b>，母家家聲 +2。成算約 <b>${Math.round(promoteChance(p) * 100)}%</b>；若未成，宮中會有閒話，母家家聲 −1。一年只能求一次。</p>
         <div class="g-kinds"><button data-g-pro-go="${p.id}">上奏求晉</button><button data-close-game>暫且作罷</button></div>`}`);
  }
  function promote(id) {
    const p = P(id), hp = haremPositions(), to = promoteTarget(p);
    if (to < 0 || p.promoteYear === Y()) return;
    p.promoteYear = Y();
    const f = F(p.familyId);
    const chance = promoteChance(p);
    if (Math.random() < chance) {
      appoint(p, to); bump(f, "prestige", 2);
      recordChronicle({ year: Y(), kind: "event", eventKind: "palace", decision: `${p.name}晉為${hp[to].position}`, actors: { person1Id: p.id } });
      closeGame(); toast(`聖心大悅，${p.name}晉為${hp[to].position}。`);
    } else {
      bump(f, "prestige", -1);
      recordChronicle({ year: Y(), kind: "event", eventKind: "palace", decision: `${p.name}求晉位未果`, actors: { person1Id: p.id } });
      closeGame(); toast(`${p.name}求晉位未果，宮中多了些閒話。`);
    }
    saveState(); refresh();
  }

  // ---------- 過一年 ----------
  function income(f) {
    const o = f.origin || "";
    return (/商賈|海商/.test(o) ? 7 : o === "皇室貴族" ? 6 : /名門/.test(o) ? 4 : /書香|將門|地方豪強/.test(o) ? 3 : 1) - Math.floor(pop(f) / 12);
  }
  function fixBabies(fromId, log) {
    state.persons.filter(p => p.id >= fromId && p.birthYear === Y()).forEach(b => {
      const dad = (b.parentIds || []).map(P).find(x => x && x.gender === "男");
      const mom = (b.parentIds || []).map(P).find(x => x && x.gender === "女");
      const fam = dad && dad.familyId ? F(dad.familyId) : F(b.familyId);
      if (fam) b.familyId = fam.id;
      if (fam && window.zongzuNaming) b.name = window.zongzuNaming.makeName(fam.id, b.gender, dad, mom);
      if (dad && mom) {
        const rel = (dad.spouseRelations || []).find(r => r.id === mom.id);
        b.role = rel && ["婚配", "正妻", "正室", "繼室", "平妻", "入贅"].includes(rel.type) ? "嫡支子女" : "庶出子女";
        if (dad.residence) b.residence = dad.residence;
        if (consortRank(mom) < 99) { b.occupation = "皇族"; bump(F(mom.familyId), "prestige", 2); }
      }
      if (!b.notes && mom) b.notes = `${mom.name}所出。`;
      (state.chronicle || []).forEach(c => { if (c.kind === "birth" && c.personId === b.id) c.name = b.name; });
      bump(fam, "prestige", 1);
      log.push(`${mom ? mom.name : ""}誕下${b.gender === "男" ? "一子" : "一女"}「${b.name}」${fam ? "，入" + famLabel(fam) + "族譜" : ""}。`);
    });
  }
  const origAdvance = window.advanceYear;
  window.advanceYear = function () {
    const before = {}; liveFams().forEach(f => before[f.id] = power(f));
    const firstNew = state.nextPersonId;
    const r = origAdvance.apply(this, arguments);
    const log = [];
    fixBabies(firstNew, log);
    state.persons.filter(p => p.deceased && p.deathYear === Y()).forEach(p => {
      const f = F(p.familyId);
      log.push(`${p.name}${p.deathYear && p.birthYear != null ? `（享年 ${p.deathYear - p.birthYear}）` : ""}辭世。`);
      if (f && headOf(f) == null) bump(f, "prestige", -5);
      if (consortRank(p) < 99) activeAppts(p).forEach(a => a.endYear = Y());
    });
    liveFams().forEach(f => { bump(f, "wealth", income(f)); bump(f, "prestige", Math.floor(favor(f) / 10)); });
    settleGoals(log);
    const moves = liveFams().map(f => ({ f, d: power(f) - (before[f.id] ?? power(f)) })).filter(x => x.d).sort((a, b) => b.d - a.d);
    const m = meta(); m.year = Y(); m.ink = 3; m.selected = false; m.last = before; setMeta(m);
    saveState(); refresh();
    gameBox(`<div class="g-box-k">歲末年報</div><h3>星曆 ${Y()} 年</h3>
      <div class="g-report">${log.length ? log.map(l => `<p>${esc(l)}</p>`).join("") : "<p>這一年天下平靜。</p>"}</div>
      ${moves.length ? `<div class="g-moves"><div><span class="hint">聲勢上升</span>${moves.slice(0, 3).filter(x => x.d > 0).map(x => `<p>${esc(famLabel(x.f))} <b>+${x.d}</b></p>`).join("") || "<p class='hint'>無</p>"}</div><div><span class="hint">聲勢下滑</span>${moves.slice(-3).reverse().filter(x => x.d < 0).map(x => `<p>${esc(famLabel(x.f))} <b class="neg">${x.d}</b></p>`).join("") || "<p class='hint'>無</p>"}</div></div>` : ""}
      ${Y() % 3 === 0 ? `<p class="g-note">今年是選秀之年。</p>` : ""}
      <button class="g-primary" data-close-game>看天下局勢</button>`);
    return r;
  };

  // ---------- 天下畫面 ----------
  function hooks() {
    const H = [], m = meta();
    if (Y() % 3 === 0 && !m.selected) H.push({ k: "選秀", text: `今年是選秀之年，各家待選的女子共有 ${palaceCands().length} 人。`, btn: "主持選秀", act: "sel" });
    const top = liveFams().sort((a, b) => power(b) - power(a));
    top.slice(0, 14).forEach(f => {
      const hr = heir(f);
      if (hr && !hasWife(hr) && (age(hr) ?? 0) >= 18 && (age(hr) ?? 0) <= 32 && H.length < 7) H.push({ k: "娶妻", text: `${famLabel(f)}嗣子${hr.name}已${age(hr)}歲，尚未娶妻。`, btn: "為他娶妻", act: "wed", id: hr.id });
    });
    const ready = state.persons.filter(p => p.gender === "男" && canWed(p)).slice(0, 2);
    ready.forEach(p => H.push({ k: "婚事", text: `${p.name}與${fiance(p).name}早已定親，如今二人都已成年，可以擇吉成婚。`, btn: "擇吉成婚", act: "wedding", id: p.id }));
    const consorts = state.persons.filter(p => !p.deceased && consortRank(p) >= 2 && consortRank(p) < 9).sort((a, b) => (b.childIds || []).length - (a.childIds || []).length);
    consorts.slice(0, 2).forEach(p => H.push({ k: "後宮", text: `${p.name}（${haremPositions()[consortRank(p)].position}）${(p.childIds || []).length ? "膝下有" + p.childIds.length + "名皇嗣" : "正得聖眷"}，${famLabel(F(p.familyId))}盼她再進一步。`, btn: "求晉位", act: "pro", id: p.id }));
    if (Y() % 3 === 2) { const n = state.persons.filter(p => !p.deceased && p.degree === "秀才").length; H.push({ k: "科舉", text: `今年是大比之年，天下秀才 ${n} 人。鄉試、會試將在年底揭榜。`, btn: "到書院看看", act: "academy" }); }
    top.filter(f => stats(f).wealth < 15).slice(0, 2).forEach(f => H.push({ k: "家計", text: `${famLabel(f)}財帛只剩 ${stats(f).wealth}，家道漸衰。與商賈之家聯姻或可轉圜。`, btn: "看族譜", act: "fam", id: f.id }));
    const girls = state.persons.filter(w => w.gender === "女" && !w.deceased && !married(w) && !betrothed(w) && (age(w) ?? 0) >= 20 && (age(w) ?? 0) <= 26 && consortRank(w) === 99 && standIdx(F(w.familyId)) <= 1);
    girls.slice(0, 2).forEach(w => H.push({ k: "議親", text: `${famLabel(F(w.familyId))}的${w.name}已${age(w)}歲，仍待字閨中。`, btn: "送入議親室", act: "match", id: w.id }));
    return H;
  }
  let showAllHooks = false, showAllRank = false, showAllChron = false, chronFilter = "all";
  // 今年看點：句中的人名可點開名帖
  function hookText(h) {
    let t = esc(h.text);
    const p0 = h.act === "fam" || h.act === "sel" || !h.id ? null : P(h.id);
    const ps = [p0, p0 && h.act === "wedding" ? fiance(p0) : null].filter(Boolean);
    ps.forEach(p => { t = t.split(esc(p.name)).join(`<button class="g-pn" data-cr-p="${p.id}">${esc(p.name)}</button>`); });
    return t;
  }
  // ---------- 天下大事記 ----------
  // 同一年依記錄先後倒排（最新的在最上面）；出生寫出父母與日期，人名可點開名帖修改。
  const CR_KIND = { gossip: "奇聞", marriage: "婚事", appoint: "名位", preg: "有喜", palace: "後宮", festival: "節令", academy: "書院", goal: "家業", game: "說書", conflict: "內鬥", alliance: "結盟", disaster: "災異", inheritance: "繼承", birth: "誕生" };
  // 婚事紀錄跟著名帖走：改了結婚年份，大事記的年份一起改（舊年份的婚事自然退出「最近十件」）；
  // 婚姻關係被刪掉或改回訂婚，這筆成婚紀錄就拿掉。只處理成婚類，定親、退親等紀錄不動。
  function syncMarriages() {
    const ch = state.chronicle || []; let changed = false;
    for (let i = ch.length - 1; i >= 0; i--) {
      const c = ch[i];
      if (c.kind !== "event" || c.eventKind !== "marriage" || !/^(成婚|納妾|娶平妻|入贅|續娶)/.test(c.decision || "")) continue;
      const a = P(c.actors && c.actors.person1Id), b = P(c.actors && c.actors.person2Id); if (!a || !b) continue;
      const r = (a.spouseRelations || []).find(x => x.id === b.id) || (b.spouseRelations || []).find(x => x.id === a.id);
      if (!r || r.type === "訂婚") { ch.splice(i, 1); changed = true; continue; }
      const y = r.marryYear != null ? Number(r.marryYear) : (r.year != null ? Number(r.year) : null);
      if (y != null && !Number.isNaN(y) && y !== c.year) { c.year = y; changed = true; }
    }
    // 快速新增配偶時年份留空的婚事：之後在名帖補上年份，就補記進大事記
    const VERB = { 妾: "納妾", 側室: "納妾", 平妻: "娶平妻", 入贅: "入贅", 繼室: "續娶" };
    state.persons.forEach(a => (a.spouseRelations || []).forEach(r => {
      if (!r.chronPending || a.gender !== "男") return;
      const b = P(r.id); if (!b) { delete r.chronPending; return; }
      const y = r.marryYear != null ? Number(r.marryYear) : null; if (y == null || Number.isNaN(y)) return;
      ch.push({ year: y, kind: "event", eventKind: "marriage", decision: `${VERB[r.type] || "成婚"}：${a.name} × ${b.name}`, actors: { person1Id: a.id, person2Id: b.id } });
      delete r.chronPending; const rb = (b.spouseRelations || []).find(x => x.id === a.id); if (rb) delete rb.chronPending; changed = true;
    }));
    if (changed) { try { saveState(); } catch (e) {} }
  }
  function chronHtml() {
    syncMarriages();
    const kindOf = c => c.kind === "birth" ? "birth" : c.kind === "death" ? "death" : (c.eventKind || "other");
    const every = (state.chronicle || []).map((c, i) => ({ c, i }));
    const cnt = {}; every.forEach(({ c }) => { const k = kindOf(c); cnt[k] = (cnt[k] || 0) + 1; });
    const NAMES = Object.assign({ birth: "誕生", death: "辭世", other: "其他" }, CR_KIND);
    const keys = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    if (chronFilter !== "all" && !cnt[chronFilter]) chronFilter = "all";
    const bar = `<div class="g-crf"><button data-cr-f="all" class="${chronFilter === "all" ? "on" : ""}">全部 ${every.length}</button>${keys.map(k => `<button data-cr-f="${k}" class="${chronFilter === k ? "on" : ""}">${esc(NAMES[k] || k)} ${cnt[k]}</button>`).join("")}</div>`;
    const all = every.filter(({ c }) => chronFilter === "all" || kindOf(c) === chronFilter).sort((a, b) => b.c.year - a.c.year || b.i - a.i);
    const list = showAllChron ? all.slice(0, 120) : all.slice(0, 10);
    const pb = (id, fb) => { const p = P(id); return p ? `<button class="g-pn" data-cr-p="${p.id}">${esc(p.name)}</button>` : esc(fb || "不詳"); };
    const rows = list.map(({ c }) => {
      let k = "", body = "";
      if (c.kind === "birth") {
        const kid = P(c.personId), ps = kid ? (kid.parentIds || []).map(P).filter(Boolean) : [];
        const dad = ps.find(x => x.gender === "男") || P(c.fatherId), mom = ps.find(x => x.gender === "女") || P(c.motherId);
        k = "誕生";
        body = `${pb(c.personId, c.name)} 出生${c.date ? `<small class="g-crd">${esc(c.date)}</small>` : ""}<span class="g-crp">父 ${dad ? pb(dad.id) : "不詳"}　母 ${mom ? pb(mom.id) : "不詳"}</span>`;
      } else if (c.kind === "death") { k = "辭世"; body = `${pb(c.personId, c.name)} 辭世`; }
      else {
        k = CR_KIND[c.eventKind] || "";
        const a = c.actors || {}, ids = [a.person1Id, a.person2Id].map(P).filter(Boolean);
        let t = esc(c.decision || "");
        ids.forEach(p => { t = t.split(esc(p.name)).join(`<button class="g-pn" data-cr-p="${p.id}">${esc(p.name)}</button>`); });
        body = t;
      }
      return `<div class="g-cr"><span>${c.year}${k ? `<i class="g-crk">${k}</i>` : ""}</span><p>${body}</p></div>`;
    }).join("");
    return bar + (rows || `<p class="hint">尚無紀錄。</p>`) + (all.length > 10 ? `<button class="g-more" id="gMoreChron">${showAllChron ? "收起" : `看全部 ${all.length} 件`}</button>` : "");
  }
  function renderGame() {
    const box = document.getElementById("gameView"); if (!box) return;
    renderInk();
    const fams = liveFams().map(f => ({ f, pw: power(f) })).sort((a, b) => b.pw - a.pw);
    if (!fams.length) {
      box.innerHTML = `<section class="g-hero"><div class="g-kicker">宗族之書</div><h1 class="g-h1">這個瀏覽器裡還沒有存檔</h1>
        <p class="g-dek">存檔是存在各自的瀏覽器裡的。換了瀏覽器、裝置，或直接從資料夾打開，都要先讀取一次存檔。</p>
        <button class="g-go" id="gEmptyImport">讀取存檔（選擇 JSON 檔）</button>
        <p class="hint" style="margin-top:14px">也可以從「更多 › ＋ 新增」自己建立家族與人物。</p></section>`;
      document.getElementById("gEmptyImport").onclick = () => document.getElementById("importFile").click();
      return;
    }
    const last = meta().last || {};
    const cur = (window.zongzuFocusFamily && window.zongzuFocusFamily()) || (fams[0] && fams[0].f);
    const H = hooks();
    const shown = showAllHooks ? H : H.slice(0, 3);
    const head = Y() % 3 === 0 && !meta().selected ? "選秀之年" : H[0] ? H[0].k + "之事" : "太平年景";
    const rk = cur ? fams.findIndex(x => x.f.id === cur.id) + 1 : 0;
    box.innerHTML = `
    <section class="g-hero">
      <div class="g-kicker">星曆 ${Y()} 年・說書人看點</div>
      <h1 class="g-h1">${head}</h1>
      <p class="g-dek">天下 ${fams.length} 家，各有盤算。你的每一個決定，都會改變某一家的命運。</p>
    </section>
    <section class="g-stories">
      <h2 class="g-sh"><span>壹</span>今年看點<em>${H.length} 件</em></h2>
      ${(() => {
        const ORDER = ["選秀", "後宮", "婚事", "娶妻", "議親", "科舉", "家計"], NAME = { 選秀: "選秀", 後宮: "後宮之事", 婚事: "婚事", 娶妻: "各家娶妻", 議親: "待嫁閨秀", 科舉: "科舉", 家計: "家計" };
        const ks = [...new Set(H.map(h => h.k))].sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
        return ks.map(k => `<div class="g-grp"><div class="g-gk">${NAME[k] || k}</div>${H.filter(h => h.k === k).map(h => `<div class="g-hk"><p>${hookText(h)}</p><button data-hook="${h.act}" data-id="${h.id || ""}">${h.btn} ›</button></div>`).join("")}</div>`).join("");
      })() || `<p class="hint">今年暫無大事。到族譜點人物，可以為他娶妻、納妾，或送女入宮。</p>`}
    </section>
    <section class="g-chron">
      <h2 class="g-sh"><span>貳</span>天下大事記<em>${showAllChron ? "全部" : "最近十件"}・點人名可開名帖</em></h2>
      ${(() => { try { return window.zongzuGossip ? window.zongzuGossip.html() : ""; } catch (e) { console.error(e); return ""; } })()}
      ${chronHtml()}
    </section>
    ${cur ? `<section class="g-home">
      <h2 class="g-sh"><span>參</span>你正在看的家族<em>聲勢第 ${rk} 名</em></h2>
      <div class="g-famhead"><h2>${esc(famLabel(cur))}</h2><button class="g-link" data-hook="fam" data-id="${cur.id}">看族譜</button></div>
      ${statsHtml(cur)}
      <div class="g-goals">${goals(cur).map(g => `<div class="g-goal${g.ok ? " ok" : ""}"><span>${esc(g.text)}</span><span class="hint">${esc(g.prog)}${g.ok ? "・年末結算" : ""}</span></div>`).join("") || `<p class="hint">目標都已達成。</p>`}</div>
    </section>` : ""}
    <section class="g-rank">
      <h2 class="g-sh"><span>肆</span>聲勢榜<em>${fams.length} 家</em></h2>
      ${(showAllRank ? fams : fams.slice(0, 8)).map((x, i) => { const d = last[x.f.id] != null ? x.pw - last[x.f.id] : 0;
        return `<button class="g-tr${cur && x.f.id === cur.id ? " cur" : ""}" data-fam="${x.f.id}"><span class="g-ri">${i + 1}</span><span class="g-rn">${esc(famLabel(x.f))}</span><span class="g-rv">${x.pw}${d ? `<em class="${d < 0 ? "neg" : ""}">${d > 0 ? "▲" : "▼"}${Math.abs(d)}</em>` : ""}</span></button>`; }).join("")}
      ${fams.length > 8 ? `<button class="g-more" id="gMoreRank">${showAllRank ? "收起" : `看全部 ${fams.length} 家`}</button>` : ""}
    </section>`;
    const mh = document.getElementById("gMoreHooks"); if (mh) mh.onclick = () => { showAllHooks = !showAllHooks; renderGame(); };
    const mr = document.getElementById("gMoreRank"); if (mr) mr.onclick = () => { showAllRank = !showAllRank; renderGame(); };
    const mc = document.getElementById("gMoreChron"); if (mc) mc.onclick = () => { showAllChron = !showAllChron; renderGame(); };
  }

  // 名帖上的遊戲動作
  function renderQuickGame(id) {
    const el = document.getElementById("gameQuick"); const p = P(id); if (!el || !p) return;
    const acts = [];
    if (!p.deceased && p.gender === "男" && (age(p) ?? 0) >= 18) {
      if (!hasWife(p)) acts.push(`<button data-g="wed" data-id="${p.id}">娶妻</button>`);
      else acts.push(`<button data-g="concub" data-id="${p.id}">納妾</button>`);
    }
    if (!p.deceased && p.gender === "女" && !married(p) && !betrothed(p) && (age(p) ?? 0) >= 18 && consortRank(p) === 99) acts.push(`<button data-g="marry" data-id="${p.id}">出嫁</button>`);
    if (canBetroth(p)) acts.push(`<button data-g="betroth" data-id="${p.id}">定親</button>`);
    if (fiance(p)) { if (canWed(p)) acts.push(`<button data-g="wedding" data-id="${p.id}">擇吉成婚<span>與${esc(fiance(p).name)}</span></button>`); acts.push(`<button data-g="unbet" data-id="${p.id}" class="g-sub">退親<span>與${esc(fiance(p).name)}</span></button>`); }
    const emp = emperor();
    if (!p.deceased && p.gender === "女" && !married(p) && !betrothed(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 26 && consortRank(p) === 99 && emp && !imperialClan(F(p.familyId))) acts.push(`<button data-g="palace" data-id="${p.id}">送入宮中</button>`);
    // 快速新增配偶：直接新建一位配偶，不必從現有人選挑
    if (!p.deceased && (age(p) ?? 0) >= 14 && !(p.gender === "女" && livingSpouses(p).length)) acts.push(`<button data-quick-spouse="${p.id}">快速新增配偶<span>新建人物、自動取名</span></button>`);
    // 快速添子女：有配偶（含已故）、年滿十四
    if ((p.spouseRelations || []).some(r => r.type !== "訂婚" && r.matchStage !== "已離異" && r.matchStage !== "婚期籌備") && (age(p) ?? 0) >= 14) acts.push(`<button data-quick-child="${p.id}">快速添子女<span>自動取名，確定或修改即可</span></button>`);
    // 已婚女子都可以請太醫看可受孕日期（不必在後宮名單裡）
    // 請太醫・同房：已婚女子都有（不限年紀上限），一妻與多妻妾的人家都一樣，從脈案裡安排同房（男子有多位妻妾時仍到「後宮」安排）
    const husOf1 = q => livingSpouses(q).map(r => P(r.id)).find(x => x && x.gender === "男" && !x.deceased) || null;
    if (!p.deceased && p.gender === "女" && husOf1(p) && (age(p) ?? 0) >= 14) {
      const bs = window.zongzuHarem && window.zongzuHarem.bedStatus ? window.zongzuHarem.bedStatus(p.id) : null, word = bs && bs.emp ? "侍寢" : "同房";
      acts.push(`<button data-g="doctor" data-id="${p.id}">請太醫・${word}<span>看可受孕日期、脈案與請脈太醫</span></button>`);
    }
    // 未婚女子：也能請太醫看月信與宜孕日（不能從這裡同房）
    if (!p.deceased && p.gender === "女" && !husOf1(p) && (age(p) ?? 0) >= 14) acts.push(`<button data-g="doctor" data-id="${p.id}">請太醫<span>看月信、宜孕日與脈案</span></button>`);
    // 男子只有一位妻子：他的名帖上也有「請太醫・同房」
    if (!p.deceased && p.gender === "男" && (age(p) ?? 0) >= 18 && livingSpouses(p).length === 1) livingSpouses(p).map(r => P(r.id)).filter(w => w && w.gender === "女" && !w.deceased && (age(w) ?? 0) >= 18).forEach(w => {
      acts.push(`<button data-g="doctor" data-id="${w.id}">請太醫・同房<span>與${esc(w.name)}，看她的宜孕日</span></button>`); });
    const r = consortRank(p);
    if (!p.deceased && r < 99 && r > 0) acts.push(`<button data-g="pro" data-id="${p.id}">求晉位<span>現為${esc(haremPositions()[r].position)}</span></button>`);
    el.innerHTML = acts.length ? `<div class="g-qacts"><div class="hint">說書人落筆</div>${acts.join("")}</div>` : "";
  }

  // ---------- 視窗 ----------
  function gameBox(html) { const el = document.getElementById("gameBox"); el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; try { window.zongzuLinkNames && window.zongzuLinkNames(el); } catch (e) {} document.getElementById("gameSheet").classList.add("on"); }
  function closeGame() { document.getElementById("gameSheet").classList.remove("on"); }
  function refresh() { if (window.zongzuRedraw) window.zongzuRedraw(); renderGame(); }


  // ---------- 俸祿：有現任職務者每月發放，歸入本人家族財帛 ----------
  // 俸祿表在 salary.js（名位卷宗共用）
  const monthlyPay = pos => window.zongzuSalary ? window.zongzuSalary.monthlyPay(pos) : 0;
  const byMarriage = pos => window.zongzuSalary ? window.zongzuSalary.byMarriage(pos) : false;
  function husbandFam(p) {
    const h = (p.spouseRelations || []).filter(r => r.type !== "訂婚" && r.matchStage !== "已離異").map(r => P(r.id)).find(x => x && x.gender !== p.gender);
    return h && h.familyId ? h.familyId : null;
  }
  function payrollOf() {
    const pos = new Map((state.positions || []).map(x => [x.id, x])), byFam = new Map();
    const add = (fid, v) => { if (fid && v) byFam.set(fid, (byFam.get(fid) || 0) + v); };
    state.persons.forEach(p => { if (p.deceased) return; activeAppts(p).forEach(a => {
      const ps = pos.get(a.positionId), v = monthlyPay(ps); if (!v) return;
      const own = p.familyId || null, hus = byMarriage(ps) ? husbandFam(p) : null;
      if (hus && own && hus !== own) { add(own, v / 2); add(hus, v / 2); }
      else add(own || hus, v);
    }); });
    return byFam;
  }
  // monthAbs = 年×12 + 月（0 起算）。把上次發到現在之間的每個月都補發。
  function paySalary(monthAbs) {
    const S = state.salary = state.salary || { last: null, acc: {}, log: [] };
    if (S.last == null) S.last = monthAbs - 1;
    const n = monthAbs - S.last; if (n <= 0) return null;
    S.last = monthAbs;
    const out = []; let total = 0;
    payrollOf().forEach((v, fid) => {
      const f = F(fid); if (!f) return;
      const amt = v * Math.min(n, 24), acc = (S.acc[fid] || 0) + amt, whole = Math.floor(acc + 1e-9);
      S.acc[fid] = +(acc - whole).toFixed(3);
      if (whole > 0) { bump(f, "wealth", whole); total += whole; }
      out.push([f, whole, +amt.toFixed(2), S.acc[fid]]);
    });
    out.sort((a, b) => b[2] - a[2]);
    const res = { months: n, total, fams: out };
    S.log.unshift([monthAbs, n, total, out.slice(0, 8).map(([f, w]) => [f.id, w])]); S.log = S.log.slice(0, 36);
    try { saveState(); } catch (e) {}
    return res;
  }
  // 每家寫出這次的俸祿（含零頭）、實際入帳的整數、留到下個月的零頭
  const num = x => (Math.round(x * 100) / 100).toString();
  const salaryLine = (r, max = 6) => r && r.fams.length ? `發放${r.months > 1 ? " " + r.months + " 個月" : "本月"}俸祿：${r.fams.slice(0, max).map(([f, w, amt, left]) => `${famLabel(f)} ${num(amt)}（入帳 +${w}${left > 0 ? "・零頭 " + num(left) + " 留待下月" : ""}）`).join("、")}${r.fams.length > max ? `……等 ${r.fams.length} 家` : ""}` : "";
  // 家聲／財帛／恩寵／人丁一列（天下與族譜共用）
  function statsHtml(f) {
    if (!f) return "";
    return `<div class="g-stats">
        <div><span>家聲</span><b><button class="g-presbtn" data-g-pres="${f.id}">${pres(f)}</button></b><small>點數字看計算</small></div>
        <div><span>財帛</span><b>${stats(f).wealth}</b></div>
        <div><span>恩寵</span><b>${favor(f)}</b></div>
        <div><span>人丁</span><b>${pop(f)}</b></div>
      </div>`;
  }
  // 說書等劇情用：把一位女子送入宮中，封在指定位分（找不到就封最低一級）
  function admitPalace(w, name) {
    const emp = emperor(); if (!emp || !w) return null;
    const hp = haremPositions(); let idx = hp.findIndex(h => (h.position || "").includes(name || "貴人")); if (idx < 0) idx = hp.length - 1;
    pushRel(emp, w, "妾"); appoint(w, idx); w.residence = "皇宮"; w.occupation = "妃嬪";
    bump(F(w.familyId), "prestige", 3); normalizeRelations();
    recordChronicle({ year: Y(), kind: "event", eventKind: "palace", decision: `${w.name}入宮，封${hp[idx].position}`, actors: { person1Id: w.id } });
    saveState(); return hp[idx].position;
  }
  window.zongzuGame = { admitPalace, statsHtml, paySalary, salaryLine, monthlyPay, payrollOf, presInfo, pres, presHtml, openPres, foreignOf, emperor, consortRank, haremPositions, bump, stats, spendInk, looksOf, looksWord, favor, headOf, power, refresh: () => refresh() };
  document.addEventListener("zongzu:quick", e => renderQuickGame(e.detail.id));
  document.addEventListener("DOMContentLoaded", () => {
    // 在 tree.js 與 init.js 之後執行
    setTimeout(() => {
      renderGame();
      const ws = window.renderPersonDetail;
      window.renderPersonDetail = function () { const r = ws.apply(this, arguments); try { renderGame(); } catch (err) {} return r; };
    }, 0);
    // 回到「天下」時重畫，大事記才會帶上後宮、名位卷宗、節日剛發生的事
    document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "game") { try { renderGame(); } catch (err) {} } });
    const tv = document.getElementById("treeView");
    if (tv) tv.addEventListener("click", e => { const gp = e.target.closest("[data-g-pres]"); if (gp) { e.stopPropagation(); openPres(F(gp.dataset.gPres)); } });
    document.getElementById("gameView").addEventListener("click", e => {
      const gp = e.target.closest("[data-g-pres]"); if (gp) return openPres(F(gp.dataset.gPres));
      const cf = e.target.closest("[data-cr-f]"); if (cf) { chronFilter = cf.dataset.crF; showAllChron = false; renderGame(); return; }
      const cp = e.target.closest("[data-cr-p]"); if (cp) { if (window.zongzuSelect) window.zongzuSelect(Number(cp.dataset.crP)); return; }
      const h = e.target.closest("[data-hook]");
      if (h) {
        const id = Number(h.dataset.id), a = h.dataset.hook;
        if (a === "sel") openSelection();
        if (a === "wed") { window.zongzuSelect && window.zongzuSelect(id); openWed(id, "婚配"); }
        if (a === "pro") { openPromote(id); }
        if (a === "wedding") { doWedding(id); }
        if (a === "academy") { window.zongzuShowTab("academy"); }
        if (a === "fam") { const hd = headOf(F(id)); if (hd) window.zongzuCenter(hd.id); }
        if (a === "match") { localStorage.setItem("match_preselectA", String(id)); window.zongzuShowTab("match"); }
        return;
      }
      const fr = e.target.closest("[data-fam]");
      if (fr) { const hd = headOf(F(Number(fr.dataset.fam))); if (hd) { window.zongzuCenter(hd.id); window.zongzuShowTab("game"); window.scrollTo({ top: 0, behavior: "smooth" }); } }
    });
    document.getElementById("shQuick").addEventListener("click", e => {
      const b = e.target.closest("[data-g]"); if (!b) return;
      const id = Number(b.dataset.id);
      if (b.dataset.g === "wed") openWed(id, "婚配");
      if (b.dataset.g === "concub") openWed(id, "妾");
      if (b.dataset.g === "marry") openMarry(id);
      if (b.dataset.g === "doctor") { if (window.zongzuHarem) window.zongzuHarem.doctor(id); return; }
      if (b.dataset.g === "betroth") openBetroth(id);
      if (b.dataset.g === "wedding") doWedding(id);
      if (b.dataset.g === "unbet") cancelBetroth(id);
      if (b.dataset.g === "pro") openPromote(id);
      if (b.dataset.g === "palace") {
        const emp = emperor(), w = P(id);
        if (!emp) return toast("宮中目前沒有在位的皇帝。");
        if (!spendInk()) return;
        openPalaceRank([w], `${w.name}入宮`, ([idx]) => {
          pushRel(emp, w, "妾"); appoint(w, idx); w.residence = "皇宮"; w.occupation = "妃嬪";
          bump(F(w.familyId), "prestige", 3); normalizeRelations();
          recordChronicle({ year: Y(), kind: "event", eventKind: "palace", decision: `${w.name}入宮，封${haremPositions()[idx].position}`, actors: { person1Id: w.id } });
          saveState(); closeGame(); refresh(); toast(`${w.name}入宮，封${haremPositions()[idx].position}。`);
        });
      }
    });
    document.getElementById("gameSheet").addEventListener("click", e => {
      if (e.target.id === "gameSheet" || e.target.closest("[data-close-game]")) return closeGame();
      const bt = e.target.closest("[data-bet]"); if (bt) return doBetroth(Number(bt.dataset.bet), Number(bt.dataset.with));
      const pg = e.target.closest("[data-g-pro-go]"); if (pg) return promote(Number(pg.dataset.gProGo));
      const w = e.target.closest("[data-wed]");
      if (w) doWed(Number(w.dataset.man), Number(w.dataset.wed), w.dataset.kind);
    });
  });
})();
