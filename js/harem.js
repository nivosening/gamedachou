// harem.js
// 後宮（翻牌子）：選一位主君，每天決定同房對象；受孕、懷胎、生子寫回族譜。
// 只有滿十八歲的妻妾可同房；十六、十七歲入宮的妃嬪列在「年幼妃嬪」學習禮儀。進度（好感、日期、懷孕、紀錄）存在主存檔，隨匯出一起帶走。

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
    ["她彈起琵琶，彈到一半弦斷了。", [["說斷弦也是好兆，明日送她新的", 6], ["說掃興，就此作罷", -3]]],
    ["她剛沐浴過，髮梢還帶著水氣，只披了一件薄薄的中衣迎上來。", [["接過巾帕，親手替她擦乾頭髮", 7, "他替她一縷一縷擦著髮，指尖碰到她頸後時，她輕輕縮了一下，卻沒有躲開。巾帕不知何時落了地，她轉過身來，把臉埋進他懷裡。燭火搖了兩搖，帳幔垂了下來。"], ["說夜裡涼，叫她先把衣裳穿好", 1, "她低頭攏了攏衣襟，耳根有些紅。兩人並肩躺下，說了幾句閒話，她才慢慢往他身邊靠過來。"]]],
    ["她坐在妝台前卸釵環，從鏡子裡看見他進來，手上的動作慢了下來。", [["走過去，替她拔下最後一支簪子", 8, "髮簪一拔，青絲便散了一肩。他的手順著髮落到她肩上，她在鏡中看著他，眼波像化開的春水。他俯身吻她耳後，她輕輕吸了口氣，抬手吹熄了妝台上的燈。"], ["坐在一旁看她慢慢卸妝", 4, "她被看得有些不自在，手一抖，耳墜掉在了地上。兩人一同彎身去撿，額頭碰在一起，她先笑出了聲，笑著笑著，便被他攬進了懷裡。"]]],
    ["她溫了一壺酒，說今夜想陪他多喝幾杯。", [["與她對飲，一杯接一杯", 6, "酒過三巡，她臉頰泛紅，說話也大膽了些，靠在他肩上數他袖口的繡紋。他低頭看她，她也仰頭看他，酒氣與香氣混在一起，誰也沒再說話。"], ["只喝了一杯便說夠了", 0, "她有些失望，收了酒壺，替他寬了外衣。夜裡她背對著他睡，過了許久，才悄悄把手伸過來握住他的。"]]],
    ["夜裡下起大雨，雷聲一響，她便往他懷裡鑽。", [["把她摟緊，說有我在", 7, "雷聲一陣緊過一陣，她伏在他胸前，聽著他的心跳漸漸不怕了。他的手在她背上輕輕拍著，拍著拍著便慢了下來。窗外雨聲蓋過了帳中的低語，直到後半夜才停。"], ["笑她膽小，卻也沒推開", 3, "她嘟囔著說誰膽小，卻把他抱得更緊。兩人在雨聲裡說了大半夜的話，說到後來，聲音都低了下去。"]]],
    ["她換上了一身新做的寢衣，料子薄得透出燭光，站在床邊有些不好意思。", [["說這身好看，伸手把她拉過來", 8, "她被拉進懷裡，寢衣滑落了半邊肩頭。他的吻從她的眉心落到唇上，她的手攀上他的頸，指尖微微發顫。帳外的紅燭燒得正旺，一夜都沒有人去剪燭花。"], ["說夜裡涼，叫她多披件衣裳", -1, "她怔了一下，默默披上外衣。那一夜兩人都睡得很安分，安分得讓她有些委屈。"]]],
    ["她替他按揉肩頸，說他近來太累了。", [["閉上眼，任她按著", 6, "她的手從肩頸慢慢往下，力道越來越輕。他握住她的手腕回過身，她低著頭不敢看他，呼吸卻亂了。他把她抱上床榻，她輕聲說：「燈……」話沒說完，燈已經滅了。"], ["說好多了，叫她也早點歇著", 2, "她替他蓋好被子，自己在外側躺下。半夜他醒來，發現她不知何時已鑽進了他懷裡，睡得正沉。"]]],
    ["他到時，她已經睡下了，帳子半掩著，只露出一截手臂。", [["輕手輕腳躺到她身邊", 6, "她迷迷糊糊翻了個身，正好撞進他懷裡，睜眼看見是他，便笑了，往他頸窩裡蹭了蹭。他低頭吻她，她半夢半醒地回應著，帳中漸漸暖了起來。"], ["坐在床邊看了她一會兒", 4, "她被看醒了，揉著眼睛問他來了多久。他說剛到，她便拉著他的衣袖，要他快些躺下，說被窩已經替他暖好了。"]]],
    ["她今日似乎格外主動，替他解了腰帶，手指卻在衣結上停了很久。", [["握住她的手，替她解開", 8, "衣結鬆開的時候，兩人都笑了。她紅著臉說自己笨手笨腳，他說正好。燭影搖紅，羅帳低垂，帳中只剩兩人交錯的呼吸。"], ["逗她說今日怎麼這樣大膽", 5, "她羞得要縮回手，卻被他捉住了。她索性把臉埋在他胸前，說不許再笑她。他沒有再笑，只是吻了吻她的髮頂，把她抱得更緊。"]]],
    ["月光從窗櫺照進來，落在她的臉上，她說今夜的月亮好看，捨不得睡。", [["陪她倚在窗邊，從背後環住她", 7, "她靠在他懷裡看月亮，看著看著，便轉過頭來看他。他的吻落在她的眼睫上，她閉上眼，任月光鋪了一地。後來窗是誰關上的，兩人都不記得了。"], ["說月亮明晚也有，拉她回床上", 3, "她嗔他不解風情，卻還是被他拉了回去。被窩裡她還在說月亮，說著說著，話便被堵了回去。"]]],
    ["她為他斟茶，袖口不小心掃翻了茶盞，茶水濺濕了他的衣襟。", [["說無妨，讓她替自己換衣", 6, "她替他解開濕了的衣裳，指尖碰到他的胸口，像被燙著似的縮了回去。他捉住她的手按在胸前，問她心跳得快不快。她小聲說快，然後便說不出話了。"], ["自己換了，叫她別放在心上", 2, "她一直低著頭道歉。他把她拉到身邊坐下，說一盞茶而已，她這才抬起頭來，眼眶有點紅，往他身上靠了靠。"]]],
    ["她說今日是兩人初見的日子，特地點了一對紅燭。", [["說記得，那日她穿一身杏紅", 8, "她沒想到他還記得，眼裡一下子就濕了。紅燭燒了一夜，兩人說著初見時的事，說到她當年如何偷看他，他便吻住她，不讓她再說下去。"], ["說日子太多，記不清了", -3, "她勉強笑了笑，說不要緊。那對紅燭燒到天明，她卻一夜沒怎麼睡。"]]],
    ["她倚在榻上看書，見他來了，把書往身後一藏。", [["伸手去搶那本書", 6, "兩人在榻上搶成一團，書早不知掉到哪裡去了。她笑得喘不過氣，髮髻也散了，他壓著她的手腕，看她笑著笑著，眼神便軟了下來。"], ["裝作沒看見，問她在看什麼", 3, "她說是一本詩集，翻開來念了兩句，念到一半臉紅了，便不肯再念。他追問那句是什麼，她只是搖頭，把臉藏進他懷裡。"]]]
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
  // 同房後的夜裡（劇本沒有寫餘韻時，依好感變化挑一句）
  const AFTER_WARM = [
    "燭影搖紅，羅帳低垂。帳中的低語斷斷續續，直到更鼓敲過三響才歇。",
    "她靠在他肩上，髮絲散了一枕。燈花爆了一聲，誰也沒有起身去剪。",
    "夜深了，帳外的燭火只剩一點微光。她在他懷裡睡著，嘴角還帶著笑。",
    "天快亮時她先醒了，枕著他的手臂不敢動，怕吵醒他，又捨不得起身。",
    "那一夜她格外溫柔。雞鳴時分，她替他理好衣襟，送到門口還依依不捨。"
  ];
  const AFTER_COOL = [
    "兩人並肩躺著，各自想著心事，帳中很安靜。",
    "她替他蓋好被子，自己背過身去，許久才睡著。"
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
    // 妻妾只有一位的不列入（至少兩位，且至少一位年滿十八）
    const L = state.persons.filter(p => !p.deceased && p.gender === "男" && (age(p) ?? 0) >= 18 && liveSpouses(p).length >= 2 && liveSpouses(p).some(x => (age(x.w) ?? 0) >= 18));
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
  function log(m, t, at) { m.log.unshift([at ?? abs(m), t]); m.log.sort((p, q) => q[0] - p[0]); m.log = m.log.slice(0, 200); }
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
    box(`<div class="h-k">${esc(rankOf(lord, x).label)}・${age(w)}歲・好感 ${favOf(m, w)}</div><h3 class="h-nameh"><button class="g-pn" data-h-person="${w.id}">${esc(w.name)}</button><button class="h-namebtn" data-h-person="${w.id}">名帖</button></h3>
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
    const pgk = talk && m.preg[id] && abs(m) >= m.preg[id].known;
    const pt = pgk ? pregTalk(m, x.w) : null;
    const sc = pt ? pt.sc : (talk ? TALKS : SCENES)[Math.floor(Math.random() * (talk ? TALKS : SCENES).length)];
    pending = { id, sc, talk: !!talk, preg: !!pt };
    if (talk) {
      box(`<div class="h-k">${dateOf(abs(m))}・談心${pt ? `・有孕${pt.mo}個月` : ""}</div><h3>與${esc(x.w.name)}談心</h3>
      <p class="h-p">${esc(lord.name)}到${esc(x.w.name)}處坐了一會兒。${esc(pt ? fillT(sc[0], lord, x.w, pt.mo) : sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
      return;
    }
    box(`<div class="h-k">${dateOf(abs(m))}・${esc(rankOf(lord, x).label)}</div><h3>今夜往${esc(x.w.name)}處</h3>
      <p class="h-p">${esc(lord.name)}到了${esc(x.w.name)}房中。${esc(sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function finish(choice, quiet) {
    // 一般夫妻同房（pending.couple）與後宮共用同一套劇情；主君換成她的丈夫
    const m = M(), lord = pending.lordId ? P(pending.lordId) : lordOf(m), x = liveSpouses(lord).find(v => v.w.id === pending.id), w = x.w, couple = !!pending.couple;
    const delta = pending.sc[1][choice][1], a = abs(m), lines = [];
    const talk = pending.talk;
    // 好的回應加分；冷淡（0）扣 1；明顯傷人的回應（負數）扣得更重。連日往同一處，加分減半（扣分不減）。
    let g = delta > 0 ? (talk ? 1 + delta * 0.6 + (m.preg[w.id] ? 2 : 0) : 2 + delta * 0.6) : delta === 0 ? -1 : delta * 1.5;
    if (g > 0 && m.last[w.id] === a - 1) g *= .5;
    const before = favOf(m, w); m.fav[w.id] = clamp(before + g);
    if (!talk) m.cnt[w.id] = [monthKey(m), cntOf(m, w) + 1];
    m.last[w.id] = a;
    const opt = pending.sc[1][choice];
    if (talk && opt[2]) lines.push("§" + fillT(opt[2], lord, w));
    if (!talk) { const after = opt[2] || (delta >= 4 ? AFTER_WARM[Math.floor(Math.random() * AFTER_WARM.length)] : delta <= 0 ? AFTER_COOL[Math.floor(Math.random() * AFTER_COOL.length)] : ""); if (after) lines.push("§" + after); }
    lines.push(`${w.name}好感 ${before} → ${m.fav[w.id]}`);
    log(m, `${talk ? "與" + w.name + "談心" : "往" + w.name + "處"}（好感 ${m.fav[w.id] - before >= 0 ? "+" : ""}${m.fav[w.id] - before}）`);
    if (!talk) { m.bed = m.bed || {}; (m.bed[w.id] = m.bed[w.id] || []).push(a); m.bed[w.id] = m.bed[w.id].slice(-60); }
    if (!talk && !m.preg[w.id] && Math.random() < ageFert(w) * (fertile(w, a) ? .22 + m.fav[w.id] / 400 : .01)) m.preg[w.id] = { at: a, known: a + 30 };
    // 旁人吃醋：本月明顯被比下去的人
    liveSpouses(lord).forEach(o => { if (o.w.id !== w.id && cntOf(m, w) >= cntOf(m, o.w) + 3 && Math.random() < .3) { m.fav[o.w.id] = clamp(favOf(m, o.w) - 2); if (Math.random() < .4) lines.push(`${o.w.name}聽說了，心中不快`); } });
    pending = null;
    if (couple) return advanceFor(w, m, lines, 1, `${lord.name}與${w.name}`);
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
    boxN(`<div class="h-k">${dateOf(abs(m) - 1)}</div><h3>夜深了</h3><div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("")}</div><div class="h-opts">${festBtn() || `<button data-h-close>迎來${m.day < 360 ? esc(dateOf(abs(m)).split("・")[1]) : "歲末"}</button>`}</div>`);
    return born;
  }
  // 診出有孕、臨盆（寫回族譜）
  function settle(m, lines) {
    const a = abs(m), born = [];
    Object.keys(m.preg).forEach(k => {
      const pg = m.preg[k], w = P(k); if (!w || w.deceased) { delete m.preg[k]; return; }
      if (!pg.told && a >= pg.known) { pg.told = true; m.fav[k] = clamp(favOf(m, w) + 5); lines.push(`大夫來報：${w.name}有喜了！`); log(m, `${w.name}診出有孕`); (m.news = m.news || []).push({ id: w.id, kind: "told" }); }
      if (pg.told && !pg.mid && a >= pg.at + 150 && a < pg.at + 240) { pg.mid = true; (m.news = m.news || []).push({ id: w.id, kind: "mid" }); }
      if (pg.told && !pg.near && a >= pg.at + 255 && a < pg.at + 270) { pg.near = true; (m.news = m.news || []).push({ id: w.id, kind: "near" }); }
      if (a >= pg.at + 270) {
        const bd = Math.min(a, pg.at + 270);
        const lord = (w.spouseRelations || []).map(r => P(r.id)).find(h => h && h.gender === "男" && !h.deceased) || null;
        const b = makeBaby(w, lord, bd);
        delete m.preg[k]; m.rest[k] = bd + 60; m.fav[k] = clamp(favOf(m, w) + 12);
        const note = b && pg.care ? BIRTH_NOTE[pg.care].replace(/某/g, w.name) : "";
        if (note) diary(w, note);
        if (b) { const hard = Math.random() < (pg.care === 1 ? .05 : .15); if (hard) m.rest[k] = bd + 80;
          (m.news = m.news || []).push({ id: w.id, kind: "born", baby: b.id, care: pg.care || 0, hidden: !!pg.hidden, hard, at: bd });
          (m.after = m.after || []).push({ mom: w.id, baby: b.id, at: bd + 30 }); }
        if (b) { lines.push(`${w.name}誕下一位${b.gender === "男" ? (lord && G().emperor && lord === G().emperor() ? "皇子" : "公子") : (lord && G().emperor && lord === G().emperor() ? "公主" : "千金")}！`); log(m, `${w.name}誕下${b.name}${note ? "。" + note : ""}`, bd); born.push(b); }
      }
    });
    // 滿月
    (m.after || []).slice().forEach(x => { if (a >= x.at) { m.after.splice(m.after.indexOf(x), 1); const b = P(x.baby), w = P(x.mom); if (b && w && !b.deceased && !w.deceased) (m.news = m.news || []).push({ id: w.id, kind: "moon", baby: b.id, at: x.at }); } });
    return born;
  }
  function makeBaby(mom, dad, at) {
    const md = at != null ? dateOf(at).split("・")[1] : "", by = at != null ? Math.floor(at / 360) : Y();
    const fam = dad && dad.familyId ? state.families.find(f => f.id === dad.familyId) : state.families.find(f => f.id === mom.familyId);
    const gender = Math.random() < .5 ? "男" : "女";
    const N = window.zongzuNaming;
    const name = N ? N.makeName(fam ? fam.id : mom.familyId, gender, dad, mom) : (fam ? fam.name : "") + "某";
    const rel = dad ? (dad.spouseRelations || []).find(r => r.id === mom.id) : null;
    const baby = addPerson({
      name, gender,
      role: rel && ["婚配", "正妻", "正室", "繼室", "平妻", "入贅"].includes(rel.type) ? "嫡支子女" : "庶出子女",
      familyId: fam ? fam.id : mom.familyId, occupation: "", residence: (dad && dad.residence) || mom.residence || "",
      ageOrBirthInput: String(by), notes: `${mom.name}所出${md ? `，生於星曆 ${by} 年${md}` : ""}。`
    });
    if (!baby) return null;
    linkParentChild(mom, baby, {}); if (dad) linkParentChild(dad, baby, {});
    normalizeRelations();
    if (md) baby.birthDate = md;
    recordChronicle({ year: by, kind: "birth", personId: baby.id, name: baby.name, motherId: mom.id, fatherId: dad ? dad.id : null, date: md || null, day: at != null ? at % 360 : null });
    saveState();
    try { if (window.zongzuRedraw) window.zongzuRedraw(); } catch (e) {}
    return baby;
  }
  const namer = b => `<div class="h-name"><label>為${b.gender === "男" ? "他" : "她"}取名<input data-h-name="${b.id}" value="${esc(b.name)}"></label><button data-h-rename="${b.id}">定名</button></div>`;
  function solo() { const m = M(); if (m.day >= 360) return yearEnd(); log(m, "獨宿"); nextDay(m, ["今夜獨宿。"]); }
  // ---------- 管事 ----------
  // 照常輪流：只看名分（每月次數上限）與好感，本月去得少、許久未去的先排，不管宜孕日。
  // 子嗣優先：專挑正值宜孕之期的人，其次看好感（舊版的安排方式）。
  const STEWARD = { rotate: "照常輪流", heir: "子嗣優先" };
  const stewardOf = m => m.steward === "heir" ? "heir" : "rotate";
  function stewardPick(m, lord, av) {
    if (stewardOf(m) === "heir") {
      const s = av.slice().sort((p, q) => (!!status(m, lord, q).tag - !!status(m, lord, p).tag) || favOf(m, q.w) - favOf(m, p.w));
      return s[Math.floor(Math.random() * Math.min(2, s.length))];
    }
    const a = abs(m);
    const score = x => {
      const used = cntOf(m, x.w) / rankOf(lord, x).q;            // 本月已用掉名分額度的比例，越少越先
      const gap = Math.min(30, a - (m.last[x.w.id] ?? a - 30));  // 多久沒去
      return -used * 100 + gap * 1.5 + favOf(m, x.w) * 0.4 + Math.random() * 8;
    };
    return av.map(x => [x, score(x)]).sort((p, q) => q[1] - p[1])[0][0];
  }

  // 今天若是還沒演的節日，回傳「迎來元宵」按鈕
  const FE = () => window.zongzuFestival || null;
  function festBtn() { const f = FE() && FE().pendingToday(); return f ? `<button class="fe-go" data-f-play="${f.key}">迎來${f.date}・${f.name}<span>看節日的故事</span></button>` : ""; }
  function autoTen(toFest) {
    let m = M(); const lord = lordOf(m); if (!lord) return;
    if (FE() && FE().pendingToday()) return FE().play(FE().pendingToday().key);
    const lines = [], born = [], start = abs(m);
    for (let i = 0; i < (toFest ? 360 : 10) && m.day < 360; i++) {
      if (i > 0 && FE() && FE().pendingToday()) break;
      m = M();
      const av = liveSpouses(lord).filter(x => (age(x.w) ?? 0) >= 18 && status(m, lord, x).ok);
      if (!av.length) { log(m, "獨宿"); born.push(...nextDay(m, [], true)); continue; }
      const x = stewardPick(m, lord, av);
      pending = { id: x.w.id, sc: SCENES[Math.floor(Math.random() * SCENES.length)] };
      born.push(...(finish(0, true) || []));
      lines.push(`${dateOf(abs(M()) - 1).split("・")[1]}　往${x.w.name}處`);
      m = M();
      if (FE() && FE().pendingToday()) break;
    }
    const mm = M(), passed = abs(mm) - start;
    const news = mm.log.filter(l => l[0] >= start && /有孕|誕下/.test(l[1])).map(l => l[1]);
    const shown = lines.length > 12 ? [...lines.slice(0, 4), `……（共 ${lines.length} 夜）`, ...lines.slice(-4)] : lines;
    boxN(`<div class="h-k">${passed >= 10 && passed < 12 ? "一旬過去" : `過了 ${passed} 天`}</div><h3>${esc(mm.day < 360 ? dateOf(abs(mm)).split("・")[1] : "歲末")}</h3><div class="h-res">${news.map(n => `<p><b>${esc(n)}</b></p>`).join("")}${shown.map(l => `<p>${esc(l)}</p>`).join("")}</div><div class="h-opts">${festBtn() || `<button data-h-close>好</button>`}</div>`);
  }
  function yearEnd() { box(`<h3>已到歲末</h3><p class="h-p">今年的日子已經過完。按頂部「過一年」進入新的一年，懷胎中的妻妾會照常臨盆。</p><div class="h-opts"><button data-h-close>知道了</button></div>`); }

  // ---------- 有孕時談心：依月份 ----------
  // 每段：[開場, [[選項, 好感變化, 事後一句], ...]]；{L} 主君、{W} 她、{M} 月數
  const PREG_TALKS = [
    // 一至三個月：害喜、不安
    [["{W}一早又吐了，臉色有些發白，見{L}來了，勉強撐著要起身。", [["按住她，讓她躺著說話", 6, "{L}坐在床邊，替她把被角掖好。{W}閉著眼，嘴角卻帶著笑。"], ["吩咐廚房換幾樣清淡的", 4, "當晚送來的是一碗酸筍粥。{W}喝了半碗，說是這幾天吃得最香的一頓。"], ["說害喜是好事，忍忍就過了", -1, "{W}點了點頭，沒再說話。"]]],
     ["{W}拉著{L}的袖子，小聲說她這幾天總怕這一胎保不住。", [["說太醫天天來看，有他在不必怕", 5, "{W}靠在{L}肩上，慢慢不抖了。"], ["許她回娘家住幾日", 4, "{W}愣了一下，眼圈紅了。"], ["說胡思亂想才最傷胎", 0, "{W}垂下眼睛，說是自己多心了。"]]],
     ["{W}問{L}，若是女孩，會不會不喜歡。", [["說女兒更好，像她就好", 7, "{W}笑出了聲，說那可要像她才行。"], ["說男女都是骨肉", 4, "{W}輕輕嗯了一聲。"], ["只說還早，到時再說", -2, "{W}沒有再問。"]]]],
    // 四至六個月：胎動、取名、嘴饞
    [["{W}拉過{L}的手按在肚子上：「你等等，他方才還在踢。」", [["耐心等著，等到那一下", 7, "那一下來得很輕。{L}愣了半晌，笑得像個孩子。"], ["笑說孩子怕生", 3, "{W}嗔了他一眼，說那是隨了他。"], ["等了一會兒便說公務在身", -2, "{L}走後，孩子又踢了好幾下。"]]],
     ["{W}翻出一本舊書，說想從裡頭給孩子挑名字。", [["陪她一頁頁翻，挑到深夜", 6, "兩人挑了二十幾個字，最後一個也沒定下，倒是笑了一整晚。"], ["說名字該由長輩來取", 1, "{W}把書合上，說也是。"], ["當場定一個字", 4, "{W}把那個字寫在紙上，壓在了枕頭底下。"]]],
     ["{W}說近來特別想吃家鄉的一樣點心，宮裡做的總不是那個味。", [["派人連夜去她娘家討方子", 6, "方子三天後到了，點心做出來，{W}只嚐了一口就哭了。"], ["讓御膳房試著做", 3, "做了三回，第三回總算有幾分像。"], ["說有孕的人嘴刁是常事", 0, "{W}笑了笑，說是。"]]]],
    // 七至九個月：身子重、臨盆的怕
    [["{W}的腳腫得穿不進鞋，坐在榻上，有些難為情地把腳往裙底藏。", [["替她揉一揉", 7, "{W}起先不肯，後來就由著他了。窗外的丫鬟們互相使眼色，誰也沒敢進去。"], ["讓太醫開個方子", 3, "藥浴泡了幾天，腫果然消了些。"], ["說忍到生了就好", -1, "{W}把腳收得更緊了。"]]],
     ["夜深了，{W}忽然說：「若是我生的時候有什麼萬一……」", [["打斷她，說不許說這種話", 5, "{W}把臉埋在他懷裡，再沒提起。"], ["握著她的手，聽她把話說完", 7, "她說了很多，關於孩子、關於娘家、關於他。{L}一句一句都應了。"], ["說穩婆都安排好了", 2, "{W}點點頭，終究還是沒睡著。"]]],
     ["{W}在縫一件小衣裳，針腳歪歪扭扭，自己先笑了。", [["接過來看，說比宮裡做的都好", 6, "{W}紅著臉搶了回去，說還沒縫完。"], ["笑她手笨", 2, "{W}拿針作勢要扎他，兩個人鬧成一團。"], ["說這種事交給下人就好", -2, "{W}把衣裳收進了箱子。"]]]]
  ];
  function pregTalk(m, w) {
    const pg = m.preg[w.id], mo = Math.floor((abs(m) - pg.at) / 30) + 1;
    const L = PREG_TALKS[mo <= 3 ? 0 : mo <= 6 ? 1 : 2];
    return { sc: L[Math.floor(Math.random() * L.length)], mo };
  }
  const fillT = (t, lord, w, mo) => String(t || "").replace(/\{L\}/g, lord.name).replace(/\{W\}/g, w.name).replace(/\{M\}/g, mo);

  // ---------- 探望孩子：依年紀、學識、功名、母親好感 ----------
  function visitChild(wId, cId) {
    const m = M(), lord = lordOf(m), w = P(wId), c = P(cId); if (!lord || !w || !c) return;
    if (m.day >= 360) return yearEnd();
    const ag = age(c) ?? 0, learn = (c.study && c.study.learn) || 0, f = favOf(m, w), boy = c.gender !== "女", mine = (c.parentIds || []).includes(lord.id), he = boy ? "他" : "她";
    const call = mine ? (boy ? "父親" : "爹爹") : "大人";
    const moodOpen = f >= 70 ? `${w.name}早早備下了茶點，見${lord.name}進門，眉眼都是笑。` : f < 35 ? `${w.name}福了一福便退到一旁，神色淡淡的。` : `${w.name}迎了出來。`;
    let open, opts;
    const learnUp = n => { c.study = Object.assign({ learn: 0, on: false }, c.study || {}); c.study.learn = Math.min(100, (c.study.learn || 0) + n); };
    if (ag <= 2) {
      open = pick1([`${c.name}剛學會翻身，趴在小床上衝人咿咿呀呀。`, `${c.name}正在乳母懷裡睡著，小拳頭攥得緊緊的。`, ag === 1 ? `今日正好是${c.name}抓周，滿桌的東西，${c.name}爬過去一把抓住了${pick1(["毛筆", "算盤", "一枚印章", "一支釵", "一把小木劍"])}。` : `${c.name}哭個不停，誰抱都不肯。`]);
      opts = [["抱起來逗弄", 7, `${c.name}在${lord.name}懷裡竟不哭了，${w.name}在一旁看著，眼眶都濕了。`, () => diary(c, `幼時${lord.name}來探望，抱著逗弄了許久。`)],
        ["賞一副長命鎖", 5, `金鎖掛上去，沉甸甸的。${w.name}說要等孩子長大了再給他看。`, () => diary(c, `幼時得${lord.name}賞長命鎖。`)],
        ["讓乳母抱走，只看一眼", 0, `乳母抱著孩子退下了。${w.name}望著門口，好一會兒沒說話。`, () => {}]];
    } else if (ag <= 6) {
      open = pick1([`${c.name}搖頭晃腦地背了一首詩，背到一半卡住了，偷偷看${w.name}。`, `${c.name}在院子裡追蝴蝶，摔了一跤，膝蓋破了皮，硬是沒哭。`, `${c.name}拉著${lord.name}的衣角，央著要騎大馬。`, `${c.name}拿出一張畫，說畫的是${call}。畫上的人只有一顆圓圓的頭。`]);
      opts = [["誇獎一番，賞一包糖", 5, `${c.name}把糖分了一半給${w.name}，剩下的藏進了袖子裡。`, () => diary(c, `幼時得${lord.name}誇獎，賞了一包糖。`)],
        [`考${he}認幾個字`, 3, learn >= 20 ? `${c.name}認得的字比想的多。${lord.name}點點頭，說是讀書的料。` : `${c.name}認了三個錯了兩個，急得要哭。${w.name}趕緊打圓場。`, () => learnUp(2)],
        [`讓${he}騎在肩上逛園子`, 7, `${c.name}笑得整個院子都聽得見。下人們說，從沒見過${lord.name}這個樣子。`, () => diary(c, `幼時${lord.name}讓他騎在肩上逛園子，是最早的記憶之一。`)],
        ["板起臉教規矩", -1, `${c.name}嚇得站得筆直，從此見了${lord.name}就怕。`, () => diary(c, `幼時被${lord.name}教訓規矩，從此有些怕${lord.name}。`)]];
    } else if (ag <= 12) {
      open = learn >= 40 ? pick1([`先生說${c.name}背書是同窗裡最快的，前日一字不差背完了一整篇。`, `${c.name}正伏案寫字，寫得一筆一劃，見人來了也不肯擱筆。`, `${c.name}拿著一篇文章來請教，說是先生出的題，${he}改了三遍。`, `${c.name}在讀一本大人都嫌深的書，${w.name}說是${he}自己從書房翻出來的。`])
        : learn >= 15 ? pick1([`${c.name}讀書還算用功，只是坐不住，見${lord.name}來了，眼睛就往門外飄。`, `${c.name}背書背到一半忘了詞，${w.name}在旁邊悄悄提了一個字。`, `${c.name}剛從學堂回來，袖口沾著墨，興沖沖地說今天先生誇了${he}的字。`, boy ? `${c.name}在院子裡拿木劍比劃，說是要學武，書倒是丟在一邊。` : `${c.name}在窗下學畫，畫的是院裡的海棠，倒有幾分樣子。`])
        : pick1([`先生前日來告狀，說${c.name}上課打瞌睡。${w.name}臉上有些掛不住。`, `${c.name}的書本上畫滿了小人，見${lord.name}來了，慌忙往身後藏。`, `${c.name}又逃學了，是被下人從後園的樹上找回來的。`, `${c.name}說先生講的東西太悶，寧可去看螞蟻搬家。`]);
      opts = [["考校功課", learn >= 40 ? 6 : -1, learn >= 40 ? `${c.name}對答如流。${lord.name}難得當面誇了一句，${w.name}比孩子還高興。` : `${c.name}答得磕磕絆絆。${lord.name}沒說什麼，${w.name}卻一夜沒睡好。`, () => { learnUp(learn >= 40 ? 2 : 4); diary(c, learn >= 40 ? `${lord.name}考校功課，得了誇獎。` : `${lord.name}考校功課，答得不好。`); }],
        [boy ? "帶他去騎馬" : "陪她放風箏", 5, boy ? `${c.name}第一回自己握韁繩，手心全是汗，卻笑得很開心。` : `風箏飛得比院牆還高，${c.name}拍著手跳了起來。`, () => diary(c, boy ? `${lord.name}帶他去騎馬。` : `${lord.name}陪她放風箏。`)],
        ["請一位名師來教", 4, `${w.name}親自備了束脩。新先生第一天就說：「這孩子底子不差，只是缺人點撥。」`, () => { learnUp(6); diary(c, "家裡為他請了名師。"); }],
        ["說讀書不成也無妨", learn < 15 ? 2 : -2, learn < 15 ? `${c.name}鬆了一口氣，${w.name}卻有些著急。` : `${c.name}聽了，眼裡的光暗了一下。`, () => {}]];
    } else {
      // 十三歲以上：學業與功名（男女都有），十六歲起再加上婚事
      const deg = c.degree, rel = (c.spouseRelations || []).find(r => !r.endYear && (r.type === "訂婚" || r.matchStage === "婚期籌備"));
      const fi = rel ? P(rel.id) : null, wed = (c.spouseRelations || []).some(r => !r.endYear && r.type !== "訂婚" && r.matchStage !== "婚期籌備" && r.matchStage !== "已離異");
      const futures = boy ? ["考取功名，入朝為官", "去邊關歷練幾年", "把家業打理好", "進翰林院修史"] : ["應女科，入女史臺", "進女學士院修典章", "學醫，進女醫署", "替家裡管帳，把家業撐起來"];
      const studyOpen = deg ? pick1([`${c.name}年紀輕輕已中了${deg}，近來府裡來往道賀的人沒斷過。`, `${c.name}自從中了${deg}，說話做事都穩重了許多。`, `中了${deg}之後，${c.name}的文章被人抄去傳看，${w.name}嘴上不說，心裡得意得很。`])
        : learn >= 50 ? pick1([`${c.name}正在備考，案頭的書堆得比人還高。`, `${c.name}熬夜讀書，眼底一片青黑，${w.name}心疼得直嘆氣。`, `先生說${c.name}今年下場，十拿九穩。`])
        : boy ? pick1([`${c.name}近來總往外跑，說是結交朋友，${w.name}有些擔心。`, `${c.name}迷上了騎射，書房倒是好些日子沒進了。`])
        : pick1([`${c.name}在學女紅，手指頭扎了好幾個洞，還是不肯停。`, `${c.name}近來在學畫，畫的花鳥已有幾分樣子。`, `${c.name}跟著${w.name}學看帳，算盤打得比帳房還快。`]);
      const studyOpts = [
        ["問將來的打算", 4, `${c.name}說想${pick1(futures)}。${lord.name}聽完，只說了一句：「好，去做。」`, () => diary(c, `${ag}歲時與${lord.name}談過前程。`)],
        ["賞一方好硯", 5, `那方硯台是${lord.name}年輕時用過的。${c.name}捧在手裡，半天說不出話。`, () => { learnUp(2); diary(c, `${ag}歲時得${lord.name}賞了一方舊硯。`); }],
        deg || learn >= 50 ? ["訓誡不可驕傲", -1, `${c.name}低頭聽著，心裡卻不服氣。`, () => diary(c, `${ag}歲時被${lord.name}訓誡不可驕傲。`)]
          : [boy ? "請名師來督促" : "准她去書院讀書", 3, boy ? `新先生第一天就把${c.name}的馬鞭收了。` : `${c.name}眼睛一亮。${w.name}有些猶豫，終究沒有攔。`, () => { learnUp(5); diary(c, boy ? "家裡請了名師督促功課。" : `${lord.name}准她去書院讀書。`); }],
        boy ? ["賞一匹好馬", 4, `${c.name}牽著馬在院子裡走了三圈，捨不得上鞍。`, () => diary(c, `${ag}歲時得${lord.name}賞了一匹馬。`)] : ["賞一副頭面", 4, `頭面是赤金的，${c.name}戴上去，${w.name}看了半天，說像極了自己年輕時。`, () => diary(c, `${ag}歲時得${lord.name}賞了一副頭面。`)]
      ];
      let wedOpen = "", wedOpts = [];
      if (ag >= 16 && !wed) {
        if (fi) {
          wedOpen = pick1([`${c.name}已與${famOfName(fi)}的${fi.name}訂了親，${w.name}這些天都在張羅${boy ? "聘禮" : "嫁妝"}。`, `說起${fi.name}，${c.name}的耳朵就紅了。`, `婚期漸近，${c.name}反倒比從前安靜了。`]);
          wedOpts = [
            [`問${fi.name}的為人`, 4, pick1([`${c.name}說${fi.name}${pick1(["寫得一手好字", "待人很和氣", "騎術極好", "話不多，但很細心"])}，說完自己先不好意思了。`, `${c.name}支吾了半天，只說：「見過兩回，還好。」`]), () => diary(c, `訂親後，${lord.name}問起${fi.name}的為人。`)],
            [boy ? "從庫裡添一份聘禮" : "從庫裡添一份嫁妝", 5, `${w.name}看著單子，眼眶都紅了。`, () => diary(c, `${lord.name}為${he}的婚事添了${boy ? "聘禮" : "嫁妝"}。`)],
            ["叮囑成婚後的事", 2, boy ? `${lord.name}說了許多持家的道理，${c.name}一一應下。` : `${w.name}拉著${c.name}說了一下午的體己話，門關得緊緊的。`, () => diary(c, `婚前得${boy ? lord.name : w.name}叮囑。`)]
          ];
        } else {
          wedOpen = pick1([`${c.name}已經${ag}歲，還沒議親，${w.name}一提起這事就嘆氣。`, `這陣子上門打聽${c.name}的人家不少，${w.name}屋裡攤著好幾家的庚帖。`, `${c.name}聽人說起議親的事，就藉口走開了。`]);
          wedOpts = [
            ["問可有中意的人", 4, pick1([`${c.name}紅了臉，什麼也不肯說，轉身就跑了。`, `${c.name}低著頭，小聲說了一個名字。${w.name}和${lord.name}對看了一眼。`, `${c.name}說：「${boy ? "還沒想過" : "女兒想先把書讀完"}。」`]), () => diary(c, `${ag}歲時，${lord.name}問${he}可有中意的人。`)],
            [`替${he}張羅親事`, 5, `${w.name}高興得當晚就翻出了名冊。（可到議親室為${c.name}議親。）`, () => diary(c, `${ag}歲時，${lord.name}答應替${he}張羅親事。`)],
            deg || learn >= 50 ? ["說不急，先顧前程", 3, `${c.name}鬆了一口氣，${w.name}卻有些著急。`, () => diary(c, `${lord.name}說婚事不急，先顧前程。`)] : null
          ].filter(Boolean);
        }
      }
      open = [studyOpen, wedOpen].filter(Boolean).join("");
      const pickS = shuf(studyOpts), pickW = shuf(wedOpts);
      opts = wedOpts.length ? [...pickW.slice(0, 2), pickS[0]] : pickS.slice(0, 3);
    }
    visitRun = { w, c, opts: ag >= 13 ? opts : shuf(opts).slice(0, 3) };
    box(`<div class="h-k">${dateOf(abs(m))}・探望</div><h3>探望${esc(c.name)}</h3>
      <p class="h-p">${esc(moodOpen)}${esc(open)}</p>
      <p class="hint">${esc(c.name)}・${ag}歲${learn ? `・學識 ${learn}` : ""}${c.degree ? "・" + esc(c.degree) : ""}　${esc(w.name)}好感 ${f}</p>
      <div class="h-opts">${visitRun.opts.map((o, i) => `<button data-h-vch="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  const famOfName = p => famName(famOfP(p));
  let visitRun = null;
  function chooseVisit(i) {
    const run = visitRun; if (!run) return; visitRun = null;
    const m = M(), w = run.w, c = run.c, o = run.opts[i];
    const small = (age(c) ?? 99) <= 6, before = favOf(m, w);
    m.fav[w.id] = clamp(before + (o[1] > 0 ? o[1] + (small ? 2 : 0) : o[1] * 1.5)); m.last[w.id] = abs(m);
    try { o[3](); } catch (e) {}
    log(m, `探望${w.name}所出的${c.name}（好感 ${m.fav[w.id] - before >= 0 ? "+" : ""}${m.fav[w.id] - before}）`);
    nextDay(m, ["§" + o[2], `${w.name}好感 ${before} → ${m.fav[w.id]}`]);
  }

  // ---------- 管事推薦 ----------
  // 依最近發生的事（有孕、剛生產、冷落、心結、宜孕、主君連日勞累）挑出今夜最值得做的三件事，並寫明理由。
  const GRUDGE = /不是滋味|失了顏面|等了.*一整夜|獨守空房|示威|原封退|末席|心中不快|被驗出|不許人提起|舊情難忘/;
  function recommend(m, lord) {
    const a = abs(m), out = [], heir = stewardOf(m) === "heir";
    if (m.day >= 360) return out;
    const fest = FE() && FE().pendingToday();
    if (fest) out.push({ score: 95, act: "fest", key: fest.key, title: `先過${fest.name}`, why: `今天是${fest.date}，節日的故事還沒看。` });
    liveSpouses(lord).filter(x => (age(x.w) ?? 0) >= 18).forEach(x => {
      const w = x.w, st = status(m, lord, x), f = favOf(m, w), pg = m.preg[w.id], seen = m.last[w.id] != null, gap = seen ? a - m.last[w.id] : null;
      const note = (w.diary || []).slice(-3).reverse().find(d => d.year === Y() && GRUDGE.test(d.text));
      const opts = [];
      if (note) opts.push({ score: 82, act: "talk", why: `心裡有結：${note.text.length > 26 ? note.text.slice(0, 26) + "…" : note.text}` });
      if (pg && a >= pg.known) opts.push({ score: a - pg.known < 30 ? 76 : 48, act: "talk", why: a - pg.known < 30 ? "剛診出有孕，正需要人陪。" : `有孕在身，約${MONTHS[Math.floor(((pg.at + 270) % 360) / 30)]}臨盆，去看看她。` });
      if ((m.rest[w.id] || 0) > a) { const kid = (w.childIds || []).map(P).filter(Boolean).sort((p, q) => (q.birthYear ?? 0) - (p.birthYear ?? 0))[0];
        opts.push({ score: (m.rest[w.id] - a) > 40 ? 70 : 45, act: "talk", why: kid && (age(kid) ?? 9) <= 1 ? `產後調養中，${kid.name}才剛出生。` : "產後調養中，去說說話。" }); }
      if (f < 35) opts.push({ score: 58 + (35 - f), act: "talk", why: `好感只剩 ${f}，先去說說話。` });
      if (st.ok) {
        if (seen && gap >= 20) opts.push({ score: 40 + Math.min(gap, 30), act: "bed", why: `已經${gap >= 30 ? "一個多月" : " " + gap + " 天"}沒去，再冷落下去好感要掉。` });
        else if (!seen) opts.push({ score: 38 + f / 10, act: "bed", why: "這一年還沒去過她那裡。" });
        if (st.tag === "宜孕" && f >= 50) opts.push({ score: (heir ? 75 : 52) + f / 5, act: "bed", why: `正值宜孕，好感 ${f}，受孕機會約 ${conceiveRate(m, w)}%。` });
        if (f >= 75) opts.push({ score: 40 + f / 5, act: "bed", why: `最得寵的一位，好感 ${f}。` });
      }
      const best = opts.sort((p, q) => q.score - p.score)[0];
      if (best) out.push(Object.assign({ w, rank: rankOf(lord, x).label }, best));
    });
    // 主君近來夜夜有人：歇一晚
    const nights = new Set(); Object.values(m.bed || {}).forEach(L => (L || []).forEach(d => { if (d >= a - 6 && d < a) nights.add(d); }));
    const av = liveSpouses(lord).filter(x => (age(x.w) ?? 0) >= 18 && status(m, lord, x).ok).length;
    if (!av) out.push({ score: 85, act: "solo", title: "今夜獨宿", why: "今夜沒有能同房的人，各處不是身上不便就是已滿本月之數。" });
    else if (nights.size >= 6) out.push({ score: 60, act: "solo", title: "今夜獨宿", why: `${lord.name}已經連續 ${nights.size} 夜沒歇，歇一晚養養精神。` });
    return out.sort((p, q) => q.score - p.score).slice(0, 3);
  }
  function recHtml(m, lord) {
    const R = recommend(m, lord); if (!R.length) return "";
    const ACT = { bed: "召她侍寢", talk: "去談心", solo: "今夜獨宿", fest: "看節日" };
    return `<section class="h-rec"><div class="g-kicker">管事推薦・今夜</div>${R.map(r => `<div class="h-recrow">
      <div><b>${r.w ? `<button class="g-pn" data-h-person="${r.w.id}">${esc(r.w.name)}</button><small>${esc(r.rank)}</small>` : esc(r.title)}</b><p>${esc(r.why)}</p></div>
      <button class="h-btn" ${r.act === "fest" ? `data-f-play="${r.key}"` : r.act === "solo" ? "data-h-solo" : `data-h-rec="${r.act}" data-id="${r.w.id}"`}>${ACT[r.act]}</button></div>`).join("")}</section>`;
  }

  // ---------- 畫面 ----------
  function festBar(m) {
    const fe = FE(); if (!fe || m.day >= 360) return "";
    const today = fe.pendingToday();
    if (today) return `<div class="fe-bar on"><div><span class="fe-k">今天是</span><b>${today.name}</b><small>${today.date}</small></div><button data-f-play="${today.key}">看${today.name}的故事</button><button class="fe-link" data-f-journal>節令志</button></div>`;
    const nx = fe.nextFest(m.day);
    if (!nx) return `<div class="fe-bar"><div><span class="fe-k">今年的節日</span><b>都過完了</b></div><button class="fe-link" data-f-journal>節令志</button></div>`;
    return `<div class="fe-bar"><div><span class="fe-k">下一個節日</span><b>${nx.f.name}</b><small>${nx.f.date}・還有 ${nx.days} 天</small></div><button data-h-autofest>交給管事安排到${nx.f.name}</button><button class="fe-link" data-f-journal>節令志</button></div>`;
  }
  function render() {
    try { showDate(); } catch (e) {}
    const el = document.getElementById("haremView"); if (!el) return;
    const m = M(), lord = lordOf(m);
    if (!lord) { el.innerHTML = `<p class="hint">族譜中還沒有妻妾兩位以上、且年滿十八的男子。</p><div class="h-row"><button class="h-btn" data-hosp="preg">太醫院</button></div>`; return; }
    const isEmp = G().emperor && lord === G().emperor(), youngLabel = isEmp ? "年幼妃嬪" : "年幼妻妾";
    const all = liveSpouses(lord), adults = all.filter(x => (age(x.w) ?? 0) >= 18), minors = all.length - adults.length;
    adults.sort((p, q) => rankOf(lord, p).order - rankOf(lord, q).order || favOf(m, q.w) - favOf(m, p.w));
    const av = adults.filter(x => status(m, lord, x).ok).length;
    el.innerHTML = `
      <div class="h-top">
        <label class="h-lord">主君<select id="hLord">${lords().slice(0, 60).map(l => `<option value="${l.id}"${l.id === lord.id ? " selected" : ""}>${esc(l.name)}（妻妾 ${liveSpouses(l).length}）</option>`).join("")}</select></label>
        <div class="h-date">${m.day < 360 ? esc(dateOf(abs(m))) : `星曆 ${m.year} 年・歲末`}<button class="h-namebtn h-lordlink" data-h-person="${lord.id}">主君名帖</button></div>
      </div>
      ${festBar(m)}
      <p class="h-lead">今夜可同房的有 <b>${av}</b> 位，其餘可以談心或賞賜。標「宜孕」者正值可受孕之期。點牌子選擇要做什麼。${minors ? `<span class="hint">（另有 ${minors} 位未滿十八歲，在「${youngLabel}」名冊學習禮儀。）</span>` : ""}</p>
      ${recHtml(m, lord)}
      <div class="h-cards">${adults.map(x => { const st = status(m, lord, x), w = x.w, f = favOf(m, w);
        return `<button class="h-card${st.ok ? "" : " talkonly"}" data-h-summon="${w.id}">${st.tag ? `<span class="h-tag ${st.cls || ""}">${st.tag}</span>` : ""}<span class="h-rk">${esc(rankOf(lord, x).label)}・${age(w)}歲</span><span class="h-nm">${esc(w.name)}</span><span class="h-fv">好感 ${f}<i><b style="width:${f}%"></b></i></span><span class="h-st">${st.ok ? "" : "僅可談心・"}${esc(st.s)}${(w.childIds || []).length ? `・子女 ${w.childIds.length}` : ""}</span></button>`; }).join("")}</div>
      ${minors ? `<section class="h-young"><div class="g-kicker">${youngLabel}・${minors} 人</div><p class="hint">${isEmp ? "冊封後在宮中學習禮儀" : "入門後先學規矩"}，未滿十八歲不能同房，只能賞賜母家（不影響她本人）。滿十八歲後自動列入上方名單。</p>
        ${all.filter(x => (age(x.w) ?? 0) < 18).map(x => { const w = x.w, mf = famOfP(w), lf = lordFam(lord), wait = (m.home && m.home[w.id] || -99) + 30 - abs(m), ok = mf && lf && mf.id !== lf.id;
          return `<div class="h-yrow"><span><b><button class="g-pn" data-h-person="${w.id}">${esc(w.name)}</button></b>　${esc(rankOf(lord, x).label)}・${age(w)}歲・${esc(famName(mf))}・${18 - (age(w) ?? 18) <= 1 ? "明年" : (18 - (age(w) ?? 18)) + " 年後"}可侍寢</span>${ok ? `<button data-h-act="home" data-id="${w.id}"${wait > 0 ? " disabled" : ""}>${wait > 0 ? wait + " 天後可再賞" : "賞賜母家"}</button>` : ""}</div>`; }).join("")}</section>` : ""}
      <div class="h-row"><label class="h-steward">管事安排<select id="hSteward">${Object.entries(STEWARD).map(([k, v]) => `<option value="${k}"${stewardOf(m) === k ? " selected" : ""}>${v}</option>`).join("")}</select><small>${stewardOf(m) === "heir" ? "專挑宜孕之日安排" : "只照好感與名分輪流，不挑宜孕日"}</small></label></div>
      <div class="h-row"><button class="h-btn" data-h-solo>今夜獨宿</button><button class="h-btn" data-h-auto>交給管事安排一旬</button><button class="h-btn" data-h-doctor>太醫請脈</button><button class="h-btn" data-hosp="preg">太醫院</button></div>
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
    // 不在目前主君名下的已婚女子（例如只有一位妻子的人家）也能從名帖請太醫
    const m = M(), lord0 = lordOf(m), w = P(id); if (!w) return;
    const x = lord0 ? liveSpouses(lord0).find(v => v.w.id === id) : null, lord = x ? lord0 : null;
    const hus = liveSpouses(w).map(v => v.w).find(h => h.gender === "男"), hrel = hus ? liveSpouses(w).find(v => v.w === hus).r : null;
    const a = abs(m), pg = m.preg[id], known = pg && a >= pg.known, beds = bedDays(m, w), bedSet = new Set(beds);
    const start = a - (a % 30) + docMonth * 30;
    const cells = Array.from({ length: 30 }, (_, i) => { const d = start + i;
      const cls = [fertile(w, d) ? "f" : "", menses(w, d) ? "g" : "", d === a ? "t" : "", known && d === pg.at ? "c" : ""].filter(Boolean).join(" ");
      return `<span class="${cls}">${i + 1}${bedSet.has(d) ? "<i></i>" : ""}</span>`; }).join("");
    const nextFert = (() => { for (let d = a; d < a + 60; d++) if (fertile(w, d) && !(d > a && fertile(w, d - 1))) return d; return null; })();
    const yearBeds = beds.filter(d => Math.floor(d / 360) === m.year);
    // 接下來三次宜孕期（每段約四天）
    const wins = []; for (let d = a; d < a + 120 && wins.length < 3; d++) if (fertile(w, d) && (d === a || !fertile(w, d - 1))) { let e = d; while (fertile(w, e + 1)) e++; wins.push([d, e]); }
    const md = d => dateOf(d).split("・")[1] + (Math.floor(d / 360) !== m.year ? `（${Math.floor(d / 360)}年）` : "");
    const young = (age(w) ?? 0) < 18;
    box(`<div class="h-k" data-h-docid="${id}">太醫院・脈案</div><h3>${esc(w.name)}</h3>
      <p class="h-p">${x ? `${esc(rankOf(lord, x).label)}・${age(w)}歲・好感 ${favOf(m, w)}・今年侍寢 ${yearBeds.length} 次・本月 ${cntOf(m, w)}／${rankOf(lord, x).q}` : `${age(w) ?? "年歲不詳"}歲・${esc(famName(famOfP(w)))}${hus ? `・${esc(hus.name)}之${esc((REL_Q[hrel.type] || [hrel.type || "妻"])[0])}` : ""}`}</p>
      ${young ? `<p class="hint">未滿十八歲，太醫只記月信，尚不宜有孕。</p>` : !known && wins.length ? `<p class="h-p fe-wins"><b>接下來的宜孕日</b>　${wins.map(([s, e]) => esc(md(s)) + (e > s ? " 至 " + esc(dateOf(e).split("・")[1]) : "")).join("　／　")}</p>` : ""}
      ${!x && hus && !young ? (monog(hus) ? coupleBar(m, w, hus) : `<p class="hint">${esc(hus.name)}妻妾不只一位，同房請到「後宮」選主君${esc(hus.name)}安排。</p>`) : ""}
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
      <div class="h-opts">${docFrom === "hosp" ? `<button data-hosp="${hospTab}">回太醫院</button>` : x ? `<button data-h-doclist>回脈案列表</button>` : `<button data-h-close>好</button>`}</div>`);
  }

  // ---------- 一般夫妻同房（不在後宮名單裡的人家） ----------
  // 同房會過一夜（全天下共用同一本日曆）；受孕機率與後宮相同。也可以讓日子直接過到她下次宜孕日。
  const monog = h => h && liveSpouses(h).length === 1;   // 只有一位妻子的人家才在這裡同房；妻妾兩位以上的走後宮
  function coupleBar(m, w, hus) {
    const a = abs(m), done = (m.bed && m.bed[w.id] || []).includes(a), rest = m.rest[w.id] && a < m.rest[w.id];
    const nf = (() => { for (let d = a + 1; d < a + 60; d++) if (fertile(w, d) && !fertile(w, d - 1)) return d; return null; })();
    return `<div class="g-kicker" style="margin-top:4px">夫妻同房・${esc(hus.name)}</div>
      ${m.day >= 360 ? `<p class="hint">已到歲末，請先按頂部「過一年」。</p>` : rest ? `<p class="hint">產後調養中，${esc(dateOf(m.rest[w.id]).split("・")[1])}之後才宜同房。</p>` : ""}
      <div class="h-row cp-row">
        <button class="h-btn" data-cp-bed="${w.id}"${done || rest || m.day >= 360 ? " disabled" : ""}>${done ? "今夜已同房" : "今夜同房"}<span>${fertile(w, a) ? "今天是宜孕日" : "今天非宜孕日"}</span></button>
        ${nf != null && !rest && m.day < 360 ? `<button class="h-btn" data-cp-skip="${w.id}">日子過到下次宜孕日<span>${esc(dateOf(nf).split("・")[1])}・${nf - a} 天後</span></button>` : ""}
        ${m.preg[w.id] && a >= m.preg[w.id].known ? `<button class="h-btn" data-cp-talk="${w.id}">陪她說說話<span>有孕 ${Math.floor((a - m.preg[w.id].at) / 30) + 1} 個月</span></button>` : ""}
        <button class="h-btn" data-cp-day="${w.id}"${m.day >= 360 ? " disabled" : ""}>過一天</button>
      </div>`;
  }
  function coupleNight(id) {
    const m = M(), w = P(id); if (!w || m.day >= 360) return;
    const hus = liveSpouses(w).map(v => v.w).find(h => h.gender === "男"); if (!hus) return;
    const sc = SCENES[Math.floor(Math.random() * SCENES.length)];
    pending = { id: w.id, sc, lordId: hus.id, couple: true };
    box(`<div class="h-k">${dateOf(abs(m))}・夫妻同房${fertile(w, abs(m)) && !m.preg[w.id] ? "・宜孕" : ""}</div><h3>${esc(hus.name)}回到${esc(w.name)}房中</h3>
      <p class="h-p">${esc(hus.name)}回到房中。${esc(sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function advanceFor(w, m, lines, days, title) {
    const born = [], start = abs(m);
    for (let i = 0; i < days && m.day < 360; i++) {
      if (i > 0 && FE() && FE().pendingToday()) break;
      born.push(...(nextDay(m, lines, true) || [])); m = M();
      if (FE() && FE().pendingToday()) break;
    }
    const passed = abs(M()) - start, fest = FE() && FE().pendingToday();
    if (!title || passed < days) title = `日子過到${M().day < 360 ? dateOf(abs(M())).split("・")[1] : "歲末"}`;
    if (fest && passed < days) lines.push(`今天是${fest.name}，先停在這裡。看完節日的故事，再回脈案繼續。`);
    boxN(`<div class="h-k">${esc(dateOf(start))}${passed > 1 ? `　過了 ${passed} 天` : ""}</div><h3>${esc(title)}</h3>
      <div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("") || "<p>平安無事。</p>"}</div>
      <div class="h-opts">${festBtn()}<button data-h-docw="${w.id}">回${esc(w.name)}的脈案</button><button data-h-close class="g-sub">好</button></div>`);
  }
  function coupleSkip(id) {
    const m = M(), w = P(id); if (!w) return;
    const a = abs(m); let nf = null; for (let d = a + 1; d < a + 60; d++) if (fertile(w, d) && !fertile(w, d - 1)) { nf = d; break; }
    if (nf == null) return;
    advanceFor(w, m, [], nf - a, null);
  }

  // ---------- 喜訊：診出有孕、臨盆在即時自動跳出，接著演後續 ----------
  const BIRTH_NOTE = {
    1: "穩婆是京中最有名的那一位，某生產順利，母子平安。",
    2: "娘家母親一直守在床邊，某握著她的手熬過了最難的那一刻。",
    3: "丈夫在門外守了一整夜，聽見哭聲時第一個衝了進去。",
    4: "某枕下壓著那道平安符，疼得最厲害的時候，一直攥在手心裡。",
    5: "乳母早早候在偏間，孩子一落地就有人接了過去，某總算能閉眼歇一歇。",
    6: "那封寫好的家書終究沒有用上。某醒來第一件事，就是讓人把它燒了。"
  };
  let afterNews = null, newsRun = null;
  // 先把這一段（同房、過日子）的結果看完，按下關閉／迎來下一天時才接著跳喜訊
  function boxN(html) { box(html); }
  function closeOrNews() { const m = M(); if (m.news && m.news.length) { afterNews = null; return showNews(); } closeBox(); }
  function husOf(w) { return liveSpouses(w).map(v => v.w).find(h => h.gender === "男") || null; }
  function diary(p, t) { if (p) (p.diary = p.diary || []).push({ year: Y(), text: t }); }
  const pick1 = L => L[Math.floor(Math.random() * L.length)];
  const shuf = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  // 這一胎的處境：用來挑開場、挑選項、決定結果怎麼寫
  function ctxOf(m, w) {
    const pg = m.preg[w.id], hus = husOf(w), many = !!(hus && liveSpouses(hus).length > 1), isEmp = !!(hus && G().emperor && hus === G().emperor());
    const rel = hus ? ((hus.spouseRelations || []).find(r => r.id === w.id) || {}).type || "" : "";
    const others = hus ? liveSpouses(hus).map(v => v.w).filter(o => o.id !== w.id && (age(o) ?? 0) >= 16) : [];
    const rival = others.slice().sort((a, b) => favOf(m, b) - favOf(m, a))[0] || null;
    const wife = hus ? liveSpouses(hus).find(v => v.w.id !== w.id && ["婚配", "正妻", "正室", "繼室"].includes(v.r.type)) : null;
    const mom = (w.parentIds || []).map(P).find(x => x && x.gender === "女" && !x.deceased) || null;
    const sis = state.persons.find(x => x.id !== w.id && !x.deceased && x.gender === "女" && (x.parentIds || []).some(i => (w.parentIds || []).includes(i))) || null;
    const kids = (w.childIds || []).map(P).filter(k => k && !k.deceased && k.id !== undefined).length;
    return { pg, hus, many, isEmp, rel, rival, wife: wife ? wife.w : null, mom, sis, first: kids === 0, older: (age(w) ?? 0) >= 33, young: (age(w) ?? 0) < 21,
      low: ["妾", "側室"].includes(rel), fav: favOf(m, w), hn: hus ? hus.name : "家中長輩", place: hus && G().emperor && hus === G().emperor() ? "宮" : "院",
      due: dateOf(pg.at + 270).split("・")[1], fam: famName(famOfP(w)) };
  }

  // ---------- 診出有孕 ----------
  function toldScene(m, w, c) {
    const opens = [
      [`太醫診完脈，起身向${w.name}道喜：「是喜脈，已一月有餘，約在${c.due}臨盆。」`],
      [`一連幾日早起都犯噁心，${w.name}只當是吃壞了東西。倒是身邊的嬤嬤先看出了端倪，悄悄請了大夫。`, `大夫搭了一盞茶的脈，笑著說：「恭喜，是喜脈。」`],
      [`${w.name}聞不得廚房的油煙，連最愛的桂花糕也推開了。請來的大夫一搭脈，便跪下道喜。`],
      c.many ? [`請安時，${w.name}忽然一陣暈眩，扶著桌角才站穩。${c.wife ? c.wife.name : "旁人"}當即叫人傳太醫，一屋子的人都靜下來等。`, `太醫回話：「是喜脈。」滿屋的目光，一下子都落到了${w.name}身上。`] : null,
      c.first ? [`太醫說是喜脈的時候，${w.name}的手一直在抖。`, `成${c.hus ? "親" : "家"}這些日子，她其實想過很多回，真到了這一天，反倒一句話也說不出來。`] : null,
      c.older ? [`太醫連搭了三次脈，才敢開口道喜。`, `${w.name}愣了好一會兒——這個年紀，她早以為不會再有了。`] : null,
      c.young ? [`太醫道了喜，${w.name}還沒回過神，倒先問了一句：「那……我該怎麼辦？」`, `屋裡的嬤嬤們都笑了。`] : null,
      c.low ? [`大夫道喜的時候，${w.name}先是一喜，隨即又白了臉。`, `她身分低微，這個孩子是福是禍，她一時也說不準。`] : null
    ].filter(Boolean);
    const tails = [
      c.many ? `消息還沒傳出${c.place}門，各處已經有人在打聽。${c.rival ? c.rival.name + "那邊，聽說連晚膳都撤了。" : ""}` : null,
      c.many && c.rival ? `${c.rival.name}的丫鬟在廊下多站了一會兒，回去時腳步飛快。` : null,
      `${w.name}摸著小腹，半晌說不出話來。`,
      c.mom ? `${w.name}第一個想到的，是遠在娘家的母親${c.mom.name}。` : null,
      `窗外的雀兒叫得正歡，像是也聽見了。`
    ].filter(Boolean);
    const report = [`立刻稟報${c.hn}`, () => {
      m.fav[w.id] = clamp(c.fav + 6); diary(w, `診出有孕，立刻稟報了${c.hn}。`); diary(c.hus, `得知${w.name}有孕。`);
      if (c.many && c.rival) { diary(c.rival, `聽說${w.name}有孕，心中不是滋味。`); m.fav[c.rival.id] = clamp(favOf(m, c.rival) - 2); }
      try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${w.name}有孕，將於${c.due}前後臨盆`, actors: { person1Id: w.id, person2Id: c.hus ? c.hus.id : null } }); } catch (e) {}
      const r1 = c.isEmp ? pick1([`${c.hn}當即傳旨晉賞，命太醫院每日請脈。`, `${c.hn}放下奏摺就過來了，在床邊坐了很久，只說了一句：「好好養著。」`, `賞賜流水一樣送進${w.name}宮裡，連守門的小太監都分到了喜錢。`])
        : pick1([`${c.hn}高興得在廳裡來回走了好幾趟，當晚就讓廚房燉了補湯。`, `${c.hn}一聽，手裡的茶盞都沒放穩，茶水灑了半身也不覺得。`, `${c.hn}什麼也沒說，只把${w.name}的手握得很緊。`, `${c.hn}當晚就去了祠堂，在祖宗牌位前多上了一炷香。`]);
      const r2 = c.many && c.rival ? pick1([`${c.rival.name}派人送來一對金鎖，說是給未出世的孩子。${w.name}把金鎖收進了匣子，沒有戴。`, `${c.rival.name}親自來道喜，笑得比誰都真。她走後，${w.name}讓人把她坐過的那張椅子挪走了。`, `當夜，${c.rival.name}院裡的燈一直亮到天明。`]) : `${w.name}這一夜睡得很沉。`;
      return [r1, r2];
    }];
    const pool = [
      ["先瞞著，等胎坐穩再說", () => { c.pg.hidden = true; diary(w, "診出有孕，囑咐大夫先別聲張。");
        return pick1([[`${w.name}賞了大夫一包銀子，請他三個月內不要聲張。`, `大夫收了銀子，退出去時在門口停了一下，像是想說什麼，終究沒說。`], [`${w.name}照舊每日請安、照舊吃飯說笑，誰也看不出什麼。`, `只有貼身的丫鬟知道，她夜裡總是側著身睡，一隻手護在腹前。`]]); }],
      c.mom ? [`請母親${c.mom.name}來照料`, () => { c.pg.care = 2; m.fav[w.id] = clamp(c.fav + 2); diary(w, `有孕後，母親${c.mom.name}來照料。`); diary(c.mom, `女兒${w.name}有孕，前去照料。`);
        return pick1([[`${c.mom.name}第二天就到了，帶了兩箱子小衣裳，針腳一看就是早早縫好的。`, `母女倆關起門說了一下午的話。`], [`${c.mom.name}一進門就紅了眼眶，拉著${w.name}從頭看到腳，嘴裡直說「瘦了」。`]]); }] : null,
      [c.isEmp ? "請太醫院開安胎方" : "請大夫開安胎方", () => { c.pg.care = c.pg.care || 1; diary(w, "有孕後，每日服安胎藥。");
        return [pick1([`藥方開了三張，${w.name}挑了最苦的那一張，說苦的才有用。`, `藥香從此每天飄在${w.name}的${c.place === "宮" ? "宮" : "院"}子裡，連路過的人都知道了。`, `大夫叮囑了許多忌口，${w.name}讓人一條一條抄下來，貼在床頭。`])]; }],
      ["去寺裡還願祈福", () => { c.pg.care = 4; diary(w, "診出有孕後，去寺裡上香祈福，求了一道平安符。");
        return [pick1([`寺裡的老和尚給了一道平安符，說是開過光的。${w.name}把它縫進了貼身的荷包。`, `${w.name}在佛前跪了很久。旁人問她求了什麼，她只是笑，說說出來就不靈了。`])]; }],
      c.fam && famOfP(w) && c.hus && famOfP(w).id !== (c.hus.familyId) ? [`寫信回${c.fam}報喜`, () => { diary(w, `有孕後寫信回${c.fam}報喜。`); try { G().bump(famOfP(w), "prestige", 1); } catch (e) {}
        return [pick1([`家書送到${c.fam}，族裡當晚就擺了酒。${c.mom ? c.mom.name + "回信只有一行字：保重身子，別的都不要緊。" : ""}`, `${c.fam}回了一車東西，從補品到搖籃，一樣不少。`])]; }] : null,
      c.many && c.rival ? [`讓${c.rival.name}第一個知道`, () => { m.fav[c.rival.id] = clamp(favOf(m, c.rival) - 4); diary(c.rival, `${w.name}特意差人來報喜，分明是示威。`); diary(w, `有孕的消息，故意讓${c.rival.name}第一個知道。`);
        try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${w.name}有孕，消息先傳到了${c.rival.name}處`, actors: { person1Id: w.id, person2Id: c.rival.id } }); } catch (e) {}
        return [`${w.name}差人去給${c.rival.name}送點心，「順便」提了一句。`, pick1([`聽說${c.rival.name}當場打翻了茶盞。`, `${c.rival.name}笑著收下點心，說了好些吉祥話。點心原封不動地放到了第二天。`])]; }] : null,
      c.hus ? [`求${c.hn}先給孩子擬個名字`, () => { diary(c.hus, `${w.name}有孕，央他先給孩子擬名。`); m.fav[w.id] = clamp(c.fav + 3);
        return [`${c.hn}嘴上說「還早」，當晚書房的燈卻亮到很晚。`, `第二天${w.name}的枕邊多了一張紙，上頭寫了兩個名字，一個給男孩，一個給女孩。`]; }] : null,
      c.low && c.wife ? [`去求${c.wife.name}照應`, () => { diary(w, `有孕後去求正室${c.wife.name}照應。`); diary(c.wife, `${w.name}有孕，來求她照應。`);
        return pick1([[`${c.wife.name}聽完，親手扶她起來：「既然有了，就好好養著，缺什麼來同我說。」`, `這話是真心還是場面，${w.name}一時也分不清。`], [`${c.wife.name}只淡淡說了句「知道了」，第二天卻撥了兩個穩重的婆子過來。`]]); }] : null,
      c.sis ? [`先告訴姐妹${c.sis.name}`, () => { diary(w, `有孕的事，第一個告訴了${c.sis.name}。`); diary(c.sis, `${w.name}有孕，第一個告訴了她。`);
        return [`${c.sis.name}聽完，抱著${w.name}又哭又笑，說要親手給孩子做第一雙虎頭鞋。`]; }] : null
    ].filter(Boolean);
    return { title: `${w.name}有喜`, body: [...pick1(opens), pick1(tails)], opts: [report, ...shuf(pool).slice(0, 2)] };
  }

  // ---------- 胎動（約五個月） ----------
  function midScene(m, w, c) {
    const scenes = [
      () => ({ body: [`這天午後，${w.name}正倚在窗邊做針線，忽然覺得肚子裡輕輕一動。`, `她屏著氣等了一會兒——又動了一下。`],
        opts: [[`派人去請${c.hn}來摸摸看`, () => { m.fav[w.id] = clamp(c.fav + 3); diary(w, `第一次胎動，${c.hn}趕來摸了摸。`); diary(c.hus, `摸到了${w.name}腹中的胎動。`); return [`${c.hn}來的時候，孩子偏偏不動了。兩個人守著等了半個時辰，等到那一下，${c.hn}笑出了聲。`]; }],
          ["一個人靜靜感受", () => { diary(w, "第一次胎動，一個人在窗邊坐了很久。"); return [`${w.name}沒有叫人，就那樣一個人坐著，直到天色暗下來。`]; }],
          ["撫琴給孩子聽", () => { diary(w, "胎動之後，每日撫琴給腹中的孩子聽。"); return [`從那天起，${w.name}每天午後都彈一支曲子。丫鬟說，孩子一聽琴就安靜了。`]; }]] }),
      () => ({ body: [`${w.name}這些天嘴饞得厲害，半夜醒來就想吃${pick1(["酸梅", "辣子雞", "糖炒栗子", "冰鎮楊梅"])}。`, `嬤嬤們私下議論：酸兒辣女，這一胎怕是有說頭。`],
        opts: [["讓廚房連夜去做", () => { diary(w, "有孕五月，嘴饞，夜裡讓廚房做了點心。"); return [`廚房的人被叫起來，邊打呵欠邊生火。${w.name}吃了兩口就睡著了，剩下的便宜了守夜的丫鬟。`]; }],
          [`讓${c.hn}親自去買`, () => { m.fav[w.id] = clamp(c.fav + 2); diary(c.hus, `為${w.name}親自出門買吃食。`); return [`${c.hn}嘴上抱怨，第二天一早還是揣著銀子出了門。回來時鞋上全是泥，懷裡那包東西倒是一點沒碰著。`]; }],
          ["忍著，不許人聲張", () => { diary(w, "有孕嘴饞，忍著沒說。"); return [`${w.name}咬著被角忍到天亮。這件事，她到孩子出生都沒跟人提過。`]; }]] }),
      c.many && c.rival ? () => ({ body: [`${c.rival.name}差人送來一盅燉品，說是滋補安胎的好東西。`, `${w.name}掀開蓋子，聞見一股說不出的藥味。`],
        opts: [["交給太醫查驗", () => { const bad = Math.random() < .35; diary(w, bad ? `${c.rival.name}送來的燉品，太醫驗出加了不該加的東西。` : `${c.rival.name}送來的燉品，太醫驗過並無不妥。`);
            if (bad) { diary(c.rival, `送給${w.name}的燉品被驗出問題。`); m.fav[c.rival.id] = clamp(favOf(m, c.rival) - 6); try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${c.rival.name}送給有孕的${w.name}的燉品，被驗出加了東西`, actors: { person1Id: c.rival.id, person2Id: w.id } }); } catch (e) {} }
            return bad ? [`太醫驗了半天，臉色越來越難看：「這裡頭加了紅花，量不多，可長久吃下去……」`, `${w.name}沒有聲張，只讓人把燉盅原樣送了回去。${c.rival.name}收到時，臉一下子白了。`] : [`太醫驗過，說只是尋常的當歸雞湯，藥味重了些。`, `${w.name}鬆了口氣，又覺得自己多心，到底還是沒喝。`]; }],
          ["原封退回", () => { diary(w, `${c.rival.name}送來的燉品，原封退了回去。`); diary(c.rival, `送給${w.name}的燉品被原封退回。`); return [`燉盅原封不動地送了回去，連蓋子都沒揭開。`, `兩邊從此見了面，笑得比從前更客氣了。`]; }],
          ["喝了", () => { diary(w, `喝了${c.rival.name}送來的燉品。`); return [`${w.name}端起來喝了幾口，味道其實不錯。`, `丫鬟急得直跺腳，${w.name}卻說：「她若真要害我，也不會用這麼笨的法子。」`]; }]] }) : null,
      () => ({ body: [`有孕五月，${w.name}的身子漸漸重了，夜裡總睡不安穩。`, `${pick1(["窗外打了一夜的雷", "院子裡的貓叫了半宿", "她夢見了小時候住過的老宅"])}，她醒來時，枕頭濕了一片。`],
        opts: [[`讓${c.hn}夜裡陪著`, () => { m.fav[w.id] = clamp(c.fav + 3); diary(c.hus, `${w.name}有孕夜不安寢，夜裡陪著她。`); return [`${c.hn}搬了張椅子守在床邊，說等她睡著再走，結果自己先睡著了。${w.name}看著他打盹的樣子，反倒安了心。`]; }],
          ["請大夫開安神的方子", () => { diary(w, "有孕五月夜不安寢，服了安神湯。"); return [`安神湯喝下去，總算睡了個整覺。醒來時天已大亮，${w.name}覺得像是很久沒這樣睡過了。`]; }],
          [c.mom ? `寫信給母親${c.mom.name}` : "寫信回娘家", () => { diary(w, "有孕五月，夜裡睡不著，寫了一封家書。"); if (c.mom) diary(c.mom, `收到女兒${w.name}的家書。`); return [`信寫了三頁，說的都是小時候的事。寫完，她倒頭就睡著了。`]; }]] })
    ].filter(Boolean);
    const s = pick1(scenes)();
    return { title: `${w.name}・胎動`, body: s.body, opts: s.opts };
  }

  // ---------- 臨盆在即 ----------
  function nearScene(m, w, c) {
    const opens = [
      `算算日子，${w.name}再過些天就要生了。${c.pg.hidden ? "瞞了這麼久，如今肚子早已藏不住，府裡上下都知道了。" : ""}`,
      `產房已經收拾出來，熱水、剪子、白布都備下了。${w.name}每天在院子裡慢慢走幾圈，嬤嬤說這樣好生。`,
      `${w.name}這幾天總覺得肚子往下墜，穩婆摸過說：「快了，就這幾天。」`,
      c.first ? `頭一胎，${w.name}心裡沒底，夜裡常常驚醒，摸摸肚子才又睡去。` : `已經不是頭一胎了，${w.name}比旁人鎮定，反倒是身邊的人個個緊張。`
    ];
    const tails = [
      c.many && c.rival ? `${c.rival.name}這些天往${w.name}院裡走得勤，說是來看看，坐一會兒就走。` : null,
      `${c.hn}這幾天什麼事都提不起勁，一天要問好幾回。`,
      c.older ? `大夫私下說，這個年紀生產，比不得年輕時，得格外小心。` : null,
      `院子裡的石榴樹開了花，嬤嬤說是好兆頭。`
    ].filter(Boolean);
    const pool = [
      ["請最好的穩婆", () => { c.pg.care = 1; diary(w, "臨盆前，請來最有名的穩婆。"); return [pick1(["穩婆住進了偏院，每天來摸一摸胎位，說：「順著呢，放心。」", "穩婆一進門先洗了三遍手，看得旁人肅然起敬。"])]; }],
      [c.mom ? `請母親${c.mom.name}來陪產` : "請娘家人來陪產", () => { c.pg.care = 2; diary(w, "臨盆前，娘家人來陪產。"); if (c.mom) diary(c.mom, `去陪女兒${w.name}待產。`); return [`${c.mom ? c.mom.name : "娘家人"}到了，進門第一件事就是把${w.name}房裡的香換掉了。`]; }],
      c.hus ? [`讓${c.hn}守在產房外`, () => { c.pg.care = 3; diary(c.hus, `${w.name}臨盆前，答應守在產房外。`); m.fav[w.id] = clamp(c.fav + 4); return [`${c.hn}應下了。${c.isEmp ? "滿朝都在議論，說是從沒聽過這樣的事。" : "下人們私下說，這樣的主子少見。"}`]; }] : null,
      ["去廟裡求一道平安符", () => { c.pg.care = 4; diary(w, "臨盆前求了一道平安符。"); return [`平安符求回來，${w.name}把它壓在了枕頭底下。`]; }],
      ["提前挑好乳母", () => { c.pg.care = 5; diary(w, "臨盆前挑定了乳母。"); return [`挑了三天，最後選中一個嗓門大、手腳俐落的婦人。${w.name}說，聲音大的孩子才哭不怕。`]; }],
      ["寫好一封家書，以防萬一", () => { c.pg.care = 6; diary(w, "臨盆前寫好了一封家書，交代身後事。"); return [`${w.name}把信封好，交給最信任的丫鬟：「若我有什麼不測，再拆。」`, `丫鬟哭著收下，${w.name}反倒笑了：「傻丫頭，是以防萬一。」`]; }]
    ].filter(Boolean);
    return { title: `${w.name}臨盆在即`, body: [pick1(opens), pick1(tails)], opts: shuf(pool).slice(0, 3) };
  }


  // ---------- 誕生：生產後自動跳出 ----------
  function birthCtx(m, w, b) {
    const hus = (b.parentIds || []).map(P).find(x => x && x.gender === "男") || husOf(w);
    const isEmp = !!(hus && G().emperor && hus === G().emperor());
    const sp = hus ? liveSpouses(hus) : [], many = sp.length > 1;
    const rel = hus ? ((hus.spouseRelations || []).find(r => r.id === w.id) || {}).type || "" : "";
    const rival = sp.map(v => v.w).filter(o => o.id !== w.id && (age(o) ?? 0) >= 16).sort((x, y) => favOf(m, y) - favOf(m, x))[0] || null;
    const wifeR = sp.find(v => v.w.id !== w.id && ["婚配", "正妻", "正室", "繼室"].includes(v.r.type));
    const boy = b.gender === "男";
    const sibs = ((hus || w).childIds || []).map(P).filter(k => k && k.id !== b.id);
    const firstSon = boy && !sibs.some(k => k.gender === "男");
    const kidWord = boy ? (isEmp ? "皇子" : "公子") : (isEmp ? "公主" : "千金");
    return { hus, isEmp, many, rel, rival, wife: wifeR ? wifeR.w : null, boy, firstSon, first: !(w.childIds || []).some(id => id !== b.id),
      low: ["妾", "側室"].includes(rel), hn: hus ? hus.name : "家中長輩", kidWord, he: boy ? "他" : "她", fam: famName(famOfP(w)) };
  }
  let nameRun = null;
  const favFx = (m, w, d) => { const before = favOf(m, w); m.fav[w.id] = clamp(before + d); const x = m.fav[w.id] - before; return x >= 0 ? "+" + x : String(x); };
  function bornScene(m, w, b, n) {
    const c = birthCtx(m, w, b);
    const open = n.hard ? pick1([
        `從午後到後半夜，產房裡的動靜一陣緊過一陣。穩婆出來換了三回熱水，臉色一回比一回難看。天快亮時，才終於聽見一聲細細的啼哭。`,
        `胎位不正，${w.name}疼了一天一夜。大夫在外頭開了兩回方子，${c.hn}在廊下一步也沒離開。直到第二天傍晚，孩子才落地。`,
        `生到一半，${w.name}昏過去了一回。嬤嬤們掐人中、灌參湯，好不容易把人喚醒。孩子生下來時，她連看一眼的力氣都沒有了。`])
      : pick1([
        `產房裡折騰了不到兩個時辰，一聲響亮的啼哭就傳了出來。`,
        `天剛擦黑，${w.name}發動了。穩婆進去沒多久就出來報喜，說從沒見過這麼順的。`,
        `那天夜裡下著雨，產房的燈亮了半宿。雨停的時候，孩子也落地了。`,
        `${w.name}發動得突然，穩婆還在路上，孩子就已經等不及了。好在嬤嬤們都是有經驗的。`]);
    const who = c.isEmp && c.boy ? `是一位皇子。${c.firstSon ? "宮裡的鐘敲了九下——這是皇上的長子。" : "消息傳出去，各宮的人都往這邊張望。"}`
      : c.firstSon ? `是個${c.kidWord}，也是${c.hn}的長子。` : c.first ? `是個${c.kidWord}。這是${w.name}的頭一個孩子。` : `是個${c.kidWord}。`;
    const look = pick1([`孩子哭聲洪亮，小臉憋得通紅。`, `孩子眉眼像極了${w.name}，嬤嬤們都這麼說。`, `孩子小小一團，攥著拳頭不肯鬆開。`, `孩子生下來就睜著眼，四處打量。`, `孩子不哭也不鬧，只是安安靜靜地睡著。`]);
    const extra = n.hidden ? `胎坐穩以前，府裡沒幾個人知道她有孕。如今孩子落了地，滿院子的人才回過神來。`
      : c.many && c.rival && Math.random() < .5 ? pick1([`${c.rival.name}那邊派人送來了賀禮，來人說話客客氣氣，眼睛卻一直往襁褓裡瞧。`, `聽說${c.rival.name}得了消息，在屋裡坐了很久，晚膳一口也沒動。`]) : "";
    const note = n.care && BIRTH_NOTE[n.care] ? BIRTH_NOTE[n.care].replace(/某/g, w.name) : "";
    const otherName = () => { const N = window.zongzuNaming; return N ? N.makeName(b.familyId, b.gender, c.hus, w) : b.name; };
    const pool = [
      [c.isEmp ? "進產房看她" : "不顧忌諱，進產房看她", () => { const d = favFx(m, w, 6); diary(w, `生下${b.name}後，${c.hn}不顧忌諱進了產房。`);
        return [`嬤嬤們想攔，沒攔住。${c.hn}在床邊坐下，握著${w.name}的手，好半天沒說話。`, n.hard ? `${w.name}虛弱得睜不開眼，只把手指動了動。` : `${w.name}笑他：「也不怕沾了晦氣。」`, `（${w.name}好感 ${d}）`]; }],
      ["親手抱一抱孩子", () => { const d = favFx(m, w, 3); diary(c.hus, `親手抱了剛出生的${b.name}。`);
        return [`${c.hn}的手僵得像捧著一塊玉，嬤嬤在旁邊教了好幾遍。孩子倒是不認生，在他懷裡打了個哈欠。`, `（${w.name}好感 ${d}）`]; }],
      [c.isEmp ? "傳旨重賞" : "從庫裡撥一份重賞", () => { const lf = famOfP(c.hus || w), cost = c.isEmp ? 6 : 4; if (lf && G().bump) G().bump(lf, "wealth", -cost); const d = favFx(m, w, 5);
        diary(w, `生下${b.name}，得了重賞。`); return [c.isEmp ? `賞賜流水一樣送進來：金銀、綢緞、長命鎖，連接生的穩婆都得了一錠金子。` : `賞下來的東西擺了滿滿一桌，連產房裡打雜的丫鬟都各得了一吊錢。`, `（${famName(lf)}財帛 −${cost}，${w.name}好感 ${d}）`]; }],
      ["讓她自己給孩子取名", () => { const nm = otherName(); rename(b, nm); const d = favFx(m, w, 3);
        diary(w, `${c.hn}讓她給孩子取名，她取了「${nm}」。`); return [`${w.name}想了一夜，第二天一早說：「就叫${nm}吧。」`, `（${w.name}好感 ${d}）`]; }],
      ["請族中長輩取名", () => { const nm = otherName(); rename(b, nm);
        return [`族中長輩翻了三天的書，定下了「${nm}」。${w.name}聽了，沒說好也沒說不好。`, `（${w.name}好感不變）`]; }],
      [`只問了一句母子平安，便回${c.isEmp ? "御書房" : "書房"}了`, () => { const d = favFx(m, w, -4); diary(w, `生下${b.name}那天，${c.hn}只問了一句平安。`);
        return [`${c.hn}在門外問了一句，聽說母子平安，點點頭就走了。`, `${w.name}聽丫鬟回話，把臉轉向了牆裡。`, `（${w.name}好感 ${d}）`]; }],
      c.low && c.wife ? [`把孩子抱去給${c.wife.name}撫養`, () => { const d = favFx(m, w, -10); m.fav[c.wife.id] = clamp(favOf(m, c.wife) + 4); diary(w, `生下的${b.name}被抱去給${c.wife.name}撫養。`); diary(c.wife, `${w.name}所出的${b.name}抱來由她撫養。`);
        try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${w.name}所出的${b.name}，交由${c.wife.name}撫養` }); } catch (e) {}
        return [`孩子還沒滿三天，就被嬤嬤抱走了。`, `${w.name}追到門口，被人扶了回去。那天夜裡，她的屋裡一點聲音都沒有。`, `（${w.name}好感 ${d}，${c.wife.name}好感 +4）`]; }] : null,
      c.many && c.rival ? [`讓${c.rival.name}也來看看孩子`, () => { m.fav[c.rival.id] = clamp(favOf(m, c.rival) - 2); diary(c.rival, `被叫去看${w.name}新生的${b.name}。`);
        return [pick1([`${c.rival.name}抱著孩子，笑著說了許多吉利話。放下孩子時，指尖微微發白。`, `${c.rival.name}只看了一眼，說：「眉眼倒是像${c.hn}。」語氣聽不出喜怒。`]), `（${c.rival.name}好感 −2）`]; }] : null,
      famOfP(w) && famOfP(w) !== famOfP(c.hus || w) ? [`派人去${c.fam}報喜`, () => { if (G().bump) G().bump(famOfP(w), "prestige", 1); const d = favFx(m, w, 2);
        return [`報喜的人回來說，${c.fam}當天就放了鞭炮，${w.name}的母親哭了一場。`, `（${c.fam}家聲 +1，${w.name}好感 ${d}）`]; }] : null
    ].filter(Boolean);
    nameRun = { m, w, b, c };
    return { title: `${w.name}誕下${b.name}`, body: [open, who + look, extra, note], opts: [[c.isEmp ? "親自賜名" : "親自為孩子取名", null, "name"], ...shuf(pool).slice(0, 2)] };
  }
  function rename(b, nm) {
    if (!nm || nm === b.name) return; const was = b.name; b.name = nm;
    const fix = t => typeof t === "string" ? t.split(was).join(nm) : t;
    (state.chronicle || []).forEach(x => { if (x.kind === "birth" && x.personId === b.id) x.name = nm; if (x.decision) x.decision = fix(x.decision); });
    // 起居注、手記裡用到舊名字的地方一併改掉
    const m = M(); (m.log || []).forEach(l => { l[1] = fix(l[1]); });
    const fam = [b, ...(b.parentIds || []).map(P)].filter(Boolean);
    fam.forEach(p => { (p.diary || []).forEach(d => { d.text = fix(d.text); }); });
    try { saveState(); } catch (e) {} try { window.zongzuRedraw(); } catch (e) {}
  }
  const nameBonus = c => c.low || c.first ? 8 : 6;
  function nameBox() {
    const r = nameRun; if (!r) return; const { b, c, w } = r, N = window.zongzuNaming, alts = new Set();
    if (N) for (let i = 0; i < 40 && alts.size < 5; i++) { const x = N.makeName(b.familyId, b.gender, c.hus, w); if (x !== b.name) alts.add(x); }
    box(`<div class="h-k">誕生・${c.isEmp ? "賜名" : "取名"}</div><h3>為${esc(c.he)}取個名字</h3>
      <p class="h-p">${esc(w.name)}倚在枕上，看著${esc(c.hn)}提筆。屋裡的人都靜了下來。</p>
      <div class="h-name"><label>名字<input data-bn-in value="${esc(b.name)}"></label></div>
      <div class="qa-name bn-alts">${[...alts].map(x => `<button data-bn-alt="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <p class="hint">親自取名，${esc(w.name)}好感 +${nameBonus(c)}。可以改字，或點上面的名字帶入。</p>
      <div class="h-opts"><button data-bn-ok>就叫這個名字</button></div>`);
  }
  function nameOk() {
    const r = nameRun; if (!r) return; const inp = document.querySelector("#gameBox [data-bn-in]"), nm = inp && inp.value.trim(); if (!nm) return toast("請先填名字。");
    const { m, w, b, c } = r; nameRun = null; rename(b, nm);
    const d = favFx(m, w, nameBonus(c));
    diary(w, `${c.hn}親自為${b.name}取了名字。`); diary(b, `名字是${c.isEmp ? "父皇親自賜的" : c.hus ? "父親親自取的" : "長輩取的"}。`);
    log(m, `${c.hn}為${w.name}所出的孩子取名${nm}（好感 ${d}）`); setM(m);
    const lines = [pick1([`${c.hn}寫下「${nm}」，${w.name}輕輕唸了一遍，又唸了一遍。`, `「${nm}。」${w.name}低頭對著襁褓裡的孩子說，「這是你爹給你取的名字。」`, `名字寫在紅紙上，貼在了床頭。${w.name}說，等孩子長大了要親口告訴${c.he}。`]),
      c.isEmp ? `賜名的旨意傳遍後宮，誰都知道這孩子在皇上心裡的分量。` : c.low ? `嬤嬤悄悄說，妾室所出的孩子能得主君親自取名，是天大的體面。` : "", `（${w.name}好感 ${d}）`].filter(Boolean);
    const more = (m.news || []).length; newsRun = null;
    box(`<div class="h-k">誕生</div><h3>${esc(w.name)}誕下${esc(nm)}</h3><div class="h-res">${lines.map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div>
      <div class="h-opts"><button data-news-next>${more ? "還有喜訊" : afterNews ? "接著看" : "好"}</button></div>`);
    try { saveState(); } catch (e) {}
  }
  // ---------- 滿月：生產三十天後自動跳出 ----------
  function moonScene(m, w, b) {
    const c = birthCtx(m, w, b), lf = famOfP(c.hus || w);
    const open = pick1([`${b.name}滿月了。孩子比剛生下來時長開了些，${w.name}抱著不肯撒手。`, `轉眼${b.name}已經滿月，${w.name}也出了月子，氣色好了許多。`, `${b.name}滿月這天，一早就有人來問：滿月酒怎麼辦？`]);
    const big = [c.isEmp ? "大宴各宮，慶賀滿月" : "大辦滿月酒", () => { const cost = c.isEmp ? 8 : 6; if (lf && G().bump) { G().bump(lf, "wealth", -cost); G().bump(lf, "prestige", 1); } const d = favFx(m, w, 4);
      try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${c.hn}為${b.name}大辦滿月` }); } catch (e) {}
      diary(w, `${b.name}滿月，${c.hn}大辦了一場。`);
      return [c.isEmp ? `宴開在御花園，各宮都來了。${c.many && c.rival ? c.rival.name + "送的賀禮最重，坐的位置卻離主位最遠。" : "孩子被抱出來轉了一圈，收了一身的金鎖。"}` : `酒席擺了二十桌，親戚朋友來了一院子。孩子被抱出來見人，收了滿滿一匣子的金鎖銀鐲。`, `（${famName(lf)}財帛 −${cost}、家聲 +1，${w.name}好感 ${d}）`]; }];
    const pool = [
      ["請畫師給母子畫一幅像", () => { const d = favFx(m, w, 3); diary(w, `${b.name}滿月，與孩子同畫了一幅像。`); return [`畫師畫了三天。畫上的${w.name}低頭看著懷裡的孩子，比真人還溫柔幾分。`, `（${w.name}好感 ${d}）`]; }],
      ["剪下胎髮，收進錦囊", () => { diary(w, `把${b.name}的胎髮收進了錦囊。`); return [`那一小撮胎髮用紅繩紮好，收進了${w.name}妝匣的最底層。`, `（${w.name}好感不變）`]; }],
      ["只請自家人吃頓飯", () => { const d = favFx(m, w, 2); return [`一家人圍著桌子，孩子被傳來傳去，最後在${c.hn}懷裡睡著了。`, `（${w.name}好感 ${d}）`]; }],
      ["不辦了，省些麻煩", () => { const d = favFx(m, w, -3); diary(w, `${b.name}滿月，沒有辦酒。`); return [`${w.name}嘴上說不要緊。那天晚上，她一個人給孩子穿上了早就縫好的新衣裳。`, `（${w.name}好感 ${d}）`]; }]
    ];
    return { title: `${b.name}滿月`, body: [open], opts: [big, ...shuf(pool).slice(0, 2)] };
  }
  function showNews() {
    const m = M(); const n = m.news.shift(); setM(m);
    const w = P(n.id), pg = m.preg[n.id];
    if (n.kind === "born" || n.kind === "moon") {
      const b = P(n.baby); if (!w || !b) return nextNews();
      const sc = n.kind === "born" ? bornScene(m, w, b, n) : moonScene(m, w, b);
      newsRun = { opts: sc.opts, w, b, title: sc.title, kind: n.kind }; setM(m);
      return box(`<div class="h-k">${n.kind === "born" ? "誕生" : "滿月"}・${esc(dateOf(n.at != null ? n.at : abs(m) - (n.kind === "born" ? 1 : 0)))}</div><h3>${esc(sc.title)}</h3>${sc.body.filter(Boolean).map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
        <div class="h-opts">${sc.opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
    }
    if (!w || !pg) return nextNews();
    const c = ctxOf(m, w);
    const sc = n.kind === "told" ? toldScene(m, w, c) : n.kind === "mid" ? midScene(m, w, c) : nearScene(m, w, c);
    newsRun = { opts: sc.opts, w, title: sc.title };
    setM(m);
    box(`<div class="h-k">${n.kind === "mid" ? "胎動" : "喜訊"}・${esc(dateOf(abs(m)))}</div><h3>${esc(sc.title)}</h3>${sc.body.filter(Boolean).map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${sc.opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function chooseNews(i) {
    if (!newsRun) return; const o = newsRun.opts[i]; let res = [];
    if (o[2] === "name") return nameBox();
    const retitle = () => { if (newsRun.kind === "born" && newsRun.b) newsRun.title = `${newsRun.w.name}誕下${newsRun.b.name}`; };
    try { res = o[1]() || []; } catch (e) { console.error(e); }
    retitle();
    const m = M(); setM(m); try { saveState(); } catch (e) {}
    const more = (m.news || []).length;
    box(`<div class="h-k">${newsRun.kind === "born" ? "誕生" : newsRun.kind === "moon" ? "滿月" : "喜訊"}</div><h3>${esc(newsRun.title)}</h3><div class="h-res">${res.map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div>
      <div class="h-opts"><button data-news-next>${more ? "還有喜訊" : afterNews ? "接著看" : "好"}</button></div>`);
    newsRun = null;
  }
  function nextNews() { const m = M(); if (m.news && m.news.length) return showNews(); if (afterNews) { const h = afterNews; afterNews = null; box(h); } else document.getElementById("gameSheet").classList.remove("on"); }

  // ---------- 太醫院：全天下的有孕者、受孕週期、同房紀錄 ----------
  let docFrom = null, hospTab = "preg", hospFilter = "all", hospAll = false, hospDel = null;
  function hospital(tab) {
    if (tab) { if (tab !== hospTab) hospDel = null; hospTab = tab; } docFrom = null;
    const m = M(), a = abs(m);
    const tabs = [["preg", "有孕"], ["cycle", "受孕週期"], ["bed", "同房紀錄"]];
    const nm = w => `<button class="g-pn" data-hosp-w="${w.id}">${esc(w.name)}</button>`;
    let body = "";
    if (hospTab === "preg") {
      const L = Object.keys(m.preg).map(k => ({ w: P(k), pg: m.preg[k] })).filter(x => x.w && !x.w.deceased).sort((p, q) => p.pg.at - q.pg.at);
      body = L.map(({ w, pg }) => { const h = husOf(w), told = a >= pg.known, left = pg.at + 270 - a;
        return `<div class="hp-row"><div>${nm(w)}<small>${esc(famName(famOfP(w)))}${h ? "・" + esc(h.name) + "之" + esc(((h.spouseRelations || []).find(r => r.id === w.id) || {}).type || "妻") : ""}</small></div>
          <p>受孕 ${esc(dateOf(pg.at).split("・")[1])}・${told ? "已診出" : `尚未診出（約 ${pg.known - a} 天後）`}${pg.hidden ? "・暗中安胎" : ""}<br>預產 ${esc(dateOf(pg.at + 270).replace("星曆 ", ""))}・還有 ${left} 天　<button class="g-pn hp-del${hospDel === w.id ? " on" : ""}" data-hosp-del="${w.id}">${hospDel === w.id ? "確定刪除？" : "刪除"}</button></p></div>`; }).join("") || `<p class="hint">目前沒有人懷孕。</p>`;
    } else if (hospTab === "cycle") {
      const L = state.persons.filter(w => !w.deceased && w.gender === "女" && (age(w) ?? 0) >= 18 && (age(w) ?? 99) <= 45 && husOf(w)).map(w => {
        const pg = m.preg[w.id]; let nf = null; for (let d = a; d < a + 60; d++) if (fertile(w, d) && (d === a || !fertile(w, d - 1))) { nf = d; break; }
        const st = pg ? (a >= pg.known ? "有孕" : "有孕（未診出）") : (m.rest[w.id] || 0) > a ? "產後調養" : menses(w, a) ? "月信" : fertile(w, a) ? "宜孕" : "";
        return { w, nf, st, pg };
      }).filter(x => hospFilter === "all" || (hospFilter === "today" ? x.st === "宜孕" : !x.pg && x.nf != null && x.nf - a <= 7)).sort((p, q) => (p.pg ? 1 : 0) - (q.pg ? 1 : 0) || (p.nf ?? 999) - (q.nf ?? 999));
      body = `<div class="qa-seg hp-filter">${[["all", "全部"], ["today", "今天宜孕"], ["week", "七天內宜孕"]].map(([k, t]) => `<button data-hosp-f="${k}" class="${hospFilter === k ? "on" : ""}">${t}</button>`).join("")}</div>` +
        (L.map(({ w, nf, st, pg }) => { const h = husOf(w);
          return `<div class="hp-row"><div>${nm(w)}<small>${age(w)}歲・${h ? esc(h.name) + (monog(h) ? "" : "（後宮）") : ""}</small></div>
            <p>${st ? `<b class="hp-st">${st}</b>　` : ""}週期 ${cyc(w)} 天${!pg && nf != null ? `・${nf === a ? "今天起宜孕" : "下次宜孕 " + esc(dateOf(nf).split("・")[1]) + "（" + (nf - a) + " 天後）"}` : ""}<br>受孕數值 ${conceiveRate(m, w)}%</p></div>`; }).join("") || `<p class="hint">沒有符合的人。</p>`);
    } else {
      const rows = []; Object.keys(m.bed || {}).forEach(k => { const w = P(k); if (!w) return; (m.bed[k] || []).forEach(d => rows.push({ d, w })); });
      rows.sort((p, q) => q.d - p.d);
      const shown = hospAll ? rows : rows.slice(0, 40);
      body = shown.map(({ d, w }) => { const h = husOf(w), pg = m.preg[w.id], hit = pg && pg.at === d;
        return `<div class="hp-row hp-bed"><span>${esc(dateOf(d).replace("星曆 ", "").replace(" 年・", "年 "))}</span><p>${h ? esc(h.name) + " × " : ""}${nm(w)}${fertile(w, d) ? "<i>宜孕日</i>" : ""}${hit ? `<i class="hp-hit">這一夜有了</i>` : ""}</p></div>`; }).join("") || `<p class="hint">尚無同房紀錄。</p>`;
      if (rows.length > 40) body += `<button class="g-more" data-hosp-all>${hospAll ? "收起" : `看全部 ${rows.length} 筆`}</button>`;
    }
    box(`<div class="h-k">太醫院・${esc(m.day < 360 ? dateOf(a) : "歲末")}</div><h3>太醫院</h3>
      <div class="hp-tabs">${tabs.map(([k, t]) => `<button data-hosp="${k}" class="${hospTab === k ? "on" : ""}">${t}${k === "preg" ? `・${Object.keys(m.preg).length}` : ""}</button>`).join("")}</div>
      <div class="hp-body">${body}</div>
      <p class="hint">點名字看她的脈案與月曆。「有孕（未診出）」只有說書人看得到，府裡還不知道。</p>
      <div class="h-opts"><button data-h-close>好</button></div>`);
  }

  window.zongzuHarem = {
    hospital: t => hospital(t),
    render: () => render(),
    doctor: id => { docMonth = 0; docFrom = null; doctor(id); },
    // 節日裡的好感變化（只動已在主君名下的妻妾）
    bumpFav(w, d) { if (!w) return; const m = M(); m.fav[w.id] = clamp(favOf(m, w) + d); setM(m); }
  };
  function box(html) { const el = document.getElementById("gameBox"); el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; linkNames(el); document.getElementById("gameSheet").classList.add("on"); hideBack(); }
  // 把劇情文字裡出現的人名做成可點的連結（按鈕、輸入框裡的字不動）
  let nameRe = null, nameKey = "";
  function linkNames(root) {
    const L = (state.persons || []).filter(p => p.name && p.name.length >= 2);
    const key = L.length + ":" + (state.nextPersonId || 0) + ":" + L.reduce((n, p) => n + p.name.length, 0);
    if (key !== nameKey) { nameKey = key; const map = new Map(); L.slice().sort((a, b) => (a.deceased ? 1 : 0) - (b.deceased ? 1 : 0)).forEach(p => { if (!map.has(p.name)) map.set(p.name, p.id); });
      const names = [...map.keys()].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      nameRe = names.length ? { re: new RegExp(names.join("|"), "g"), map } : null; }
    if (!nameRe || !root) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("button, input, label, textarea, select, .h-k, .g-box-k, .fe-k") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(t => {
      const txt = t.nodeValue; nameRe.re.lastIndex = 0; if (!nameRe.re.test(txt)) return; nameRe.re.lastIndex = 0;
      const frag = document.createDocumentFragment(); let last = 0, mm;
      while ((mm = nameRe.re.exec(txt))) {
        if (mm.index > last) frag.appendChild(document.createTextNode(txt.slice(last, mm.index)));
        const b = document.createElement("button"); b.className = "g-pn"; b.dataset.scenePerson = nameRe.map.get(mm[0]); b.textContent = mm[0]; frag.appendChild(b);
        last = mm.index + mm[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  }
  window.zongzuLinkNames = linkNames;
  // 從劇情裡點人名：先把劇情收起來，看完名帖可以按「回到劇情」接著看
  let stash = null;
  function openFromScene(id) {
    const el = document.getElementById("gameBox"), sh = document.getElementById("gameSheet");
    stash = sh.classList.contains("on") ? el.innerHTML : null;
    sh.classList.remove("on");
    if (window.zongzuSelect) window.zongzuSelect(id);
    if (stash) showBack();
  }
  function showBack() {
    let b = document.getElementById("sceneBack");
    if (!b) { b = document.createElement("button"); b.id = "sceneBack"; b.textContent = "回到劇情"; document.body.appendChild(b);
      b.addEventListener("click", () => { if (!stash) return hideBack(); const el = document.getElementById("gameBox"); el.innerHTML = stash; hideBack(); const ps = document.getElementById("personSheet"); if (ps) ps.classList.remove("on"); document.getElementById("gameSheet").classList.add("on"); }); }
    b.hidden = false;
  }
  function hideBack() { stash = null; const b = document.getElementById("sceneBack"); if (b) b.hidden = true; }
  window.zongzuOpenFromScene = openFromScene;
  function closeBox() { document.getElementById("gameSheet").classList.remove("on"); }

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(render, 0);
    const uyv = window.updateYearViews;
    if (uyv) window.updateYearViews = function () { const r = uyv.apply(this, arguments); try { showDate(); } catch (e) {} return r; };
    document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "harem") render(); });
    document.getElementById("haremView").addEventListener("click", e => {
      const hpn = e.target.closest("[data-h-person]"); if (hpn) { if (window.zongzuSelect) window.zongzuSelect(Number(hpn.dataset.hPerson)); return; }
      const rc = e.target.closest("[data-h-rec]"); if (rc) return rc.dataset.hRec === "bed" ? summon(Number(rc.dataset.id)) : summon(Number(rc.dataset.id), true);
      const s = e.target.closest("[data-h-summon]"); if (s) return menu(Number(s.dataset.hSummon));
      if (e.target.closest("[data-h-solo]")) return solo();
      if (e.target.closest("[data-h-auto]")) return autoTen();
      if (e.target.closest("[data-h-autofest]")) return autoTen(true);
      if (e.target.closest("[data-h-doctor]")) { docMonth = 0; return doctorList(); }
      const hp0 = e.target.closest("[data-hosp]"); if (hp0) { hospAll = false; return hospital(hp0.dataset.hosp); }
      const ha = e.target.closest("[data-h-act=home]"); if (ha && !ha.disabled) return doHome(Number(ha.dataset.id));
    });
    document.getElementById("haremView").addEventListener("change", e => {
      if (e.target.id === "hLord") { const m = M(); m.lord = Number(e.target.value); setM(m); render(); }
      if (e.target.id === "hSteward") { const m = M(); m.steward = e.target.value; setM(m); render(); }
    });
    document.getElementById("gameSheet").addEventListener("click", e => {
      const c = e.target.closest("[data-h-choice]"); if (c && pending) return finish(Number(c.dataset.hChoice));
      const hpn = e.target.closest("[data-h-person], [data-scene-person]"); if (hpn) return openFromScene(Number(hpn.dataset.hPerson || hpn.dataset.scenePerson));
      const act = e.target.closest("[data-h-act]");
      if (act && !act.disabled) { const id = Number(act.dataset.id), k = act.dataset.hAct;
        if (k === "bed") return summon(id); if (k === "talk") return summon(id, true); if (k === "gift") return giftMenu(id); if (k === "home") return doHome(id); }
      const vs = e.target.closest("[data-h-visit]"); if (vs) return visitChild(Number(vs.dataset.id), Number(vs.dataset.hVisit));
      const gf = e.target.closest("[data-h-gift]"); if (gf && !gf.disabled) return doGift(Number(gf.dataset.id), Number(gf.dataset.hGift));
      if (e.target.closest("[data-h-close]")) return closeOrNews();
      if (e.target.closest("[data-h-news]")) { afterNews = null; return showNews(); }
      const nw = e.target.closest("[data-news]"); if (nw && newsRun) return chooseNews(Number(nw.dataset.news));
      if (e.target.closest("[data-news-next]")) return nextNews();
      const ba = e.target.closest("[data-bn-alt]"); if (ba) { const inp = document.querySelector("#gameBox [data-bn-in]"); if (inp) inp.value = ba.dataset.bnAlt; return; }
      if (e.target.closest("[data-bn-ok]")) return nameOk();
      const hp = e.target.closest("[data-hosp]"); if (hp) { hospAll = false; return hospital(hp.dataset.hosp); }
      const hf = e.target.closest("[data-hosp-f]"); if (hf) { hospFilter = hf.dataset.hospF; return hospital(); }
      if (e.target.closest("[data-hosp-all]")) { hospAll = !hospAll; return hospital(); }
      const hw = e.target.closest("[data-hosp-w]"); if (hw) { docMonth = 0; doctor(Number(hw.dataset.hospW)); docFrom = "hosp"; return doctor(Number(hw.dataset.hospW)); }
      const cb = e.target.closest("[data-cp-bed]"); if (cb && !cb.disabled) return coupleNight(Number(cb.dataset.cpBed));
      const ct = e.target.closest("[data-cp-talk]"); if (ct) { const w = P(ct.dataset.cpTalk), hus = w && liveSpouses(w).map(v => v.w).find(h => h.gender === "男"); if (!w || !hus) return; const mm = M(), pt = pregTalk(mm, w); pending = { id: w.id, sc: pt.sc, talk: true, preg: true, lordId: hus.id, couple: true };
        return box(`<div class="h-k">${dateOf(abs(mm))}・有孕${pt.mo}個月</div><h3>${esc(hus.name)}陪${esc(w.name)}說話</h3><p class="h-p">${esc(fillT(pt.sc[0], hus, w, pt.mo))}</p><div class="h-opts">${pt.sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`); }
      const vc = e.target.closest("[data-h-vch]"); if (vc && visitRun) return chooseVisit(Number(vc.dataset.hVch));
      const hd = e.target.closest("[data-hosp-del]"); if (hd) { const id = Number(hd.dataset.hospDel); if (hospDel !== id) { hospDel = id; return hospital(); } const mm = M(), w = P(id); delete mm.preg[id]; mm.news = (mm.news || []).filter(n => n.id !== id); log(mm, `撤銷${w ? w.name : ""}有孕紀錄`); setM(mm); hospDel = null; toast(`已刪除${w ? w.name : ""}的有孕紀錄。`); return hospital(); }
      const cs = e.target.closest("[data-cp-skip]"); if (cs) return coupleSkip(Number(cs.dataset.cpSkip));
      const cd = e.target.closest("[data-cp-day]"); if (cd && !cd.disabled) { const w = P(cd.dataset.cpDay); return advanceFor(w, M(), [], 1, "過了一天"); }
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
      // 過完年立刻跳出這一年的喜訊（生產、滿月等），全部看完再回到歲末年報
      const nn = (M().news || []).length, gb = document.getElementById("gameBox"), sh = document.getElementById("gameSheet");
      if (nn) { afterNews = null; if (gb && sh.classList.contains("on")) { const tmp = gb.cloneNode(true); tmp.querySelectorAll(":scope > .g-x").forEach(x => x.remove()); afterNews = tmp.innerHTML; } showNews(); }
      return r;
    };
  });
})();
