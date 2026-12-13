// family.js
// 家族與人物建立、隨機生成、子女/父母模式

// ---------- 家族 & 人物 ----------
function getFamilyNameById(id) {
  if (!id) return "";
  const f = state.families.find(x => x.id === id);
  return f ? f.name : "";
}

function addFamily(data) {
  const terrName = ensureTerritoryForRegion(data.territory, data.regionId);
  if (terrName === null) return null;

  const f = {
    id: state.nextFamilyId++,
    name: data.name.trim(),
    origin: data.origin || "",
    regionId: data.regionId || "",
    territory: terrName || "",
    notes: data.notes || "",
    standing: data.standing || "尋常人家",  // v6+:家族門第
    allies: []         // v3 新增:盟友家族 ID 列表
  };
  state.families.push(f);
  saveState();
  renderFamilies();
  renderFamilyOptions();
  renderRegions();
  renderOptionOverview();
  renderAdvisorLocationSelect();
  advisorSay(`已將「${f.name}」記入宗族之書。`);
  return f;
}

function renderFamilyOptions() {
  const sel = $("personFamily");
  sel.innerHTML = "";
  const def = document.createElement("option");
  def.value = "";
  def.textContent = "未歸宗族";
  sel.appendChild(def);
  state.families.forEach(f => {
    const opt = document.createElement("option");
    opt.value = String(f.id);
    opt.textContent = (typeof getFamilyDisplayName === "function")
      ? getFamilyDisplayName(f)
      : f.name;
    sel.appendChild(opt);
  });
}

function addPerson(data) {
  // 使用新的處理函數來獲得 birthYear
  const birthYear = processAgeOrBirthInput(data.ageOrBirthInput);

  const p = {
    id: state.nextPersonId++,
    name: data.name.trim(),
    birthYear: birthYear, // 已處理的 birthYear
    gender: data.gender || "",
    role: data.role || "",
    familyId: data.familyId || null,
    occupation: data.occupation || "",
    residence: data.residence || "",
    notes: data.notes || "",
    spouseIds: [],
    spouseRelations: [],
    parentIds: [],
    childIds: [],
    deathYear: data.deathYear || null,
    deceased: false,
    appointments: []   // v7+:名位卷宗 — 此人擔任的職位列表
  };

  // === 自動生成預期壽命（自然壽命模型） ===
function generateRandomLifespan() {
  const r = Math.random();

  if (r < 0.05) return Math.floor(30 + Math.random() * 20);  // 30–50 夭折/短壽
  if (r < 0.85) return Math.floor(55 + Math.random() * 30);  // 55–85 常見壽命
  return Math.floor(86 + Math.random() * 20);                 // 86–105 高壽
}

// 指定隨機壽命
p.lifespan = generateRandomLifespan();

// 若已知出生年，則計算死亡年份
if (p.birthYear && p.lifespan) {
  p.deathYear = p.birthYear + p.lifespan;

  // 若已過世（比遊戲年份還早），標記已逝
  if (p.deathYear <= state.gameYear) {
    p.deceased = true;
  }
}


  if (state.childModeParentId) {

  const parent = state.persons.find(x => x.id === state.childModeParentId);

  if (parent) {

    // 第一位父母連結
    linkParentChild(parent, p, { ignoreRule: false });

    // 取得可選的第二位父母（配偶）
    const spouseList = (parent.spouseIds || [])
      .map(id => state.persons.find(pp => pp.id === id))
      .filter(Boolean);

    // 立即彈出視窗
    openParentSelectDialog(p, parent, spouseList);
  }
}

// ===== 父母建立模式 =====
if (state.parentModeChildId) {
  const child = findPerson(state.parentModeChildId);

  if (child) {
    // 若建立的人性別還沒設定，補上按鈕選的性別
    if (!p.gender && state.parentModeGender) {
      p.gender = state.parentModeGender;
    }

    // 設定父母
    if (!child.parentIds.includes(p.id)) child.parentIds.push(p.id);

    // 設定子女
    if (!p.childIds.includes(child.id)) p.childIds.push(child.id);

    advisorSay(
      `已為「${child.name}」新增${state.parentModeGender === "男" ? "父親" : "母親"}「${p.name}」。`
    );
  }

  // 清除模式（保持 UI 乾淨）
  state.parentModeChildId = null;
  state.parentModeGender = null;

  const btn = $("cancelChildModeBtn");
  btn.style.display = "none";
  btn.textContent = "取消以此人為父母建立子女";
}





  state.persons.push(p);
  state.childModeParentId = null;
  normalizeRelations();
  saveState();
  renderFamilies();
  renderFamilyDetail();
  state.selectedPersonId = p.id;
  renderPersonDetail();
  renderAdvisorLocationSelect();
  exitChildModeUI();
  const famName = p.familyId ? (state.families.find(f => f.id === p.familyId)?.name || "未知家族") : "未歸宗族";
  advisorSay(`已錄入新族人「${p.name}」,暫歸屬「${famName}」。`);
  return p;   // v3 新增:回傳新人物參考, 供自然生育/事件領養使用
}

