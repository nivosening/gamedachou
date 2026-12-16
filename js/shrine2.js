// shrine2.js：神官的背景與專長、見習神官、神社教習（兩位神官同堂）、祭典的開場式與神官解說。
// 18禁的段落只在 18禁劇情打開、而且當事人都滿十八歲時出現；與神官生下的孩子同樣是社神子（標為「神社教習」）。
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? Y() - p.birthYear : null;
  const adultOn = () => !!(window.ZONGZU_ADULT && window.ZONGZU_ADULT.on());
  const T = () => window.zongzuTalent;
  const H = () => window.zongzuHarem;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const HE = p => p && p.gender === "女" ? "她" : "他";
  const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const physOf = p => { try { return window.zongzuPhys ? window.zongzuPhys.of(p) : 50; } catch (e) { return 50; } };
  const famLabel = p => { const f = F(p && p.familyId); if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const S = () => { state.shrine2 = state.shrine2 || { invites: [], declined: [] }; return state.shrine2; };
  const abs = () => { const h = state.harem || {}; return (h.year || Y()) * 360 + (h.day || 0); };
  const diary = (p, t) => { if (p) (p.diary = p.diary || []).push({ year: Y(), text: t }); };
  const say = m => { try { if (window.zongzuUndo && window.zongzuUndo.toast) window.zongzuUndo.toast(m); else advisorSay(m); } catch (e) {} };
  const bumpFam = (p, k, d, L, why) => { const f = F(p && p.familyId), G = window.zongzuGame; if (!f || !G || !G.bump) return; G.bump(f, k, d); if (L) L.push(`${famLabel(p)}${k === "prestige" ? "家聲" : "財帛"} ${d > 0 ? "+" : "−"}${Math.abs(d)}${why ? "（" + why + "）" : ""}`); };
  const isBanned = p => { try { const G = window.zongzuGame; return (G && G.emperor && G.emperor() === p) || (G && G.consortRank && G.consortRank(p) < 99); } catch (e) { return false; } };
  // 親密：寫進太醫院、判斷受孕；孩子是社神子
  // 與神官、見習神官有過 18禁劇情：記下是誰（同性也記；社祭當天的不算）
  function noteOff(a, b, tag) {
    if (!a || !b || tag === "春社" || tag === "秋社") return;
    try { const fo = window.zongzuShrine2 && window.zongzuShrine2.isShrineFolk; if (!fo) return;
      if (fo(b)) { a.s2off = true; a.s2offWith = [...new Set([...(a.s2offWith || []), b.id])]; }
      if (fo(a)) { b.s2off = true; b.s2offWith = [...new Set([...(b.s2offWith || []), a.id])]; } } catch (e) {}
  }
  const intimate = (a, b, tag) => { noteOff(a, b, tag || "神社教習"); const w = a.gender === "女" ? a : b, m = w === a ? b : a; if (w.gender !== "女" || m.gender !== "男") return { hit: false }; try { return H().intimate(w, m, tag || "神社教習") || {}; } catch (e) { return {}; } };
  // 整段抽出寫好的劇情（shrine-texts-shrine.js）；同一組用過的段落，輪完一輪才會再出現
  function drawTxt(g) {
    const pool = (((window.ZONGZU_STXT || {}).shrine) || {})[g] || []; if (!pool.length) return null;
    const s2 = S(); s2.txt = s2.txt || {};
    const k = "shrine." + g; let seen = s2.txt[k] || []; let free = pool.map((_, i) => i).filter(i => !seen.includes(i));
    if (!free.length) { seen = []; free = pool.map((_, i) => i); }
    const i = free[Math.floor(Math.random() * free.length)]; seen.push(i); s2.txt[k] = seen; return pool[i];
  }
  const tierOf = v => v >= 70 ? "high" : v >= 45 ? "mid" : "low";
  const hitLine = (r, a, b) => r && r.hit ? `說書人知道：這一夜，${(a.gender === "女" ? a : b).name}懷上了。孩子落地，就是社神子。` : "";

  // ---------- 六位神官的專長與風月 ----------
  const SPEC = {
    琴: { name: "琴道", g: "男", art: (t, s) => `${t.name}教${s.name}撫琴。${HE(t)}握著${s.name}的手指按在弦上，一根一根地撥，說琴音要從心裡出來。`, love: (t, s) => `${t.name}說，撫琴和撫人是一個道理：輕重緩急，都要聽對方的回音。說著，指尖在${s.name}的手背上輕輕一撥。` },
    劍: { name: "劍舞", g: "男", art: (t, s) => `${t.name}教${s.name}舞劍，從起手式教起。劍光繞著兩個人轉，${s.name}看得眼都花了。`, love: (t, s) => `${t.name}說，劍舞要懂得收放，帳裡也是。他讓${s.name}握著劍柄，自己從後面握住${HE(s)}的手，帶著走了一遍。` },
    香: { name: "香道", g: "男", art: (t, s) => `${t.name}教${s.name}調香：沉香幾分、檀香幾分、龍腦幾分。偏殿裡香得讓人發暈。`, love: (t, s) => `${t.name}點了一爐自己調的香，說這一爐叫「解衣」。${s.name}聞著聞著，臉就紅了。` },
    醫: { name: "推拿醫理", g: "男", art: (t, s) => `${t.name}教的是穴位與經絡。他在${s.name}的手臂上一個穴一個穴地按，按得${HE(s)}又痠又麻。`, love: (t, s) => `${t.name}說，人身上有幾處穴位，按下去會讓人心慌。他沒說是哪幾處，只是讓${s.name}自己猜。` },
    畫: { name: "書畫", g: "男", art: (t, s) => `${t.name}教${s.name}畫畫，畫的是一枝桃花。他說畫花要畫出花的心事，${s.name}畫了七遍才畫出一點樣子。`, love: (t, s) => `${t.name}攤開一卷畫軸，畫的全是帳裡的光景，筆意卻雅得很。他一幅一幅講，講的是怎麼讓人心甘情願。` },
    酒: { name: "釀酒", g: "男", art: (t, s) => `${t.name}教${s.name}溫酒、聞酒、品酒，說酒要慢慢喝，才嘗得出層次。`, love: (t, s) => `${t.name}斟了一杯自釀的桃花酒，說：「風月也要慢慢喝。」${s.name}一杯下肚，就懂了一半。` },
    舞: { name: "舞蹈", g: "女", art: (t, s) => `${t.name}教${s.name}跳舞，從抬手、轉腕教起。${HE(t)}扶著${s.name}的腰，說腰要軟，眼神要跟著手走。`, love: (t, s) => `${t.name}說，舞跳得好的人，在帳裡也不會笨。說完當著${s.name}的面跳了一段，跳得${s.name}不敢眨眼。` },
    琵琶: { name: "琵琶", g: "女", art: (t, s) => `${t.name}教${s.name}彈琵琶，輪指一遍又一遍。${s.name}的指尖都彈紅了。`, love: (t, s) => `${t.name}抱著琵琶彈了一段很急的曲子，彈完了問${s.name}：「心跳得快不快？帳裡就是這個拍子。」` },
    茶: { name: "茶道", g: "女", art: (t, s) => `${t.name}教${s.name}點茶，一盞茶要點七回湯。${s.name}手一抖，茶沫就散了。`, love: (t, s) => `${t.name}說，點茶最講究火候，太急就苦、太慢就涼。她看著${s.name}，笑說：「人也是。」` },
    繡: { name: "刺繡", g: "女", art: (t, s) => `${t.name}教${s.name}繡並蒂蓮，一針一線都要藏好線頭。${s.name}繡了半天，才繡出一片葉子。`, love: (t, s) => `${t.name}拿出一條自己繡的腰帶，說這種繫法，一拉就開。她示範了一次，${s.name}的臉一下就紅了。` },
    詩: { name: "詩詞", g: "女", art: (t, s) => `${t.name}教${s.name}作詩，講平仄、講對仗。${s.name}憋了半天，憋出兩句，${t.name}笑著說還算通順。`, love: (t, s) => `${t.name}念了幾首前人的豔詩，一句一句講給${s.name}聽，講到最露骨的一句，自己倒先停了一停。` },
    香囊: { name: "香囊與占卜", g: "女", art: (t, s) => `${t.name}教${s.name}縫香囊、配香料，還教${HE(s)}看香灰卜吉凶。`, love: (t, s) => `${t.name}替${s.name}卜了一卦，卦象說${HE(s)}的桃花在今年。她把香囊塞進${s.name}手裡：「掛在床頭，有用。」` }
  };
  const STYLE = {
    柔: { name: "溫柔細膩" },
    烈: { name: "熱烈奔放" },
    緩: { name: "從容引導" },
    戲: { name: "戲謔撩人" },
    靜: { name: "沉默深情" },
    主: { name: "強勢主導" }
  };
  // ---------- 神官留人：依專長開場、依風月作風過程、依專長收尾（六位神官各不相同） ----------
  // 每種作風再多一種寫法，同一位神官留人兩次也不會一樣
  // 神官留人：同性依兩人性別、異性依神官的風月作風，各六段寫好的完整段落
  const sameLines = (t, s) => (drawTxt(t.gender === "女" ? "keep_同女" : "keep_同男") || (() => []))(t, s);
  function keepScene(o, s) {
    if (s && o.gender === s.gender) return sameLines(o, s);
    const st = (o.shrineBio && o.shrineBio.style) || "柔";
    return (drawTxt("keep_" + st) || drawTxt("keep_柔"))(o, s);
  }
  const BACK = [
    "自幼在社廟長大，八歲就跟著上一任神官長學祭儀",
    "原是書香人家的子女，十六歲那年春社被選中後，就留在了社廟",
    "年輕時遊歷四方，見過草原的篝火與江南的燈船，後來才回到社廟",
    "社神子出身，母親是當年的神女，生父是誰，社廟裡沒人說得清",
    "曾在京城的教坊待過幾年，後來看破了，自己走進社廟",
    "家裡原是開藥鋪的，懂醫理，社廟裡的人生了病都先來找這位神官",
    "據說年少時有過一段沒有結果的情事，從此不再談婚嫁",
    "是社廟裡最會說故事的人，鄉里的孩子都愛圍著聽"
  ];
  // 替還沒有背景的神官補上：專長依性別挑、不與其他在任神官重複；風月作風隨機
  function ensureBios() {
    const t = T(); if (!t) return;
    const offs = t.officials().concat(apprentices().map(p => ({ p, title: "見習神官" })));
    const used = new Set(offs.map(x => x.p.shrineBio && x.p.shrineBio.spec).filter(Boolean));
    let changed = false;
    const usedB = new Set(offs.map(x => x.p.shrineBio && x.p.shrineBio.back).filter(Boolean));
    // 六位在任神官的風月作風各不相同（舊存檔裡重複的，改給還沒人用的那一種）
    const seenS = new Set();
    offs.forEach(x => { const sb = x.p.shrineBio; if (!sb || !STYLE[sb.style]) return; if (seenS.has(sb.style)) { const free = Object.keys(STYLE).filter(k => !seenS.has(k) && !offs.some(y => y.p.shrineBio && y.p.shrineBio.style === k)); if (free.length) { const old = STYLE[sb.style].name; sb.style = free[0]; x.p.notes = (x.p.notes || "").replace(`風月上${old}`, `風月上${STYLE[sb.style].name}`); changed = true; } } seenS.add(sb.style); });
    offs.forEach(x => {
      const p = x.p; if (p.shrineBio && SPEC[p.shrineBio.spec]) return;
      const pool = Object.keys(SPEC).filter(k => SPEC[k].g === p.gender && !used.has(k));
      const spec = pool.length ? pick(pool) : pick(Object.keys(SPEC).filter(k => SPEC[k].g === p.gender));
      used.add(spec);
      const bk = BACK.filter(b => !usedB.has(b)); const back = pick(bk.length ? bk : BACK); usedB.add(back);
      const freeS = Object.keys(STYLE).filter(k => !seenS.has(k)); const style = pick(freeS.length ? freeS : Object.keys(STYLE)); seenS.add(style);
      p.shrineBio = { spec, style, back };
      if (!/精於/.test(p.notes || "")) p.notes = ((p.notes || "") + `精於${SPEC[spec].name}，風月上${STYLE[p.shrineBio.style].name}。${p.shrineBio.back}。`).trim();
      changed = true;
    });
    if (changed) { try { saveState(); } catch (e) {} }
  }
  const bio = p => p && p.shrineBio && SPEC[p.shrineBio.spec] ? { spec: SPEC[p.shrineBio.spec], style: STYLE[p.shrineBio.style] || STYLE.柔, back: p.shrineBio.back } : { spec: SPEC[p && p.gender === "女" ? "舞" : "琴"], style: STYLE.柔, back: "" };
  const bioLine = p => { const b = bio(p); return `精於${b.spec.name}・風月${b.style.name}`; };

  // ---------- 見習神官 ----------
  function ensureApprenticePos() {
    state.positions = state.positions || [];
    if (state.positions.some(p => p.category === "神社" && p.position === "見習神官")) return;
    const mx = state.positions.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0);
    const key = state.positions.filter(p => p.category === "神社").reduce((n, p) => Math.max(n, p.sortKey || 0), 0);
    state.positions.push({ id: mx + 1, category: "神社", system: "神社", position: "見習神官", rank: "社廟見習", quota: 2, note: "當過神女、神子，且與神官有過肌膚之親的人，由神官長邀請入社廟見習。", sortKey: key + 1 });
  }
  const appPos = () => (state.positions || []).find(p => p.category === "神社" && p.position === "見習神官");
  function apprentices() { const pos = appPos(); if (!pos) return []; return state.persons.filter(p => !p.deceased && (p.appointments || []).some(a => a.positionId === pos.id && a.endYear == null)); }
  const isOfficial = p => { const t = T(); return !!(t && t.officials().some(x => x.p === p)); };
  const isShrineFolk = p => isOfficial(p) || apprentices().includes(p);
  // 資格：當過神女或神子
  const qualifies = p => !!(p.goddessYear || p.godsonYear);
  function eligible(p) {
    return p && !p.deceased && (age(p) ?? 0) >= 18 && (age(p) ?? 99) <= 32 && !isBanned(p) && !isShrineFolk(p)
      && !(p.appointments || []).some(a => a.endYear == null) && !S().declined.includes(p.id) && !S().invites.includes(p.id) && qualifies(p);
  }
  // 祭典結束時：見習神官有空缺，看今年的神女（神子）
  //   與神官有過 18禁劇情（p.s2off）→ 神官長送邀請帖
  //   沒有的人，選上神女（神子）時就先過夜帖（見下方 nightOffer／firstNight），七日之會後再有第二張夜帖（night2Scene）
  function invite(cands) {
    ensureApprenticePos();
    const pos = appPos(); if (!pos || apprentices().length >= pos.quota) return "";
    const p = (cands || []).find(q => eligible(q) && q.s2off && !(S().night2 || []).includes(q.id)); if (!p) return "";
    S().invites.push(p.id); try { saveState(); } catch (e) {}
    return `<p class="hint">社廟的神官長派人送來一封帖子，是給${esc(p.name)}的。</p><button data-s2-inv="${p.id}">看神官長的邀請</button>`;
  }
  function chiefFor(p) { const t = T(); if (!t) return null; const ch = t.officials().filter(x => x.title === "神官長"); return (adultOn() ? ch.find(x => x.p.gender !== p.gender) : null) || ch[0] || null; }
  const pastOf = p => p.goddessYear ? `星曆 ${p.goddessYear} 年的神女` : `星曆 ${p.godsonYear} 年的神子`;
  function inviteScene(pid) {
    const p = P(pid); if (!p) return; const ch = chiefFor(p); if (!ch) return;
    const c = ch.p, past = pastOf(p);
    const opts = [["答應入社廟見習", () => { const L = []; appoint(p); p.arts = clamp(T().arts(p) + 3); p.love = clamp(T().love(p) + 3); bumpFam(p, "prestige", 1, L, "入社廟見習"); diary(p, `應神官長${c.name}之邀，入社廟為見習神官。`);
      return [`${p.name}收下了帖子。第二天一早，${HE(p)}換上一身素白的見習袍，跟在${c.name}身後進了社廟。`, `${c.name}說：「見習神官要記、要看、要學。社祭時，你就站在我旁邊。」`, ...L]; }],
      ["婉拒了", () => { S().declined.push(p.id); diary(p, `婉拒了神官長${c.name}的邀請。`); return [`${p.name}把帖子退了回去，說家裡還離不開${HE(p)}。`, `${c.name}看了退回的帖子，只說了一句：「社廟的門，一直開著。」`]; }]];
    if (adultOn() && c.gender !== p.gender) opts.splice(1, 0, ["答應，當夜留在社廟", () => { const L = []; appoint(p); p.love = clamp(T().love(p) + 6); const r = intimate(p, c); relAdd(p, c, 12); diary(p, `入社廟見習的頭一夜，留在了神官長${c.name}的偏殿。`); diary(c, `收了見習神官${p.name}。`);
      return [...keepScene(c, p), hitLine(r, p, c), ...L].filter(Boolean); }]);
    S().invites = S().invites.filter(x => x !== p.id);
    flow(`神官長的邀請`, `${p.name}・${past}`, [`${c.name}是社廟的神官長，擅長${bio(c).spec.name}。`, `帖子上寫著：「${p.name}曾為${past}，又與社廟的人有過一段緣分。社神點過名的人，社廟想請你來見習。」`], opts);
  }
  // 夜帖：三位異性神官一同相待；體能 70 以上撐得住，當場被邀請見習
  function nightScene(pid) {
    const p = P(pid), t = T(); if (!p || !t) return;
    const three = t.officials().filter(x => x.p.gender !== p.gender).map(x => x.p).slice(0, 3);
    S().invites = S().invites.filter(x => x !== p.id);
    if (three.length < 3 || !adultOn()) { S().declined.push(p.id); return say("社廟今夜沒有人。"); }
    const [a, b, c] = three, ph = physOf(p);
    flow("神社的夜帖", `${p.name}・${pastOf(p)}`, [`夜帖上只有一行字：「今夜三更，社廟後殿。」落款是${a.name}、${b.name}、${c.name}三位神官。`, `社廟的規矩是：當過${p.goddessYear ? "神女" : "神子"}的人，要進社廟見習，得先過神官們這一關。${p.name}從沒跟社廟的人有過什麼，這一夜，就是頭一回。`], [
      ["赴約", () => {
        const out = [`後殿只點了一盞燈。${a.name}${bio(a).style.name}，${b.name}${bio(b).style.name}，${c.name}${bio(c).style.name}——三個人，三種脾氣，輪流教、輪流試，一個也不讓${p.name}閒著。`, `燭火換了一回又一回。帳外的更鼓敲過了四更，天邊開始發白。`];
        [a, b, c].forEach(o => { const r = intimate(p, o); const h = hitLine(r, p, o); if (h) out.push(h); relAdd(p, o, 8); });
        p.s2off = true;
        if (ph >= 70) {
          appoint(p); p.love = clamp(t.love(p) + 8); const L = []; bumpFam(p, "prestige", 1, L, "入社廟見習"); diary(p, `赴神官夜帖，撐過了一夜，入社廟為見習神官。`);
          out.push(`天亮時，三位神官都累得說不出話，${p.name}卻還撐著坐了起來，替他們一一攏好了衣襟。`, `${a.name}笑了：「社廟好久沒有這樣的人了。」當天，${p.name}就換上了見習神官的素袍。`, `${p.name}風月 +8（體能 ${ph}，撐住了）`, ...L);
        } else {
          p.love = clamp(t.love(p) + 4); diary(p, `赴神官夜帖，沒能撐到天亮。`);
          out.push(`到了後半夜，${p.name}就撐不住了，迷迷糊糊地睡了過去。醒來時天已大亮，身上蓋著一件神官的外袍。`, `${a.name}說：「身子骨再養一養。下回社祭，再來。」`, `${p.name}風月 +4（體能 ${ph}，不到 70，沒能撐住；往後的社祭結束時，仍可能接到神官長的邀請帖）`);
        }
        return out;
      }],
      ["不去", () => { S().declined.push(p.id); return [`${p.name}把夜帖放進燭火裡燒了。`]; }]
    ]);
  }
  // ---------- 社祭的夜帖 ----------
  // 選出神女（神子）後、戴神冠之前，神社一定送來夜帖（不看體能；不去就換人）：
  //   從沒跟神官有過 18禁劇情 → 三位異性神官一同相待；未婚又沒有私情對象的人，這一夜是初夜，另有劇情。
  //   曾跟神官有過 18禁劇情 → 只有當初那位神官（可能是同性）。
  // 七日之會結束後，同樣的人再送一次夜帖，這一夜才看體能：70 以上且見習神官有空缺，入社廟見習（之後另有見習儀式）。
  const oppOffs = p => { const t = T(); if (!t) return []; const o = t.officials().filter(x => x.p.gender !== p.gender); o.sort((a, b) => (a.title === "神官長" ? 0 : 1) - (b.title === "神官長" ? 0 : 1)); return o.map(x => x.p).slice(0, 3); };
  function firstTime(p) {
    const h = state.harem || {}, W = h.bedWith || {}, id = String(p.id);
    if (Object.keys(W[p.id] || {}).length || ((h.bed || {})[p.id] || []).length) return false;
    if (Object.values(W).some(o => Object.values(o || {}).some(x => String(x) === id))) return false;
    if ((h.lv || []).some(l => String(l.a) === id || String(l.b) === id)) return false;
    if ((p.goddessMen || []).length > 1 || (p.godsonWomen || []).length > 1 || (p.s2offWith || []).length) return false;
    return true;
  }
  // 當初有過 18禁劇情的神官：名單（s2offWith）＋太醫院裡社祭以外的同房紀錄；仍在社廟任職的人裡，挑交情最高的那位
  function oldFlame(p) {
    const ids = new Set((p.s2offWith || []).map(Number)), h = state.harem || {}, W = h.bedWith || {}, Tg = h.bedTag || {};
    Object.keys(W).forEach(wid => Object.entries(W[wid] || {}).forEach(([d, mid]) => { const tag = (Tg[wid] || {})[d]; if (tag === "春社" || tag === "秋社") return; if (Number(wid) === p.id) ids.add(Number(mid)); else if (Number(mid) === p.id) ids.add(Number(wid)); }));
    const L = [...ids].map(P).filter(o => o && !o.deceased && o !== p && isShrineFolk(o) && (age(o) ?? 0) >= 18);
    return L.sort((a, b) => (isOfficial(b) - isOfficial(a)) || relOf(p, b) - relOf(p, a))[0] || null;
  }
  // 這一場夜帖由誰相待：曾有舊情 → 那一位；否則三位異性神官
  function nightCrew(p) { if (p.s2off) { const o = oldFlame(p); if (o) return [o]; } const t = oppOffs(p); return t.length >= 3 ? t : []; }
  const needNight = p => !!(p && adultOn() && ready() && !isShrineFolk(p) && (age(p) ?? 0) >= 18 && nightCrew(p).length);
  const leadWord = p => p.gender === "女" ? "神女" : "神子";
  const offTitle = o => { const t = T(); const x = t && t.officials().find(y => y.p === o); return x ? x.title : "見習神官"; };
  function nightOffer(kind, p, goAttr, noAttr) {
    const crew = nightCrew(p);
    if (crew.length === 1) {
      const o = crew[0];
      return box(`<div class="h-k">星曆 ${Y()} 年・${esc(kind)}・夜帖</div><h3>神社的夜帖</h3>
        <p class="h-p">${esc(p.name)}被選為今年的${leadWord(p)}，消息傳出去不到半日，社廟就派人送來一張夜帖。帖上只有一行字：「今夜三更，社廟後殿。」落款只有一個名字——${esc(offTitle(o))}${esc(o.name)}。</p>
        <p class="h-p">${esc(p.name)}認得那筆字。社廟的老規矩：戴神冠之前，要先在後殿過社廟這一夜；${HE(p)}跟社廟的人有過一段緣分，來接${HE(p)}的，就是當初那一位。去，才戴得上神冠；不去，今年的${leadWord(p)}就得換人。</p>
        <div class="h-opts"><button ${goAttr}>赴約<span>與${esc(o.name)}・${o.gender === p.gender ? "同性" : "可能有孕"}</span></button><button ${noAttr}>不去<span>今年的${leadWord(p)}換人</span></button></div>`);
    }
    const [a, b, c] = crew;
    box(`<div class="h-k">星曆 ${Y()} 年・${esc(kind)}・夜帖</div><h3>神社的夜帖</h3>
      <p class="h-p">${esc(p.name)}被選為今年的${leadWord(p)}，消息傳出去不到半日，社廟的神官就派人送來一張夜帖。帖上只有一行字：「今夜三更，社廟後殿。」落款是${esc(a.name)}、${esc(b.name)}、${esc(c.name)}三位神官。</p>
      <p class="h-p">社廟的老規矩：${esc(p.name)}從沒跟社廟的人有過什麼，戴神冠之前，要先在後殿過神官們這一夜。去，才戴得上神冠；不去，今年的${leadWord(p)}就得換人。</p>
      <div class="h-opts"><button ${goAttr}>赴約<span>三位異性神官一同相待・可能有孕</span></button><button ${noAttr}>不去<span>今年的${leadWord(p)}換人</span></button></div>`);
  }
  function firstNight(kind, p, nextAttr) {
    const t = T(), crew = nightCrew(p); if (!crew.length) return box(`<p class="h-p">社廟今夜沒有人。</p><div class="h-opts">${nextAttr}</div>`);
    p.s2night = Y(); p.s2nightWith = crew.map(o => o.id);
    let out, gain, title;
    if (crew.length === 1) {
      const o = crew[0];
      out = drawTxt(o.gender !== p.gender ? "n1_one_異" : p.gender === "女" ? "n1_one_同女" : "n1_one_同男")(p, o);
      const r = intimate(p, o, kind); const h = hitLine(r, p, o); if (h) out.push(h);
      relAdd(p, o, 8); gain = 3; title = `社廟後殿・${o.name}`;
      diary(p, `${Y()} 年${kind}，被選為${leadWord(p)}的那夜，赴${o.name}的夜帖。`); diary(o, `${Y()} 年${kind}，送夜帖給今年的${leadWord(p)}${p.name}。`);
      out.push(`${p.name}風月 +${gain}、與${o.name}交情 +8。七日之會結束後，${o.name}還會再送一次夜帖，那一夜才看體能。`);
    } else {
      const [a, b, c] = crew, virgin = firstTime(p);
      out = drawTxt(`${virgin ? "n1_first_" : "n1_again_"}${p.gender === "女" ? "女" : "男"}`)(p, a, b, c);
      crew.forEach(o => { const r = intimate(p, o, kind); const h = hitLine(r, p, o); if (h) out.push(h); relAdd(p, o, 8); });
      gain = virgin ? 3 : 4; title = virgin ? "初夜・社廟後殿" : "社廟後殿";
      diary(p, `${Y()} 年${kind}，被選為${leadWord(p)}的那夜，赴神官夜帖，與${a.name}、${b.name}、${c.name}在社廟後殿過了一夜${virgin ? "（初夜）" : ""}。`);
      crew.forEach(o => diary(o, `${Y()} 年${kind}，與今年的${leadWord(p)}${p.name}在後殿過夜帖。`));
      out.push(`${p.name}風月 +${gain}、與三位神官交情各 +8。七日之會結束後，神官們還會再送一次夜帖，那一夜才看體能。`);
    }
    p.s2off = true; p.love = clamp(t.love(p) + gain);
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">星曆 ${Y()} 年・${esc(kind)}・夜帖</div><h3>${esc(title)}</h3><div class="h-res">${out.filter(Boolean).map(x => `<p class="h-night">${esc(x)}</p>`).join("")}</div><div class="h-opts">${nextAttr}</div>`);
  }
  // 七日之會結束：第二張夜帖。同一批人相待，這一夜看體能，70 以上（且有空缺）入社廟見習
  const crew2 = p => (p.s2nightWith || []).map(P).filter(o => o && !o.deceased && isShrineFolk(o));
  function needNight2(p) { return p && adultOn() && p.s2night === Y() && crew2(p).length && !isShrineFolk(p); }
  function night2Offer(p) {
    if (!p || !needNight2(p)) return "";
    S().night2 = (S().night2 || []).filter(x => x !== p.id).concat(p.id); try { saveState(); } catch (e) {}
    const c = crew2(p);
    return `<p class="hint">七日之會散場的那天夜裡，${c.length === 1 ? esc(c[0].name) : "神官們"}又送來一張夜帖給${esc(p.name)}：「今夜三更，社廟後殿。」</p><button data-s2-night2="${p.id}">看第二張夜帖</button>`;
  }
  function night2Scene(pid) {
    const p = P(pid), t = T(); S().night2 = (S().night2 || []).filter(x => x !== Number(pid));
    const crew = p ? crew2(p) : [];
    if (!p || !t || !crew.length || !adultOn()) return say("社廟今夜沒有人。");
    const one = crew.length === 1, a = crew[0], ph = physOf(p), tag = p.gender === "女" ? "春社" : "秋社";
    const names = one ? a.name : `${crew.map(o => o.name).join("、")}三位神官`;
    flow("第二張夜帖", `${p.name}・${pastOf(p)}`, [`七日的鼓聲才停，${names}又送來夜帖。`, `社廟的人說，頭一夜是讓社神認人，這一夜才是試${HE(p)}：撐得到天亮的，社廟就留下。`], [
      ["赴約", () => {
        const pass = ph >= 70, g = one ? `n2_one_${pass ? "pass" : "fail"}_${a.gender === p.gender ? "同" : "異"}` : `n2_three_${pass ? "pass" : "fail"}`;
        const out = one ? drawTxt(g)(p, a) : drawTxt(g)(p, crew[0], crew[1], crew[2]);
        crew.forEach(o => { const r = intimate(p, o, tag); const h = hitLine(r, p, o); if (h) out.push(h); relAdd(p, o, 6); });
        const pos = appPos(), full = !pos || apprentices().length >= pos.quota;
        if (ph >= 70 && !full) {
          appoint(p); p.love = clamp(t.love(p) + 8); const L = []; bumpFam(p, "prestige", 1, L, "入社廟見習"); diary(p, `第二張夜帖撐到了天亮，入社廟為見習神官。`);
          const c = (S().cere || []).find(x => x.id === p.id);
          out.push(`${p.name}風月 +8（體能 ${ph}，撐住了，成為見習神官）${c ? `；${c.date}${c.name}${c.act}那天行見習儀式，由兩位神官長當眾宣布` : ""}`, ...L);
        } else if (ph >= 70) {
          p.love = clamp(t.love(p) + 6); diary(p, `第二張夜帖撐到了天亮，可見習神官的名額已滿。`);
          out.push(`${p.name}風月 +6（體能 ${ph}，撐住了，但見習神官沒有空缺；日後的社祭結束時，若有空缺，仍可能收到神官長的邀請帖）`);
        } else {
          p.love = clamp(t.love(p) + 4); diary(p, `第二張夜帖沒能撐到天亮。`);
          out.push(`${p.name}風月 +4（體能 ${ph}，不到 70，沒能撐住；日後的社祭結束時，仍可能收到神官長的邀請帖）`);
        }
        return out;
      }],
      ["不去", () => { diary(p, `沒有赴第二張夜帖。`); return [`${p.name}把夜帖收進了匣子裡，沒有去。社廟那邊也沒再派人來問。`]; }]
    ]);
  }
  // ---------- 見習儀式：神女入社廟的在二月十二花朝節踏青，神子在九月初九重陽節登高；兩位神官長當眾宣布 ----------
  const CERE = { 女: { name: "花朝", date: "二月十二", day: 41, act: "踏青" }, 男: { name: "重陽", date: "九月初九", day: 248, act: "登高" } };
  function scheduleCere(p) {
    const s2 = S(); s2.cere = (s2.cere || []).filter(x => x.id !== p.id);
    const c = CERE[p.gender === "男" ? "男" : "女"], h = state.harem || {}, today = h.year === Y() ? (h.day || 0) : 0;
    s2.cere.push({ id: p.id, y: today <= c.day ? Y() : Y() + 1, day: c.day, name: c.name, date: c.date, act: c.act });
  }
  // 今天（或已經過了）該舉行的見習儀式
  function cereDue() {
    const h = state.harem || {}; if (!h.year) return null;
    return (S().cere || []).find(x => { const p = P(x.id); return p && !p.deceased && apprentices().includes(p) && (h.year > x.y || (h.year === x.y && (h.day || 0) >= x.day)); }) || null;
  }
  // 像節日一樣主動跳出：見習儀式那天到了，關掉任何一個視窗時跳出提示（每一場只提示一次）
  function cerePrompt() {
    const x = cereDue(); if (!x || x.prompted) return "";
    const p = P(x.id); if (!p) return "";
    x.prompted = true; try { saveState(); } catch (e) {}
    return `<div class="h-k">星曆 ${Y()} 年・${esc(x.date)}・${esc(x.name)}</div><h3>今天是${esc(x.name)}節</h3>
      <p class="h-p">社廟一早就派人來說：今天要為新的見習神官${esc(p.name)}行見習儀式，${x.name === "花朝" ? "隨社廟出城踏青" : "隨社廟登高"}，再由兩位神官長當眾宣布。</p>
      <div class="h-opts"><button data-s2-cere>舉行見習儀式<span>${esc(x.date)}${esc(x.name)}${esc(x.act)}</span></button><button data-close-game class="g-sub">稍後再說<span>之後可在後宮的節日列或神社頁舉行</span></button></div>`;
  }
  function ceremony() {
    const x = cereDue(); if (!x) return;
    const p = P(x.id), t = T(); S().cere = S().cere.filter(y => y !== x);
    const chiefs = t ? t.officials().filter(o => o.title === "神官長").map(o => o.p) : [];
    const [c1, c2] = chiefs, both = chiefs.length >= 2;
    const spring = x.name === "花朝";
    const L = drawTxt(spring ? "cere_花朝" : "cere_重陽")(p, c1, c2);
    const L2 = []; p.arts = clamp(t.arts(p) + 2); chiefs.forEach(c => relAdd(p, c, 4)); bumpFam(p, "prestige", 1, L2, "見習儀式");
    L2.unshift(`${p.name}藝能 +2、與神官長交情各 +4`);
    diary(p, `${Y()} 年${x.name}，行見習神官儀式。`);
    const after = [`<button data-close-game>好</button>`];
    const opts = [["禮成", () => L2]];
    if (adultOn() && both && (age(p) ?? 0) >= 18) {
      const opp = chiefs.find(c => c.gender !== p.gender) || c1, same = chiefs.find(c => c !== opp) || c2;
      opts.unshift([`入夜，隨兩位神官長進靜室`, () => {
        const out = drawTxt(p.gender === "女" ? "cere18_女" : "cere18_男")(p, opp, same);
        const r = intimate(p, opp, "神社教習"); const h = hitLine(r, p, opp); if (h) out.push(h); noteOff(p, same);
        relAdd(p, opp, 8); relAdd(p, same, 8); p.love = clamp(t.love(p) + 5);
        diary(p, `見習儀式那夜，由神官長${opp.name}、${same.name}親自教導。`);
        return [...out, `${p.name}風月 +5、與兩位神官長交情各 +8`, ...L2];
      }]);
      opts[1][0] = "說今日累了，先回房歇下";
      const base = opts[1][1]; opts[1][1] = () => [`${p.name}向兩位神官長行了禮，回自己的廂房歇下了。`, ...base()];
    }
    try { saveState(); } catch (e) {}
    flow(`見習儀式・${x.name}${x.act}`, `${p.name}・見習神官`, L, opts);
  }
  function appoint(p) {
    ensureApprenticePos(); const pos = appPos(); const used = state.persons.flatMap(q => (q.appointments || []).filter(a => a.positionId === pos.id && a.endYear == null).map(a => a.slotIndex));
    let slot = 0; while (used.includes(slot)) slot++;
    (p.appointments = p.appointments || []).push({ positionId: pos.id, slotIndex: slot, startYear: Y(), endYear: null, note: "神官長邀請" });
    if (!/見習神官/.test(p.occupation || "")) p.occupation = (p.occupation ? p.occupation + "・" : "") + "見習神官";
    scheduleCere(p); ensureBios(); try { saveState(); } catch (e) {}
  }
  // 任何劇情裡與神官、見習神官親熱過，都記下來（見習神官的資格）
  function hookIntimate() {
    const h = H(); if (!h || h._s2hook) return; const orig = h.intimate;
    h.intimate = function (w, man, tag) { try { if (w && man) { if (isShrineFolk(man)) w.s2off = true; if (isShrineFolk(w)) man.s2off = true; noteOff(w, man, tag); } } catch (e) {} return orig.apply(this, arguments); };
    h._s2hook = true;
  }
  // ---------- 社廟裡的交情：任兩人之間（學生與神官、同堂的兩個學生、兩位神官），預設 40 ----------
  const rkey = (a, b) => [a.id, b.id].sort((x, y) => x - y).join("__");
  const relOf = (a, b) => { const R = S().rel || {}; const k = rkey(a, b); if (R[k] != null) return R[k]; const old = (a.s2fav || {})[b.id] ?? (b.s2fav || {})[a.id]; return old ?? 40; };
  const relAdd = (a, b, d) => { if (!a || !b || a === b) return 0; const s2 = S(); s2.rel = s2.rel || {}; const v = clamp(relOf(a, b) + d); s2.rel[rkey(a, b)] = v; return v; };
  const favOf = (s, t) => relOf(s, t);
  const setFav = (s, t, d) => relAdd(s, t, d);
  // 名帖用：此人在社廟的交情（對象是神官、見習神官或同堂過的人）
  function relList(p) {
    const R = S().rel || {}, out = [];
    Object.keys(R).forEach(k => { const [a, b] = k.split("__").map(Number); if (a !== p.id && b !== p.id) return; const q = P(a === p.id ? b : a); if (q && !q.deceased) out.push({ q, v: R[k] }); });
    return out.sort((x, y) => y.v - x.v);
  }
  // ---------- 小視窗 ----------
  let flowRun = null;
  function box(html) { const el = document.getElementById("gameBox"); el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; try { window.zongzuLinkNames && window.zongzuLinkNames(el); } catch (e) {} document.getElementById("gameSheet").classList.add("on"); }
  function flow(title, kicker, body, opts, after) {
    flowRun = { opts, title, after };
    box(`<div class="h-k">神社・${esc(kicker)}</div><h3>${esc(title)}</h3>${body.filter(Boolean).map(t => `<p class="h-p">${esc(t)}</p>`).join("")}<div class="h-opts">${opts.map((o, i) => `<button data-s2-fl="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function flowChoose(i) {
    const run = flowRun; if (!run) return; flowRun = null;
    let res = []; try { res = run.opts[i][1]() || []; } catch (e) { console.error(e); }
    if (res && res.flow) return flow(res.flow[0], res.flow[1], res.flow[2], res.flow[3], run.after);
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">神社</div><h3>${esc(run.title)}</h3><div class="h-res">${res.filter(Boolean).map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div><div class="h-opts">${run.after || `<button data-close-game>好</button>`}</div>`);
    try { window.zongzuShrine && window.zongzuShrine.render(); } catch (e) {}
  }

  // ---------- 神社教習：同一時段兩對，一位神官教一位學生 ----------
  // 選兩位學生，各配一位神官、各教一樣（藝能；18禁打開且滿十八歲可選風月）；兩對都選好才開始。
  // 同堂的四個人彼此的交情都會因課堂上的互動而增減。
  let draft = null;
  const canLove = s => adultOn() && (age(s) ?? 0) >= 18;
  const okStudent = p => p && !p.deceased && (age(p) ?? 0) >= 6 && !isBanned(p) && !isShrineFolk(p);
  const todayDone = p => p.s2last != null && p.s2last === abs();
  function openLesson(pid) {
    const s = P(pid), t = T(); if (!s || !t) return;
    if (isBanned(s)) return say("天子與后妃不到社廟學。");
    if (todayDone(s)) return say(`${s.name}今天已經上過課了，明天再來。`);
    if (!draft || !draft.pairs.some(x => x.s === s.id)) draft = { pairs: [{ s: s.id, o: null, k: "art" }, { s: null, o: null, k: "art" }] };
    renderDraft();
  }
  // 曾經上過課的人（最近的在前）；舊存檔沒有紀錄時，依最後上課的日子推回來
  function lessonHist() {
    const s2 = S(); if (!s2.lessonHist) s2.lessonHist = state.persons.filter(p => p.s2last != null).sort((a, b) => b.s2last - a.s2last).map(p => p.id).slice(0, 40);
    return s2.lessonHist;
  }
  function noteHist(p) { const L = lessonHist().filter(x => x !== p.id); L.unshift(p.id); S().lessonHist = L.slice(0, 40); }
  function renderDraft() {
    const t = T(), H0 = lessonHist(), rank = p => { const i = H0.indexOf(p.id); return i < 0 ? 999 : i; };
    const pool = state.persons.filter(p => okStudent(p) && !todayDone(p) && !draft.pairs.some(x => x.s === p.id)).sort((a, b) => rank(a) - rank(b) || famLabel(a).localeCompare(famLabel(b)) || (a.birthYear || 0) - (b.birthYear || 0));
    const curS = P(draft.pairs[0].s);
    // 神官：跟這位學生交情高的（上過課的）排前面
    const offsFor = s => t.officials().slice().sort((a, b) => s ? relOf(s, b.p) - relOf(s, a.p) : 0);
    const picker = () => { const rec = pool.filter(p => rank(p) < 999);
      const row = p => `<button class="s2-cand${rank(p) < 999 ? " rec" : ""}" data-s2-stu2="${p.id}" data-q="${esc(p.name + famLabel(p))}"><b>${esc(p.name)}</b><span>${esc(famLabel(p))}・${age(p)}歲${rank(p) < 999 ? "・上過課" : ""}${curS ? `・與${esc(curS.name)}交情 ${relOf(curS, p)}` : ""}</span></button>`;
      return `<div class="s2-find"><input type="search" class="s2-q" data-s2-q placeholder="輸入名字或家族（共 ${pool.length} 人）" autocomplete="off"><p class="hint s2-qh">${rec.length ? `上過課的 ${rec.length} 人排在最前面。` : "還沒有人上過課。"}</p><div class="s2-cands">${pool.map(row).join("")}</div></div>`; };
    const pairHtml = (x, i) => { const s = P(x.s);
      const head = s ? `<b>${esc(s.name)}</b>・${age(s)}歲・藝能 ${t.arts(s)}${canLove(s) ? `・風月 ${t.love(s)}` : ""}${i === 1 ? ` <button class="g-sub" data-s2-stu="clear">換人</button>` : ""}`
        : `選第二位學生${picker()}`;
      return `<div class="s2-pair"><div class="s2-ph">第 ${i + 1} 對　${head}</div>
        ${s ? `<div class="s2-offs">${offsFor(s).map(o => { const taken = draft.pairs.some((y, j) => j !== i && y.o === o.p.id), on = x.o === o.p.id;
          return `<div class="s2-off${on ? " on" : ""}${taken ? " off" : ""}"><div><b>${esc(o.p.name)}</b><span>${esc(o.title)}・擅長${esc(bio(o.p).spec.name)}・藝能 ${t.arts(o.p)}${canLove(s) ? `・風月 ${t.love(o.p)}` : ""}</span><span>與${esc(s.name)}交情 ${relOf(s, o.p)}${canLove(s) ? (relOf(s, o.p) >= 65 && T().love(s) >= 55 ? "・<b class=\"s2-ready\">課後可能留人</b>" : `・離留人還差：${[relOf(s, o.p) < 65 ? `交情 ${65 - relOf(s, o.p)}` : "", T().love(s) < 55 ? `風月 ${55 - T().love(s)}` : ""].filter(Boolean).join("、")}`) : ""}</span></div>
            <span class="s2-btns">${taken ? `<em>另一對</em>` : `<button data-s2-pick="${i}:${o.p.id}:art" class="${on && x.k === "art" ? "on" : ""}">教藝能</button>${canLove(s) ? `<button data-s2-pick="${i}:${o.p.id}:love" class="${on && x.k === "love" ? "on" : ""}">教風月</button>` : ""}`}</span></div>`; }).join("")}</div>` : ""}</div>`; };
    const ready = draft.pairs.every(x => x.s && x.o);
    const [a, b] = draft.pairs.map(x => P(x.s));
    box(`<div class="h-k">神社教習</div><h3>一個時段，兩對一對一</h3>
      <p class="h-p">社廟同一時段有兩位神官在同一間偏殿教課，一位神官帶一位學生。兩對都選好才開始；每位學生家族財帛 −1，過一天，每人一天一課。同堂的四個人，彼此的交情都會隨課堂上的互動增減。</p>
      ${draft.pairs.map(pairHtml).join("")}
      ${a && b ? `<p class="hint">${esc(a.name)}與${esc(b.name)}交情 ${relOf(a, b)}${(() => { const o1 = P(draft.pairs[0].o), o2 = P(draft.pairs[1].o); return o1 && o2 ? `・${esc(o1.name)}與${esc(o2.name)}交情 ${relOf(o1, o2)}` : ""; })()}</p>` : ""}
      <div class="h-opts"><button data-s2-go${ready ? "" : " disabled"}>開始教習</button><button data-close-game class="g-sub">先不上了</button></div>`);
  }
  function pickTeacher(i, id, k) { if (!draft) return; const x = draft.pairs[i]; if (x.o === id && x.k === k) x.o = null; else { x.o = id; x.k = k; } renderDraft(); }
  // 課堂上的互動（依兩對所教的內容抽一到兩段）；回傳文字並調整四人之間的交情
  function interplay(s1, o1, k1, s2, o2, k2, fx) {
    const both = k1 === "love" && k2 === "love", mixed = k1 !== k2;
    const ev = [
      () => { relAdd(s1, s2, 5); return `休息時，${s1.name}和${s2.name}湊在一起對了對筆記，越聊越投機。（${s1.name}與${s2.name}交情 +5）`; },
      () => { relAdd(s1, s2, -4); return `${s1.name}學得快，${s2.name}學得慢，${s1.name}笑了一聲，${s2.name}的臉當場就沉了下來。（兩人交情 −4）`; },
      () => { const d = Math.random() < .5 ? 4 : -3; relAdd(o1, o2, d); return d > 0 ? `${o1.name}和${o2.name}隔著屏風一搭一唱，把兩堂課上成了一堂，兩位神官相視一笑。（兩位神官交情 +4）` : `${o1.name}和${o2.name}較起了勁，誰的學生學得好，誰就贏。屏風兩邊的氣氛有點僵。（兩位神官交情 −3）`; },
      () => { relAdd(s1, o2, 4); relAdd(s1, o1, -2); return `${s1.name}的眼神總往屏風那邊飄，飄到了${o2.name}身上。${o1.name}看在眼裡，沒說什麼，手上的力道卻重了些。（${s1.name}與${o2.name}交情 +4、與${o1.name} −2）`; },
      () => { relAdd(s1, o2, 3); relAdd(s2, o1, 3); return `教到一半，兩位神官換了學生，各帶對方的學生走了一遍。${s1.name}和${s2.name}都說，換一位老師，竟學到了不一樣的東西。（交叉交情各 +3）`; }
    ];
    if (mixed) ev.push(() => { relAdd(s1, s2, 3); relAdd(o1, o2, 2); return `一邊教才藝、一邊講風情，兩堂課的聲音隔著屏風混在一起。琴聲停的時候，屏風那邊剛好講到最要緊的一句，四個人都笑了。（同堂交情各 +2 到 +3）`; });
    if (both && canLove(s1) && canLove(s2)) ev.push(() => { relAdd(s1, s2, 7); s1.love = clamp(T().love(s1) + 2); s2.love = clamp(T().love(s2) + 2); return `兩位神官讓${s1.name}和${s2.name}面對面坐著，彼此練習眼神與手勢。練到後來，兩個學生都紅了臉，誰也不敢先移開目光。（兩人交情 +7、風月各 +2）`; });
    const n = Math.random() < .4 ? 2 : 1, out = [];
    for (let i = 0; i < n && ev.length; i++) out.push(ev.splice(Math.floor(Math.random() * ev.length), 1)[0]());
    return out;
  }
  function runLesson() {
    const t = T(); if (!draft || !draft.pairs.every(x => x.s && x.o)) return;
    const [p1, p2] = draft.pairs, s1 = P(p1.s), o1 = P(p1.o), s2 = P(p2.s), o2 = P(p2.o); if (!s1 || !s2 || !o1 || !o2) return;
    const title = o => (t.officials().find(x => x.p === o) || {}).title || "神官";
    const teach = (o, s, k) => k === "art" ? bio(o).spec.art(o, s) : bio(o).spec.love(o, s);
    const L = [`社廟偏殿隔著一道屏風。這一邊，${title(o1)}${o1.name}教${s1.name}；那一邊，${title(o2)}${o2.name}教${s2.name}。`, teach(o1, s1, p1.k), teach(o2, s2, p2.k)];
    const fx = [];
    [[s1, o1, p1.k], [s2, o2, p2.k]].forEach(([s, o, k]) => {
      const bonus = (k === "art" ? t.arts(o) : t.love(o)) >= 85 ? 2 : 0, g = rnd(3, 6) + bonus;
      if (k === "art") s.arts = clamp(t.arts(s) + g); else s.love = clamp(t.love(s) + g);
      const r = relAdd(s, o, rnd(4, 7));
      fx.push(`${s.name}${k === "art" ? "藝能" : "風月"} +${g}・與${o.name}交情 ${r}`);
      bumpFam(s, "wealth", -1, fx);
      s.s2last = abs(); noteHist(s); diary(s, `到社廟跟${o.name}學${k === "art" ? "藝能" : "風月"}，同堂的是${s === s1 ? s2.name : s1.name}。`);
    });
    L.push(...interplay(s1, o1, p1.k, s2, o2, p2.k, fx));
    draft = null;
    try { H() && H().passDay && H().passDay(); } catch (e) {}
    // 18禁：四人同堂（兩對都教風月、兩位學生都滿十八歲、風月與體能都在 70 以上）
    const grown = canLove(s1) && canLove(s2);
    // 四人同堂：四個人的風月都在 70 以上，兩位學生對自己神官的交情都在 65 以上（教什麼都可以），約七成機會
    if (grown && [s1, s2, o1, o2].every(x => t.love(x) >= 70) && relOf(s1, o1) >= 65 && relOf(s2, o2) >= 65 && Math.random() < .7) {
      return flow("四人同堂", "神社教習", [...L, `下了課，${o1.name}和${o2.name}對看了一眼，把屏風收了起來。「今天加一課，」${o1.name}說，「四個人一起。不願意的，現在可以走。」`, fx.join("；")], [
        ["四個人都留下", () => { const out = drawTxt("four")(s1, s2, o1, o2);
          const all = [s1, s2, o1, o2];
          for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { relAdd(all[i], all[j], 6); if (all[i].gender !== all[j].gender) { const h = hitLine(intimate(all[i], all[j]), all[i], all[j]); if (h) out.push(h); } }
          [s1, s2].forEach(s => { s.love = clamp(t.love(s) + 5); });
          out.push(`四人彼此交情各 +6；${s1.name}、${s2.name}風月各 +5`); diary(s1, `在社廟與${o1.name}、${o2.name}、${s2.name}四人同堂。`); diary(s2, `在社廟與${o1.name}、${o2.name}、${s1.name}四人同堂。`); return out; }],
        ["各自留下，一對一", () => single(s1, o1).concat(single(s2, o2))],
        ["各自回家", () => [`${s1.name}和${s2.name}一前一後出了社廟，誰也沒有回頭。走到岔路口，兩人才相視一笑。`]]
      ]);
    }
    // 一對一留人：與自己的神官（不限異性）交情 65 以上、自己的風月 55 以上
    const cand = [[s1, o1, p1.k], [s2, o2, p2.k]].filter(([s, o, k]) => canLove(s) && relOf(s, o) >= 65 && t.love(s) >= 55 && Math.random() < (k === "love" ? .6 : .3)).sort((a, b) => relOf(b[0], b[1]) - relOf(a[0], a[1]))[0];
    if (cand) { const [s, o] = cand, other = s === s1 ? s2 : s1;
      return flow(`${o.name}留${s.name}說話`, "神社教習", [...L, `${other.name}先走了。${o.name}沒有讓${s.name}走：「你學得很好。還有一課，只有一個人的時候才能教。」`, fx.join("；")], [
        ["留下來", () => single(s, o)],
        ["說改日再來", () => { relAdd(s, o, 2); return [`${s.name}低著頭說改日。${o.name}也不勉強，只把一盞燈塞進${HE(s)}手裡：「路黑，慢走。」`]; }]
      ]); }
    // 沒有觸發時，告訴玩家還差多少
    const near = [[s1, o1], [s2, o2]].filter(([s, o]) => canLove(s)).map(([s, o]) => relOf(s, o) >= 65 && t.love(s) >= 55 ? `${s.name}與${o.name}已經夠親近了，這回神官沒有留人（教風月約六成、教藝能約三成機會）。` : `${s.name}與${o.name}：交情 ${relOf(s, o)}／65、${s.name}風月 ${t.love(s)}／55，都到了才可能留人。`);
    fx.push(...near);
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">神社教習</div><h3>${esc(s1.name)}與${esc(s2.name)}的這一課</h3><div class="h-res">${L.map(x => `<p class="h-night">${esc(x)}</p>`).join("")}<p>${esc(fx.join("；"))}</p></div><div class="h-opts"><button data-close-game>好</button></div>`);
    try { window.zongzuShrine && window.zongzuShrine.render(); } catch (e) {}
  }
  function single(s, o) {
    const r = intimate(s, o); relAdd(s, o, 8); s.love = clamp(T().love(s) + 3); diary(s, `在社廟偏殿留宿，與${o.name}。`); diary(o, `留了${s.name}在偏殿。`);
    return [...keepScene(o, s), hitLine(r, s, o), `${s.name}風月 +3・與${o.name}交情 ${relOf(s, o)}`].filter(Boolean);
  }
  // ---------- 春社、秋社的開場式：兩位神官（一男一女）同房開場 ----------
  function ready() { const t = T(); if (!t) return false; const o = t.officials(); return o.some(x => x.p.gender === "男") && o.some(x => x.p.gender === "女"); }
  let openNext = "", lastPair = null;
  function opening(kind, nextAttr) {
    ensureBios(); const t = T(); openNext = nextAttr;
    const offs = t.officials(), M = offs.filter(x => x.p.gender === "男"), W = offs.filter(x => x.p.gender === "女");
    box(`<div class="h-k">星曆 ${Y()} 年・${esc(kind)}・開場式</div><h3>神官開場</h3>
      <p class="h-p">照社廟的規矩，${esc(kind)}一開場，要由兩位神官在社廟後殿行同房開場式，告訴社神：今年的${kind === "春社" ? "春耕" : "秋收"}，人間的事也一樣興旺。開場式隔著紗帳，帳外有見習神官與待嫁、待娶的年輕人看著燭影。</p>
      <p class="h-p">這一回，由哪兩位神官主持？</p>
      <div class="h-opts">${M.flatMap(m => W.map(w => `<button data-s2-open="${m.p.id}:${w.p.id}">${esc(m.p.name)}（${esc(m.title)}・${esc(bio(m.p).spec.name)}・${esc(bio(m.p).style.name)}）× ${esc(w.p.name)}（${esc(w.title)}・${esc(bio(w.p).spec.name)}・${esc(bio(w.p).style.name)}）<span>風月 ${t.love(m.p)} / ${t.love(w.p)}・體能 ${physOf(m.p)} / ${physOf(w.p)}</span></button>`)).join("")}</div>`);
    openKind = kind;
  }
  let openKind = "春社";
  function openScene(mid, wid) {
    const m = P(mid), w = P(wid), t = T(); if (!m || !w) return;
    lastPair = [m.id, w.id];
    const lm = t.love(m), lw = t.love(w), pm = physOf(m), pw = physOf(w);
    // 依兩人的風月與體能挑一組，整段抽一段
    let g = "open_base", hi = m, lo = w;
    if (lm >= 80 && lw >= 80) g = "open_love";
    else if (Math.min(lm, lw) < 55) { g = "open_gap"; [hi, lo] = lm >= lw ? [m, w] : [w, m]; }
    else if (pm >= 70 && pw >= 70) g = "open_phyhi";
    else if (Math.min(pm, pw) < 40) { g = "open_phylo"; [hi, lo] = pm >= pw ? [m, w] : [w, m]; }
    const pool = (((window.ZONGZU_STXT || {}).fest) || {})[g] || [];
    const s2 = S(); s2.txt = s2.txt || {}; const k = "fest." + g; let seen = s2.txt[k] || []; let free = pool.map((_, i) => i).filter(i => !seen.includes(i)); if (!free.length) { seen = []; free = pool.map((_, i) => i); }
    const pi = free[Math.floor(Math.random() * free.length)]; seen.push(pi); s2.txt[k] = seen;
    const L = pool[pi] ? pool[pi]({ Mn: m.name, Wn: w.name, kind: openKind, Hn: hi.name, Ln2: lo.name }) : [];
    const r = intimate(w, m, openKind); const h = hitLine(r, w, m); if (h) L.push(h);
    diary(m, `${Y()} 年${openKind}，與${w.name}主持開場式。`); diary(w, `${Y()} 年${openKind}，與${m.name}主持開場式。`);
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">星曆 ${Y()} 年・${esc(openKind)}・開場式</div><h3>${esc(m.name)} × ${esc(w.name)}</h3><div class="h-res">${L.map(x => `<p class="h-night">${esc(x)}</p>`).join("")}</div><div class="h-opts">${openNext}</div>`);
  }

  // ---------- 祭禮之夜：神官在帳外解說，見習神官在旁紀錄 ----------
  function lecture(kind, lead, partner, nextAttr) {
    ensureBios(); const t = T(); const offs = t.officials();
    const sp = offs.find(o => o.title === "神官長" && o.p.gender !== lead.gender) || offs[0];
    const ap = apprentices().filter(p => p !== lead && p !== partner && (age(p) ?? 0) >= 18);
    const a = ap.length ? pick(ap) : null;
    const body = [`紗帳外，${sp.title}${sp.p.name}替守香的年輕人解說：社祭的同帳為什麼要點七重紗、為什麼燭火不能熄、帳裡的人要怎樣體貼彼此。${bio(sp.p).spec.name}出身的${HE(sp.p)}，講起來總帶著幾分${bio(sp.p).spec.name}的味道。`];
    if (!a) { box(`<div class="h-k">星曆 ${Y()} 年・${esc(kind)}・神官解說</div><h3>帳外</h3>${body.map(x => `<p class="h-p">${esc(x)}</p>`).join("")}<p class="hint">社廟還沒有見習神官。曾為神女、神子或入過帳的人，祭典結束時有機會被神官長邀請。</p><div class="h-opts">${nextAttr}</div>`); return; }
    body.push(`見習神官${a.name}跪坐在一旁，捧著簿子一筆一筆地記。`);
    const ev = pick(["demo", "shy", "ask"]);
    // 示範的兩位：開場式那一對（不含正在解說的神官）；否則另挑一男一女
    const pair = (() => { const M = offs.filter(o => o.p.gender === "男" && o.p !== sp.p), W = offs.filter(o => o.p.gender === "女" && o.p !== sp.p); const lp = lastPair && [P(lastPair[0]), P(lastPair[1])]; return lp && lp[0] && lp[1] && !lp.includes(sp.p) ? lp : M.length && W.length ? [pick(M).p, pick(W).p] : null; })();
    const opts = [];
    if (ev === "demo" && pair) {
      body.push(`有個年輕人大著膽子問：帳裡說的「體貼」，到底是怎麼個體貼法？${sp.p.name}想了想，看向${pair[0].name}和${pair[1].name}。`);
      opts.push(["請兩位神官現場示範", () => { const r = intimate(pair[1], pair[0], kind); a.love = clamp(T().love(a) + 3); return [...drawTxt("lec_demo")(sp.p, pair[0], pair[1], a), hitLine(r, pair[1], pair[0]), `見習神官${a.name}風月 +3`].filter(Boolean); }]);
      opts.push(["神官長說：這要你們自己去學", () => [`${sp.p.name}笑了笑，說示範不得，體貼這種事，要自己去學。年輕人們一陣哄笑，臉卻都紅了。`]]);
    } else if (ev === "shy") {
      body.push(`帳裡的動靜越來越大，${a.name}的臉越來越紅，記到後來，筆都拿不穩了，啪地一聲掉在了地上。`);
      opts.push([`${sp.p.name}替${HE(a)}解圍`, () => { setFav(a, sp.p, 6); return [`${sp.p.name}彎腰撿起筆，塞回${a.name}手裡，低聲說：「頭一回都這樣。記不下來的，回頭我再講給你聽。」`, `${a.name}與${sp.p.name}好感 ${favOf(a, sp.p)}`]; }]);
      opts.push(["讓她咬著牙繼續記", () => { a.love = clamp(T().love(a) + 2); return [`${a.name}撿起筆，咬著唇，一個字一個字地往下記。那一頁的字，歪得連${HE(a)}自己都認不出來。`, `${a.name}風月 +2`]; }]);
    } else {
      const ch = offs.find(o => o.title === "神官長" && o.p.gender !== a.gender) || sp;
      body.push(`那一夜看下來，${a.name}整個人都是燙的。祭禮結束以後，${HE(a)}在神官長${ch.p.name}的門外站了很久，終於敲了門。`);
      opts.push([`${ch.p.name}讓${HE(a)}進來`, () => { const r = intimate(a, ch.p, kind); setFav(a, ch.p, 10); a.love = clamp(T().love(a) + 4); diary(a, `${kind}那夜，去找了神官長${ch.p.name}。`);
        return [...drawTxt("lec_ask_go")(ch.p, a), hitLine(r, a, ch.p), `${a.name}風月 +4・與${ch.p.name}好感 ${favOf(a, ch.p)}`].filter(Boolean); }]);
      opts.push([`${ch.p.name}先教${HE(a)}調息靜心`, () => { const r = intimate(a, ch.p, kind); relAdd(a, ch.p, 8); a.love = clamp(T().love(a) + 3); diary(a, `${kind}那夜，去找了神官長${ch.p.name}。`);
        return [...drawTxt("lec_ask_calm")(ch.p, a), hitLine(r, a, ch.p), `${a.name}風月 +3・與${ch.p.name}好感 ${favOf(a, ch.p)}`].filter(Boolean); }]);
    }
    flow(`${kind}・神官解說`, `${kind}之夜`, body, opts, nextAttr);
  }

  // ---------- 與神官私會：社廟交情 60 以上才行（名帖上的按鈕不到 60 是灰的） ----------
  const TRYST_REL = 60;
  const canTryst = (s, o) => adultOn() && s && o && s !== o && (age(s) ?? 0) >= 18 && (age(o) ?? 0) >= 18 && !isBanned(s) && relOf(s, o) >= TRYST_REL;
  // 私會的後話：撞見、被神官長發現、送護身符（寫在段落裡，這裡只改交情）
  const TRYST_FX = {
    seen: (s, o) => { const ap = apprentices().find(p => p !== s && p !== o); if (!ap) return null; relAdd(ap, o, -3); relAdd(ap, s, 2); return `撞見的是見習神官${ap.name}（${ap.name}與${o.name}交情 −3）`; },
    chief: (s, o) => { const t = T(); const ch = t && t.officials().find(x => x.title === "神官長" && x.p !== o); if (!ch) return null; relAdd(ch.p, o, -4); return `神官長${ch.p.name}與${o.name}交情 −4`; },
    charm: (s, o) => { relAdd(s, o, 3); return `${s.name}收下護身符，交情再 +3`; }
  };
  function officialTryst(sid, oid) {
    const s = P(sid), o = P(oid); if (!s || !o) return;
    if (!canTryst(s, o)) return say(`與${o.name}的社廟交情要到 ${TRYST_REL}（現在 ${relOf(s, o)}）才能私會。`);
    if (s.s2tryst === abs()) return say(`${s.name}今天已經去過社廟了。`);
    s.s2tryst = abs();
    try { document.getElementById("personSheet").classList.remove("on"); } catch (e) {}
    const tx = drawTxt(s.gender === o.gender ? "tryst_同" : "tryst_異"), L = tx.t(s, o);
    const r = intimate(s, o); const h = hitLine(r, s, o); if (h) L.push(h);
    relAdd(s, o, 5); if ((age(s) ?? 0) >= 18) s.love = clamp(T().love(s) + 2);
    const ev = tx.fx && TRYST_FX[tx.fx] ? TRYST_FX[tx.fx](s, o) : null; if (ev) L.push(ev);
    L.push(`${s.name}與${o.name}社廟交情 ${relOf(s, o)}・${s.name}風月 +2`);
    diary(s, `私下到社廟見了${o.name}。`); diary(o, `與${s.name}在社廟私會。`);
    try { H() && H().passDay && H().passDay(); } catch (e) {}
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">神社・私會</div><h3>${esc(s.name)}與${esc(o.name)}</h3><div class="h-res">${L.map(x => `<p class="h-night">${esc(x)}</p>`).join("")}</div><div class="h-opts"><button data-close-game>好</button></div>`);
  }

  // ---------- 神官彼此學習：互教各自的專長；18禁打開時一定進 18禁劇情，內容看兩人交情 ----------


  function mutual(aid, bid) {
    const a = P(aid), b = P(bid), t = T(); if (!a || !b || a === b || !t) return;
    if (a.s2mut === abs() || b.s2mut === abs()) return say("今天已經安排過互學了。");
    a.s2mut = b.s2mut = abs();
    const sa = bio(a).spec, sb = bio(b).spec, rv = relOf(a, b), tier = rv >= 70 ? "high" : rv >= 45 ? "mid" : "low";
    const L = [`${a.name}教${b.name}${sa.name}，${b.name}教${a.name}${sb.name}。`];
    const ga = rnd(2, 4), gb = rnd(2, 4); a.arts = clamp(t.arts(a) + ga); b.arts = clamp(t.arts(b) + gb);
    const fx = [`${a.name}藝能 +${ga}`, `${b.name}藝能 +${gb}`];
    if (adultOn()) {
      L.push(...drawTxt(`mut_${a.gender === b.gender ? "同" : "異"}_${tier}`)(a, b));
      const r = intimate(a, b); const h = hitLine(r, a, b); if (h) L.push(h);
      a.love = clamp(t.love(a) + 2); b.love = clamp(t.love(b) + 2); fx.push("兩人風月各 +2");
      relAdd(a, b, tier === "low" ? 10 : 6); diary(a, `與${b.name}互學，留宿偏殿。`); diary(b, `與${a.name}互學，留宿偏殿。`);
    } else { L.push(`兩人教得認真，學得也認真，一整天下來，各自都多會了一樣本事。`); relAdd(a, b, 4); }
    fx.push(`兩人交情 ${relOf(a, b)}`);
    try { H() && H().passDay && H().passDay(); } catch (e) {}
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">神社・神官互學</div><h3>${esc(a.name)}與${esc(b.name)}</h3><div class="h-res">${L.map(x => `<p class="h-night">${esc(x)}</p>`).join("")}<p>${esc(fx.join("・"))}</p></div><div class="h-opts"><button data-close-game>好</button></div>`);
    try { window.zongzuShrine && window.zongzuShrine.render(); } catch (e) {}
  }

  // ---------- 見習神官求見神官長：一定是 18禁劇情，內容看兩人交情 ----------
  function seekChief(aid, cid) {
    const a = P(aid), c = P(cid); if (!a || !c || !adultOn()) return;
    if (a.s2mut === abs()) return say(`${a.name}今天已經見過神官長了。`);
    a.s2mut = abs();
    const rv = relOf(a, c);
    const L = drawTxt(`seek_${a.gender === c.gender ? "同" : "異"}_${tierOf(rv)}`)(a, c);
    const r = intimate(a, c); const h = hitLine(r, a, c); if (h) L.push(h);
    relAdd(a, c, rv < 45 ? 10 : 6); a.love = clamp(T().love(a) + 4);
    L.push(`${a.name}風月 +4・與${c.name}交情 ${relOf(a, c)}`);
    diary(a, `去找了神官長${c.name}。`);
    try { H() && H().passDay && H().passDay(); } catch (e) {}
    try { saveState(); } catch (e) {}
    box(`<div class="h-k">神社・見習神官</div><h3>${esc(a.name)}求見${esc(c.name)}</h3><div class="h-res">${L.map(x => `<p class="h-night">${esc(x)}</p>`).join("")}</div><div class="h-opts"><button data-close-game>好</button></div>`);
    try { window.zongzuShrine && window.zongzuShrine.render(); } catch (e) {}
  }
  // ---------- 點擊 ----------
  document.addEventListener("click", e => {
    const f = e.target.closest("[data-s2-fl]"); if (f && flowRun) return flowChoose(Number(f.dataset.s2Fl));
    const pk = e.target.closest("[data-s2-pick]"); if (pk) { const [i, id, k] = pk.dataset.s2Pick.split(":"); return pickTeacher(Number(i), Number(id), k); }
    if (e.target.closest("[data-s2-go]")) return runLesson();
    const st2 = e.target.closest("[data-s2-stu2]"); if (st2 && draft) { draft.pairs[1] = { s: Number(st2.dataset.s2Stu2), o: null, k: "art" }; return renderDraft(); }
    const cl = e.target.closest('[data-s2-stu="clear"]'); if (cl && draft) { draft.pairs[1] = { s: null, o: null, k: "art" }; return renderDraft(); }
    const ls = e.target.closest("[data-s2-lesson]"); if (ls) { draft = null; return openLesson(Number(ls.dataset.s2Lesson)); }
    const iv = e.target.closest("[data-s2-inv]"); if (iv) return inviteScene(Number(iv.dataset.s2Inv));
    const nt = e.target.closest("[data-s2-night]"); if (nt) return nightScene(Number(nt.dataset.s2Night));
    const n2 = e.target.closest("[data-s2-night2]"); if (n2) return night2Scene(Number(n2.dataset.s2Night2));
    const tr = e.target.closest("[data-s2-tryst]"); if (tr && !tr.disabled) { e.preventDefault(); const [a, b] = tr.dataset.s2Tryst.split(":").map(Number); return officialTryst(a, b); }
    const mu = e.target.closest("[data-s2-mut]"); if (mu) { const a = document.getElementById("s2MutA"), b = document.getElementById("s2MutB"); if (a && b && a.value && b.value && a.value !== b.value) return mutual(Number(a.value), Number(b.value)); return say("請選兩位不同的神官。"); }
    const sk = e.target.closest("[data-s2-seek]"); if (sk) { const [a, c] = sk.dataset.s2Seek.split(":").map(Number); return seekChief(a, c); }
    if (e.target.closest("[data-s2-cere]")) return ceremony();
    const op = e.target.closest("[data-s2-open]"); if (op) { const [m, w] = op.dataset.s2Open.split(":").map(Number); return openScene(m, w); }
  });
  // 名字篩選：只隱藏不符合的人，不重畫整個視窗（中文輸入法組字時也不會被打斷）
  const qFilter = el => { const q = el.value.trim(), box = el.closest(".s2-find"); if (!box) return; let n = 0; box.querySelectorAll(".s2-cand").forEach(b => { const ok = !q || (b.dataset.q || "").includes(q); b.hidden = !ok; if (ok) n++; }); const h = box.querySelector(".s2-qh"); if (h && q) h.textContent = n ? `符合「${q}」的有 ${n} 人。` : `找不到「${q}」。`; };
  document.addEventListener("input", e => { if (e.target.matches && e.target.matches("[data-s2-q]") && !e.isComposing) qFilter(e.target); });
  document.addEventListener("compositionend", e => { if (e.target.matches && e.target.matches("[data-s2-q]")) qFilter(e.target); });
  document.addEventListener("change", e => { const sel = e.target.closest('select[data-s2-stu="pick"]'); if (sel && draft && sel.value) { const p = P(sel.value); if (p && !todayDone(p)) { draft.pairs[1] = { s: p.id, o: null, k: "art" }; renderDraft(); } } });
  // 舊存檔修正：以前神官可能被抽為祭祀者或上場比試，祭典裡跟神官同帳的人被誤記成「與神官有過肌膚之親」。
  // 依太醫院紀錄重算：只算社祭（春社、秋社）以外、跟神官或見習神官的同房。
  function fixS2off() {
    const s2 = S(); if (s2.offFix2) return; s2.offFix2 = true;
    const h = state.harem || {}, W = h.bedWith || {}, Tg = h.bedTag || {};
    const real = new Set();
    Object.keys(W).forEach(wid => Object.entries(W[wid] || {}).forEach(([d, mid]) => { const tag = (Tg[wid] || {})[d]; if (tag === "春社" || tag === "秋社") return; const w = P(wid), m = P(mid); if (!w || !m) return; if (isShrineFolk(m)) real.add(w.id); if (isShrineFolk(w)) real.add(m.id); }));
    state.persons.forEach(p => { if (p.s2off && !real.has(p.id) && !isShrineFolk(p)) delete p.s2off; else if (real.has(p.id)) p.s2off = true; });
    try { saveState(); } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => { try { ensureApprenticePos(); ensureBios(); hookIntimate(); fixS2off(); } catch (e) { console.warn(e); } }, 900));
  window.zongzuShrine2 = { relAdd, isOfficial, officialTryst, canTryst, TRYST_REL, mutual, lessonHist, ceremony, cereDue, cerePrompt, cerePending: () => (S().cere || []).slice(), oldFlame, sameLines, seekChief, bio, bioLine, ensureBios, apprentices, invite, inviteScene, nightScene, openLesson, relOf, relList, isShrineFolk, opening, lecture, ready, favOf, qualifies, eligible, pendingInvites: () => S().invites.map(P).filter(Boolean), pendingNight2: () => (S().night2 || []).map(P).filter(Boolean), needNight, nightOffer, firstNight, night2Offer, night2Scene, firstTime, SPEC, STYLE };
})();
