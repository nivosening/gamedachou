// harem.js
// 後宮（翻牌子）：選一位主君，每天決定同房對象；受孕、懷胎、生子寫回族譜。
// 只列入滿十八歲的妻妾。進度（好感、日期、懷孕、紀錄）存在主存檔，隨匯出一起帶走。

(function () {
  const HKEY = "zongzu_harem";
  const MONTHS = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];
  const DAYN = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];
  const HAREM_Q = [8, 6, 6, 5, 4, 4, 3, 2, 2, 1];
  const REL_Q = { "婚配": ["正室", 8], "繼室": ["繼室", 8], "平妻": ["平妻", 6], "妾": ["妾室", 3] };
  const SCENES = [
    ["她備了一桌家鄉小菜，說是親手做的。", [["細細品嚐，誇她手巧", 6], ["只嚐一口，問起府中瑣事", 1]]],
    ["她取出棋盤，請對弈一局。", [["認真下完，讓她贏半子", 5], ["下到一半便說乏了", -2]]],
    ["她撫琴一曲，曲終時眼中有淚。", [["問她可是想家", 7], ["只賞了一匹蜀錦", 2]]],
    ["她提起娘家父兄近況，欲言又止。", [["允諾留意她父兄的前程", 6], ["淡淡帶過，不談外事", -3]]],
    ["她說起白日遇見另一位姐妹，語帶委屈。", [["柔聲安撫她", 4], ["說內宅之事交正室處置", -1]]],
    ["窗外落雪，她請一同賞雪煮茶。", [["披上大氅陪她賞雪", 6], ["嫌冷，早早歇下", -2]]],
    ["她新學了一支舞，問可願一觀。", [["看完賜她一支金步搖", 7], ["說明日事忙，改日再看", -3]]],
    ["她拿出一幅自己畫的小像。", [["命人裱好掛在書房", 8], ["笑說畫得不太像", -4]]],
    ["她問今日可有煩心事。", [["與她說了幾句真心話", 6], ["說婦人不必過問", -2]]],
    ["她說份例不夠用，想添些炭火。", [["吩咐管事加倍送去", 5], ["讓她去找正室", -2]]],
    ["她在燈下替你縫補一件舊袍。", [["說這件就留著穿她補的", 6], ["說讓針線房做件新的便是", -1]]],
    ["她點了新調的香，問喜不喜歡。", [["說這香讓人心靜，叫她多調些", 5], ["嫌味道太濃", -3]]],
    ["她說今日讀到一句詩，想問是什麼意思。", [["與她細細講解，講到夜深", 7], ["說女子不必讀這些", -4]]],
    ["她早早備好熱水與醒酒湯，等了一晚。", [["誇她細心，喝完才歇下", 5], ["一口未喝便睡下", -2]]],
    ["她提起自己的生辰快到了。", [["問她想要什麼，記在心上", 6], ["說到時再說", -1]]],
    ["月色很好，她推開窗說想一起看月亮。", [["陪她倚窗看了許久", 6], ["說夜風涼，關上了窗", -1]]],
    ["她說起幼時養過的一隻貓。", [["說明日就給她尋一隻來", 6], ["笑她孩子氣", -1]]],
    ["她拿出白日寫的一頁字，請你指點。", [["握著她的手教她運筆", 7], ["只說還需多練", 0]]],
    ["她似乎有些不舒服，仍強打精神陪坐。", [["叫她早些歇著，命人請大夫來", 6], ["沒有察覺", -3]]],
    ["她問起你小時候的事。", [["說了一段從沒對人說過的往事", 8], ["說陳年舊事沒什麼好提", -2]]],
    ["她拿出一個親手繡的香囊。", [["當場繫在腰間", 7], ["收下擱在一旁", 0]]],
    ["她說起近日府中的流言，說的是另一房。", [["叫她不必理會閒話", 3], ["細問究竟", 1], ["斥她搬弄是非", -4]]],
    ["她剝了一碟新到的果子，一顆顆遞過來。", [["吃完說今年的特別甜", 5], ["說不愛吃甜的", -2]]],
    ["她彈起琵琶，彈到一半弦斷了。", [["說斷弦也是好兆，明日送她新的", 6], ["說掃興，就此作罷", -3]]]
  ];
  const TALKS = [
    ["她說起入府前在家鄉看過的燈會。", [["聽她說完，約好來年同去", 5], ["聽了幾句便走神", -1]]],
    ["她拿出近日抄的經卷，說是為長輩祈福。", [["稱讚她孝心可嘉", 5], ["隨手翻過", 0]]],
    ["她問起近來天氣轉涼，可有添衣。", [["握著她的手說有她記掛便好", 6], ["說下人自會打點", 0]]],
    ["她說起身邊宮人手腳不太乾淨，有些煩心。", [["替她做主，換一批人", 5], ["讓她自己管教", -1]]],
    ["她講了一段聽來的趣聞，笑得前俯後仰。", [["跟著一起笑", 5], ["淡淡一笑", 0]]],
    ["她說近來夜裡總夢見娘家。", [["許她寫信回家，並派人送去", 6], ["說既入府中便該以此為家", -3]]],
    ["她說起最近在看的一本書。", [["問她書裡講了什麼，聽得入神", 5], ["說閒書少看", -2]]],
    ["她說院裡的花開了，想請你去看。", [["隨她去院中走了一圈", 5], ["說改日再去", 0]]],
    ["她說想念母親做的點心。", [["命廚房照她說的做來", 6], ["說府裡廚子做得也不差", 0]]],
    ["她說身邊的丫頭年紀到了，想替她尋個好人家。", [["說由她做主，再添一份嫁妝", 5], ["說下人的事交給管事", -1]]],
    ["她說最近夜裡睡不好。", [["讓大夫開安神的方子", 5], ["說少想些便好", -1]]],
    ["她說起小時候和姊妹放紙鳶。", [["約她開春一起去放", 6], ["說那是小孩子玩的", -2]]],
    ["她問能不能把院子裡的擺設換一換。", [["說一切依她喜歡", 5], ["說不必折騰", -1]]],
    ["她說想學騎馬。", [["說改日親自教她", 6], ["說女子騎馬太危險", -2], ["叫府裡的教頭先教她", 3]]],
    ["她講起娘家近來的一樁喜事。", [["命人備一份賀禮送去", 6], ["點點頭表示知道了", 0]]],
    ["她說前日在佛前許了個願，卻不肯說是什麼。", [["笑說等願望成真再告訴我", 5], ["追問到底", -1]]],
    ["她說想替房裡添一架書。", [["叫人挑最好的書送來", 5], ["說家裡書夠多了", -1]]],
    ["她說起對另一位姐妹的擔心。", [["稱讚她心善，答應去看看", 5], ["說各人自有各人的命", -2]]],
    ["她說起前些日子做的一個夢，夢裡下了很大的雪。", [["陪她猜這夢是什麼兆頭", 5], ["說夢都是反的", 0]]],
    ["她問起近來朝中或外頭可有什麼新鮮事。", [["揀幾件有趣的說給她聽", 5], ["說外頭的事她不必知道", -3]]]
  ];
  const GIFTS = [["珠釵首飾", 3, 5], ["綾羅綢緞", 5, 7], ["珍玩奇珍", 10, 12]]; // 名稱、財帛、好感
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p.birthYear == null ? null : Y() - p.birthYear;
  const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const G = () => window.zongzuGame || {};

  // ---------- 進度 ----------
  function M() {
    // 進度存在主存檔（state.harem），會跟著「匯出存檔」一起帶走；舊版放在 localStorage 的進度第一次讀取時搬進來
    let m = state.harem || null;
    if (!m) { try { m = JSON.parse(localStorage.getItem(HKEY) || "null"); } catch (e) {} if (m) { state.harem = m; try { saveState(); localStorage.removeItem(HKEY); } catch (e) {} } }
    m = m || { lord: null, year: Y(), day: 0, fav: {}, cnt: {}, preg: {}, rest: {}, last: {}, log: [] };
    if (m.year !== Y()) { m.year = Y(); m.day = 0; m.cnt = {}; }
    return m;
  }
  function setM(m) { state.harem = m; try { saveState(); } catch (e) {} try { showDate(); } catch (e) {} }
  // 頂部年份旁顯示今天的日期（以後宮的日曆為準）
  function showDate() {
    const el = document.getElementById("timelineYear"); if (!el) return;
    const m = M(), md = m.day < 360 ? dateOf(abs(m)).split("・")[1] : "歲末";
    el.innerHTML = `星曆 ${state.gameYear} 年<small class="sh-md">${md}</small>`;
  }
  window.zongzuShowDate = () => { try { showDate(); } catch (e) {} };
  const abs = m => m.year * 360 + m.day;
  const dateOf = a => `星曆 ${Math.floor(a / 360)} 年・${MONTHS[Math.floor((a % 360) / 30)]}${DAYN[a % 30]}`;

  // ---------- 主君與妻妾 ----------
  function liveSpouses(p) {
    return (p.spouseRelations || []).filter(r => !r.endYear && r.matchStage !== "已離異" && r.type !== "訂婚" && P(r.id) && !P(r.id).deceased).map(r => ({ r, w: P(r.id) }));
  }
  function lords() {
    const emp = G().emperor ? G().emperor() : null;
    const L = state.persons.filter(p => !p.deceased && p.gender === "男" && (age(p) ?? 0) >= 18 && liveSpouses(p).some(x => (age(x.w) ?? 0) >= 18));
    L.sort((a, b) => (b === emp) - (a === emp) || liveSpouses(b).length - liveSpouses(a).length);
    return L;
  }
  function lordOf(m) {
    const L = lords();
    let l = P(m.lord);
    if (!l || !L.includes(l)) l = L[0] || null;
    return l;
  }
  function rankOf(lord, x) {
    const emp = G().emperor ? G().emperor() : null;
    if (lord === emp && G().consortRank) {
      const r = G().consortRank(x.w);
      if (r < 99) return { label: G().haremPositions()[r].position, q: HAREM_Q[r] ?? 1, order: r };
    }
    const d = REL_Q[x.r.type] || [x.r.type || "侍妾", 3];
    return { label: d[0], q: d[1], order: 20 + Object.keys(REL_Q).indexOf(x.r.type) };
  }
  // 依人物 id 固定的生理週期
  // 週期 26–32 天，依人物 id 固定（原本的算式恆為 26，已修正）
  const cyc = w => 26 + (w.id * 37 + 11) % 7;
  const cday = (w, a) => (a + (w.id * 13)) % cyc(w);
  const fertile = (w, a) => { const ov = cyc(w) - 14, x = cday(w, a); return x >= ov - 2 && x <= ov + 1; };
  const menses = (w, a) => cday(w, a) < 5;
  // 受孕數值：年齡決定體質，宜孕日同房一次的受孕機率 = 體質 ×（22% + 好感 ÷ 4）
  const ageFert = w => { const g = age(w) ?? 30; return g < 18 ? 0 : g < 30 ? 1 : g < 35 ? .85 : g < 40 ? .6 : g < 45 ? .3 : 0; };
  const conceiveRate = (m, w) => Math.round(ageFert(w) * (.22 + favOf(m, w) / 400) * 100);
  const favOf = (m, w) => m.fav[w.id] ?? (40 + (w.id * 11) % 25 + (G().looksOf ? Math.round((G().looksOf(w) - 50) / 5) : 0));
  const monthKey = m => m.year * 12 + Math.floor(m.day / 30);
  const cntOf = (m, w) => (m.cnt[w.id] && m.cnt[w.id][0] === monthKey(m)) ? m.cnt[w.id][1] : 0;

  function status(m, lord, x) {
    const w = x.w, a = abs(m), rk = rankOf(lord, x), pg = m.preg[w.id];
    if (pg && a >= pg.known) return { ok: false, s: `有孕・約${MONTHS[Math.floor(((pg.at + 270) % 360) / 30)]}臨盆`, tag: "有喜", cls: "ok" };
    if ((m.rest[w.id] || 0) > a) return { ok: false, s: "產後調養中" };
    if (!pg && menses(w, a)) return { ok: false, s: "身上不便" };
    if (cntOf(m, w) >= rk.q) return { ok: false, s: `本月已 ${cntOf(m, w)} 次，達${rk.label}之數` };
    return { ok: true, s: `本月 ${cntOf(m, w)}／${rk.q}`, tag: !pg && fertile(w, a) ? "宜孕" : "" };
  }
  function log(m, t) { m.log.unshift([abs(m), t]); m.log = m.log.slice(0, 200); }
  function toast(t) { try { advisorSay(t); } catch (e) {} }

  // ---------- 一天 ----------
  let pending = null;
  const lordFam = lord => lord && state.families.find(f => f.id === lord.familyId);
  const famOfP = w => state.families.find(f => f.id === w.familyId);
  const famName = f => { if (!f) return "母家"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const wealthOf = f => (G().stats && f) ? G().stats(f).wealth : 0;
  function menu(id) {
    const m = M(), lord = lordOf(m); if (!lord) return;
    if (m.day >= 360) return yearEnd();
    const x = liveSpouses(lord).find(v => v.w.id === id); if (!x) return;
    const w = x.w, st = status(m, lord, x), a = abs(m), lf = lordFam(lord), mf = famOfP(w);
    const giftWait = (m.gift && m.gift[w.id] || -99) + 10 - a, homeWait = (m.home && m.home[w.id] || -99) + 30 - a;
    const homeOk = mf && lf && mf.id !== lf.id;
    box(`<div class="h-k">${esc(rankOf(lord, x).label)}・${age(w)}歲・好感 ${favOf(m, w)}</div><h3>${esc(w.name)}</h3>
      <p class="h-p">${G().looksOf ? `容貌 ${G().looksOf(w)}（${esc(G().looksWord(G().looksOf(w)))}）・` : ""}${esc((w.notes || "").slice(0, 60))}</p>
      <div class="h-opts">
        <button data-h-act="bed" data-id="${w.id}"${st.ok ? "" : " disabled"}>同房<span>${st.ok ? esc(st.s) + (st.tag === "宜孕" ? "・宜孕" : "") : esc(st.s)}</span></button>
        <button data-h-act="talk" data-id="${w.id}">談心<span>過一天・不計同房次數</span></button>
        <button data-h-docw="${w.id}">請太醫<span>看受孕數值、月曆與同房紀錄・不過日</span></button>
        ${kidsToVisit(w).map(c => `<button data-h-visit="${c.id}" data-id="${w.id}">探望${esc(c.name)}<span>${age(c)}歲・${(age(c) ?? 99) <= 6 ? "年幼，她會格外歡喜" : "過一天"}</span></button>`).join("")}
        <button data-h-act="gift" data-id="${w.id}"${giftWait > 0 ? " disabled" : ""}>賞賜<span>${giftWait > 0 ? `${giftWait} 天後可再賞` : `動用${esc(famName(lf))}財帛（現有 ${wealthOf(lf)}）`}</span></button>
        ${homeOk ? `<button data-h-act="home" data-id="${w.id}"${homeWait > 0 ? " disabled" : ""}>賞賜母家<span>${homeWait > 0 ? `${homeWait} 天後可再賞` : `財帛 8 送往${esc(famName(mf))}・母家家聲 +2`}</span></button>` : ""}
      </div>`);
  }
  // 她的未婚子女（可探望）
  const kidsToVisit = w => (w.childIds || []).map(P).filter(c => c && !c.deceased && !(c.spouseRelations || []).some(r => !r.endYear && r.type !== "訂婚" && r.matchStage !== "已離異"));
  function visitChild(wId, cId) {
    const m = M(), lord = lordOf(m), w = P(wId), c = P(cId); if (!lord || !w || !c) return;
    if (m.day >= 360) return yearEnd();
    const small = (age(c) ?? 99) <= 6, g = small ? 7 : 3;
    const before = favOf(m, w); m.fav[w.id] = clamp(before + g); m.last[w.id] = abs(m);
    const scene = small ? `${c.name}撲進懷裡，要人抱著不肯下來。${w.name}在一旁看著，眼裡都是笑。` : `${c.name}規規矩矩地請安，說起近日讀的書、學的字。${w.name}在旁添茶，神情欣慰。`;
    log(m, `探望${w.name}所出的${c.name}（好感 +${m.fav[w.id] - before}）`);
    nextDay(m, [scene, `${w.name}好感 ${before} → ${m.fav[w.id]}`]);
  }
  function giftMenu(id) {
    const m = M(), lord = lordOf(m), w = P(id), lf = lordFam(lord);
    box(`<div class="h-k">賞賜</div><h3>賞${esc(w.name)}</h3><p class="h-p">從${esc(famName(lf))}財帛支出，現有 ${wealthOf(lf)}。不必過夜，十天可賞一次。</p>
      <div class="h-opts">${GIFTS.map((g, i) => `<button data-h-gift="${i}" data-id="${id}"${wealthOf(lf) < g[1] ? " disabled" : ""}>${g[0]}<span>財帛 −${g[1]}・好感 +${g[2]}</span></button>`).join("")}</div>`);
  }
  function doGift(id, i) {
    const m = M(), lord = lordOf(m), w = P(id), lf = lordFam(lord), g = GIFTS[i];
    if (wealthOf(lf) < g[1]) return toast("財帛不足。");
    G().bump(lf, "wealth", -g[1]);
    const before = favOf(m, w); m.fav[id] = clamp(before + g[2]);
    m.gift = m.gift || {}; m.gift[id] = abs(m);
    log(m, `賞${w.name}${g[0]}（好感 +${m.fav[id] - before}）`);
    saveState(); setM(m); render(); try { window.zongzuRedraw(); } catch (e) {}
    box(`<div class="h-k">賞賜</div><h3>${esc(w.name)}謝恩</h3><p class="h-p">${esc(g[0])}送到${esc(w.name)}處，她親自來謝恩。好感 ${before} → ${m.fav[id]}。</p><div class="h-opts"><button data-h-close>好</button></div>`);
  }
  function doHome(id) {
    const m = M(), lord = lordOf(m), w = P(id), lf = lordFam(lord), mf = famOfP(w);
    if (!mf || !lf) return;
    if (wealthOf(lf) < 8) return toast("財帛不足。");
    G().bump(lf, "wealth", -8); G().bump(mf, "wealth", 8); G().bump(mf, "prestige", 2);
    const young = (age(w) ?? 0) < 18;
    const before = favOf(m, w); if (!young) m.fav[id] = clamp(before + 6);
    m.home = m.home || {}; m.home[id] = abs(m);
    log(m, `賞賜${w.name}母家${famName(mf)}`);
    recordChronicle({ year: Y(), kind: "event", eventKind: "game", decision: `${lord.name}賞賜${w.name}母家${famName(mf)}`, actors: { person1Id: lord.id, person2Id: w.id } });
    saveState(); setM(m); render(); try { window.zongzuRedraw(); } catch (e) {}
    box(`<div class="h-k">賞賜母家</div><h3>${esc(famName(mf))}受賞</h3><p class="h-p">賞賜送到${esc(famName(mf))}，家中上下感念恩典。${young ? "" : `${esc(w.name)}好感 ${before} → ${m.fav[id]}；`}母家財帛 +8、家聲 +2。</p><div class="h-opts"><button data-h-close>好</button></div>`);
  }
  function summon(id, talk) {
    const m = M(), lord = lordOf(m); if (!lord) return;
    if (m.day >= 360) return yearEnd();
    const x = liveSpouses(lord).find(v => v.w.id === id); if (!x) return;
    const st = status(m, lord, x); if (!talk && !st.ok) return toast(`${x.w.name}：${st.s}`);
    const sc = (talk ? TALKS : SCENES)[Math.floor(Math.random() * (talk ? TALKS : SCENES).length)];
    pending = { id, sc, talk: !!talk };
    if (talk) {
      box(`<div class="h-k">${dateOf(abs(m))}・談心</div><h3>與${esc(x.w.name)}談心</h3>
      <p class="h-p">${esc(lord.name)}到${esc(x.w.name)}處坐了一會兒。${esc(sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
      return;
    }
    box(`<div class="h-k">${dateOf(abs(m))}・${esc(rankOf(lord, x).label)}</div><h3>今夜往${esc(x.w.name)}處</h3>
      <p class="h-p">${esc(lord.name)}到了${esc(x.w.name)}房中。${esc(sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function finish(choice, quiet) {
    const m = M(), lord = lordOf(m), x = liveSpouses(lord).find(v => v.w.id === pending.id), w = x.w;
    const delta = pending.sc[1][choice][1], a = abs(m), lines = [];
    const talk = pending.talk;
    let g = talk ? 2 + delta * 0.5 + (m.preg[w.id] ? 2 : 0) : 3 + delta * 0.6; if (m.last[w.id] === a - 1) g *= .5;
    const before = favOf(m, w); m.fav[w.id] = clamp(before + g);
    if (!talk) m.cnt[w.id] = [monthKey(m), cntOf(m, w) + 1];
    m.last[w.id] = a;
    lines.push(`${w.name}好感 ${before} → ${m.fav[w.id]}`);
    log(m, `${talk ? "與" + w.name + "談心" : "往" + w.name + "處"}（好感 ${m.fav[w.id] - before >= 0 ? "+" : ""}${m.fav[w.id] - before}）`);
    if (!talk) { m.bed = m.bed || {}; (m.bed[w.id] = m.bed[w.id] || []).push(a); m.bed[w.id] = m.bed[w.id].slice(-60); }
    if (!talk && !m.preg[w.id] && Math.random() < ageFert(w) * (fertile(w, a) ? .22 + m.fav[w.id] / 400 : .01)) m.preg[w.id] = { at: a, known: a + 30 };
    // 旁人吃醋：本月明顯被比下去的人
    liveSpouses(lord).forEach(o => { if (o.w.id !== w.id && cntOf(m, w) >= cntOf(m, o.w) + 3 && Math.random() < .3) { m.fav[o.w.id] = clamp(favOf(m, o.w) - 2); if (Math.random() < .4) lines.push(`${o.w.name}聽說了，心中不快`); } });
    pending = null;
    return nextDay(m, lines, quiet);
  }
  function nextDay(m, lines, quiet) {
    const lord = lordOf(m);
    // 冷落
    if (lord) liveSpouses(lord).forEach(x => { const w = x.w, gap = Math.ceil(30 / rankOf(lord, x).q) + 3, since = abs(m) - (m.last[w.id] ?? abs(m) - 1); if (since > gap && (since - gap) % 7 === 1 && !m.preg[w.id]) m.fav[w.id] = clamp(favOf(m, w) - 3); });
    m.day += 1;
    const born = settle(m, lines);
    setM(m); render();
    if (quiet) return born;
    if (m.day >= 360) lines.push("已到歲末。按頂部「過一年」進入新的一年。");
    box(`<div class="h-k">${dateOf(abs(m) - 1)}</div><h3>夜深了</h3><div class="h-res">${lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>${born.map(namer).join("")}<div class="h-opts"><button data-h-close>迎來${m.day < 360 ? esc(dateOf(abs(m)).split("・")[1]) : "歲末"}</button></div>`);
    return born;
  }
  // 診出有孕、臨盆（寫回族譜）
  function settle(m, lines) {
    const a = abs(m), born = [];
    Object.keys(m.preg).forEach(k => {
      const pg = m.preg[k], w = P(k); if (!w || w.deceased) { delete m.preg[k]; return; }
      if (!pg.told && a >= pg.known) { pg.told = true; m.fav[k] = clamp(favOf(m, w) + 5); lines.push(`大夫來報：${w.name}有喜了！`); log(m, `${w.name}診出有孕`); }
      if (a >= pg.at + 270) {
        const lord = (w.spouseRelations || []).map(r => P(r.id)).find(h => h && h.gender === "男" && !h.deceased) || null;
        const b = makeBaby(w, lord);
        delete m.preg[k]; m.rest[k] = a + 40; m.fav[k] = clamp(favOf(m, w) + 12);
        if (b) { lines.push(`${w.name}誕下一位${b.gender === "男" ? (lord && G().emperor && lord === G().emperor() ? "皇子" : "公子") : (lord && G().emperor && lord === G().emperor() ? "公主" : "千金")}！`); log(m, `${w.name}誕下${b.name}`); born.push(b); }
      }
    });
    return born;
  }
  function makeBaby(mom, dad) {
    const fam = dad && dad.familyId ? state.families.find(f => f.id === dad.familyId) : state.families.find(f => f.id === mom.familyId);
    const gender = Math.random() < .5 ? "男" : "女";
    const N = window.zongzuNaming;
    const name = N ? N.makeName(fam ? fam.id : mom.familyId, gender, dad, mom) : (fam ? fam.name : "") + "某";
    const rel = dad ? (dad.spouseRelations || []).find(r => r.id === mom.id) : null;
    const baby = addPerson({
      name, gender,
      role: rel && ["婚配", "正妻", "正室", "繼室", "平妻", "入贅"].includes(rel.type) ? "嫡支子女" : "庶出子女",
      familyId: fam ? fam.id : mom.familyId, occupation: "", residence: (dad && dad.residence) || mom.residence || "",
      ageOrBirthInput: String(Y()), notes: `${mom.name}所出。`
    });
    if (!baby) return null;
    linkParentChild(mom, baby, {}); if (dad) linkParentChild(dad, baby, {});
    normalizeRelations();
    recordChronicle({ year: Y(), kind: "birth", personId: baby.id, name: baby.name, motherId: mom.id, fatherId: dad ? dad.id : null });
    saveState();
    try { if (window.zongzuRedraw) window.zongzuRedraw(); } catch (e) {}
    return baby;
  }
  const namer = b => `<div class="h-name"><label>為${b.gender === "男" ? "他" : "她"}取名<input data-h-name="${b.id}" value="${esc(b.name)}"></label><button data-h-rename="${b.id}">定名</button></div>`;
  function solo() { const m = M(); if (m.day >= 360) return yearEnd(); log(m, "獨宿"); nextDay(m, ["今夜獨宿。"]); }
  function autoTen() {
    let m = M(); const lord = lordOf(m); if (!lord) return;
    const lines = [], born = [];
    for (let i = 0; i < 10 && m.day < 360; i++) {
      m = M();
      const av = liveSpouses(lord).filter(x => (age(x.w) ?? 0) >= 18 && status(m, lord, x).ok);
      if (!av.length) { log(m, "獨宿"); born.push(...nextDay(m, [], true)); continue; }
      av.sort((p, q) => (!!status(m, lord, q).tag - !!status(m, lord, p).tag) || favOf(m, q.w) - favOf(m, p.w));
      const x = av[Math.floor(Math.random() * Math.min(3, av.length))];
      pending = { id: x.w.id, sc: SCENES[Math.floor(Math.random() * SCENES.length)] };
      born.push(...(finish(0, true) || []));
      lines.push(`${dateOf(abs(M()) - 1).split("・")[1]}　往${x.w.name}處`);
    }
    const mm = M();
    const news = mm.log.filter(l => l[0] >= abs(mm) - 10 && /有孕|誕下/.test(l[1])).map(l => l[1]);
    box(`<div class="h-k">一旬過去</div><h3>${esc(dateOf(abs(mm)).split("・")[1])}</h3><div class="h-res">${news.map(n => `<p><b>${esc(n)}</b></p>`).join("")}${lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>${born.map(namer).join("")}<div class="h-opts"><button data-h-close>好</button></div>`);
  }
  function yearEnd() { box(`<h3>已到歲末</h3><p class="h-p">今年的日子已經過完。按頂部「過一年」進入新的一年，懷胎中的妻妾會照常臨盆。</p><div class="h-opts"><button data-h-close>知道了</button></div>`); }

  // ---------- 畫面 ----------
  function render() {
    try { showDate(); } catch (e) {}
    const el = document.getElementById("haremView"); if (!el) return;
    const m = M(), lord = lordOf(m);
    if (!lord) { el.innerHTML = `<p class="hint">族譜中還沒有已婚且年滿十八的男子。</p>`; return; }
    const all = liveSpouses(lord), adults = all.filter(x => (age(x.w) ?? 0) >= 18), minors = all.length - adults.length;
    adults.sort((p, q) => rankOf(lord, p).order - rankOf(lord, q).order || favOf(m, q.w) - favOf(m, p.w));
    const av = adults.filter(x => status(m, lord, x).ok).length;
    el.innerHTML = `
      <div class="h-top">
        <label class="h-lord">主君<select id="hLord">${lords().slice(0, 60).map(l => `<option value="${l.id}"${l.id === lord.id ? " selected" : ""}>${esc(l.name)}（妻妾 ${liveSpouses(l).length}）</option>`).join("")}</select></label>
        <div class="h-date">${m.day < 360 ? esc(dateOf(abs(m))) : `星曆 ${m.year} 年・歲末`}</div>
      </div>
      <p class="h-lead">今夜可同房的有 <b>${av}</b> 位，其餘可以談心或賞賜。標「宜孕」者正值可受孕之期。點牌子選擇要做什麼。${minors ? `<span class="hint">（另有 ${minors} 位未滿十八歲，見下方「年幼妃嬪」。）</span>` : ""}</p>
      <div class="h-cards">${adults.map(x => { const st = status(m, lord, x), w = x.w, f = favOf(m, w);
        return `<button class="h-card${st.ok ? "" : " talkonly"}" data-h-summon="${w.id}">${st.tag ? `<span class="h-tag ${st.cls || ""}">${st.tag}</span>` : ""}<span class="h-rk">${esc(rankOf(lord, x).label)}・${age(w)}歲</span><span class="h-nm">${esc(w.name)}</span><span class="h-fv">好感 ${f}<i><b style="width:${f}%"></b></i></span><span class="h-st">${st.ok ? "" : "僅可談心・"}${esc(st.s)}${(w.childIds || []).length ? `・子女 ${w.childIds.length}` : ""}</span></button>`; }).join("")}</div>
      ${minors ? `<section class="h-young"><div class="g-kicker">年幼妃嬪・${minors} 人</div><p class="hint">未滿十八歲，只能賞賜母家（不影響她本人），滿十八後自動列入上方名單。</p>
        ${all.filter(x => (age(x.w) ?? 0) < 18).map(x => { const w = x.w, mf = famOfP(w), lf = lordFam(lord), wait = (m.home && m.home[w.id] || -99) + 30 - abs(m), ok = mf && lf && mf.id !== lf.id;
          return `<div class="h-yrow"><span><b>${esc(w.name)}</b>　${esc(rankOf(lord, x).label)}・${age(w)}歲・${esc(famName(mf))}</span>${ok ? `<button data-h-act="home" data-id="${w.id}"${wait > 0 ? " disabled" : ""}>${wait > 0 ? wait + " 天後可再賞" : "賞賜母家"}</button>` : ""}</div>`; }).join("")}</section>` : ""}
      <div class="h-row"><button class="h-btn" data-h-solo>今夜獨宿</button><button class="h-btn" data-h-auto>交給管事安排一旬</button><button class="h-btn" data-h-doctor>太醫請脈</button></div>
      <div class="h-log"><div class="g-kicker">起居注</div>${m.log.slice(0, 10).map(l => `<p><b>${esc(dateOf(l[0]).split("・")[1])}</b>${esc(l[1])}</p>`).join("") || `<p class="hint">尚無紀錄。</p>`}</div>
      <p class="hint h-note">依名分每月有同房次數上限；月事、有孕、產後調養期間不能同房，但可以談心。賞賜每人十天一次，賞賜母家每人三十天一次，都從主君家族的財帛支出。連日往同一處，好感增加會減半；冷落太久好感會下降。懷胎約九個月，生下的孩子會寫入族譜。</p>`;
  }

  // ---------- 太醫 ----------
  let docMonth = 0;
  function bedDays(m, w) {
    const set = new Set((m.bed && m.bed[w.id]) || []);
    (m.log || []).forEach(l => { if (l[1].indexOf("往" + w.name + "處") === 0) set.add(l[0]); });
    return [...set].sort((a, b) => a - b);
  }
  function doctorList() {
    const m = M(), lord = lordOf(m); if (!lord) return;
    const xs = liveSpouses(lord).filter(x => (age(x.w) ?? 0) >= 18).sort((p, q) => rankOf(lord, p).order - rankOf(lord, q).order);
    box(`<div class="h-k">太醫院・${esc(dateOf(abs(m)))}</div><h3>太醫請脈</h3><p class="h-p">${esc(lord.name)}的妻妾脈案。點名字看月曆與詳細紀錄。</p>
      <div class="h-doc">${xs.map(x => { const w = x.w, st = status(m, lord, x), pg = m.preg[w.id], a = abs(m);
        const known = pg && a >= pg.known, last = bedDays(m, w).slice(-1)[0];
        const now = known ? `有孕・預產期 ${dateOf(pg.at + 270).split("・")[1]}` : (m.rest[w.id] || 0) > a ? "產後調養" : menses(w, a) ? "月事中" : fertile(w, a) ? "宜孕" : "平日";
        return `<button class="h-docrow" data-h-docw="${w.id}"><b>${esc(w.name)}</b><span>${esc(rankOf(lord, x).label)}・${age(w)}歲</span><span>受孕 ${known ? "—" : conceiveRate(m, w) + "%"}</span><span class="${known ? "ok" : now === "宜孕" ? "r" : ""}">${esc(now)}</span><span>${last != null ? "上次同房 " + esc(dateOf(last).split("・")[1]) : "未曾同房"}</span></button>`; }).join("") || `<p class="hint">沒有年滿十八的妻妾。</p>`}</div>
      <p class="hint">受孕數值：宜孕日同房一次懷上的機率，依年齡體質與好感計算（三十歲前最佳，四十五歲後難以受孕）。有孕一個月後太醫才診得出來。</p>`);
  }
  function doctor(id) {
    const m = M(), lord = lordOf(m), w = P(id); if (!w || !lord) return;
    const x = liveSpouses(lord).find(v => v.w.id === id); if (!x) return;
    const a = abs(m), pg = m.preg[id], known = pg && a >= pg.known, beds = bedDays(m, w), bedSet = new Set(beds);
    const start = a - (a % 30) + docMonth * 30;
    const cells = Array.from({ length: 30 }, (_, i) => { const d = start + i;
      const cls = [fertile(w, d) ? "f" : "", menses(w, d) ? "g" : "", d === a ? "t" : "", known && d === pg.at ? "c" : ""].filter(Boolean).join(" ");
      return `<span class="${cls}">${i + 1}${bedSet.has(d) ? "<i></i>" : ""}</span>`; }).join("");
    const nextFert = (() => { for (let d = a; d < a + 60; d++) if (fertile(w, d) && !(d > a && fertile(w, d - 1))) return d; return null; })();
    const yearBeds = beds.filter(d => Math.floor(d / 360) === m.year);
    box(`<div class="h-k" data-h-docid="${id}">太醫院・脈案</div><h3>${esc(w.name)}</h3>
      <p class="h-p">${esc(rankOf(lord, x).label)}・${age(w)}歲・好感 ${favOf(m, w)}・今年侍寢 ${yearBeds.length} 次・本月 ${cntOf(m, w)}／${rankOf(lord, x).q}</p>
      <div class="h-docstats">
        <div><span>受孕數值</span><b>${known ? "—" : conceiveRate(m, w) + "%"}</b><small>宜孕日同房一次</small></div>
        <div><span>週期</span><b>${cyc(w)} 天</b><small>${nextFert != null && !known ? "下次宜孕 " + esc(dateOf(nextFert).split("・")[1]) : ""}</small></div>
        <div><span>受孕日</span><b>${known ? esc(dateOf(pg.at).split("・")[1]) : "—"}</b><small>${known ? "診出於 " + esc(dateOf(pg.known).split("・")[1]) : pg ? "脈象未明" : "未有孕"}</small></div>
        <div><span>預產期</span><b>${known ? esc(dateOf(pg.at + 270).split("・")[1]) : "—"}</b><small>${known ? "星曆 " + Math.floor((pg.at + 270) / 360) + " 年" : (m.rest[id] || 0) > a ? "產後調養至 " + esc(dateOf(m.rest[id]).split("・")[1]) : ""}</small></div>
      </div>
      <div class="h-calnav"><button data-h-docm="-1">‹ 上月</button><b>${esc(dateOf(start).replace(/初一$/, ""))}</b><button data-h-docm="1">下月 ›</button></div>
      <div class="h-cal">${cells}</div>
      <p class="hint">紅＝可受孕　灰＝身上不便　框＝今日　點＝同房　朱框＝受孕日</p>
      <div class="g-kicker" style="margin-top:12px">同房紀錄</div>
      <p class="h-p">${beds.length ? beds.slice(-12).reverse().map(d => esc(dateOf(d).replace("星曆 ", "").replace(" 年・", "年"))).join("、") + (beds.length > 12 ? `……共 ${beds.length} 次` : "") : "尚無紀錄。"}</p>
      <div class="h-opts"><button data-h-doclist>回脈案列表</button></div>`);
  }

  function box(html) { document.getElementById("gameBox").innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; document.getElementById("gameSheet").classList.add("on"); }
  function closeBox() { document.getElementById("gameSheet").classList.remove("on"); }

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(render, 0);
    const uyv = window.updateYearViews;
    if (uyv) window.updateYearViews = function () { const r = uyv.apply(this, arguments); try { showDate(); } catch (e) {} return r; };
    document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "harem") render(); });
    document.getElementById("haremView").addEventListener("click", e => {
      const s = e.target.closest("[data-h-summon]"); if (s) return menu(Number(s.dataset.hSummon));
      if (e.target.closest("[data-h-solo]")) return solo();
      if (e.target.closest("[data-h-auto]")) return autoTen();
      if (e.target.closest("[data-h-doctor]")) { docMonth = 0; return doctorList(); }
      const ha = e.target.closest("[data-h-act=home]"); if (ha && !ha.disabled) return doHome(Number(ha.dataset.id));
    });
    document.getElementById("haremView").addEventListener("change", e => {
      if (e.target.id === "hLord") { const m = M(); m.lord = Number(e.target.value); setM(m); render(); }
    });
    document.getElementById("gameSheet").addEventListener("click", e => {
      const c = e.target.closest("[data-h-choice]"); if (c && pending) return finish(Number(c.dataset.hChoice));
      const act = e.target.closest("[data-h-act]");
      if (act && !act.disabled) { const id = Number(act.dataset.id), k = act.dataset.hAct;
        if (k === "bed") return summon(id); if (k === "talk") return summon(id, true); if (k === "gift") return giftMenu(id); if (k === "home") return doHome(id); }
      const vs = e.target.closest("[data-h-visit]"); if (vs) return visitChild(Number(vs.dataset.id), Number(vs.dataset.hVisit));
      const gf = e.target.closest("[data-h-gift]"); if (gf && !gf.disabled) return doGift(Number(gf.dataset.id), Number(gf.dataset.hGift));
      if (e.target.closest("[data-h-close]")) return closeBox();
      const dw = e.target.closest("[data-h-docw]"); if (dw) { docMonth = 0; return doctor(Number(dw.dataset.hDocw)); }
      const dm = e.target.closest("[data-h-docm]"); if (dm) { docMonth += Number(dm.dataset.hDocm); const id = Number(document.querySelector("#gameBox [data-h-docid]")?.dataset.hDocid); return doctor(id); }
      if (e.target.closest("[data-h-doclist]")) return doctorList();
      const r = e.target.closest("[data-h-rename]");
      if (r) { const id = Number(r.dataset.hRename), inp = document.querySelector(`[data-h-name="${id}"]`), p = P(id);
        if (p && inp && inp.value.trim()) { p.name = inp.value.trim(); (state.chronicle || []).forEach(c2 => { if (c2.kind === "birth" && c2.personId === id) c2.name = p.name; }); saveState(); try { window.zongzuRedraw(); } catch (err) {} r.textContent = "已定名"; render(); } }
    });
    // 過一年：重新開始計日，跨年的臨盆照算
    const adv = window.advanceYear;
    window.advanceYear = function () {
      const r = adv.apply(this, arguments);
      const m = M(), lines = [];
      settle(m, lines); setM(m); render();
      if (lines.length) toast(lines.join(" "));
      return r;
    };
  });
})();
