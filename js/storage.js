// storage.js
// localStorage 存取

// ---------- 儲存與載入 ----------
// 隱藏欄位 lifespan（享年）一律跟著生年與卒年走，避免手動改卒年後兩者不一致
function syncLifespans() {
  (state.persons || []).forEach(p => {
    if (p.birthYear != null && p.deathYear != null) p.lifespan = p.deathYear - p.birthYear;
    else if ("lifespan" in p && p.deathYear == null) delete p.lifespan;
  });
}

function saveState() {
  syncLifespans();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  notifyOtherPages();
}

// 主畫面與議親室、名位卷宗（內嵌頁）共用同一份存檔。任何一頁存檔後通知其他頁重新讀取，
// 避免某頁拿著舊資料再存一次，把別頁剛存的內容蓋掉。
function notifyOtherPages() {
  const msg = { type: "zongzu-saved", at: Date.now() };
  try { if (window.parent && window.parent !== window) window.parent.postMessage(msg, "*"); } catch (e) {}
  try { document.querySelectorAll("iframe").forEach(f => { try { f.contentWindow && f.contentWindow.postMessage(msg, "*"); } catch (e) {} }); } catch (e) {}
}
(function listenForOtherPages() {
  let busy = false;
  const reload = () => {
    if (busy || typeof window.zongzuOnExternalSave !== "function") return;
    busy = true;
    try { window.zongzuOnExternalSave(); } catch (e) { console.warn(e); }
    busy = false;
  };
  window.addEventListener("message", e => { if (e.data && e.data.type === "zongzu-saved") reload(); });
  window.addEventListener("storage", e => { if (e.key === STORAGE_KEY) reload(); });
})();

// 取得預設的職銜骨架(每個職銜配上 id)
function buildDefaultPositions() {
  return DEFAULT_POSITIONS.map((p, i) => ({
    id: i + 1,
    category: p.category,
    system: p.system,
    position: p.position,
    rank: p.rank,
    quota: p.quota,
    note: p.note || "",
    ...(p.sortKey != null ? { sortKey: p.sortKey } : {})
  }));
}

// 學院職位重整（依《學校教育制度》六層學制）：舊職銜併入新職銜、任職紀錄跟著轉，只做一次。
const SCHOOL_REORG = 2;
const SCHOOL_MOVES = [
  [["學院", "國子監", "祭酒／司業"], ["朝官", "國子監", "祭酒／司業"]],
  [["學院", "皇家書院女院", "女院教習"], ["學院", "皇家書院／蘭臺女院", "女院教習"]],
  [["學院", "女學士院", "女學課程教習"], ["學院", "女史院", "女學課程教習"]],
  [["學院", "外藩禮制學", "外藩禮制教習"], ["學院", "皇家書院／外藩館", "外藩禮制教習"]],
  [["學院", "慕容家學／衡蘭堂", "財務教習"], ["學院", "慕容家學／衡蘭堂", "帳冊財務教習"]]
];
function migrateSchoolPositions() {
  const school = state.positions.filter(p => p.category === "學院");
  if (school.some(p => p.reorg === SCHOOL_REORG)) return;
  const key = a => a.join("|");
  const find = a => state.positions.find(p => key([p.category || "", p.system || "", p.position || ""]) === key(a));
  let nextId = Math.max(0, ...state.positions.map(p => Number(p.id) || 0)) + 1;
  const defs = buildDefaultPositions();
  const ensure = a => {
    let t = find(a);
    if (!t) { const d = defs.find(x => key([x.category, x.system, x.position]) === key(a)); t = { ...(d || { category: a[0], system: a[1], position: a[2], rank: "", quota: 0, note: "" }), id: nextId++ }; state.positions.push(t); }
    return t;
  };
  SCHOOL_MOVES.forEach(([from, to]) => {
    const olds = state.positions.filter(p => key([p.category || "", p.system || "", p.position || ""]) === key(from));
    if (!olds.length) return;
    const target = ensure(to);
    olds.forEach(old => {
      if (old === target) return;
      (state.persons || []).forEach(per => (per.appointments || []).forEach(a => { if (a.positionId === old.id) a.positionId = target.id; }));
      state.positions = state.positions.filter(p => p !== old);
    });
  });
  // 預設學院職銜：品級、定員、說明、排序更新為新制
  defs.filter(d => d.category === "學院").forEach(d => {
    const t = ensure([d.category, d.system, d.position]);
    Object.assign(t, { rank: d.rank, quota: d.quota, note: d.note, sortKey: d.sortKey });
  });
  let k = 1000;
  state.positions.filter(p => p.category === "學院").forEach(p => { p.reorg = SCHOOL_REORG; if (p.sortKey == null) p.sortKey = k++; });
}

