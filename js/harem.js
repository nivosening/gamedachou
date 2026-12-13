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
    // 一般夫妻同房（pending.couple）與後宮共用同一套劇情；主君換成她的丈夫
    const m = M(), lord = pending.lordId ? P(pending.lordId) : lordOf(m), x = liveSpouses(lord).find(v => v.w.id === pending.id), w = x.w, couple = !!pending.couple;
    const delta = pending.sc[1][choice][1], a = abs(m), lines = [];
    const talk = pending.talk;
    let g = talk ? 2 + delta * 0.5 + (m.preg[w.id] ? 2 : 0) : 3 + delta * 0.6; if (m.last[w.id] === a - 1) g *= .5;
    const before = favOf(m, w); m.fav[w.id] = clamp(before + g);
    if (!talk) m.cnt[w.id] = [monthKey(m), cntOf(m, w) + 1];
    m.last[w.id] = a;
    const opt = pending.sc[1][choice];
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
    boxN(`<div class="h-k">${dateOf(abs(m) - 1)}</div><h3>夜深了</h3><div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("")}</div>${born.map(namer).join("")}<div class="h-opts">${festBtn() || `<button data-h-close>迎來${m.day < 360 ? esc(dateOf(abs(m)).split("・")[1]) : "歲末"}</button>`}</div>`);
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
        const lord = (w.spouseRelations || []).map(r => P(r.id)).find(h => h && h.gender === "男" && !h.deceased) || null;
        const b = makeBaby(w, lord, a);
        delete m.preg[k]; m.rest[k] = a + 40; m.fav[k] = clamp(favOf(m, w) + 12);
        const note = b && pg.care ? BIRTH_NOTE[pg.care].replace(/某/g, w.name) : "";
        if (note) { lines.push(note); diary(w, note); }
        if (b) { lines.push(`${w.name}誕下一位${b.gender === "男" ? (lord && G().emperor && lord === G().emperor() ? "皇子" : "公子") : (lord && G().emperor && lord === G().emperor() ? "公主" : "千金")}！`); log(m, `${w.name}誕下${b.name}${note ? "。" + note : ""}`); born.push(b); }
      }
    });
    return born;
  }
  function makeBaby(mom, dad, at) {
    const md = at != null ? dateOf(at).split("・")[1] : "";
    const fam = dad && dad.familyId ? state.families.find(f => f.id === dad.familyId) : state.families.find(f => f.id === mom.familyId);
    const gender = Math.random() < .5 ? "男" : "女";
    const N = window.zongzuNaming;
    const name = N ? N.makeName(fam ? fam.id : mom.familyId, gender, dad, mom) : (fam ? fam.name : "") + "某";
    const rel = dad ? (dad.spouseRelations || []).find(r => r.id === mom.id) : null;
    const baby = addPerson({
      name, gender,
      role: rel && ["婚配", "正妻", "正室", "繼室", "平妻", "入贅"].includes(rel.type) ? "嫡支子女" : "庶出子女",
      familyId: fam ? fam.id : mom.familyId, occupation: "", residence: (dad && dad.residence) || mom.residence || "",
      ageOrBirthInput: String(Y()), notes: `${mom.name}所出${md ? `，生於星曆 ${Y()} 年${md}` : ""}。`
    });
    if (!baby) return null;
    linkParentChild(mom, baby, {}); if (dad) linkParentChild(dad, baby, {});
    normalizeRelations();
    if (md) baby.birthDate = md;
    recordChronicle({ year: Y(), kind: "birth", personId: baby.id, name: baby.name, motherId: mom.id, fatherId: dad ? dad.id : null, date: md || null, day: at != null ? at % 360 : null });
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
    boxN(`<div class="h-k">${passed >= 10 && passed < 12 ? "一旬過去" : `過了 ${passed} 天`}</div><h3>${esc(mm.day < 360 ? dateOf(abs(mm)).split("・")[1] : "歲末")}</h3><div class="h-res">${news.map(n => `<p><b>${esc(n)}</b></p>`).join("")}${shown.map(l => `<p>${esc(l)}</p>`).join("")}</div>${born.map(namer).join("")}<div class="h-opts">${festBtn() || `<button data-h-close>好</button>`}</div>`);
  }
  function yearEnd() { box(`<h3>已到歲末</h3><p class="h-p">今年的日子已經過完。按頂部「過一年」進入新的一年，懷胎中的妻妾會照常臨盆。</p><div class="h-opts"><button data-h-close>知道了</button></div>`); }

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
        <div class="h-date">${m.day < 360 ? esc(dateOf(abs(m))) : `星曆 ${m.year} 年・歲末`}</div>
      </div>
      ${festBar(m)}
      <p class="h-lead">今夜可同房的有 <b>${av}</b> 位，其餘可以談心或賞賜。標「宜孕」者正值可受孕之期。點牌子選擇要做什麼。${minors ? `<span class="hint">（另有 ${minors} 位未滿十八歲，在「${youngLabel}」名冊學習禮儀。）</span>` : ""}</p>
      <div class="h-cards">${adults.map(x => { const st = status(m, lord, x), w = x.w, f = favOf(m, w);
        return `<button class="h-card${st.ok ? "" : " talkonly"}" data-h-summon="${w.id}">${st.tag ? `<span class="h-tag ${st.cls || ""}">${st.tag}</span>` : ""}<span class="h-rk">${esc(rankOf(lord, x).label)}・${age(w)}歲</span><span class="h-nm">${esc(w.name)}</span><span class="h-fv">好感 ${f}<i><b style="width:${f}%"></b></i></span><span class="h-st">${st.ok ? "" : "僅可談心・"}${esc(st.s)}${(w.childIds || []).length ? `・子女 ${w.childIds.length}` : ""}</span></button>`; }).join("")}</div>
      ${minors ? `<section class="h-young"><div class="g-kicker">${youngLabel}・${minors} 人</div><p class="hint">${isEmp ? "冊封後在宮中學習禮儀" : "入門後先學規矩"}，未滿十八歲不能同房，只能賞賜母家（不影響她本人）。滿十八歲後自動列入上方名單。</p>
        ${all.filter(x => (age(x.w) ?? 0) < 18).map(x => { const w = x.w, mf = famOfP(w), lf = lordFam(lord), wait = (m.home && m.home[w.id] || -99) + 30 - abs(m), ok = mf && lf && mf.id !== lf.id;
          return `<div class="h-yrow"><span><b>${esc(w.name)}</b>　${esc(rankOf(lord, x).label)}・${age(w)}歲・${esc(famName(mf))}・${18 - (age(w) ?? 18) <= 1 ? "明年" : (18 - (age(w) ?? 18)) + " 年後"}可侍寢</span>${ok ? `<button data-h-act="home" data-id="${w.id}"${wait > 0 ? " disabled" : ""}>${wait > 0 ? wait + " 天後可再賞" : "賞賜母家"}</button>` : ""}</div>`; }).join("")}</section>` : ""}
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
      <div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("") || "<p>平安無事。</p>"}</div>${born.map(namer).join("")}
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
  function boxN(html) { const m = M(); if (m.news && m.news.length) { afterNews = html; showNews(); } else box(html); }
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

  function showNews() {
    const m = M(); const n = m.news.shift(); setM(m);
    const w = P(n.id), pg = m.preg[n.id];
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
    try { res = o[1]() || []; } catch (e) { console.error(e); }
    const m = M(); setM(m); try { saveState(); } catch (e) {}
    const more = (m.news || []).length;
    box(`<div class="h-k">喜訊</div><h3>${esc(newsRun.title)}</h3><div class="h-res">${res.map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div>
      <div class="h-opts"><button data-news-next>${more ? "還有喜訊" : afterNews ? "接著看" : "好"}</button></div>`);
    newsRun = null;
  }
  function nextNews() { const m = M(); if (m.news && m.news.length) return showNews(); if (afterNews) { const h = afterNews; afterNews = null; box(h); } else document.getElementById("gameSheet").classList.remove("on"); }

  // ---------- 太醫院：全天下的有孕者、受孕週期、同房紀錄 ----------
  let docFrom = null, hospTab = "preg", hospFilter = "all", hospAll = false;
  function hospital(tab) {
    if (tab) hospTab = tab; docFrom = null;
    const m = M(), a = abs(m);
    const tabs = [["preg", "有孕"], ["cycle", "受孕週期"], ["bed", "同房紀錄"]];
    const nm = w => `<button class="g-pn" data-hosp-w="${w.id}">${esc(w.name)}</button>`;
    let body = "";
    if (hospTab === "preg") {
      const L = Object.keys(m.preg).map(k => ({ w: P(k), pg: m.preg[k] })).filter(x => x.w && !x.w.deceased).sort((p, q) => p.pg.at - q.pg.at);
      body = L.map(({ w, pg }) => { const h = husOf(w), told = a >= pg.known, left = pg.at + 270 - a;
        return `<div class="hp-row"><div>${nm(w)}<small>${esc(famName(famOfP(w)))}${h ? "・" + esc(h.name) + "之" + esc(((h.spouseRelations || []).find(r => r.id === w.id) || {}).type || "妻") : ""}</small></div>
          <p>受孕 ${esc(dateOf(pg.at).split("・")[1])}・${told ? "已診出" : `尚未診出（約 ${pg.known - a} 天後）`}${pg.hidden ? "・暗中安胎" : ""}<br>預產 ${esc(dateOf(pg.at + 270).replace("星曆 ", ""))}・還有 ${left} 天</p></div>`; }).join("") || `<p class="hint">目前沒有人懷孕。</p>`;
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
      const act = e.target.closest("[data-h-act]");
      if (act && !act.disabled) { const id = Number(act.dataset.id), k = act.dataset.hAct;
        if (k === "bed") return summon(id); if (k === "talk") return summon(id, true); if (k === "gift") return giftMenu(id); if (k === "home") return doHome(id); }
      const vs = e.target.closest("[data-h-visit]"); if (vs) return visitChild(Number(vs.dataset.id), Number(vs.dataset.hVisit));
      const gf = e.target.closest("[data-h-gift]"); if (gf && !gf.disabled) return doGift(Number(gf.dataset.id), Number(gf.dataset.hGift));
      if (e.target.closest("[data-h-close]")) return closeBox();
      const nw = e.target.closest("[data-news]"); if (nw && newsRun) return chooseNews(Number(nw.dataset.news));
      if (e.target.closest("[data-news-next]")) return nextNews();
      const hp = e.target.closest("[data-hosp]"); if (hp) { hospAll = false; return hospital(hp.dataset.hosp); }
      const hf = e.target.closest("[data-hosp-f]"); if (hf) { hospFilter = hf.dataset.hospF; return hospital(); }
      if (e.target.closest("[data-hosp-all]")) { hospAll = !hospAll; return hospital(); }
      const hw = e.target.closest("[data-hosp-w]"); if (hw) { docMonth = 0; doctor(Number(hw.dataset.hospW)); docFrom = "hosp"; return doctor(Number(hw.dataset.hospW)); }
      const cb = e.target.closest("[data-cp-bed]"); if (cb && !cb.disabled) return coupleNight(Number(cb.dataset.cpBed));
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
      return r;
    };
  });
})();
