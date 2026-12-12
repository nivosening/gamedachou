// relations.js
// 親子關係整理、父母規則

// ---------- 關係整理與父母規則 ----------
function normalizeRelations() {
  const byId = {};
  state.persons.forEach(p => {
    byId[p.id] = p;
    if (!Array.isArray(p.parentIds)) p.parentIds = [];
    if (!Array.isArray(p.childIds)) p.childIds = [];
    if (!Array.isArray(p.spouseIds)) p.spouseIds = [];
    if (!Array.isArray(p.spouseRelations)) p.spouseRelations = [];
  });

  state.persons.forEach(p => {
    p.parentIds = p.parentIds.filter(id => byId[id]);
    p.childIds = p.childIds.filter(id => byId[id]);
  });

  state.persons.forEach(p => {
    p.parentIds.forEach(pid => {
      const parent = byId[pid];
      if (parent && !parent.childIds.includes(p.id)) parent.childIds.push(p.id);
    });
    p.childIds.forEach(cid => {
      const child = byId[cid];
      if (child && !child.parentIds.includes(p.id)) child.parentIds.push(p.id);
    });
  });
}




// 新生兒容貌：取父母容貌平均，再加上 −12 到 +12 的偏移（越接近 0 越常見）。
// 只套用在出生一年內、沒有手動設定容貌的孩子；父母只登記一位時，另一半以 57（常人平均）計。
function baseLooksOf(p) {
  if (p.looks != null) return p.looks;
  let v = 35 + (p.id * 37 + 11) % 46;
  if (/公主|郡主|翁主/.test((p.name || "") + (p.role || ""))) v += 5;
  return Math.max(10, Math.min(100, v));
}
function inheritLooksFromParents(child) {
  if (!child || child.birthYear == null || state.gameYear - child.birthYear > 1) return;
  if (child.looksManual) return;  // 手動設定過容貌就不覆蓋
  const ps = (child.parentIds || []).map(id => state.persons.find(p => p.id === id)).filter(Boolean).slice(0, 2);
  if (!ps.length) return;
  const vals = ps.map(baseLooksOf);
  const base = vals.length >= 2 ? (vals[0] + vals[1]) / 2 : (vals[0] + 57) / 2;
  const off = child.looksOffset != null ? child.looksOffset : Math.round((Math.random() + Math.random() - 1) * 12);
  child.looksOffset = off;
  child.looks = Math.max(10, Math.min(100, Math.round(base + off)));
  child.looksInherited = true;
}

function linkParentChild(parent, child, opts) {
  const o = opts || {};
  if (!parent || !child) return false;

  const parents = (child.parentIds || []).map(id => state.persons.find(p => p.id === id)).filter(Boolean);
  const sameFam = parents.find(pp =>
    pp.id !== parent.id &&
    pp.familyId &&
    parent.familyId &&
    pp.familyId === parent.familyId
  );
  if (sameFam && !o.ignoreRule) {
    if (!o.silent) {
      advisorSay(`依家主規則，父母需來自不同家族。「${child.name}」已有一位來自「${getFamilyNameById(sameFam.familyId)}」的父母，此次連結未建立。`);
    }
    return false;
  }

  if (!child.parentIds.includes(parent.id)) child.parentIds.push(parent.id);
  if (!parent.childIds.includes(child.id)) parent.childIds.push(child.id);
  inheritLooksFromParents(child);
  return true;
}