// 依最新 DEFAULT_POSITIONS 自動補齊舊存檔缺少的職銜。
// 這只補「職銜骨架」，不會刪除使用者手動新增的職位，也不會清除人物任職紀錄。
function getPositionKey(p) {
  return [
    p.category || "",
    p.system || "",
    p.position || "",
    p.rank || ""
  ].join("｜");
}

// 早期版本只有「女官」分類；新版依 DaChouLaw2 拆成「前朝女官」與「後宮女官」。
function normalizePositionCategory(p) {
  if (!p || p.category !== "女官") return p;

  const text = [p.system || "", p.position || "", p.note || ""].join(" ");
  const palaceKeywords = [
    "尚宮", "尚儀", "尚服", "尚食", "尚寢", "尚功", "尚藥",
    "典儀", "典服", "典膳", "典寢", "典功", "典藥",
    "掌儀", "掌服", "掌膳", "掌寢", "掌藥",
    "宮正", "司籍", "司珍", "司苑",
    "司記", "司帳", "司燈", "司衣",
    "內廷", "後宮", "宮學"
  ];

  p.category = palaceKeywords.some(k => text.includes(k)) ? "後宮女官" : "前朝女官";
  return p;
}

function syncDefaultPositions() {
  if (!Array.isArray(state.positions)) state.positions = [];

  state.positions = state.positions.map(p => normalizePositionCategory({
    ...p,
    note: p.note || "",
    quota: Number(p.quota) || 0
  }));

  migrateSchoolPositions();

  let nextId = state.positions.length
    ? Math.max(...state.positions.map(p => Number(p.id) || 0)) + 1
    : 1;

  const byKey = new Map();
  state.positions.forEach(p => byKey.set(getPositionKey(p), p));

  buildDefaultPositions().forEach(defaultPos => {
    defaultPos = normalizePositionCategory(defaultPos);
    const key = getPositionKey(defaultPos);
    const existing = byKey.get(key);

    if (!existing) {
      const added = { ...defaultPos, id: nextId++ };
      if (added.category === "學院") added.reorg = SCHOOL_REORG;
      state.positions.push(added);
      byKey.set(key, added);
      return;
    }

    // 僅補空欄位，避免覆蓋使用者自行編輯過的職銜資料。
    if (!existing.note && defaultPos.note) existing.note = defaultPos.note;
    if (!existing.rank && defaultPos.rank) existing.rank = defaultPos.rank;
    if (!existing.system && defaultPos.system) existing.system = defaultPos.system;
    if ((existing.quota == null || existing.quota === "") && defaultPos.quota != null) {
      existing.quota = Number(defaultPos.quota) || 0;
    }
  });

  state.nextPositionId = state.positions.length
    ? Math.max(...state.positions.map(p => Number(p.id) || 0)) + 1
    : 1;
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);

  // 首次開啟:植入預設職銜骨架,讓大周頁面一開就有完整名分制度
  if (!raw) {
    state.positions = buildDefaultPositions();
    syncDefaultPositions();
    return;
  }

  try {
    const data = JSON.parse(raw);
    state.regions = data.regions && data.regions.length ? data.regions : [...DEFAULT_REGIONS];
    state.families = data.families || [];
    state.persons = data.persons || [];
    state.originOptions = data.originOptions && data.originOptions.length ? data.originOptions : [...DEFAULT_ORIGINS];

    if (Array.isArray(data.territoryOptions) && data.territoryOptions.length) {
      if (typeof data.territoryOptions[0] === "string") {
        state.territoryOptions = data.territoryOptions.map(name => ({ name, regionId: "" }));
      } else {
        state.territoryOptions = data.territoryOptions.map(t => ({
          name: t.name,
          regionId: t.regionId || ""
        }));
      }
    } else {
      state.territoryOptions = [...DEFAULT_TERRITORIES];
    }

    state.roleOptions = data.roleOptions && data.roleOptions.length ? data.roleOptions : [...DEFAULT_ROLES];
    
    state.occOptions = data.occOptions && data.occOptions.length ? data.occOptions : [...DEFAULT_OCCS];
    state.resOptions = data.resOptions && data.resOptions.length ? data.resOptions : [...DEFAULT_RES];
    state.nextFamilyId = data.nextFamilyId || 1;
    state.nextPersonId = data.nextPersonId || 1;
    state.selectedFamilyId = data.selectedFamilyId || null;
    state.selectedPersonId = data.selectedPersonId || null;
    state.childModeParentId = null;
    state.gameYear = data.gameYear || INITIAL_YEAR;

    state.persons.forEach(p => {
      if (p.deceased == null) p.deceased = false;
      if (!Array.isArray(p.spouseRelations)) p.spouseRelations = [];
      if (!Array.isArray(p.spouseIds)) p.spouseIds = p.spouseIds || [];
      if (!Array.isArray(p.parentIds)) p.parentIds = p.parentIds || [];
      if (!Array.isArray(p.childIds)) p.childIds = p.childIds || [];
      if (!Array.isArray(p.appointments)) p.appointments = [];   // v7+:任職紀錄
    });

    // v3 新增欄位:向後相容處理
    state.families.forEach(f => {
      if (!Array.isArray(f.allies)) f.allies = [];
      // headId 留 undefined 也行, 不強制設定
    });
    state.namePool = (data.namePool && typeof data.namePool === "object") ? data.namePool : null;
  state.harem = (data.harem && typeof data.harem === "object") ? data.harem : null;
  state.festival = (data.festival && typeof data.festival === "object") ? data.festival : null;
  // 說書人茶館、俸祿、議親近況：以前重新整理頁面會遺失，這裡補上
  state.gossip = (data.gossip && typeof data.gossip === "object") ? data.gossip : null;
  state.salary = (data.salary && typeof data.salary === "object") ? data.salary : null;
  state.matchRecent = Array.isArray(data.matchRecent) ? data.matchRecent : [];
  state.gameMeta = (data.gameMeta && typeof data.gameMeta === "object") ? data.gameMeta : null;
    state.chronicle = Array.isArray(data.chronicle) ? data.chronicle : [];

    // v6+:議親案卷紀錄與合適度資料的持久化
    state.matchChapters = Array.isArray(data.matchChapters) ? data.matchChapters : [];
    state.pairScores = (data.pairScores && typeof data.pairScores === "object") ? data.pairScores : {};

    // v7+:大周名位卷宗 — 職銜骨架(僅存職位定義, 不存席位內容; 席位由 appointments 反推)
    if (Array.isArray(data.positions) && data.positions.length) {
      state.positions = data.positions.map(p => ({
        ...p,
        note: p.note || "",
        quota: Number(p.quota) || 0
      }));
    } else {
      state.positions = buildDefaultPositions();
    }

    // 依最新制度自動補齊缺少的職銜，並把舊「女官」分類拆回前朝/後宮女官。
    syncDefaultPositions();

    normalizeRelations();
  } catch (e) {
    console.warn("載入存檔失敗", e);
  }
}

