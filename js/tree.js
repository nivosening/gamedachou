// tree.js
// 新版首頁外殼：族譜樹、分頁、名帖快捷動作、子頁面整合。
// 只「包住」原本模組，不改動原本的資料邏輯。

(function () {
  const FOCUS_KEY = "zongzu_tree_focus";
  let focusId = Number(localStorage.getItem(FOCUS_KEY)) || null;
  let fromTree = false;
  let tab = "game";

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const famOf = p => p && p.familyId ? state.families.find(f => f.id === p.familyId) : null;
  const famLabel = f => {
    if (!f) return "未歸宗族";
    if (typeof getFamilyDisplayName === "function") { try { const n = getFamilyDisplayName(f); if (n) return n; } catch (e) {} }
    const m = (f.notes || "").match(/^(\S{2,5}氏)/);
    return m ? m[1] : f.name + "氏";
  };
  const ageOf = p => (typeof getAge === "function" ? getAge(p) : (p.birthYear == null ? null : state.gameYear - p.birthYear));
  const rels = p => (p.spouseRelations || []).filter(r => P(r.id));
  const activeMarried = p => rels(p).some(r => !r.endYear && r.type !== "訂婚" && r.matchStage !== "婚期籌備" && r.matchStage !== "已離異");
  const betrothed = p => rels(p).some(r => !r.endYear && (r.type === "訂婚" || r.matchStage === "婚期籌備"));
  const subLine = p => {
    if (p.deceased) return "已故" + (p.deathYear ? "・" + p.deathYear : "");
    const a = ageOf(p);
    return (a == null ? "生年不詳" : a + "歲") + (p.gender ? "・" + p.gender : "");
  };
  const RELN = { "婚配": "正配", "繼室": "繼室", "平妻": "平妻", "妾": "妾室", "訂婚": "訂婚" };
  const liveRels = p => rels(p).filter(r => !r.endYear && r.matchStage !== "已離異" && !P(r.id).deceased);
  function maritalShort(p) {
    if (p.deceased) return "";
    const L = liveRels(p).filter(r => r.type !== "訂婚");
    if (!L.length) return betrothed(p) ? "已訂親" : "";
    if (p.gender === "男") return L.length > 1 ? `已婚・妻妾 ${L.length}` : "已婚";
    const r = L[0], h = P(r.id);
    const mine = (h.spouseRelations || []).find(x => x.id === p.id);
    return "已嫁・" + (RELN[(mine || r).type] || "配偶");
  }
  // 沒有在世配偶時，分清楚是未婚、喪偶、和離，還是本人已故（不再一律寫「未婚」）
  const wedRels = p => rels(p).filter(r => r.type !== "訂婚" && r.matchStage !== "婚期籌備" && P(r.id));
  function noLiveSpouse(p) {
    const all = wedRels(p), kept = all.filter(r => !r.endYear && r.matchStage !== "已離異");
    if (p.deceased && kept.length) return p.gender === "女" ? "已嫁" : kept.length > 1 ? `妻妾 ${kept.length}` : "已婚";
    if (kept.length) return p.gender === "女" ? "孀居" : "喪偶";
    if (all.length) return "和離";
    return betrothed(p) ? "已訂親" : "未婚";
  }
  function maritalLong(p) {
    const L = liveRels(p);
    if (!L.length || p.deceased) {
      const k = wedRels(p).filter(r => !r.endYear && r.matchStage !== "已離異");
      if (!k.length) return noLiveSpouse(p);
      return k.map(r => { const s2 = P(r.id); return p.gender === "女" ? `嫁${s2.name}` : `${RELN[r.type] || "配偶"} ${s2.name}`; }).join("；") + (p.deceased ? "" : (p.gender === "女" ? "（已守寡）" : "（皆已故）"));
    }
    if (p.gender === "男") {
      const by = {}; L.forEach(r => { const k = RELN[r.type] || "配偶"; (by[k] = by[k] || []).push(P(r.id).name); });
      return Object.entries(by).map(([k, v]) => v.length > 2 ? `${k} ${v.length} 人` : `${k} ${v.join("、")}`).join("；");
    }
    return L.map(r => { const h = P(r.id), mine = (h.spouseRelations || []).find(x => x.id === p.id); return `嫁${h.name}為${RELN[(mine || r).type] || "配偶"}`; }).join("；");
  }
  const alertOf = p => {
    if (p.deceased) return "已故";
    if (betrothed(p)) return "婚期籌備";
    const a = ageOf(p);
    if (a === 0) return "新生";
    if (a != null && a >= 15 && a <= 24 && !activeMarried(p)) return "可議親";
    return "";
  };
  const titleOf = p => {
    for (const a of p.appointments || []) {
      if (!a.endYear) {
        const po = (state.positions || []).find(x => x.id === a.positionId);
        const t = a.note || (po && po.position);
        if (t) return t;
      }
    }
    return "";
  };
  function headOf(fid) {
    const ms = state.persons.filter(p => p.familyId === fid);
    const h = ms.find(p => (p.role || "").indexOf("家主") === 0 && !p.deceased)
      || ms.filter(p => !p.deceased).sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999))[0] || ms[0];
    return h ? h.id : null;
  }
  function setFocus(id) { focusId = id; try { localStorage.setItem(FOCUS_KEY, String(id)); } catch (e) {} }

  // ---------- 族譜樹 ----------
  function card(p, rel) {
    const sel = p.id === state.selectedPersonId;
    return `<button class="t-card${p.deceased ? " dead" : ""}${sel ? " sel" : ""}" data-pid="${p.id}">${rel ? `<span class="r">${esc(rel)}</span>` : ""}<span class="n">${esc(p.name)}</span><span class="s">${esc(subLine(p))}</span>${maritalShort(p) ? `<span class="s">${esc(maritalShort(p))}</span>` : ""}<span class="a">${esc(alertOf(p))}</span></button>`;
  }
  function renderTree() {
    const box = document.getElementById("treeView");
    if (!box) return;
    if (!focusId || !P(focusId)) setFocus(state.selectedPersonId || (state.persons[0] && state.persons[0].id));
    const f = P(focusId);
    if (!f) { box.innerHTML = `<p class="hint">族譜中還沒有人物。按右上「＋ 新增」建立家族與人物，或從「存檔」讀取存檔。</p>`; return; }
    const parents = (f.parentIds || []).map(P).filter(Boolean);
    const order = { "婚配": 0, "繼室": 1, "平妻": 2, "訂婚": 3, "妾": 4 };
    const rn = { "婚配": "正配", "繼室": "繼室", "平妻": "平妻", "訂婚": "訂婚", "妾": "妾室" };
    const sps = rels(f).sort((a, b) => (!!a.endYear - !!b.endYear) || ((order[a.type] ?? 9) - (order[b.type] ?? 9)));
    const kidIds = new Set(f.childIds || []);
    state.persons.forEach(p => { if ((p.parentIds || []).includes(f.id)) kidIds.add(p.id); });
    const kids = [...kidIds].map(P).filter(Boolean).sort((a, b) => (a.birthYear ?? 0) - (b.birthYear ?? 0));
    const gm = new Map(); sps.forEach(r => gm.set(r.id, []));
    kids.forEach(k => {
      const o = (k.parentIds || []).filter(x => x !== f.id);
      const m = o.find(x => gm.has(x)) ?? o[0] ?? 0;
      if (!gm.has(m)) gm.set(m, []);
      gm.get(m).push(k);
    });
    let groups = "";
    gm.forEach((ks, mid) => {
      if (!ks.length) return;
      const m = P(mid);
      const label = m ? (f.gender === "女" ? `與${esc(m.name)}所生` : `${esc(m.name)} 所出`) : "另一方未載";
      groups += `<div class="t-grp"><div class="t-gl">${label}・${ks.length}</div>${ks.map(k => card(k, k.secretFather === f.id && (k.parentIds || []).filter(x => { const q = P(x); return q && q.gender === "男"; }).length > 1 ? "暗生" : "")).join("")}</div>`;
    });
    // 孫輩：每位子女的子女（女兒嫁出去所生的也列，依父母分組）
    const gkGroups = kids.map(k => {
      const ids = new Set(k.childIds || []); state.persons.forEach(p => { if ((p.parentIds || []).includes(k.id)) ids.add(p.id); });
      return { k, list: [...ids].map(P).filter(Boolean).sort((a, b) => (a.birthYear ?? 0) - (b.birthYear ?? 0)) };
    }).filter(g => g.list.length);
    const gks = gkGroups.flatMap(g => g.list);
    const fam = famOf(f);
    box.innerHTML = `
      <div class="t-fam">
        <button class="t-famname" data-fam-pick title="切換家族"><span>${esc(fam ? famLabel(fam) : "未歸宗族")}</span><small>${esc(fam ? [fam.standing, fam.origin, fam.territory].filter(Boolean).join("・") : "點這裡切換家族")}</small></button>
        <span class="t-famarr"><button data-fam-step="-1" aria-label="上一個家族">‹</button><button data-fam-step="1" aria-label="下一個家族">›</button></span>
      </div>
      ${(() => { try { return window.zongzuGame && window.zongzuGame.statsHtml ? window.zongzuGame.statsHtml(fam) : ""; } catch (e) { return ""; } })()}
      <div class="t-head"><span class="t-tools"><button data-quick-child="${f.id}">快速添子女</button><button data-act="add-child">為${esc(f.name)}新增子女</button><button data-quick-spouse="${f.id}">快速新增配偶</button><button data-act="add-spouse">新增配偶</button></span></div>
      <div class="t-row"><div class="t-lab">上一代</div><div class="t-cards">${parents.map(p => { const lb = typeof parentLabel === "function" ? parentLabel(f, p) : ""; return card(p, /名義|生父/.test(lb) ? lb : ""); }).join("") || `<span class="hint">父母未載入族譜　<button class="t-link" data-act="add-parent">新增父母</button></span>`}</div></div>
      <div class="t-row"><div class="t-lab">本人</div><div class="t-self">
        <button class="t-focus${f.id === state.selectedPersonId ? " sel" : ""}" data-pid="${f.id}"><span class="t">${esc(titleOf(f) || f.role || "")}</span><span class="n">${esc(f.name)}</span><span class="t">${esc(subLine(f))}${maritalShort(f) ? "・" + esc(maritalShort(f)) : "・" + esc(noLiveSpouse(f))}</span></button>
        <div class="t-sp"><div class="t-gl">配偶 ${sps.length} 人</div><div class="t-cards">${sps.map(r => card(P(r.id), (f.gender === "女" && P(r.id).gender === "男" ? "夫君・" : "") + (r.endYear || r.matchStage === "已離異" ? "已離異" : (rn[r.type] || r.type || "配偶")))).join("") || `<span class="hint">未婚</span>`}</div></div>
      </div></div>
      <div class="t-row"><div class="t-lab">子女<br>${kids.length} 人</div><div class="t-groups">${groups || `<span class="hint">尚無子女</span>`}</div></div>
      ${gks.length ? `<div class="t-row"><div class="t-lab">孫輩<br>${gks.length} 人</div><div class="t-groups">${gkGroups.map(g => `<div class="t-grp"><div class="t-gl">${esc(g.k.name)}${g.k.gender === "女" ? "所出" : "之子女"}・${g.list.length}</div>${g.list.map(c => card(c)).join("")}</div>`).join("")}</div></div>` : ""}
      ${clanSection(f, new Set([f.id, ...parents.map(p => p.id), ...sps.map(r => r.id), ...kids.map(k => k.id), ...gks.map(k => k.id)]))}
      <p class="hint t-tip">點人物看名帖、編輯資料；名帖上方可「以此人為中心」換一棵樹。</p>`;
  }
  // 同族中不在這棵樹上的人：依「本族最上一代祖先」分支列出
  function clanSection(f, shown) {
    if (!f.familyId) return "";
    const ms = state.persons.filter(p => p.familyId === f.familyId);
    const rest = ms.filter(p => !shown.has(p.id));
    if (!rest.length) return "";
    const inFam = id => { const q = P(id); return q && q.familyId === f.familyId; };
    const rootOf = p => { let cur = p, guard = 0; while (guard++ < 20) { const up = (cur.parentIds || []).find(inFam); if (!up) return cur; cur = P(up); } return cur; };
    const groups = new Map();
    // 依「族內最近的父或母」分組；沒有族內父母的人自成一支（旁系）
    // 每個人歸到「族內最近的父或母」名下，標題才不會把孫輩、曾孫輩都算成某人的子女
    rest.forEach(p => {
      const up = (p.parentIds || []).map(P).filter(q => q && q.familyId === f.familyId);
      const r = up.find(q => q.gender === "男") || up[0] || p;
      const k = r.id; if (!groups.has(k)) groups.set(k, { root: r, list: [] }); groups.get(k).list.push(p);
    });
    // 只有自己一人、又沒有族內父母子女的，併入「其他族人」
    const loose = [], branches = [];
    groups.forEach(g => { if (g.list.length === 1 && g.root.id === g.list[0].id && !(g.list[0].childIds || []).some(inFam)) loose.push(g.list[0]); else branches.push(g); });
    // 依輩分（離族內始祖幾代）再依年齡排，同一代的支系排在一起
    const depth = p => { let d = 0, cur = p; while (d < 20) { const up = (cur.parentIds || []).find(inFam); if (!up) break; cur = P(up); d++; } return d; };
    branches.sort((x, y) => depth(x.root) - depth(y.root) || (x.root.birthYear ?? 9999) - (y.root.birthYear ?? 9999));
    const byAge = L => L.slice().sort((x, y) => (x.birthYear ?? 9999) - (y.birthYear ?? 9999));
    const fam = famOf(f);
    return `<section class="t-clan"><h3>全族 ${ms.length} 人</h3><div class="hint">以下是${esc(famLabel(fam))}中不在上面這棵樹裡的族人，依支系列出。</div>
      ${branches.map(g => `<div class="t-branch"><div class="t-gl">${g.list.includes(g.root) ? esc(g.root.name) + "一支（旁系）・" : esc(g.root.name) + "之子女・"}${g.list.length} 人${shown.has(g.root.id) || g.list.includes(g.root) ? "" : ""}</div><div class="t-cards">${byAge(g.list).map(p => card(p)).join("")}</div></div>`).join("")}
      ${loose.length ? `<div class="t-branch"><div class="t-gl">其他族人（未載族內父母）・${loose.length} 人</div><div class="t-cards">${byAge(loose).map(p => card(p)).join("")}</div></div>` : ""}
    </section>`;
  }

  function selectFromTree(id) {
    const p = P(id); if (!p) return;
    editLooks = null; editLife = null;
    state.selectedPersonId = p.id;
    if (p.familyId) state.selectedFamilyId = p.familyId;
    saveState();
    fromTree = true;
    try { renderFamilies(); renderFamilyDetail(); renderPersonDetail(); } finally { fromTree = false; }
    openPerson();
  }
  function openPerson() { document.getElementById("personSheet").classList.add("on"); document.getElementById("shAside").scrollTop = 0; }
  function closePerson() { document.getElementById("personSheet").classList.remove("on"); }
  window.zongzuOpenPerson = openPerson;
  function centerOn(id) {
    setFocus(id);
    const p = P(id);
    if (p) { state.selectedPersonId = p.id; if (p.familyId) state.selectedFamilyId = p.familyId; saveState(); }
    fromTree = true;
    try { renderFamilies(); renderFamilyDetail(); renderPersonDetail(); } finally { fromTree = false; }
    closePerson();
    showTab("tree");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let editLooks = null, editLife = null, editLearn = null, editDeg = null, editPhys = null;
  // ---------- 名帖上方快捷動作 ----------
  function renderQuick() {
    const box = document.getElementById("shQuick");
    const p = P(state.selectedPersonId);
    if (!p) { box.innerHTML = ""; return; }
    const al = alertOf(p), t = titleOf(p), fam = famOf(p);
    box.innerHTML = `
      <div class="q-title">${esc(t)}</div>
      <div class="q-name">${esc(p.name)}</div>
      <div class="q-meta">${esc(subLine(p))}・${esc(famLabel(fam))}${al ? `・<b>${esc(al)}</b>` : ""}</div>
      <div class="q-meta">${p.gender === "女" ? "婚嫁" : "妻妾"}：${esc(maritalLong(p))}${p.degree ? `　功名：${esc(p.degree)}` : ""}</div>
      <div class="q-acts">
        <button data-act="center">以此人為中心</button>
        <button data-act="match"${p.deceased ? " disabled" : ""}>送入議親室</button>
        <button data-act="child">新增子女</button>
        <button data-act="dazhou">名位卷宗</button>
      </div><div id="gameQuick"></div>`;
    const tr = document.getElementById("shTraits");
    if (tr) {
      const G = window.zongzuGame || {}, lk = G.looksOf ? G.looksOf(p) : null;
      const lr = p.study && p.study.learn != null ? p.study.learn : null;
      tr.innerHTML = `<div class="tr-looks"><span>容貌</span>${editLooks === p.id
          ? `<div class="tr-edit"><input id="looksInput" type="number" min="0" max="100" value="${lk ?? 50}" inputmode="numeric"><button data-looks="save">存</button><button data-looks="cancel">取消</button></div>`
          : `<b>${lk ?? "—"}</b><small>${lk != null && G.looksWord ? esc(G.looksWord(lk)) : ""}　<button class="tr-btn" data-looks="edit">調整</button></small>`}</div>
        <div class="tr-phys"><span>體能</span>${(() => { const PH = window.zongzuPhys; if (!PH) return "<b>—</b>"; const v = PH.of(p);
          return editPhys === p.id ? `<div class="tr-edit"><input id="physInput" type="number" min="0" max="100" value="${v}" inputmode="numeric"><button data-phys="save">存</button><button data-phys="cancel">取消</button></div>`
            : `<b>${v}</b><small>${esc(PH.word(v))}${PH.military(p) ? "・行伍" : ""}　<button class="tr-btn" data-phys="edit">調整</button></small>`; })()}</div>
        <div class="tr-learn"><span>學識</span>${editLearn === p.id
          ? `<div class="tr-edit"><input id="learnInput" type="number" min="0" max="100" placeholder="空白＝無" value="${lr ?? ""}" inputmode="numeric"><button data-learn="save">存</button><button data-learn="cancel">取消</button></div>`
          : `<b>${lr ?? "—"}</b><small>${p.study && p.study.on ? "在書院" + (p.study.permit ? "（特許）" : "") + "　" : ""}<button class="tr-btn" data-learn="edit">調整</button></small>`}</div>
        <div class="tr-deg"><span>功名</span>${editDeg === p.id
          ? `<div class="tr-edit"><select id="degInput">${["", "秀才", "舉人", "進士", "狀元"].map(d => `<option value="${d}"${(p.degree || "") === d ? " selected" : ""}>${d || "無"}</option>`).join("")}</select><button data-deg="save">存</button><button data-deg="cancel">取消</button></div>`
          : `<b>${esc(p.degree || "—")}</b><small>${p.degreeYear ? p.degreeYear + " 年　" : ""}<button class="tr-btn" data-deg="edit">調整</button></small>`}</div>
        <div class="tr-life"><span>預期壽命</span>${editLife === p.id
          ? `<div class="tr-edit"><input id="lifeInput" type="number" min="0" max="130" placeholder="享年" value="${p.deathYear != null && p.birthYear != null ? p.deathYear - p.birthYear : ""}" inputmode="numeric"><button data-life="save">存</button><button data-life="clear">不設定</button><button data-life="cancel">取消</button></div><small>輸入享年（歲）。小於現在年齡＝早已過世，會標為已故。</small>`
          : `<b>${p.deathYear != null && p.birthYear != null ? (p.deathYear - p.birthYear) + " 歲" : "—"}</b><small>${p.deceased ? (p.deathYear ? "卒於 " + p.deathYear + " 年" : "已故") : p.deathYear ? "預計卒於 " + p.deathYear + " 年" : "未設定"}　<button class="tr-btn" data-life="edit">調整</button></small>`}</div>`;
    }
    document.dispatchEvent(new CustomEvent("zongzu:quick", { detail: { id: p.id } }));
  }

  // ---------- 分頁與子頁面 ----------
  const FRAMES = { match: ["frameMatch", "match.html"], dazhou: ["frameDazhou", "dazhou.html"], map: ["frameMap", "map.html"] };
  function refreshFromStorage() {
    try { loadState(); } catch (e) {}
    try { updateYearViews(); renderRegionSelects(); renderOptionSelects(); renderFamilyOptions(); renderFamilies(); renderFamilyDetail(); renderPersonDetail(); renderRegions(); renderOptionOverview(); } catch (e) { console.warn(e); }
  }
  window.zongzuOnExternalSave = () => { refreshFromStorage(); try { window.zongzuRedraw && window.zongzuRedraw(); window.zongzuGame && window.zongzuGame.refresh && window.zongzuGame.refresh(); } catch (e) {} };
  // 嵌入頁的高度依實際可見範圍計算（手機網址列、上方標題列高度都會變）
  function fitFrame() {
    if (!FRAMES[tab]) return;
    const fr = document.getElementById(FRAMES[tab][0]); if (!fr) return;
    const nav = document.getElementById("shNav");
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const navH = nav && getComputedStyle(nav).position === "fixed" ? nav.offsetHeight : 0;
    const top = fr.getBoundingClientRect().top;
    fr.style.height = Math.max(240, Math.floor(vh - top - navH)) + "px";
  }
  window.addEventListener("resize", () => fitFrame());
  if (window.visualViewport) window.visualViewport.addEventListener("resize", () => fitFrame());
  window.addEventListener("orientationchange", () => setTimeout(fitFrame, 300));
  function showTab(t) {
    // 切換分頁時把開著的視窗、名帖都收起來
    document.querySelectorAll(".sh-sheet.on").forEach(s => s.classList.remove("on"));
    closePerson();
    const leavingFrame = FRAMES[tab] && !FRAMES[t];
    tab = t;
    document.querySelectorAll("#shNav button").forEach(b => b.classList.toggle("on", !!(b.dataset.tab === t || (b.dataset.more && ["roster", "map", "world", "dazhou", "codex"].includes(t)))));
    document.querySelectorAll(".sh-pane").forEach(p => p.classList.toggle("on", p.dataset.pane === t));
    document.body.classList.toggle("sh-framemode", !!FRAMES[t]);
    if (FRAMES[t]) closePerson();
    document.dispatchEvent(new CustomEvent("zongzu:tab", { detail: { tab: t } }));
    if (FRAMES[t]) {
      saveState();
      const fr = document.getElementById(FRAMES[t][0]);
      fr.src = FRAMES[t][1] + "?t=" + Date.now();
      window.scrollTo(0, 0);
      requestAnimationFrame(fitFrame); setTimeout(fitFrame, 250);
    }
    if (leavingFrame) refreshFromStorage();
  }
  function hideBackButtons(fr) {
    try {
      const d = fr.contentDocument; if (!d) return;
      const st = d.createElement("style");
      st.textContent = `.back-btn,.dz-back-btn,.dz-back-row,.match-kicker,.match-subtitle,.dz-header-ornament{display:none!important}
        body{font-family:'Noto Serif TC','Songti TC',serif!important}
        .match-header{padding-top:8px!important;padding-bottom:8px!important}
        .dz-header{padding-top:10px!important;padding-bottom:6px!important}
        :root{--dz-ink:var(--c-2a241d, #2A241D)!important;--dz-paper:var(--c-f4efe6, #F4EFE6)!important;--dz-paper-deep:var(--c-eae2d4, #EAE2D4)!important;--dz-paper-light:var(--c-fbf8f2, #FBF8F2)!important;--dz-paper-shadow:var(--c-d6ccbb, #D6CCBB)!important;--dz-vermilion:var(--c-a8321e, #A8321E)!important;--dz-vermilion-soft:rgba(168,50,30,.07)!important;--dz-gold:var(--c-8f8270, #8F8270)!important;--dz-gold-dim:var(--c-5e5244, #5E5244)!important;--dz-rule:var(--c-d6ccbb, #D6CCBB)!important;--dz-rule-solid:var(--c-5e5244, #5E5244)!important;--dz-muted:var(--c-8f8270, #8F8270)!important;--dz-gray:var(--c-8f8270, #8F8270)!important}
        body.dz-body,body{background:var(--c-f4efe6, #F4EFE6)!important;background-image:none!important}
        .dz-header{background:var(--c-f4efe6, #F4EFE6)!important;border-bottom:1px solid var(--c-2a241d, #2A241D)!important}
        @media(max-width:900px){.side-stack{display:none!important}.match-page{padding:10px!important}}`;
      d.head.appendChild(st);
    } catch (e) {}
  }

  // ---------- 家族切換 ----------
  function famList() { return state.families.filter(f => state.persons.some(p => p.familyId === f.id)); }
  function cycleFam(d) {
    const L = famList(); if (!L.length) return;
    const cur = famOf(P(focusId)) || L[0];
    const i = Math.max(0, L.findIndex(f => f.id === cur.id));
    const nf = L[(i + d + L.length) % L.length];
    const h = headOf(nf.id); if (h) centerOn(h);
  }
  function renderFamHeader() {
    const f = famOf(P(focusId));
    const n = document.getElementById("shFamName"), mt = document.getElementById("shFamMeta");
    if (n) n.textContent = f ? famLabel(f) : "宗族之書"; if (mt) mt.textContent = f ? [f.standing, f.origin, f.territory].filter(Boolean).join("・") : "";
  }
  function renderFamGrid() {
    const q = (document.getElementById("famFilter").value || "").trim();
    document.getElementById("famGrid").innerHTML = famList()
      .filter(f => !q || famLabel(f).includes(q) || f.name.includes(q))
      .sort(strokeSort)
      .map(f => `<button data-fid="${f.id}"><b>${esc(famLabel(f))}</b><span>${esc(getRegionName ? getRegionName(f.regionId) : "")}・${state.persons.filter(p => p.familyId === f.id).length} 人</span></button>`).join("");
  }

  // 依姓氏筆畫排序（同筆畫再依筆順）
  const strokeSort = (a, b) => (getStroke(a.name[0]) - getStroke(b.name[0])) || strokeCollator.compare(a.name, b.name);
  window.zongzuStrokeSort = strokeSort;

  // ---------- 開關視窗 ----------
  function openSheet(id) { document.getElementById(id).classList.add("on"); }
  function closeSheet(id) { document.getElementById(id).classList.remove("on"); }
  function openCreate(which) {
    document.querySelectorAll("#createTabs button").forEach(b => b.classList.toggle("on", b.dataset.ct === which));
    document.querySelectorAll(".sh-ct").forEach(c => c.classList.toggle("on", c.dataset.ct === which));
    const mode = document.getElementById("shChildMode");
    const parent = P(state.childModeParentId), child = P(state.parentModeChildId);
    mode.textContent = parent ? `正在為「${parent.name}」新增子女。` : child ? `正在為「${child.name}」新增${state.parentModeGender === "男" ? "父親" : "母親"}。` : "";
    if (which === "person" && parent && parent.familyId) { const s = document.getElementById("personFamily"); if (s) s.value = String(parent.familyId); }
    openSheet("createSheet");
  }

  // ---------- 提示 ----------
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById("shToast");
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 3600);
  }

  // ---------- 包住原本函式 ----------
  function wrap(name, after) {
    const orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = function () { const r = orig.apply(this, arguments); try { after.apply(this, arguments); } catch (e) { console.warn(e); } return r; };
  }
  wrap("renderPersonDetail", () => {
    if (!fromTree && state.selectedPersonId && P(state.selectedPersonId)) setFocus(state.selectedPersonId);
    renderTree(); renderQuick(); renderFamHeader();
  });
  wrap("advisorSay", msg => toast(String(msg)));
  wrap("enterChildMode", () => openCreate("person"));
  wrap("enterParentMode", () => openCreate("person"));
  (function () {
    const orig = window.addPerson; if (typeof orig !== "function") return;
    window.addPerson = function () {
      const p = orig.apply(this, arguments);
      try {
        const nm = document.getElementById("personName"), lk = document.getElementById("personLooks"), lr = document.getElementById("personLearn");
        // 只套用在「建立人物」表單送出的那一位
        if (p && nm && arguments[0] && arguments[0].name === p.name && document.getElementById("createSheet").classList.contains("on")) {
          if (lk && lk.value !== "") { const v = Math.max(0, Math.min(100, Math.round(Number(lk.value)))); if (!Number.isNaN(v)) { p.looks = v; p.looksManual = true; } }
          if (lr && lr.value !== "") { const v = Math.max(0, Math.min(100, Math.round(Number(lr.value)))); if (!Number.isNaN(v)) p.study = { learn: v, on: false, since: state.gameYear }; }
          if (lk) lk.value = ""; if (lr) lr.value = "";
          saveState();
        }
      } catch (e) { console.warn(e); }
      closeSheet("createSheet"); renderTree();
      return p;
    };
  })();
  wrap("addFamily", () => { closeSheet("createSheet"); });
  wrap("quickCreateFamily", () => { closeSheet("createSheet"); });
  ["advanceYear", "regressYear"].forEach(name => {
    const orig = window[name]; if (typeof orig !== "function") return;
    window[name] = function () {
      const keep = state.selectedPersonId;
      fromTree = true;
      try { return orig.apply(this, arguments); }
      finally {
        fromTree = false;
        if (keep && P(keep) && state.selectedPersonId !== keep) { state.selectedPersonId = keep; saveState(); fromTree = true; try { renderPersonDetail(); } finally { fromTree = false; } }
        renderTree(); renderQuick();
      }
    };
  });
  wrap("goToPerson", () => openPerson());

  // 給遊戲模組用
  window.zongzuShowTab = t => showTab(t);
  window.zongzuCenter = id => centerOn(id);
  window.zongzuSelect = id => selectFromTree(id);
  window.zongzuRedraw = () => { fromTree = true; try { renderFamilies(); renderFamilyDetail(); renderPersonDetail(); } finally { fromTree = false; } };
  window.zongzuFocusFamily = () => famOf(P(focusId));

  // ---------- 長清單可搜尋：選項超過 25 個的下拉選單，前面加一個篩選框 ----------
  function enhanceSelect(sel) {
    if (sel.dataset.enh || sel.options.length < 25 || sel.closest(".sh-top")) return;
    sel.dataset.enh = "1";
    const all = [...sel.options].map(o => ({ v: o.value, t: o.text }));
    const box = document.createElement("input");
    box.type = "search"; box.className = "sh-selfilter";
    box.placeholder = `輸入名字或家族篩選（共 ${all.length} 項）`;
    sel.parentNode.insertBefore(box, sel);
    box.addEventListener("input", () => {
      const q = box.value.trim(), cur = sel.value;
      const keep = all.filter(o => !q || o.v === "" || o.t.includes(q) || o.v === cur);
      sel.innerHTML = keep.map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join("");
      const hits = keep.filter(o => o.v !== "" && o.t.includes(q));
      sel.value = q && hits.length === 1 ? hits[0].v : cur;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }
  let enhTimer = null;
  new MutationObserver(() => { clearTimeout(enhTimer); enhTimer = setTimeout(() => document.querySelectorAll("select").forEach(enhanceSelect), 60); })
    .observe(document.documentElement, { childList: true, subtree: true });

  // ---------- 綁定 ----------
  function syncTop() { const h = document.querySelector(".sh-top"); if (h) document.documentElement.style.setProperty("--toph", h.offsetHeight + "px"); }
  window.addEventListener("resize", syncTop);
  document.addEventListener("DOMContentLoaded", () => {
    syncTop();
    // init.js 已先跑完原本的初始化
    if (!state.selectedPersonId && focusId && P(focusId)) state.selectedPersonId = focusId;
    if (!focusId) { const fid = state.selectedFamilyId || (famList()[0] || {}).id; const h = fid ? headOf(fid) : null; if (h) { setFocus(h); state.selectedPersonId = state.selectedPersonId || h; } }
    fromTree = true; try { renderPersonDetail(); } finally { fromTree = false; }

    document.getElementById("treeView").addEventListener("click", e => {
      const fs = e.target.closest("[data-fam-step]"); if (fs) return cycleFam(Number(fs.dataset.famStep));
      if (e.target.closest("[data-fam-pick]")) { document.getElementById("famFilter").value = ""; renderFamGrid(); openSheet("famSheet"); return; }
      const c = e.target.closest("[data-pid]"); if (c) return selectFromTree(Number(c.dataset.pid));
      const a = e.target.closest("[data-act]"); if (!a) return;
      if (a.dataset.act === "add-child") { enterChildMode(focusId); }
      if (a.dataset.act === "add-spouse") { selectFromTree(focusId); const box = document.getElementById("addSpouseBox") || document.getElementById("personDetail"); box.scrollIntoView({ behavior: "smooth", block: "start" }); toast("在名帖的配偶區塊可以新增或連結配偶。"); }
      if (a.dataset.act === "add-parent") { selectFromTree(focusId); toast("在名帖的父母區塊可以編輯或新增父母。"); }
    });
    document.getElementById("shQuick").addEventListener("click", e => {
      const a = e.target.closest("[data-act]"); if (!a) return;
      const id = state.selectedPersonId;
      if (a.dataset.act === "center") centerOn(id);
      if (a.dataset.act === "match") { localStorage.setItem("match_preselectA", String(id)); showTab("match"); }
      if (a.dataset.act === "child") enterChildMode(id);
      if (a.dataset.act === "dazhou") showTab("dazhou");
    });
    document.getElementById("shNav").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.more) return openSheet("moreSheet");
      if (b.dataset.act === "create") return openCreate("person");
      if (b.dataset.act === "save") return openSheet("saveSheet");
      if (b.dataset.tab) showTab(b.dataset.tab);
    });
    document.getElementById("moreSheet").addEventListener("click", e => {
      const b = e.target.closest("[data-go]"); if (!b) return;
      closeSheet("moreSheet");
      const g = b.dataset.go;
      if (g === "create") openCreate("person"); else if (g === "save") openSheet("saveSheet"); else showTab(g);
    });
    document.getElementById("shTraits").addEventListener("click", e => {
      const b = e.target.closest("[data-learn],[data-deg]"); if (!b) return;
      e.preventDefault();
      const p = P(state.selectedPersonId); if (!p) return;
      const k = b.dataset.learn || b.dataset.deg, isL = !!b.dataset.learn;
      if (k === "edit") { editLearn = isL ? p.id : null; editDeg = isL ? null : p.id; editLooks = null; editLife = null; renderQuick(); const i = document.getElementById(isL ? "learnInput" : "degInput"); if (i) i.focus(); return; }
      if (k === "save" && isL) {
        const raw = document.getElementById("learnInput").value.trim();
        if (raw === "") { if (p.study) { delete p.study.learn; if (!p.study.on && p.study.since == null) delete p.study; } saveState(); toast(`${p.name}的學識已清除。`); }
        else {
          const v = Math.round(Number(raw));
          if (Number.isNaN(v) || v < 0 || v > 100) return toast("請輸入 0 到 100 之間的數字，或留空。");
          p.study = Object.assign(p.study || { on: false }, { learn: v }); saveState(); toast(`${p.name}的學識設為 ${v}。`);
        }
      }
      if (k === "save" && !isL) {
        const v = document.getElementById("degInput").value;
        if (!v) { delete p.degree; delete p.degreeYear; toast(`${p.name}的功名已清除。`); }
        else { if (p.degree !== v) p.degreeYear = state.gameYear; p.degree = v; toast(`${p.name}的功名設為${v}。`); }
        saveState();
      }
      editLearn = null; editDeg = null; renderQuick();
      try { window.zongzuGame && window.zongzuGame.refresh && window.zongzuGame.refresh(); } catch (err) {}
    });
    document.getElementById("shTraits").addEventListener("click", e => {
      const b = e.target.closest("[data-phys]"); if (!b) return;
      e.preventDefault();
      const p = P(state.selectedPersonId); if (!p) return;
      if (b.dataset.phys === "edit") { editPhys = p.id; editLooks = null; editLearn = null; editDeg = null; editLife = null; renderQuick(); const i = document.getElementById("physInput"); if (i) { i.focus(); i.select(); } return; }
      if (b.dataset.phys === "save") {
        const v = Math.round(Number(document.getElementById("physInput").value));
        if (Number.isNaN(v) || v < 0 || v > 100) return toast("請輸入 0 到 100 之間的數字。");
        p.phys = v; saveState(); toast(`${p.name}的體能設為 ${v}（${window.zongzuPhys.word(v)}）。`);
      }
      editPhys = null; renderQuick();
    });
    document.getElementById("shTraits").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "physInput") { e.preventDefault(); document.querySelector('[data-phys="save"]').click(); } });
    document.getElementById("shTraits").addEventListener("click", e => {
      const b = e.target.closest("[data-looks]"); if (!b) return;
      e.preventDefault();
      const p = P(state.selectedPersonId); if (!p) return;
      if (b.dataset.looks === "edit") { editLooks = p.id; renderQuick(); const i = document.getElementById("looksInput"); if (i) { i.focus(); i.select(); } return; }
      if (b.dataset.looks === "save") {
        const v = Math.round(Number(document.getElementById("looksInput").value));
        if (Number.isNaN(v) || v < 0 || v > 100) return toast("請輸入 0 到 100 之間的數字。");
        p.looks = v; p.looksManual = true; saveState();
        const G = window.zongzuGame || {}; toast(`${p.name}的容貌設為 ${v}（${G.looksWord ? G.looksWord(v) : ""}）。`);
      }
      editLooks = null; editLife = null; renderQuick();
    });
    document.getElementById("shTraits").addEventListener("click", e => {
      const b = e.target.closest("[data-life]"); if (!b) return;
      e.preventDefault();
      const p = P(state.selectedPersonId); if (!p) return;
      const k = b.dataset.life;
      if (k === "edit") { editLife = p.id; renderQuick(); const i = document.getElementById("lifeInput"); if (i) i.focus(); return; }
      if (k === "save") {
        if (p.birthYear == null) { toast("此人沒有出生年份，無法用享年換算。"); return; }
        const v = Math.round(Number(document.getElementById("lifeInput").value)), a = ageOf(p) ?? 0;
        // 享年可小於現在年齡：代表此人早已過世（年少夭折、早逝），會標為已故並記進大事記
        if (Number.isNaN(v) || v < 0 || v > 130) return toast("請輸入 0 到 130 之間的享年。");
        const wasDead = !!p.deceased;
        p.deathYear = p.birthYear + v; p.lifespan = v;
        if (p.deathYear <= state.gameYear) {
          p.deceased = true;
          if (!wasDead) { try { (state.chronicle = state.chronicle || []).push({ year: p.deathYear, kind: "death", personId: p.id, name: p.name }); } catch (err) {} }
          saveState(); toast(`${p.name}享年 ${v} 歲，卒於星曆 ${p.deathYear} 年${v < a ? `（${a - v} 年前已過世）` : ""}。`);
        } else {
          p.deceased = false;
          saveState(); toast(`${p.name}的預期壽命設為 ${v} 歲（預計卒於星曆 ${p.deathYear} 年）${wasDead ? "，已改回在世" : ""}。`);
        }
        try { renderPersonDetail(); } catch (err) {}
      }
      if (k === "clear") { p.deathYear = null; saveState(); toast(`已清除${p.name}的預期壽命。`); try { renderPersonDetail(); } catch (err) {} }
      editLife = null; renderQuick();
    });
    document.getElementById("shTraits").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "lifeInput") { e.preventDefault(); document.querySelector('[data-life="save"]').click(); } });
    document.getElementById("shTraits").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "looksInput") { e.preventDefault(); document.querySelector('[data-looks="save"]').click(); } });
    // 輔佐官：常用指令做成可點的清單
    const CMDS = [["查容貌 80", 1, "容貌 80 以上的人"], ["查容貌 ", 0, "例：85 女、70 到 89 慕容"], ["查體能 75", 1, "體能 75 以上的人"], ["查體能 ", 0, "例：80 男、30 到 50、行伍"], ["分布圖", 1, "年齡、容貌、體能、學識、藝能、男女、功名"], ["分布 ", 0, "例：容貌 女、體能 行伍、年齡 慕容"], ["記事本", 1, "查看所有手記"], ["記事 ", 0, "姓名 內容：寫進此人的手記"], ["查記事", 1, "有手記的人"], ["本年大事", 1], ["近 5 年大事", 1], ["天下總覽", 1], ["查人 ", 0, "某人的完整資料"], ["查家族 ", 0, "家族成員"], ["查地 ", 0, "某區域或據點"], ["查年齡 15 到 20", 1], ["查可婚配 ", 0, "某人可以婚配的對象"], ["建議 ", 0, "給某人的婚配建議"], ["查盟友 ", 0, "某家族的盟友"], ["查壽命 ", 0, "某人預計卒年"], ["改人物死亡年份 ", 0, "姓名 年份"], ["改人物家族 ", 0, "姓名 家族"], ["加父母 ", 0, "子女 父母"], ["加子女 ", 0, "父母 子女"], ["結為連理 ", 0, "甲 乙（可加 妾／平妻）"]];
    const cmdBox = document.getElementById("advCmds");
    if (cmdBox) {
      cmdBox.innerHTML = `<div class="hint">點一下：完整指令直接執行；需要名字的會放進輸入框，補上名字再送出。</div>` + CMDS.map(c => `<button type="button" data-cmd="${esc(c[0])}" data-run="${c[1]}">${esc(c[0].trim())}${c[2] ? `<span>${esc(c[2])}</span>` : ""}</button>`).join("");
      cmdBox.addEventListener("click", e => {
        const b = e.target.closest("[data-cmd]"); if (!b) return;
        const ta = document.getElementById("advisorCommand"), f = document.getElementById("advisorCommandForm");
        ta.value = b.dataset.cmd;
        if (b.dataset.run === "1") { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true })); }
        else { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
      });
    }
    document.getElementById("closePerson").onclick = closePerson;
    document.getElementById("personSheet").addEventListener("click", e => { if (e.target.id === "personSheet") closePerson(); });
    Object.values(FRAMES).forEach(([fid]) => { const fr = document.getElementById(fid); fr.addEventListener("load", () => hideBackButtons(fr)); });
    window.addEventListener("message", e => {
      if (e.data && e.data.type === "zongzu-jump") { refreshFromStorage(); centerOn(e.data.id); }
      // 議親室等子頁點人名：在原地打開名帖，不換頁
      if (e.data && e.data.type === "zongzu-card") { try { refreshFromStorage(); } catch (err) {} selectFromTree(Number(e.data.id)); }
    });

    const fpv = document.getElementById("famPrev"), fnx = document.getElementById("famNext"), fpk = document.getElementById("famPick");
    if (fpv) fpv.onclick = () => cycleFam(-1); if (fnx) fnx.onclick = () => cycleFam(1);
    if (fpk) fpk.onclick = () => { document.getElementById("famFilter").value = ""; renderFamGrid(); openSheet("famSheet"); };
    document.getElementById("famFilter").oninput = renderFamGrid;
    document.getElementById("famGrid").onclick = e => { const b = e.target.closest("[data-fid]"); if (!b) return; closeSheet("famSheet"); const h = headOf(Number(b.dataset.fid)); if (h) centerOn(h); };

    document.getElementById("createTabs").onclick = e => { const b = e.target.closest("[data-ct]"); if (b) openCreate(b.dataset.ct); };
    document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => closeSheet(b.dataset.close));
    document.querySelectorAll(".sh-sheet").forEach(s => s.addEventListener("click", e => { if (e.target === s) s.classList.remove("on"); }));
    document.getElementById("cancelChildModeBtn").addEventListener("click", () => { document.getElementById("shChildMode").textContent = ""; });

    const q = document.getElementById("shSearch"), hits = document.getElementById("shHits");
    q.addEventListener("input", () => {
      const v = q.value.trim();
      if (!v) { hits.classList.remove("on"); return; }
      const H = state.persons.filter(p => (p.name || "").includes(v)).slice(0, 10);
      hits.innerHTML = H.map(p => `<button data-pid="${p.id}">${esc(p.name)}<span>${esc(famLabel(famOf(p)))}</span></button>`).join("") || `<div class="hint">找不到這個人</div>`;
      hits.classList.add("on");
    });
    hits.addEventListener("click", e => { const b = e.target.closest("[data-pid]"); if (!b) return; q.value = ""; hits.classList.remove("on"); centerOn(Number(b.dataset.pid)); });
    document.addEventListener("click", e => { if (!e.target.closest(".sh-search")) hits.classList.remove("on"); });
  });
})();