function exitChildModeUI() {
  state.childModeParentId = null;
  $("personParentId").value = "";
  $("cancelChildModeBtn").style.display = "none";
}

function enterChildMode(personId) {
  state.childModeParentId = personId;
  $("personParentId").value = String(personId);
  $("cancelChildModeBtn").style.display = "inline-block";
  const p = state.persons.find(x => x.id === personId);
  if (p) advisorSay(`已以「${p.name}」為父母建立子女。`);
}

function enterParentMode(childId, gender) {
  state.parentModeChildId = childId;
  state.parentModeGender = gender;

  const cancelBtn = $("cancelChildModeBtn");
  cancelBtn.style.display = "inline-block";
  cancelBtn.textContent = "取消以此人為子女建立父母";

  advisorSay(
    `已啟用建立父母模式。新增的人物將成為「${findPerson(childId).name}」的${gender === "男" ? "父親" : "母親"}。`
  );
}


function generateGivenName() {
  const a = pickRandom(GIVEN_NAME_PARTS) || "";
  const b = Math.random() < 0.6 ? "" : (pickRandom(GIVEN_NAME_PARTS) || "");
  const n = a + b;
  return n || "某";
}

function quickCreateFamily(data) {
  const surname = (data.surname || "").trim();
  if (!surname) {
    alert("請輸入家族姓氏。");
    return;
  }
  const count = Number(data.count);
  let minAge = data.minAge === "" || data.minAge == null ? 0 : Number(data.minAge);
  let maxAge = data.maxAge === "" || data.maxAge == null ? 60 : Number(data.maxAge);
  if (!count || count <= 0) {
    alert("人數需大於 0。");
    return;
  }
  if (Number.isNaN(minAge) || Number.isNaN(maxAge) || maxAge < minAge) {
    alert("請正確填寫年齡區間。");
    return;
  }
  minAge = Math.max(0, minAge); maxAge = Math.min(100, maxAge);

  const regionId = data.regionId || "";
  const terrName = data.territory ? ensureTerritoryForRegion(data.territory, regionId) : "";
  if (terrName === null) return;

  const family = addFamily({
    name: surname,
    origin: data.origin || "",
    regionId,
    territory: terrName || "",
    notes: ""
  });
  if (!family) return;

  // ===== 生成規則 =====
  // 1. 家主為男性，年齡取區間上限；同姓族人一律隨父姓，女兒不另立子嗣。
  // 2. 妻室為外姓，優先從現有家族（非皇室、非異族）娶入，歸屬母家；滿 20 歲才成婚，妻比夫小 0～8 歲、最多大 2 歲。
  //    女兒滿 20 歲嫁外姓丈夫（同樣從現有家族挑），丈夫歸他自己的家族；外嫁女兒不在本族生子。
  //    嫡庶看母親名分：正妻、平妻所出為嫡。
  // 3. 子女：母親 20～40 歲間所生，每對夫妻 1～5 名；名字依性別取字，同輩共用輩字（有家族字輩時依字輩）。
  // 4. 人數不夠時補入家主的兄弟姊妹（旁系宗親），他們同樣可以娶妻生子。
  // 5. 所有人年齡都在區間內（妻室除外，依丈夫年齡而定），全部在世。人數只算本族血親，娶入的妻室另計。
  const Y = state.gameYear;
  const N = window.zongzuNaming;
  const maleRate = Math.max(0, Math.min(100, Number(data.ratio ?? 50))) / 100;
  const rollGender = () => Math.random() < maleRate ? "男" : "女";
  const WED_AGE = 20;   // 快速建立時，滿二十歲才安排婚姻
  const GENS = Math.max(0, Math.min(6, Number(data.gens) || 0));   // 橫跨代數（0＝不限）
  const pool = g => (N ? N.poolOf(g) : String(GIVEN_NAME_PARTS || "").split("")).filter(Boolean);
  const pick = L => L[Math.floor(Math.random() * L.length)];
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const poem = (family.genPoem || "").replace(/\s/g, "");
  const genChar = {};   // 輩份 → { 男: 字, 女: 字 }
  const used = new Set(state.persons.filter(p => p.familyId === family.id).map(p => p.name));
  function genOf(level, g) {
    genChar[level] = genChar[level] || {};
    if (!genChar[level][g]) {
      const usedGen = new Set(Object.values(genChar).flatMap(x => Object.values(x)));
      let c = poem && g === "男" && poem[level] ? poem[level] : null;
      for (let k = 0; !c && k < 50; k++) { const t = pick(pool(g)); if (!usedGen.has(t)) c = t; }
      genChar[level][g] = c || pick(pool(g));
    }
    return genChar[level][g];
  }
  function clanName(g, level) {
    const L = pool(g), gc = genOf(level, g);
    for (let k = 0; k < 120; k++) {
      const c = pick(L); if (c === gc) continue;
      const nm = surname + gc + c;
      if (!used.has(nm)) { used.add(nm); return nm; }
    }
    for (let k = 0; k < 200; k++) { const nm = surname + pick(L) + pick(L); if (!used.has(nm)) { used.add(nm); return nm; } }
    return surname + pick(L) + pick(L);
  }
  const brideFams = state.families.filter(f => f.id !== family.id && f.name && f.name !== surname && f.origin !== "皇室貴族" && !f.foreign);
  const SURNAMES = "王李張劉陳楊趙黃吳徐孫胡朱高林何郭馬羅梁宋鄭謝韓唐馮董蕭程曹袁鄧許傅沈曾彭呂蘇盧蔣蔡魏薛葉余潘杜戴夏鍾汪田任姜范方石姚譚廖鄒熊陸孔白崔康邱秦江史顧侯邵孟萬段雷錢湯尹黎常喬賀賴文".split("").filter(x => x !== surname);
  function brideName(sur) {
    const L = pool("女");
    for (let k = 0; k < 120; k++) { const nm = sur + (Math.random() < .5 ? pick(L) : pick(L) + pick(L)); if (nm.length >= sur.length + 1 && nm[nm.length - 1] !== nm[nm.length - 2] && !state.persons.some(p => p.name === nm)) return nm; }
    return sur + pick(L) + pick(L);
  }
  const adultOcc = ["官員", "文士", "商人", "軍士", "家主", "組織管理", "醫生", "匠人"].filter(o => (state.occOptions || []).includes(o));
  const homeRes = (state.resOptions || []).includes("祖宅") ? "祖宅" : ((state.resOptions || [])[0] || "");
  function occFor(age, g, isWife) {
    if (age < 6) return "";
    if (age < 18) return (state.occOptions || []).includes("學生") ? "學生" : "";
    if (isWife || g === "女") return (state.occOptions || []).includes("無業") ? "無業" : "";
    return pick(adultOcc.length ? adultOcc : ["無業"]);
  }
  function lifeEnd(age) { return Y + rint(Math.max(1, 50 - age), Math.max(5, 85 - age)); }

  const members = [];
  function mk(o) {
    const p = {
      id: state.nextPersonId++, name: o.name, birthYear: Y - o.age, gender: o.gender, role: o.role,
      familyId: o.familyId, occupation: occFor(o.age, o.gender, o.wife), residence: homeRes,
      notes: o.notes || "由快速建立功能生成，性格與命格尚待家主補完。",
      spouseIds: [], spouseRelations: [], parentIds: [], childIds: [],
      deathYear: lifeEnd(o.age), deceased: false,
      _level: o.level, _age: o.age, _blood: !o.wife
    };
    members.push(p);
    return p;
  }
  function wed(h, w) {
    const marryYear = Math.max(h.birthYear, w.birthYear) + WED_AGE;
    h.spouseIds.push(w.id); w.spouseIds.push(h.id);
    h.spouseRelations.push({ id: w.id, type: "婚配", marryYear: Math.min(marryYear, Y), matchStage: "已婚" });
    w.spouseRelations.push({ id: h.id, type: "婚配", marryYear: Math.min(marryYear, Y), matchStage: "已婚" });
  }
  const full = () => members.filter(p => p._blood).length >= count;   // 人數只算本族血親，娶入的妻室另計

  const headAge = Math.max(minAge, maxAge);
  const head = mk({ name: clanName("男", 0), age: headAge, gender: "男", role: "家主（主君）", familyId: family.id, level: 0 });
  const kidsOf = new Map();   // 夫妻（以妻 id）→ 已生子女數
  const couples = [];
  function giveWife(h) {
    if (h._age < WED_AGE || h.spouseIds.length) return false;
    const lo = Math.max(WED_AGE, h._age - 8), hi = Math.min(h._age + 2, maxAge + 10);
    if (lo > hi) return false;
    const bf = brideFams.length ? pick(brideFams) : null;
    const sur = bf ? bf.name : pick(SURNAMES);
    const w = mk({ name: brideName(sur), age: rint(lo, hi), gender: "女", role: "內眷（內郎）", familyId: bf ? bf.id : null, level: h._level, wife: true });
    wed(h, w); couples.push([h, w]); kidsOf.set(w.id, 0);
    return true;
  }
  // 女兒出嫁：滿 20 歲嫁外姓丈夫，丈夫比她大 0～8 歲或最多小 2 歲；從現有家族（非皇室、非異族）挑，丈夫歸他自己的家族
  function giveHusband(d) {
    if (d._age < WED_AGE || d.spouseIds.length) return false;
    const lo = Math.max(WED_AGE, d._age - 2), hi = d._age + 8;
    const hf = brideFams.length ? pick(brideFams) : null;
    const sur = hf ? hf.name : pick(SURNAMES);
    let nm = null;
    if (hf && N) nm = N.makeName(hf.id, "男", null, null);
    if (!nm || members.some(m => m.name === nm)) { const L = pool("男"); nm = sur + pick(L) + pick(L); }
    const h = mk({ name: nm, age: rint(lo, hi), gender: "男", role: "", familyId: hf ? hf.id : null, level: d._level, wife: true });
    h.occupation = occFor(h._age, "男", false);
    wed(h, d);
    return true;
  }
  function giveChild(h, w, opt) {
    if (full()) return false;
    if (GENS && h._level + 1 >= GENS) return false;   // 超過指定代數就不再往下生
    const n = kidsOf.get(w.id) || 0; if (n >= 5) return false;
    // 子女年齡：母親 20～40 歲時所生；且不小於區間下限
    const hi = Math.min(w._age - WED_AGE, h._age - WED_AGE), lo = Math.max(minAge, w._age - 40, 0);
    if (hi < lo) return false;
    const taken = members.filter(c => c.parentIds.includes(w.id)).map(c => c._age);
    let age = null;
    for (let k = 0; k < 20; k++) { const a = opt && opt.old ? Math.max(lo, hi - k) : rint(lo, hi); if (!taken.some(t => Math.abs(t - a) < 1)) { age = a; break; } }
    if (age == null) return false;
    const g = (opt && opt.gender) || rollGender();
    const role = "旁系宗親";   // 嫡庶支系在全部生成後再定
    const c = mk({ name: clanName(g, h._level + 1), age, gender: g, role, familyId: family.id, level: h._level + 1 });
    c.parentIds.push(h.id, w.id); h.childIds.push(c.id); w.childIds.push(c.id);
    kidsOf.set(w.id, n + 1);
    return true;
  }

  // 指定代數時，先排出一條從家主往下的直系主幹，確保代數到位（年齡區間容不下時能排幾代算幾代）
  let reachedGens = 1;
  if (GENS > 1) {
    let cur = head;
    for (let lv = 1; lv < GENS; lv++) {
      if (!cur.spouseIds.length && !giveWife(cur)) break;
      const w = members.find(m => m.id === cur.spouseIds[0]);
      if (!giveChild(cur, w, { gender: lv < GENS - 1 ? "男" : null, old: true })) break;
      cur = members.filter(c => c.parentIds.includes(cur.id)).sort((a, b) => b._age - a._age)[0];
      reachedGens = lv + 1;
    }
  }
  let guard = 0, sibTries = 0;
  while (!full() && guard++ < 2000) {
    let progressed = false;
    // 成年男丁娶妻
    members.filter(p => p._blood && p.gender === "男" && p._age >= WED_AGE && !p.spouseIds.length).forEach(h => { if (giveWife(h)) progressed = true; });
    // 成年女兒出嫁（不另增本族人數）
    members.filter(p => p._blood && p.gender === "女" && p._age >= WED_AGE && !p.spouseIds.length).forEach(d => giveHusband(d));
    // 每對夫妻輪流添一個孩子（長輩先）
    couples.slice().sort((a, b) => a[0]._level - b[0]._level).forEach(([h, w]) => { if (giveChild(h, w)) progressed = true; });
    if (!progressed) {
      // 補入家主的兄弟姊妹（旁系宗親）
      if (sibTries++ > 40) break;
      const lo = Math.max(minAge, headAge - 15), hi = Math.max(lo, headAge - 1);
      if (lo > headAge) break;
      const g = rollGender();
      mk({ name: clanName(g, 0), age: rint(lo, hi), gender: g, role: "旁系宗親", familyId: family.id, level: 0 });
    }
  }

  // 收尾：成年而未婚的族人都配上外姓配偶（配偶不計入人數）
  members.filter(p => p._blood && p._age >= WED_AGE && !p.spouseIds.length).forEach(p => { if (p.gender === "男") giveWife(p); else giveHusband(p); });
  // 嫡庶看母親名分：正妻、平妻所出為嫡支子女，其餘為庶出子女；家主的兄弟姊妹為旁系宗親
  const MAIN_WIFE = ["婚配", "正妻", "正室", "繼室", "平妻", "入贅"];
  members.filter(c => c._blood && c.parentIds.length).forEach(c => {
    const mom = members.find(m => c.parentIds.includes(m.id) && m.gender === "女");
    const dad = members.find(m => c.parentIds.includes(m.id) && m.gender === "男");
    const rel = dad && mom ? (dad.spouseRelations || []).find(r => r.id === mom.id) : null;
    c.role = !rel || MAIN_WIFE.includes(rel.type) ? "嫡支子女" : "庶出子女";
  });
  members.forEach(p => { delete p._level; delete p._age; delete p._blood; delete p._eldest; });
  state.persons.push(...members);
  members.forEach(p => { if (p.parentIds.length) try { inheritLooksFromParents(p); } catch (e) {} });
  normalizeRelations();
  saveState();
  state.selectedFamilyId = family.id;
  state.selectedPersonId = null;
  renderFamilies();
  renderFamilyOptions();
  renderFamilyDetail();
  renderPersonDetail();
  renderAdvisorLocationSelect();
  renderRegions();
  renderOptionOverview();
  const outs = members.filter(p => p.familyId !== family.id), wives = outs.filter(p => p.gender === "女").length;
  const gensNow = members.filter(p => p.familyId === family.id).length ? 1 + Math.max(0, ...members.filter(p => p.familyId === family.id).map(p => { let d = 0, c = p; while (c && c.parentIds.length) { const par = members.find(m => c.parentIds.includes(m.id) && m.familyId === family.id); if (!par) break; d++; c = par; } return d; })) : 1;
  advisorSay(`已為「${surname}氏」生成 ${members.length - outs.length} 位族人（橫跨 ${gensNow} 代），另有娶入的妻室 ${wives} 位、女兒的夫婿 ${outs.length - wives} 位。子女一律隨父姓，依輩份取名。${GENS > 1 && gensNow < GENS ? `年齡區間只容得下 ${gensNow} 代（每代相隔至少二十歲），要更多代請把年齡上限調高、下限調低。` : ""}`);
}

