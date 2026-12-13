// naming.js
// 新生兒命名：依家族字輩取字、男女各一套字庫、同一家不重名。
// 家族字輩存在 family.genPoem（字串，依輩份順序，例如「秀世君」），可在背景設定的家族志修改。

(function () {
  const MALE = ("承昭景熙曜璟瑋珩琮瑄璋瑾琛瀚澈霖岳峻崇毅恆衡鈞錚鋒銳驍騏驥煥燁煦晟昀晏朗睿哲謙敬誠允弘宏泓淵湛濬浚瀾楷樺楨柏松梧桓槐啟肅穆翊翰彥修遠深寧康泰豫德仁禮義智信文武堯勳業嘉祺祥禎祐福綸緒紹繼琰璿瓚珏琅玹瑞麟驊騫鴻鵬鶴雲霄峰嵩嶠巖川河湘洛渭澤潤源灝" ).split("");
  const FEMALE = ("瑤璃琬琳琪瑜婉嫻嫣姝媛嬋娟妍婧嫿姣蕙蘭芷蘅茵菱蓉荷芙蕖薇萱蔓芊芸菁蓁蘿雪霜露霞月珠玉瓊瑛環釵黛綺綾羅紈素錦繡秀淑靜惠慧婷妙嵐鶯燕鸞雁春晴曉晗晚清漪漣瀅湘沅溪汐夢憐寧采若如意念語詩書琴棋畫箏笙蘊蓮菡萏" ).split("");
  const uniq = str => [...new Set(String(str || "").replace(/[\s,，、。;；a-zA-Z0-9]/g, "").split(""))];
  // 字庫可在背景設定修改，存在 state.namePool（隨存檔匯出）；沒改過就用內建字庫
  const poolOf = g => { const np = state.namePool || {}; const own = g === "男" ? np.male : np.female; const L = own ? uniq(own) : null; return L && L.length >= 5 ? L : (g === "男" ? MALE : FEMALE); };
  const allPool = () => [...new Set(poolOf("男").concat(poolOf("女")))];
  const pick = L => L[Math.floor(Math.random() * L.length)];
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;

  // 取某人在名字中的「輩字」（姓之後的第一字，名為兩字時才算）
  function genOf(p, sur) { return p && sur && (p.name || "").indexOf(sur) === 0 && p.name.length >= sur.length + 2 ? p.name[sur.length] : ""; }

  // 依父親的輩字往下推一輩；沒有字輩時，沿用兄姊共用的輩字
  function nextGen(fam, dad, mom, gender) {
    const sur = fam ? fam.name : "", poem = (fam && fam.genPoem || "").replace(/\s/g, "");
    const parent = dad && dad.familyId === (fam && fam.id) ? dad : (mom && mom.familyId === (fam && fam.id) ? mom : dad);
    if (poem && parent) {
      const g = genOf(parent, sur), i = g ? poem.indexOf(g) : -1;
      if (i >= 0 && i + 1 < poem.length) return poem[i + 1];
    }
    // 兄姊共用的輩字；兄姊沒有時，看同一祖父母底下的堂兄姊。同性別的優先（例如皇孫用「承」、皇孫女用「昭」）
    const base = dad && (!fam || dad.familyId === fam.id) ? dad : (mom && fam && mom.familyId === fam.id ? mom : (dad || mom));
    const sibs = ((dad || mom || {}).childIds || []).map(P).filter(Boolean);
    const grand = base ? (base.parentIds || []).map(P).filter(Boolean) : [];
    const cousins = [...new Set(grand.flatMap(g => g.childIds || []))].map(P).filter(u => u && base && u.id !== base.id).flatMap(u => (u.childIds || []).map(P)).filter(c => c && (!fam || c.familyId === fam.id));
    const tally = (list, needSex) => { const cnt = {}; list.forEach(c => { if (needSex && gender && c.gender !== gender) return; const g = genOf(c, sur); if (g) cnt[g] = (cnt[g] || 0) + 1; }); const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; return best ? [best, cnt[best]] : null; };
    for (const [list, sex, min] of [[sibs, true, 1], [sibs, false, 2], [cousins, true, 1], [cousins, false, 2]]) {
      const t = tally(list, sex); if (t && (t[1] >= min || (poem && poem.includes(t[0])))) return t[0];
    }
    if (poem && !parent) return poem[0];
    return "";
  }

  // 產生不與同族（含已故）重名的名字
  function makeName(famId, gender, dad, mom) {
    const fam = F(famId), sur = fam ? fam.name : "";
    const ALL = allPool(), pool = gender === "男" || gender === "女" ? poolOf(gender) : ALL;
    const gen = nextGen(fam, dad, mom, gender);
    const taken = new Set(state.persons.filter(p => fam && p.familyId === fam.id).map(p => p.name));
    for (let i = 0; i < 80; i++) {
      const given = gen ? gen + pick(pool) : (Math.random() < .5 ? pick(pool) : pick(pool) + pick(pool));
      if (given[0] === given[1]) continue;
      // 沒有字輩可依時，避免跟父母用同一個輩字（免得孩子和父親像同一輩）
      if (!gen && given.length >= 2 && [dad, mom].some(x => x && genOf(x, sur) === given[0])) continue;
      const nm = sur + given;
      if (!taken.has(nm)) return nm;
    }
    // 字庫都撞名時，改用兩字自由組合
    for (let i = 0; i < 200; i++) { const nm = sur + (gen || pick(pool)) + pick(ALL); if (!taken.has(nm)) return nm; }
    return sur + pick(ALL) + pick(ALL);
  }

  window.zongzuNaming = { makeName, nextGen, MALE, FEMALE, poolOf, uniq };
  // 原本的隨機取名（快速建立家族、自然生育）改用擴充後的字庫
  window.generateGivenName = function (gender) { const L = gender === "男" || gender === "女" ? poolOf(gender) : allPool(); for (let i = 0; i < 20; i++) { const n = Math.random() < .5 ? pick(L) : pick(L) + pick(L); if (n.length < 2 || n[0] !== n[1]) return n; } return pick(L); };
})();
