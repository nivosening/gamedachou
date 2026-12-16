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
  // 18禁劇情（adult.js）；沒載入時照原本的同房劇情抽
  const PREG_BED = [
    ["{W}的肚子已經顯了，側躺著才睡得舒服。{L}進來時，她正一手撐著腰，慢慢往床裡挪。",
      [["從背後抱住她", 5, "他從背後環住她，手掌輕輕覆在她隆起的小腹上。孩子像是知道似的，踢了一下。兩人都笑了。\n那一夜他動作慢得出奇，每一下都小心翼翼，像是怕碰碎了什麼。她反倒嫌他太拘謹，轉過頭來吻他。"],
       ["只是陪她躺著說話", 3, "他替她墊好了腰後的軟枕，兩人並肩躺著，說孩子的名字，說孩子會像誰。說著說著，她就睡著了。"]]],
    ["有了身孕以後，{W}反倒比從前更黏人。{L}才坐下，她就靠了過來，說太醫說了，胎坐穩了，不妨事。",
      [["那就依她", 5, "他還是不敢用力，她卻不肯讓他只是規規矩矩地抱著。燭火映著她圓起來的身形，比從前更柔，也更大膽。\n事後她枕在他臂彎裡，拉著他的手放在肚子上：「你聽，他也醒了。」"],
       ["說還是小心為上", 1, "她嘟著嘴背過身去，過了一會兒，又自己轉了回來，把他的手拉過去當枕頭。"]]],
    ["{W}有孕幾個月，身子重了，夜裡常常腿抽筋。{L}來時，她正疼得咬著唇，不敢出聲。",
      [["替她揉腿", 4, "他坐在床尾，把她的腳擱在自己膝上，一下一下地揉。揉著揉著，她不疼了，看著他的眼神卻熱了起來。\n後來的事，兩人都很溫柔。"],
       ["叫丫鬟來伺候", -1, "丫鬟進來揉了半天，他在一旁看著，什麼也沒做。她心裡有些涼。"]]]
  ];
  const pickBed = (x, m, lord) => (x && x.w && m.preg[x.w.id] && abs(m) >= m.preg[x.w.id].known) ? PREG_BED[Math.floor(Math.random() * PREG_BED.length)] : window.ZONGZU_ADULT ? window.ZONGZU_ADULT.pickBed(SCENES, x, (m.bed || {})[x.w.id], Y(), lord || P(m.lord)) : SCENES[Math.floor(Math.random() * SCENES.length)];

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
  const ymd = a => `${Math.floor(a / 360)}年 ${MONTHS[Math.floor((a % 360) / 30)]}${DAYN[a % 30]}`;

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
  // 受孕數值：宜孕日同房一次的受孕機率 = 女方體質 × 男方年紀 ×（22% + 好感 ÷ 4）
  const ageFert = w => { const g = age(w) ?? 30; return g < 18 ? 0 : g < 30 ? 1 : g < 35 ? .85 : g < 40 ? .6 : g < 45 ? .3 : 0; };
  // 男方年紀：三十五歲起慢慢下降，六十歲後明顯變難；未滿十八不計
  // 體能（physique.js）：0–100，50 為尋常
  const physOf = p => { try { return window.zongzuPhys ? window.zongzuPhys.of(p) : 50; } catch (e) { return 50; } };
  const maleFertAge = h => { const g = h ? age(h) : null; if (g == null) return 1; return g < 18 ? 0 : g < 35 ? 1 : g < 40 ? .95 : g < 45 ? .9 : g < 50 ? .8 : g < 55 ? .7 : g < 60 ? .55 : g < 65 ? .4 : g < 70 ? .3 : .2; };
  // 男方年紀 × 體能（體能 50 為 ×1，100 為 ×1.1，0 為 ×0.9）
  const maleFert = h => { const f = maleFertAge(h); return h && f ? Math.round(f * (.9 + physOf(h) / 500) * 100) / 100 : f; };
  // 受孕數值的男方：她的丈夫；未婚（或丈夫已故）就看最近私會的情人；都沒有時以一般男子計（不再拿主君來算）
  const partnerOf = (m, w) => { const h = husOf(w); if (h) return h; const L = (m.lv || []).filter(l => l.b === w.id && !l.end).sort((x, y) => (y.last || 0) - (x.last || 0)); const lover = L.length ? P(L[0].a) : null; return lover && !lover.deceased ? lover : null; };
  const conceiveRate = (m, w, man) => Math.round(ageFert(w) * maleFert(man === undefined ? partnerOf(m, w) : man) * (.22 + favOf(m, w) / 400) * 100);
  const favOf = (m, w) => m.fav[w.id] ?? (40 + (w.id * 11) % 25 + (G().looksOf ? Math.round((G().looksOf(w) - 50) / 5) : 0));
  const monthKey = m => m.year * 12 + Math.floor(m.day / 30);
  const cntOf = (m, w) => (m.cnt[w.id] && m.cnt[w.id][0] === monthKey(m)) ? m.cnt[w.id][1] : 0;

  function status(m, lord, x) {
    const w = x.w, a = abs(m), rk = rankOf(lord, x), pg = m.preg[w.id];
    if (pg && a >= pg.known) {
      // 有孕也能同房；臨盆前兩個月、臥床安胎時不行
      if (a >= pg.at + 210) return { ok: false, s: `有孕${Math.floor((a - pg.at) / 30) + 1}個月・臨盆在即，不宜同房`, tag: "有喜", cls: "ok" };
      if (pg.bedrest && a < pg.bedrest) return { ok: false, s: "胎象不穩，臥床安胎中", tag: "有喜", cls: "ok" };
      if (cntOf(m, w) >= rk.q) return { ok: false, s: `本月已 ${cntOf(m, w)} 次，達${rk.label}之數`, tag: "有喜", cls: "ok" };
      return { ok: true, s: `有孕${Math.floor((a - pg.at) / 30) + 1}個月${pg.unstable && !pg.stable ? "・胎象不穩，同房有風險" : ""}・本月 ${cntOf(m, w)}／${rk.q}`, tag: "有喜" };
    }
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
    const sc = pt ? pt.sc : talk ? TALKS[Math.floor(Math.random() * TALKS.length)] : pickBed(x, m, lord);
    pending = { id, sc, talk: !!talk, preg: !!pt };
    if (talk) {
      box(`<div class="h-k">${dateOf(abs(m))}・談心${pt ? `・有孕${pt.mo}個月` : ""}</div><h3>與${esc(x.w.name)}談心</h3>
      <p class="h-p">${esc(lord.name)}到${esc(x.w.name)}處坐了一會兒。${esc(pt ? fillT(sc[0], lord, x.w, pt.mo) : sc[0])}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
      return;
    }
    box(`<div class="h-k">${dateOf(abs(m))}・${esc(rankOf(lord, x).label)}</div><h3>今夜往${esc(x.w.name)}處</h3>
      <p class="h-p">${sc.first ? "" : `${esc(lord.name)}到了${esc(x.w.name)}房中。`}${esc(fillT(sc[0], lord, x.w))}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function finish(choice, quiet) {
    // 一般夫妻同房（pending.couple）與後宮共用同一套劇情；主君換成她的丈夫
    if (pending && pending.tryst) return trystFinish(choice);
    const m = M(), lord = pending.lordId ? P(pending.lordId) : lordOf(m), x = liveSpouses(lord).find(v => v.w.id === pending.id), w = x.w, couple = !!pending.couple;
    const delta = pending.sc[1][choice][1], a = abs(m), lines = [];
    const talk = pending.talk;
    // 好的回應加分；冷淡（0）扣 1；明顯傷人的回應（負數）扣得更重。連日往同一處，加分減半（扣分不減）。
    let g = delta > 0 ? (talk ? 1 + delta * 0.6 + (m.preg[w.id] ? 2 : 0) : 2 + delta * 0.6) : delta === 0 ? -1 : delta * 1.5;
    if (g > 0 && m.last[w.id] === a - 1) g *= .5;
    if (!talk) { const ph = physOf(lord); if (ph >= 80 && g > 0) g += 1; else if (ph < 30) g -= 1; }   // 體能：精力好壞
    if (!talk && AD() && window.zongzuTalent) { const lv = window.zongzuTalent.love(lord); if (lv >= 75 && g > 0) g += 1; else if (lv < 20 && g > 0) g -= .5; }   // 風月：懂不懂風情
    const before = favOf(m, w); m.fav[w.id] = clamp(before + g);
    if (!talk) m.cnt[w.id] = [monthKey(m), cntOf(m, w) + 1];
    m.last[w.id] = a;
    const opt = pending.sc[1][choice];
    if (talk && opt[2]) lines.push("§" + fillT(opt[2], lord, w));
    if (!talk) { const after = opt[2] || (delta >= 4 ? AFTER_WARM[Math.floor(Math.random() * AFTER_WARM.length)] : delta <= 0 ? AFTER_COOL[Math.floor(Math.random() * AFTER_COOL.length)] : ""); if (after) fillT(after, lord, w).split("\n").forEach(t => t.trim() && lines.push("§" + t)); }
    lines.push(`${w.name}好感 ${before} → ${m.fav[w.id]}`);
    log(m, `${talk ? "與" + w.name + "談心" : "往" + w.name + "處"}（好感 ${m.fav[w.id] - before >= 0 ? "+" : ""}${m.fav[w.id] - before}）`);
    if (!talk) { try { window.zongzuTalent && window.zongzuTalent.afterBed(w, lord); } catch (e) {} }
    if (!talk) { m.bed = m.bed || {}; (m.bed[w.id] = m.bed[w.id] || []).push(a); m.bed[w.id] = m.bed[w.id].slice(-60); try { heirAfterBed(m, w); } catch (e) { console.warn(e); } }
    if (!talk && !m.preg[w.id] && Math.random() < ageFert(w) * maleFert(lord) * (fertile(w, a) ? .22 + m.fav[w.id] / 400 : .01)) m.preg[w.id] = newPreg(w, a);
    else if (!talk && knownPreg(m, w)) { lines.push(`（${w.name}有孕在身，${lord.name}格外小心。）`); bedRisk(m, w, lines); }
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
    if (m.day % 30 === 0 && m.day < 360) { try { const r = G().paySalary(m.year * 12 + m.day / 30); const t = r && G().salaryLine(r); if (t) { lines.push(t); log(m, t); } } catch (e) {} }
    const born = settle(m, lines);
    setM(m); render();
    if (quiet) return born;
    if (m.day >= 360) lines.push("已到歲末。按頂部「過一年」進入新的一年。");
    boxN(`<div class="h-k">${dateOf(abs(m) - 1)}</div><h3>夜深了</h3><div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("")}</div><div class="h-opts">${festBtn() || `<button data-h-close>迎來${m.day < 360 ? esc(dateOf(abs(m)).split("・")[1]) : "歲末"}</button>`}</div>`);
    return born;
  }
  // 診出有孕、臨盆（寫回族譜）
  // 過一年時，替天下已婚女子安排自然有孕（取代原本當下就生的做法）：受孕日隨機落在剛過去的一年
  function sysConceive(cands) {
    const m = M(), yn = Y(), base = (yn - 1) * 360, lordP = m.lord ? P(m.lord) : null;
    let n = 0;
    const managed = new Set(); if (lordP && liveSpouses(lordP).length >= 2) managed.add(lordP.id);
    Object.keys(m.bed || {}).forEach(k => { const w0 = P(k); if (!w0 || !(m.bed[k] || []).length) return; liveSpouses(w0).forEach(v => { if (v.w.gender === "男" && liveSpouses(v.w).length >= 2) managed.add(v.w.id); }); });
    (cands || []).forEach(w => {
      if (!w || w.deceased || m.preg[w.id] || (m.rest[w.id] || 0) > yn * 360) return;
      const males = liveSpouses(w).map(v => v.w).filter(h => h.gender === "男" && (age(h) ?? 0) >= 18);
      if (!males.length) return;
      // 你經營過的後宮主君（目前選的、或安排過同房的），他的妻妾由你安排，不另外自然有孕
      if (males.some(h => managed.has(h.id))) return;
      const dad = males[Math.floor(Math.random() * males.length)], at = base + Math.floor(Math.random() * 360);
      if (Math.random() >= .15 * maleFert(dad)) return;
      m.preg[w.id] = newPreg(w, at, { told: true, mid: true, near: true, sys: true, father: dad.id });
      n++;
    });
    state.harem = m;
    return n;
  }
  function settle(m, lines) {
    const a = abs(m), born = [];
    Object.keys(m.preg).forEach(k => {
      const pg = m.preg[k], w = P(k); if (!w || w.deceased) { delete m.preg[k]; return; }
      if (!pg.told && a >= pg.known && !pg.sys) rec(m, w, "診出有孕", Math.min(a, pg.known));
      if (!pg.told && a >= pg.known) { pg.told = true; m.fav[k] = clamp(favOf(m, w) + 5); lines.push(`大夫來報：${w.name}有喜了！`); log(m, `${w.name}診出有孕`, Math.min(a, pg.known)); (m.news = m.news || []).push({ id: w.id, kind: "told", at: Math.min(a, pg.known) }); if (!pg.sys && !pg.rite) try { heirOnTold(m, w); } catch (e) {} }
      if (pg.told && !pg.mid && a >= pg.at + 150 && a < pg.at + 240) { pg.mid = true; (m.news = m.news || []).push({ id: w.id, kind: "mid", at: Math.min(a, pg.at + 150) }); }
      if (pg.told && !pg.near && a >= pg.at + 255 && a < pg.at + 270) { pg.near = true; (m.news = m.news || []).push({ id: w.id, kind: "near", at: Math.min(a, pg.at + 255) }); }
      if (a >= pg.at + 270 && pg.sys) {
        const bd = Math.min(a, pg.at + 270), dad = P(pg.father) || husOf(w);
        const b = makeBaby(w, dad && !dad.deceased ? dad : null, bd, true);
        secretDad(b, pg);
        delete m.preg[k]; m.rest[k] = bd + 40;
        if (b) sysBorn.push({ w, b, bd });
        return;
      }
      if (dailyPreg(m, w, pg, lines)) return;
      // 難產：等說書人選「保大／保小／全力救治」；拖了三天沒選，就由府裡自己決定
      if (pg.labor != null) {
        if (a >= pg.labor + 3) { m.news = (m.news || []).filter(x => !(x.kind === "labor" && x.id === w.id)); const r = Math.random(); born.push(...deliver(m, w, pg, pg.labor, lines, r < .6 ? { hard: true } : r < .8 ? { hard: true, noBaby: true } : { hard: true, momDies: true })); }
        return;
      }
      if (a >= pg.at + 270) {
        const bd = Math.min(a, pg.at + 270);
        if (Math.random() < hardRate(w, pg)) { pg.labor = bd; lines.push(`${w.name}難產！`); rec(m, w, "臨盆難產", bd); (m.news = m.news || []).push({ id: w.id, kind: "labor", at: bd }); return; }
        born.push(...deliver(m, w, pg, bd, lines));
      }
    });
    // 排定日子才發生的後續劇情（例如滴血認親之後）
    if (m.later && m.later.length) { const due = m.later.filter(x => a >= x.at); if (due.length) { m.later = m.later.filter(x => a < x.at); due.forEach(x => (m.news = m.news || []).push(Object.assign({ at: x.at }, x.news))); } }
    // 滿月
    (m.after || []).slice().forEach(x => { if (a >= x.at) { m.after.splice(m.after.indexOf(x), 1); const b = P(x.baby), w = P(x.mom); if (b && w && !b.deceased && !w.deceased) (m.news = m.news || []).push({ id: w.id, kind: "moon", baby: b.id, at: x.at }); } });
    return born;
  }
  let sysBorn = [];
  // 外遇所生：族譜記在丈夫名下（名義父），生父也列進父母，並在人物資料記下 secretFather
  function secretDad(b, pg) {
    const s = b && pg && pg.secret && P(pg.secret); if (!s) return;
    const mom = (b.parentIds || []).map(P).find(q => q && q.gender === "女");
    // 生產前已經嫁給了情人：他就是名正言順的父親，不另記生父
    if ((b.parentIds || []).includes(s.id)) return;
    // 母親沒有家族（侍女、宮女等）：孩子先跟母姓
    if (!b.familyId && mom && mom.name && !b.name.startsWith(mom.name[0])) b.name = mom.name[0] + b.name;
    // 生父可能與名義父或母親同族（例如夫家堂兄弟），不套「父母需來自不同家族」的規則
    try { linkParentChild(s, b, { ignoreRule: true, silent: true }); } catch (e) {}
    if (!b.parentIds.includes(s.id)) { b.parentIds.push(s.id); s.childIds = s.childIds || []; if (!s.childIds.includes(b.id)) s.childIds.push(b.id); }
    b.secretFather = s.id;
    if (pg.rite) { b.riteBorn = pg.rite; b.riteYear = Math.floor(pg.at / 360); }
    if (!(b.parentIds || []).some(id => { const q = P(id); return q && q.id !== s.id && q.gender === "男"; })) b.role = pg.rite ? "社神子" : "私生子女"; // 沒有名義父：未婚所生（社祭所得記為社神子）
    try { normalizeRelations(); saveState(); } catch (e) {}
  }
  function makeBaby(mom, dad, at, sys, forceGender) {
    const md = at != null ? dateOf(at).split("・")[1] : "", by = at != null ? Math.floor(at / 360) : Y();
    const fam = dad && dad.familyId ? state.families.find(f => f.id === dad.familyId) : state.families.find(f => f.id === mom.familyId);
    const gender = forceGender || (Math.random() < .5 ? "男" : "女");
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
    if (sys) { // 與原本的自然生育相同：添丁家聲 +1，妃嬪所出母家再 +2
      try { const fam2 = state.families.find(f => f.id === baby.familyId); if (G().bump && fam2) G().bump(fam2, "prestige", 1);
        if (G().consortRank && G().consortRank(mom) < 99) { baby.occupation = "皇族"; const mf = famOfP(mom); if (mf) G().bump(mf, "prestige", 2); } } catch (e) {}
    }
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
  function visitChild(wId, cId, lordId) {
    // lordId：一夫一妻的人家由丈夫探望（不在後宮名單裡）
    const m = M(), lord = lordId ? P(lordId) : lordOf(m), w = P(wId), c = P(cId); if (!lord || !w || !c) return;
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
    if (!lord) { el.innerHTML = `<p class="hint">族譜中還沒有妻妾兩位以上、且年滿十八的男子。</p>`; return; }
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
      <div class="h-row"><button class="h-btn" data-h-solo>今夜獨宿</button><button class="h-btn" data-h-auto>交給管事安排一旬</button><button class="h-btn" data-h-doctor>太醫請脈</button></div>
      <div class="h-log"><div class="g-kicker">起居注</div>${m.log.slice(0, 10).map(l => `<p><b>${esc(ymd(l[0]))}</b>${esc(l[1])}</p>`).join("") || `<p class="hint">尚無紀錄。</p>`}</div>
      ${lvSection(m, lord)}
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
      <p class="hint">受孕數值：宜孕日同房一次懷上的機率，依女方年齡體質、男方年紀與好感計算（女方三十歲前最佳、四十五歲後難以受孕；男方三十五歲起漸減，六十歲後明顯變難）。有孕一個月後太醫才診得出來。</p>`);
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
      ${(x ? lord : hus) && !young ? (monog(x ? lord : hus) ? coupleBar(m, w, x ? lord : hus) : multiBar(m, w, x ? lord : hus)) : ""}
      ${young ? "" : doctorExtra(m, w)}
      <div class="h-docstats">
        <div><span>受孕數值</span><b>${known ? "—" : conceiveRate(m, w) + "%"}</b><small>宜孕日同房一次${(() => { const h = partnerOf(m, w), lover = h && !husOf(w); return h && age(h) != null ? `・${lover ? "情人" : "男方"}${esc(h.name)} ${age(h)} 歲${maleFert(h) < 1 ? `（×${maleFert(h)}）` : ""}` : husOf(w) ? "" : "・未婚，男方以一般男子計"; })()}</small></div>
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


  // ---------- 私情：沒有名分的露水姻緣、偷情（18禁劇情打開時才有） ----------
  // 劇情裡跟非丈夫的人親熱過，就會記一筆私情（m.lv）。之後可以在後宮的「私情」名冊或名帖上再去私會：
  // 過一夜、寫進太醫院、可能有孕，也可能被人發現。日後兩人成了夫妻，私會累積的好感會一起帶過去。
  const AD = () => (window.ZONGZU_ADULT && window.ZONGZU_ADULT.on()) ? window.ZONGZU_ADULT : null;
  const lvList = m => (m.lv = m.lv || []);
  function noteLiaison(m, man, w, a) { const L = lvList(m); let x = L.find(l => l.a === man.id && l.b === w.id); if (!x) { x = { a: man.id, b: w.id, first: a, n: 0, fav: 50 }; L.push(x); } x.n++; x.last = a; delete x.end; if (x.fav == null) x.fav = 50; }
  // 情意：她對情人的心意，與她對丈夫的「好感」分開記
  const lvOf = (m, man, w) => lvList(m).find(l => l.a === man.id && l.b === w.id) || null;
  const lvFav = l => l ? (l.fav ?? 50) : 50;
  function lvBump(man, w, d) { const m = M(), l = lvOf(m, man, w); if (!l) return; l.fav = clamp(lvFav(l) + d); setM(m); }
  function liveLiaisons(m, p) {
    return lvList(m).filter(l => { const a = P(l.a), b = P(l.b); if (!a || !b || a.deceased || b.deceased || l.end) return false;
      if ((age(a) ?? 0) < 18 || (age(b) ?? 0) < 18) return false;
      if (liveSpouses(a).some(v => v.w.id === b.id)) { if (!l.wed) { l.wed = true; l.end = abs(m); m.fav[b.id] = clamp((l.fav ?? 50) + 6); } return false; }
      return !p || l.a === p.id || l.b === p.id; });
  }
  const isCons = w => { try { return G().consortRank ? G().consortRank(w) < 99 : false; } catch (e) { return false; } };
  // 門第：女方沒有家族（侍女、宮女、風月女子），或家世比男方低兩級以上，即使男方未娶正室，也只能納為妾
  const STD = ["上品世家", "中品仕宦", "尋常人家", "寒微之家"];
  const stIdx = p => { const f = famOfP(p); if (!f) return 9; const i = STD.indexOf(f.standing); return i < 0 ? 2 : i; };
  const canWed = (man, w) => !mainWife(man) && !!famOfP(w) && stIdx(w) - stIdx(man) <= 1;
  const mainWife = man => { const v = liveSpouses(man).find(v => ["婚配", "繼室", "正妻", "正室"].includes(v.r.type) && v.w.gender === "女"); return v ? v.w : null; };
  function lvKind(w) { const h = husOf(w); if (h) { const r = (h.spouseRelations || []).find(r => r.id === w.id); return isCons(w) ? "妃嬪" : `${h.name}之${(REL_Q[r && r.type] || ["妻"])[0]}`; } return w.occupation || w.role || "未嫁"; }
  function lvStatus(m, w) { const a = abs(m), pg = m.preg[w.id]; if (pg && a >= pg.known) return "有孕"; if (m.rest[w.id] && a < m.rest[w.id]) return "產後調養"; return fertile(w, a) ? "宜孕" : ""; }
  function lvRow(m, l, viewer) {
    const other = P(viewer && viewer.id === l.b ? l.a : l.b), w = P(l.b), man = P(l.a), st = lvStatus(m, w), resting = st === "產後調養";
    return `<div class="h-yrow h-lvrow"><span><b><button class="g-pn" data-h-person="${other.id}">${esc(other.name)}</button></b>　${esc(viewer && viewer.id === l.b ? (man.occupation || "情人") : lvKind(w))}・${age(other)}歲・情意 ${lvFav(l)}・私會 ${l.n} 次${st ? "・" + st : ""}</span>
      ${(() => { const S2 = window.zongzuShrine2; return S2 && (S2.isOfficial(man) || S2.isOfficial(w)) && S2.relOf(man, w) < S2.TRYST_REL ? `<small class="hint">社廟交情 ${S2.relOf(man, w)}／${S2.TRYST_REL}</small>` : ""; })()}
      <span class="h-lvbtns"><button data-lv-go="${w.id}" data-lv-man="${man.id}"${resting || m.day >= 360 || (() => { const S2 = window.zongzuShrine2; return S2 && (S2.isOfficial(man) || S2.isOfficial(w)) && S2.relOf(man, w) < S2.TRYST_REL; })() ? " disabled" : ""}>私會</button><button data-lv-end="${w.id}" data-lv-man="${man.id}" class="g-sub">斷了</button></span></div>`;
  }
  function lvSection(m, lord) {
    if (!AD() || !lord) return "";
    const L = liveLiaisons(m, lord).filter(l => l.a === lord.id); if (!L.length) return "";
    return `<section class="h-young h-lv"><div class="g-kicker">私情・${L.length} 人</div><p class="hint">沒有名分的露水姻緣與私情。私會會過一夜、寫進太醫院、可能有孕，也可能被人發現；日後成了夫妻，好感會一起帶過去。</p>${L.map(l => lvRow(m, l)).join("")}</section>`;
  }
  // 名帖上的「私情」：任何人（不限後宮主君）都能從這裡去私會
  function lvQuick(id) {
    const aside = document.getElementById("shAside"); if (!aside) return;
    let el = document.getElementById("shLiaison");
    if (!el) { el = document.createElement("section"); el.id = "shLiaison"; el.className = "sh-lv"; const full = document.getElementById("fullDetail"); aside.insertBefore(el, full || null); }
    const p = P(id), m = M(); if (!p || !AD()) { el.innerHTML = ""; return; }
    const L = liveLiaisons(m, p); if (!L.length) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="g-kicker">私情・${L.length}</div>${L.map(l => lvRow(m, l, p)).join("")}`;
  }
  function tryst(wid, mid) {
    const ad = AD(), m = M(), w = P(wid), man = P(mid); if (!ad || !w || !man) return;
    // 對象是神官或見習神官：走神社的私會劇情（社廟交情 60 以上才行）
    const S2 = window.zongzuShrine2; if (S2 && (S2.isOfficial(man) || S2.isOfficial(w))) { const o = S2.isOfficial(man) ? man : w; return S2.officialTryst((o === man ? w : man).id, o.id); }
    if (!liveLiaisons(m).some(l => l.a === man.id && l.b === w.id)) return toast(`${man.name}與${w.name}已經不是私情了。`);
    if (m.day >= 360) return toast("已到歲末，請先按頂部「過一年」。");
    const a = abs(m), pg = m.preg[w.id], known = !!(pg && a >= pg.known && pg.secret === man.id);
    const hus = husOf(w), wifeless = !hus && canWed(man, w);
    const ok = c => !c || (c === "free" && !hus) || (c === "married" && !!hus && !isCons(w)) || (c === "wifeless" && wifeless);
    const base = known ? ad.TRYST_PREG : ad.TRYST, sc0 = base[Math.floor(Math.random() * base.length)];
    const sc = [sc0[0], sc0[1].filter(o => ok(o[4]))];
    pending = { id: w.id, sc, lordId: man.id, tryst: true, preg: known };
    try { document.getElementById("personSheet").classList.remove("on"); } catch (e) {}
    box(`<div class="h-k">${dateOf(a)}・私會${known ? "・她有了身孕" : fertile(w, a) && !pg ? "・宜孕" : ""}</div><h3>${esc(man.name)}與${esc(w.name)}</h3>
      <p class="h-p">${esc(fillT(sc[0], man, w))}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  const famBump = (p, k, d, lines, label) => { const f = p && famOfP(p); if (!f || !G().bump) return; G().bump(f, k, d); if (lines) lines.push(`${famName(f)}${k === "prestige" ? "家聲" : "財帛"} ${d > 0 ? "+" : "−"}${Math.abs(d)}${label ? "（" + label + "）" : ""}`); };
  function lvEnd(m, man, w) { const l = lvList(m).find(l => l.a === man.id && l.b === w.id); if (l) l.end = abs(m); }
  function lvAct(act, man, w, lines) {
    const rel = (AD() || {}).rel, m = M(), hus = husOf(w), wife = mainWife(man);
    if (act === "take" && rel) { if (hus) { rel.divorce(hus, w, "和離"); famBump(hus, "prestige", -2, lines); famBump(w, "prestige", -1, lines); }
      const emp = G().emperor ? G().emperor() : null;
      if (emp && emp.id === man.id && rel.palaceTitle) { const t = rel.palaceTitle(man, w); lines.push(`${w.name}冊為${t}，列入後宮名冊。`); }
      else { rel.takeConc(man, w, "妾"); lines.push(`${w.name}收為${man.name}的妾室，寫進族譜。`); }
      if (wife) { const mm = M(); mm.fav[wife.id] = clamp(favOf(mm, wife) - 4); setM(mm); } diary(w, `與${man.name}的私情有了名分，收為妾室。`); diary(man, `收${w.name}為妾。`); }
    if (act === "wed" && rel) { rel.takeConc(man, w, "婚配"); lines.push(`${man.name}明媒正娶了${w.name}，寫進族譜。`); diary(w, `與${man.name}成親，從私情走到了明媒正娶。`); diary(man, `娶${w.name}為妻。`); }
    if (act === "away") { famBump(man, "wealth", -3, lines); lvBump(man, w, -10); lvEnd(M(), man, w); lines.push(`這段私情就此斷了。`); diary(w, `被${man.name}給了一筆銀子打發走。`); }
    if (act === "keep") { famBump(man, "wealth", -2, lines, "置小院"); diary(w, `${man.name}在城外替她置了一處小院。`); }
    if (act === "end") { lvEnd(M(), man, w); lines.push(`這段私情就此斷了。`); diary(w, `與${man.name}斷了往來。`); }
  }
  function trystFinish(choice) {
    const p0 = pending; pending = null;
    let m = M(); const w = P(p0.id), man = P(p0.lordId), opt = p0.sc[1][choice]; if (!w || !man || !opt) return;
    const delta = opt[1], lines = [], lv0 = lvOf(m, man, w), before = lvFav(lv0);
    if (lv0) { lv0.fav = clamp(before + (delta > 0 ? 2 + delta * .6 : delta === 0 ? -1 : delta * 1.5)); setM(m); }
    if (opt[2]) fillT(opt[2], man, w).split("\n").forEach(t => t.trim() && lines.push("§" + t));
    let r = { fert: false };
    if (!p0.preg) r = window.zongzuHarem.intimate(w, man); else { const mm = M(); const l = lvList(mm).find(l => l.a === man.id && l.b === w.id); if (l) { l.n++; l.last = abs(mm); } setM(mm); }
    if (r.fert) lines.push("§（這一夜，正是她的宜孕日。若有了，一個月後大夫會來報喜。）");
    if (opt[3]) lvAct(opt[3], man, w, lines);
    m = M(); const lv1 = lvOf(m, man, w); lines.push(`${w.name}對${man.name}的情意 ${before} → ${lvFav(lv1)}`);
    // 被人發現：私會越多次越危險，宮中更危險；已收房、明媒正娶、斷了的就不算
    const L = liveLiaisons(m).find(l => l.a === man.id && l.b === w.id);
    if (L && !opt[3]) { const risk = .06 + Math.min(L.n, 10) * .015 + (isCons(w) ? .06 : 0); if (Math.random() < risk) return discovered(w, man, lines); }
    advanceFor(w, m, lines, 1, `${man.name}與${w.name}`);
  }
  let pendingDisc = null;
  function discovered(w, man, lines) {
    { const mm = M(), pg = knownPreg(mm, w); if (pg && !pg.stable && !pg.unstable) { pg.unstable = abs(mm); rec(mm, w, "私情敗露，受了驚嚇，胎象不穩"); lines = lines.concat([`${w.name}受了驚嚇，胎象不穩。`]); state.harem = mm; } }
    const hus = husOf(w), wife = mainWife(man), emp = G().emperor ? G().emperor() : null;
    let intro, opts;
    if (hus && emp && hus.id === emp.id) { intro = `${man.name}與${w.name}的私情，終究傳進了皇上耳裡。`; opts = [["皇上震怒", "rage"], ["皇后出面壓了下來", "hush"]]; }
    else if (hus) { intro = `${hus.name}撞破了${w.name}與${man.name}的私情。`; opts = [["一紙休書", "divorce"], ["兩家議定和離", "heli"], ["隱忍不發", "bear"]]; }
    else if (wife) { intro = `${wife.name}發現了${man.name}與${w.name}的事。`; opts = [["抬進門為妾", "take"], ["給銀子打發她走", "away"], ["睜一隻眼閉一隻眼", "blind"]]; }
    else { intro = `${man.name}與${w.name}的私情被人撞見，傳得滿城風雨。`; opts = [["收房為妾", "take"]].concat(canWed(man, w) ? [["明媒正娶", "wed"]] : []).concat([["任由流言去說", "gossip"]]); }
    pendingDisc = { w: w.id, man: man.id, lines };
    box(`<div class="h-k">${dateOf(abs(M()))}・私情敗露</div><h3>被發現了</h3>
      <div class="h-res">${lines.map(l => l[0] === "§" ? `<p class="h-night">${esc(l.slice(1))}</p>` : `<p>${esc(l)}</p>`).join("")}</div>
      <p class="h-p"><b>${esc(intro)}</b></p>
      <div class="h-opts">${opts.map(o => `<button data-lv-disc="${o[1]}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function discChoose(code) {
    const d = pendingDisc; pendingDisc = null; if (!d) return;
    const w = P(d.w), man = P(d.man), lines = d.lines.slice(), hus = husOf(w), wife = mainWife(man), rel = (AD() || {}).rel; let m = M();
    const say = t => lines.push("§" + t);
    if (code === "rage") { m.fav[w.id] = clamp(favOf(m, w) - 15); setM(m); lvEnd(M(), man, w); famBump(man, "prestige", -3, lines); famBump(w, "prestige", -2, lines);
      say(`皇上沒有聲張，只把${man.name}遠遠打發出了京城。從那以後，再也沒有翻過${w.name}的牌子。`); diary(w, `與${man.name}的私情被皇上知道了。`); try { recordChronicle({ year: Y(), kind: "event", eventKind: "gossip", decision: `宮中秘聞：${w.name}與${man.name}私情敗露`, actors: { person1Id: w.id, person2Id: man.id } }); } catch (e) {} }
    if (code === "hush") { m.fav[w.id] = clamp(favOf(m, w) - 5); setM(m); lvEnd(M(), man, w); famBump(w, "wealth", -3, lines, "打點");
      say(`皇后連夜把知情的宮人調走，又讓${w.name}閉門思過一個月。事情壓下來了，${man.name}從此再也進不了宮。`); }
    if (code === "divorce" && rel) { rel.divorce(hus, w, "休妻"); famBump(w, "prestige", -3, lines); famBump(hus, "prestige", -1, lines);
      say(`${hus.name}寫了休書。${w.name}被送回了娘家，族譜上兩人的婚姻記為已離異（休妻）。`); diary(w, `與${man.name}的私情被${hus.name}撞破，被休。`); diary(hus, `撞破${w.name}與${man.name}的私情，寫了休書。`); }
    if (code === "heli" && rel) { rel.divorce(hus, w, "和離"); famBump(w, "prestige", -2, lines); famBump(hus, "prestige", -2, lines);
      say(`兩家關起門來談了三天，最後寫了和離書。族譜上記為已離異（和離）。`); diary(w, `與${hus.name}和離。`); }
    if (code === "bear") { m.fav[w.id] = clamp(favOf(m, w) - 6); setM(m); famBump(hus, "prestige", -1, lines);
      say(`${hus.name}什麼也沒說。只是從那以後，${w.name}出門總有人跟著。`); diary(hus, `知道了${w.name}與${man.name}的事，沒有說破。`); }
    if (code === "take") { lvAct("take", man, w, lines); say(wife ? `${wife.name}親自備了一頂小轎，把${w.name}接進了門。` : `${man.name}乾脆把${w.name}收進了房裡。`); }
    if (code === "wed" && rel) { lvAct("wed", man, w, lines); say(`流言倒成全了兩人，親事很快就辦了。`); }
    if (code === "away") { lvAct("away", man, w, lines); if (wife) { m = M(); m.fav[wife.id] = clamp(favOf(m, wife) + 2); setM(m); } say(`${wife ? wife.name : "家裡"}讓人送去一匣銀子，話說得很明白：往後別再來了。`); }
    if (code === "blind") { if (wife) { m.fav[wife.id] = clamp(favOf(m, wife) - 3); setM(m); } say(`${wife ? wife.name : "正室"}什麼也沒說，只是那陣子對${man.name}格外冷淡。`); }
    if (code === "gossip") { famBump(man, "prestige", -2, lines); famBump(w, "prestige", -2, lines); say(`兩人誰也沒低頭，任由流言去說。茶館裡多了一段新故事。`); }
    advanceFor(w, M(), lines, 1, `${man.name}與${w.name}`);
  }
  function lvEndClick(wid, mid) { const m = M(), w = P(wid), man = P(mid); if (!w || !man) return; lvEnd(m, man, w); const l = lvOf(m, man, w); if (l) l.fav = clamp(lvFav(l) - 5); setM(m); diary(w, `與${man.name}斷了往來。`); toast(`${man.name}與${w.name}斷了往來。`); render(); try { lvQuick(state.selectedPersonId); } catch (e) {} }

  // ---------- 一般夫妻同房（不在後宮名單裡的人家） ----------
  // 同房會過一夜（全天下共用同一本日曆）；受孕機率與後宮相同。也可以讓日子直接過到她下次宜孕日。
  const monog = h => h && liveSpouses(h).length === 1;   // 只有一位妻子的人家才在這裡同房；妻妾兩位以上的走後宮
  // 多妻妾人家的女子：從名帖／脈案直接安排今夜侍寢（照後宮規則：名分次數、月信、有孕不能同房）
  function multiBar(m, w, hus) {
    const x = liveSpouses(hus).find(v => v.w.id === w.id); if (!x) return "";
    const st = status(m, hus, x), rk = rankOf(hus, x);
    const emp = !!(G().emperor && hus === G().emperor()), word = emp ? "侍寢" : "同房";
    return `<div class="g-kicker" style="margin-top:4px">${word}・${esc(hus.name)}</div>
      <p class="hint">${esc(hus.name)}妻妾不只一位，這裡照後宮的規矩：${esc(rk.label)}每月 ${rk.q} 次，本月已 ${cntOf(m, w)} 次。也可以到「後宮」選主君${esc(hus.name)}統一安排。</p>
      <div class="h-row cp-row"><button class="h-btn" data-mw-bed="${w.id}"${st.ok && m.day < 360 ? "" : " disabled"}>今夜${word}<span>${esc(m.day >= 360 ? "已到歲末" : st.ok ? (st.tag === "宜孕" ? "今天是宜孕日" : "今天非宜孕日") : st.s)}</span></button></div>`;
  }
  function summonFor(id) {
    const m = M(), w = P(id), hus = w && husOf(w); if (!w || !hus) return;
    if (m.day >= 360) return toast("已到歲末，請先按頂部「過一年」。");
    const x = liveSpouses(hus).find(v => v.w.id === w.id); if (!x) return;
    const st = status(m, hus, x); if (!st.ok) return toast(`${w.name}：${st.s}`);
    try { document.getElementById("personSheet").classList.remove("on"); } catch (e) {}
    const sc = pickBed(x, m, hus);
    pending = { id: w.id, sc, lordId: hus.id };
    box(`<div class="h-k">${dateOf(abs(m))}・${esc(rankOf(hus, x).label)}</div><h3>今夜往${esc(w.name)}處</h3>
      <p class="h-p">${sc.first ? "" : `${esc(hus.name)}到了${esc(w.name)}房中。`}${esc(fillT(sc[0], hus, w))}</p>
      <div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function coupleBar(m, w, hus) {
    const a = abs(m), done = (m.bed && m.bed[w.id] || []).includes(a), rest = m.rest[w.id] && a < m.rest[w.id];
    const nf = (() => { for (let d = a + 1; d < a + 60; d++) if (fertile(w, d) && !fertile(w, d - 1)) return d; return null; })();
    return `<div class="g-kicker" style="margin-top:4px">夫妻同房・${esc(hus.name)}</div>
      ${m.day >= 360 ? `<p class="hint">已到歲末，請先按頂部「過一年」。</p>` : rest ? `<p class="hint">產後調養中，${esc(dateOf(m.rest[w.id]).split("・")[1])}之後才宜同房。</p>` : ""}
      <div class="h-row cp-row">
        <button class="h-btn" data-cp-bed="${w.id}"${done || rest || m.day >= 360 ? " disabled" : ""}>${done ? "今夜已同房" : "今夜同房"}<span>${fertile(w, a) ? "今天是宜孕日" : "今天非宜孕日"}</span></button>
        ${nf != null && !rest && m.day < 360 ? `<button class="h-btn" data-cp-skip="${w.id}">日子過到下次宜孕日<span>${esc(dateOf(nf).split("・")[1])}・${nf - a} 天後</span></button>` : ""}
        <button class="h-btn" data-cp-talk="${w.id}"${m.day >= 360 ? " disabled" : ""}>${m.preg[w.id] && a >= m.preg[w.id].known ? `陪她說說話<span>有孕 ${Math.floor((a - m.preg[w.id].at) / 30) + 1} 個月</span>` : `談心<span>不同房，陪她說說話・好感</span>`}</button>
        <button class="h-btn" data-cp-day="${w.id}"${m.day >= 360 ? " disabled" : ""}>過一天</button>
      </div>
      ${kidsToVisit(w).length && m.day < 360 ? `<div class="h-row cp-row">${kidsToVisit(w).map(c => `<button class="h-btn" data-h-visit="${c.id}" data-id="${w.id}" data-lord="${hus.id}">探望${esc(c.name)}<span>${age(c) ?? "?"}歲・${(age(c) ?? 99) <= 6 ? "年幼，她會格外歡喜" : "過一天"}</span></button>`).join("")}</div>` : ""}`;
  }
  function coupleNight(id) {
    const m = M(), w = P(id); if (!w || m.day >= 360) return;
    const hus = liveSpouses(w).map(v => v.w).find(h => h.gender === "男"); if (!hus) return;
    const sc = pickBed({ r: (hus.spouseRelations || []).find(r => r.id === w.id) || {}, w }, m, hus);
    pending = { id: w.id, sc, lordId: hus.id, couple: true };
    box(`<div class="h-k">${dateOf(abs(m))}・夫妻同房${fertile(w, abs(m)) && !m.preg[w.id] ? "・宜孕" : ""}</div><h3>${esc(hus.name)}回到${esc(w.name)}房中</h3>
      <p class="h-p">${sc.first ? "" : `${esc(hus.name)}回到房中。`}${esc(fillT(sc[0], hus, w))}</p>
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
      c.hus && c.fav >= 60 ? [`讓${c.hn}守在產房外`, () => { c.pg.care = 3; diary(c.hus, `${w.name}臨盆前，答應守在產房外。`); m.fav[w.id] = clamp(c.fav + 4); return [`${c.hn}應下了。${c.isEmp ? "滿朝都在議論，說是從沒聽過這樣的事。" : "下人們私下說，這樣的主子少見。"}`]; }] : null,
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
    const f0 = favOf(m, w); // 好感高才會有的、好感低才會有的選項
    const pool = [
      f0 < 65 ? null : [c.isEmp ? "進產房看她" : "不顧忌諱，進產房看她", () => { const d = favFx(m, w, 6); diary(w, `生下${b.name}後，${c.hn}不顧忌諱進了產房。`);
        return [`嬤嬤們想攔，沒攔住。${c.hn}在床邊坐下，握著${w.name}的手，好半天沒說話。`, n.hard ? `${w.name}虛弱得睜不開眼，只把手指動了動。` : `${w.name}笑他：「也不怕沾了晦氣。」`, `（${w.name}好感 ${d}）`]; }],
      ["親手抱一抱孩子", () => { const d = favFx(m, w, 3); diary(c.hus, `親手抱了剛出生的${b.name}。`);
        return [`${c.hn}的手僵得像捧著一塊玉，嬤嬤在旁邊教了好幾遍。孩子倒是不認生，在他懷裡打了個哈欠。`, `（${w.name}好感 ${d}）`]; }],
      f0 < 55 ? null : [c.isEmp ? "傳旨重賞" : "從庫裡撥一份重賞", () => { const lf = famOfP(c.hus || w), cost = c.isEmp ? 6 : 4; if (lf && G().bump) G().bump(lf, "wealth", -cost); const d = favFx(m, w, 5);
        diary(w, `生下${b.name}，得了重賞。`); return [c.isEmp ? `賞賜流水一樣送進來：金銀、綢緞、長命鎖，連接生的穩婆都得了一錠金子。` : `賞下來的東西擺了滿滿一桌，連產房裡打雜的丫鬟都各得了一吊錢。`, `（${famName(lf)}財帛 −${cost}，${w.name}好感 ${d}）`]; }],
      f0 < 50 ? null : ["讓她自己給孩子取名", () => { const nm = otherName(); rename(b, nm); const d = favFx(m, w, 3);
        diary(w, `${c.hn}讓她給孩子取名，她取了「${nm}」。`); return [`${w.name}想了一夜，第二天一早說：「就叫${nm}吧。」`, `（${w.name}好感 ${d}）`]; }],
      ["請族中長輩取名", () => { const nm = otherName(); rename(b, nm);
        return [`族中長輩翻了三天的書，定下了「${nm}」。${w.name}聽了，沒說好也沒說不好。`, `（${w.name}好感不變）`]; }],
      f0 >= 45 ? null : [`只問了一句母子平安，便回${c.isEmp ? "御書房" : "書房"}了`, () => { const d = favFx(m, w, -4); diary(w, `生下${b.name}那天，${c.hn}只問了一句平安。`);
        return [`${c.hn}在門外問了一句，聽說母子平安，點點頭就走了。`, `${w.name}聽丫鬟回話，把臉轉向了牆裡。`, `（${w.name}好感 ${d}）`]; }],
      c.low && c.wife && f0 < 50 ? [`把孩子抱去給${c.wife.name}撫養`, () => { const d = favFx(m, w, -10); m.fav[c.wife.id] = clamp(favOf(m, c.wife) + 4); diary(w, `生下的${b.name}被抱去給${c.wife.name}撫養。`); diary(c.wife, `${w.name}所出的${b.name}抱來由她撫養。`);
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
    const f0 = favOf(m, w);
    const pool = [
      f0 < 50 ? null : ["請畫師給母子畫一幅像", () => { const d = favFx(m, w, 3); diary(w, `${b.name}滿月，與孩子同畫了一幅像。`); return [`畫師畫了三天。畫上的${w.name}低頭看著懷裡的孩子，比真人還溫柔幾分。`, `（${w.name}好感 ${d}）`]; }],
      ["剪下胎髮，收進錦囊", () => { diary(w, `把${b.name}的胎髮收進了錦囊。`); return [`那一小撮胎髮用紅繩紮好，收進了${w.name}妝匣的最底層。`, `（${w.name}好感不變）`]; }],
      ["只請自家人吃頓飯", () => { const d = favFx(m, w, 2); return [`一家人圍著桌子，孩子被傳來傳去，最後在${c.hn}懷裡睡著了。`, `（${w.name}好感 ${d}）`]; }],
      f0 >= 45 ? null : ["不辦了，省些麻煩", () => { const d = favFx(m, w, -3); diary(w, `${b.name}滿月，沒有辦酒。`); return [`${w.name}嘴上說不要緊。那天晚上，她一個人給孩子穿上了早就縫好的新衣裳。`, `（${w.name}好感 ${d}）`]; }]
    ];
    const P2 = shuf(pool.filter(Boolean));
    return { title: `${b.name}滿月`, body: [open], opts: f0 >= 60 ? [big, ...P2.slice(0, 2)] : P2.slice(0, 3) };
  }


  // ---------- 未婚有孕：女方、男方、肚子藏不住、私生子出世（18禁劇情打開時） ----------
  // 孩子改入父家：把母姓（或原本的家姓）換成父家的姓
  function renameTo(b, lf, w) {
    if (!b || !lf || !lf.name || b.name.startsWith(lf.name)) return;
    const of = famOfP(b), pre = of && of.name && b.name.startsWith(of.name) ? of.name : (w && w.name && b.name.startsWith(w.name[0]) ? w.name[0] : "");
    const old = b.name; b.name = lf.name + b.name.slice(pre.length); diary(b, `認祖歸宗，由「${old}」改名「${b.name}」。`);
  }
  function unwedNews(n, w, L) {
    const m = M(), b = n.baby ? P(n.baby) : null, wife = mainWife(L), rel = (AD() || {}).rel, wf = famOfP(w), lf = famOfP(L);
    const home = wf ? famName(wf) : "她", opts = []; let title = "", body = [];
    const marry = (lines) => { if (!rel) return; const t = canWed(L, w) ? "婚配" : "妾"; rel.takeConc(L, w, t); lines.push(`${w.name}${t === "婚配" ? "嫁給了" + L.name + "為妻" : "收為" + L.name + "的妾室"}，寫進族譜。`); };
    const pushMan = flag => { const mm = M(); (mm.news = mm.news || []).unshift({ id: w.id, kind: "uman", lover: L.id, flag, at: abs(mm) }); setM(mm); };
    if (n.kind === "utold") {
      title = `${w.name}・未婚有孕`;
      body = [`大夫診完脈，臉色變了又變，最後壓低了聲音說：是喜脈。`, `${w.name}還沒有出嫁。她坐在床邊，手腳冰涼，腦子裡只有一個名字：${L.name}。`];
      opts.push([`告訴${L.name}，要他負責`, () => { pushMan("told"); diary(w, `未婚有孕，託人告訴了${L.name}。`); return [`她連夜寫了一封信，只有一句話：「我有了，你看著辦。」`, `信送出去以後，她一夜沒睡。`]; }]);
      opts.push(["瞞著家裡，把腰身束緊", () => { lvBump(L, w, -2); const mm = M(); if (mm.preg[w.id]) mm.preg[w.id].hid = true; setM(mm); diary(w, `未婚有孕，瞞著家裡。`); return [`她讓貼身丫頭找來白布，一圈一圈纏在腰上，纏得自己喘不過氣。`, `誰問起，她都說是吃壞了肚子。能瞞多久，她自己也不知道。`]; }]);
      opts.push(["跟家裡坦白", () => { const out = [`她跪在${wf ? "家中長輩" : "主家"}面前，把事情一五一十說了。`, `屋裡靜得能聽見燭芯燒裂的聲音。過了很久，長輩只問了一句：「是誰？」`]; famBump(w, "prestige", -2, out); pushMan("family"); diary(w, `未婚有孕，向家裡坦白。`); return out; }]);
    } else if (n.kind === "uman") {
      title = `${L.name}得知${w.name}有了`;
      body = [n.flag === "family" ? `${home}的人找上了門，話說得很直：${w.name}有了你的骨肉，你打算怎麼辦？` : n.flag === "show" ? `${w.name}的肚子藏不住了，${home}鬧到了${L.name}跟前。` : `${w.name}的信送到了${L.name}手裡，只有一句話：「我有了，你看著辦。」`,
        wife ? `${L.name}的正室${wife.name}，很快也知道了。` : ""].filter(Boolean);
      opts.push([canWed(L, w) ? "奉子成婚" : "收她進門為妾", () => { const out = []; marry(out); famBump(w, "prestige", -1, out, "先有後婚"); if (wife) { const mm = M(); mm.fav[wife.id] = clamp(favOf(mm, wife) - 5); setM(mm); out.push(`${wife.name}好感 −5`); }
        diary(L, `${w.name}有了他的孩子，${canWed(L, w) ? "娶她為妻" : "收她為妾"}。`); return [`${L.name}沒有推託，${wife ? "稟過" + wife.name + "，" : !canWed(L, w) ? "礙著門第，" : ""}趕在她顯懷之前把人接進了門。`, `${w.name}坐在花轎裡，手一直護著肚子。孩子生下來，父親名正言順記的就是${L.name}。`, ...out]; }]);
      opts.push(["給一筆銀子了斷", () => { const out = [`${L.name}讓管家送去一匣銀子，話說得客氣，意思很明白：這事到此為止。`, `${w.name}看著那匣銀子，沒有哭，只是把它推到了一邊。`]; famBump(L, "wealth", -4, out); famBump(w, "prestige", -2, out); lvBump(L, w, -15); lvEnd(M(), L, w); diary(w, `${L.name}送來一筆銀子，從此兩清。`); return out; }]);
      opts.push(["暗中置一處外宅照顧她", () => { const out = [`${L.name}在城外買了一處小院，把她悄悄接了過去，對外只說是遠房親戚。`, `他每隔幾天就去一趟，陪她吃一頓飯，摸一摸她一天比一天大的肚子。`]; famBump(L, "wealth", -3, out, "置外宅"); lvBump(L, w, 4); diary(w, `${L.name}替她置了一處外宅待產。`); return out; }]);
      opts.push(["不認帳", () => { const out = [`${L.name}一口咬定：「我與她素不相識。」`, wf ? `${home}的人氣得當街大罵，這事很快傳遍了全城。` : `她沒有娘家可依，只能一個人扛下來。`]; famBump(L, "prestige", wf ? -3 : -1, out); famBump(w, "prestige", -2, out); lvBump(L, w, -20); lvEnd(M(), L, w); diary(w, `${L.name}不認她肚子裡的孩子。`); diary(L, `不認${w.name}肚子裡的孩子。`); try { recordChronicle({ year: Y(), kind: "event", eventKind: "gossip", decision: `${L.name}不認${w.name}腹中之子`, actors: { person1Id: L.id, person2Id: w.id } }); } catch (e) {} return out; }]);
    } else if (n.kind === "umid") {
      title = `${w.name}・肚子藏不住了`;
      body = [`已經五個月了。白布纏得再緊，也遮不住了。${home}的人看她的眼神，一天比一天古怪。`];
      opts.push(["送去城外莊子上待產", () => { const gone = !liveLiaisons(M()).some(l => l.a === L.id && l.b === w.id);
        const out = [`${wf ? "家裡連夜把她送去了城外的莊子" : gone ? "她自己收拾了包袱，去城外的莊子上投靠一個遠房嬸子" : L.name + "連夜把她送去了城外的莊子"}，對外只說是去養病。`, `莊子上很靜，她每天坐在窗下做小衣裳，一針一線，等著。`];
        if (wf) famBump(w, "wealth", -2, out, "莊子待產"); else if (!gone) famBump(L, "wealth", -2, out, "莊子待產"); diary(w, `有孕後被送去莊子上待產。`); return out; }]);
      opts.push(["家裡發現了，鬧到男方", () => { const out = []; famBump(w, "prestige", -2, out); pushMan("show"); diary(w, `未婚有孕被家裡發現。`); return [`那天她彎腰撿東西，腰間的白布鬆了。母親看了一眼，手裡的茶盞摔得粉碎。`, ...out]; }]);
      opts.push(["跟他私奔", () => { const out = []; if (rel) { rel.takeConc(L, w, canWed(L, w) ? "婚配" : "妾"); } famBump(w, "prestige", -3, out); famBump(L, "prestige", -2, out); lvBump(L, w, 6); diary(w, `與${L.name}私奔。`); diary(L, `帶著${w.name}私奔。`); try { recordChronicle({ year: Y(), kind: "event", eventKind: "gossip", decision: `${w.name}未婚有孕，與${L.name}私奔`, actors: { person1Id: w.id, person2Id: L.id } }); } catch (e) {}
        return [`一個沒有月亮的夜裡，她提著一個小包袱，從後門溜了出去。${L.name}牽著馬在巷口等她。`, `等家裡發現，兩人已經出了城。後來聽說他們在南邊安了家，${canWed(L, w) ? "拜了天地，做了夫妻" : "只是門第懸殊，名分記為妾"}。`, ...out]; }]);
    } else if (n.kind === "uborn") {
      if (!b) return nextNews();
      title = `${w.name}未婚生子`;
      body = [`${w.name}生了，是個${b.gender === "女" ? "女孩" : "男孩"}。`, `孩子沒有名分。${L.name}站在門外，聽著屋裡的啼哭聲，很久沒有進去。`];
      opts.push([`認祖歸宗，入${lf ? famName(lf) : L.name + "家"}族譜`, () => { const out = []; if (lf) { renameTo(b, lf, w); b.familyId = lf.id; b.role = "庶出子女"; } famBump(L, "prestige", -1, out, "認私生子"); lvBump(L, w, 6); diary(L, `認了${b.name}，記入族譜。`); diary(w, `${L.name}認了孩子。`); try { saveState(); } catch (e) {}
        return [`${L.name}推門進去，從穩婆手裡接過孩子，說：「這是我的骨肉。」`, `孩子改入${lf ? famName(lf) : "父家"}，身分記為庶出子女。${w.name}抱著孩子哭了。`, ...out]; }]);
      opts.push(["留在母家，記為私生子女", () => { b.role = "私生子女"; diary(w, `獨自生下${b.name}，孩子留在身邊。`); lvBump(L, w, -3); try { saveState(); } catch (e) {} return [`孩子跟著${w.name}，留在${home}。族譜上，父親一欄記著${L.name}的名字，身分記為私生子女。`, `${w.name}給孩子餵奶的時候，常常望著窗外發呆。`]; }]);
      opts.push(["收她進門，給孩子名分", () => { const out = []; marry(out); if (lf) { renameTo(b, lf, w); b.familyId = lf.id; } b.role = "庶出子女"; lvBump(L, w, 4); try { saveState(); } catch (e) {} return [`${L.name}終究還是把母子倆接回了家。`, ...out]; }]);
      opts.push(["不聞不問", () => { lvBump(L, w, -10); b.role = "私生子女"; try { saveState(); } catch (e) {} return [`${L.name}轉身走了，再也沒有來過。`, `孩子滿月那天，${w.name}一個人替他戴上了一副銀鐲子。情意 −10。`]; }]);
    }
    newsRun = { opts: opts.map(o => [o[0], o[1]]), w, b, title, kind: "secret" }; setM(m);
    box(`<div class="h-k">私情・${esc(dateOf(n.at != null ? n.at : abs(m)))}</div><h3>${esc(title)}</h3>${body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  // ---------- 外遇懷的孩子：喜訊、胎動、誕生之後各多一段（18禁劇情打開時） ----------
  function secretNews(n) {
    const m = M(), w = P(n.id), b = n.baby ? P(n.baby) : null;
    const loverId = n.lover || (b && b.secretFather) || (m.preg[n.id] && m.preg[n.id].secret);
    const L = P(loverId); if (!w || !L || L.deceased) return nextNews();
    if (n.kind[0] === "u") return unwedNews(n, w, L);
    const H = husOf(w), lv = lvOf(m, L, w), say = [], opts = [];
    const risk = (p, fn) => Math.random() < p ? fn() : null;
    let title = "", body = [];
    if (n.kind === "stold") {
      title = `${w.name}的心事`;
      body = [`大夫走了以後，${w.name}一個人坐在床邊，掐著指頭算日子，算了一遍又一遍。`, H ? `那幾日${H.name}並不在她房裡。這孩子是誰的，她心裡清清楚楚。` : `她沒有丈夫。這孩子是誰的，瞞得過別人，瞞不過她自己。`];
      opts.push(["瞞著，一個字也不說", () => { diary(w, `診出有孕，她心裡清楚孩子是${L.name}的，一個字也沒說。`); return [`她把這件事壓在心底最深的地方，連貼身的丫頭都沒說。`, `只是夜裡常常驚醒，摸著肚子，睜眼到天亮。`]; }]);
      opts.push([`悄悄告訴${L.name}`, () => { lvBump(L, w, 5); diary(w, `託人把有孕的消息告訴了${L.name}。`); diary(L, `得知${w.name}有了他的孩子。`); return [`她托人帶了一張字條給${L.name}，上頭只有四個字：「是你的。」`, `${L.name}看完，把字條就著燭火燒了，在窗前站了一夜。${w.name}對${L.name}的情意 +5。`]; }]);
      if (H) opts.push([`${H.name}好像起了疑心`, () => { const mm = M(); mm.fav[w.id] = clamp(favOf(mm, w) - 4); setM(mm); diary(H, `${w.name}有孕，他算了算日子，心裡起了疑。`);
        return [`${H.name}聽說她有喜，先是一喜，接著翻起了起居注，眉頭一點一點皺了起來。`, `他什麼也沒問。可那天晚飯，他一筷子也沒動。${w.name}好感 −4。`]; }]);
    } else if (n.kind === "smid") {
      title = `${w.name}・胎動`;
      body = [`孩子在肚子裡踢了第一腳。${w.name}按著肚子，第一個想到的人，是${L.name}。`];
      opts.push([`約${L.name}見一面，讓他摸摸胎動`, () => { lvBump(L, w, 4); const l = lvOf(M(), L, w); if (l) { const mm = M(); lvOf(mm, L, w).n++; setM(mm); }
        const out = [`兩人約在老地方。${L.name}的手剛貼上去，孩子就踢了一腳，他嚇得縮回手，又笑著貼了回去。`, `那天${w.name}在他懷裡靠了很久，什麼也沒做，只是靠著。情意 +4。`];
        const caught = risk(.25, () => { famBump(w, "prestige", -1, out); return true; }); if (caught) out.push(`只是回去的路上，被一個多嘴的婆子看見了，閒話傳了開來。`);
        return out; }]);
      opts.push(["這陣子不見他，免得出事", () => { lvBump(L, w, -2); return [`她托人捎話給${L.name}：這陣子別再來了。`, `${L.name}回了一個字：「好。」她看著那個字，哭了。情意 −2。`]; }]);
      opts.push(["去廟裡求一支籤", () => [`她去廟裡求了一支籤，籤文說：「花開自有時，莫問種花人。」`, `她把籤紙折好，壓在了枕頭底下。`]]);
    } else if (n.kind === "sborn") {
      if (!b) return nextNews();
      title = `${L.name}聽說了`;
      body = [`${w.name}生了，是個${b.gender === "女" ? "女孩" : "男孩"}，取名${b.name}。`, `消息傳到${L.name}耳裡時，他正在喝茶。茶盞在手裡停了很久，一口也沒喝。`];
      opts.push(["偷偷去看孩子一眼", () => { lvBump(L, w, 5); diary(L, `偷偷去看了剛出生的${b.name}。`);
        const out = [`他扮成送東西的夥計，混進了${H ? H.name + "家" : "她住的地方"}。隔著窗子，他看見${w.name}抱著孩子，孩子的眉眼，像極了他小時候。`, `${w.name}抬頭看見了他，兩人隔著窗子對望了一眼，誰都沒出聲。情意 +5。`];
        if (H) risk(.25, () => { famBump(L, "prestige", -2, out); const mm = M(); mm.fav[w.id] = clamp(favOf(mm, w) - 5); setM(mm); out.push(`可是${H.name}也看見了那個「夥計」。從那以後，他看孩子的眼神就變了。${w.name}好感 −5。`); });
        return out; }]);
      opts.push(["托人送一副長命鎖", () => { lvBump(L, w, 3); famBump(L, "wealth", -1, null); diary(L, `托人給${b.name}送了一副長命鎖。`); return [`一副沉甸甸的赤金長命鎖，沒有落款，放在${w.name}的妝台上。`, `她知道是誰送的。她把長命鎖戴在孩子脖子上，說是娘家給的。情意 +3。`]; }]);
      if (!H) opts.push(["收她進門，給孩子一個名分", () => { const rel = (AD() || {}).rel; if (rel) rel.takeConc(L, w, canWed(L, w) ? "婚配" : "妾"); diary(L, `認了${b.name}，把${w.name}收進了門。`); return [`${L.name}親自去把母子倆接了回來。孩子的父親，名正言順地記在了他名下。`, `${w.name}抱著孩子跨過門檻時，回頭看了一眼來時的路。`]; }]);
      opts.push(["裝作不知", () => { lvBump(L, w, -6); return [`${L.name}放下茶盞，說了句「知道了」，就再也沒提過。`, `${w.name}等了一個月，等不到一句話。情意 −6。`]; }]);
    }
    newsRun = { opts: opts.map(o => [o[0], o[1]]), w, b, title, kind: "secret" }; setM(m);
    box(`<div class="h-k">私情・${esc(dateOf(n.at != null ? n.at : abs(m)))}</div><h3>${esc(title)}</h3>${body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  // ---------- 春社、秋社懷上的孩子：「社神子」，與私情、未婚生子不同 ----------
  // 鄉里的規矩：社祭七日所得的孩子是社神所賜，不算私生、不損家聲；生父是誰，看日子才知道。
  const riteFo = p => { const f = famOfP(p), fo = f && f.foreign && f.foreign !== "無" ? f.foreign : ""; return fo ? fo.replace(/（.*）/, "") : ""; };
  // 社神子送至神社撫養：孩子在社廟長大，成年那一年直接成為神女（女）或神子（男）
  function toShrine(b, mom, out) {
    if (!b) return;
    b.shrineRaised = Y(); b.role = "社神子";
    if (!/神社撫養/.test(b.notes || "")) b.notes = ((b.notes || "") + `星曆 ${Y()} 年送至神社撫養。`).trim();
    diary(b, `送至神社，由社廟的鄉老撫養。`);
    if (mom) { diary(mom, `把${b.name}送進了神社撫養。`); famBump(mom, "prestige", 1, out, "社神子入神社"); }
    try { saveState(); } catch (e) {}
  }
  const shrineLines = (b, mom) => [`${mom ? mom.name + "親手" : ""}把${b.name}裹在襁褓裡，交到了社廟鄉老的手上。`, `鄉老說，神社撫養的社神子，成年那一年就是${b.gender === "女" ? "春社的神女" : "秋社的神子"}，不必抽籤。`];
  // ---------- 神官懷孕：在社廟裡的事，沒有稟報長輩、族裡記名這些；兩位神官之間的孩子另有一套 ----------
  const HE = p => p && p.gender === "女" ? "她" : "他";
  function shrineMomNews(n, w, L, b, rite) {
    const S2 = window.zongzuShrine2, both = !!(S2 && S2.isShrineFolk(L)), opts = [];
    const chief = (() => { try { const o = window.zongzuTalent.officials().find(x => x.title === "神官長" && x.p !== w && x.p !== L); return o ? o.p : null; } catch (e) { return null; } })();
    const cn = chief ? `神官長${chief.name}` : "社廟的老神官";
    const rel = (a, d) => { try { S2 && S2.relAdd ? S2.relAdd(w, a, d) : null; } catch (e) {} };
    let title = "", body = [], kick = "社廟・神官有孕";
    if (n.kind === "rite_told") {
      title = `${w.name}有孕`;
      body = [`${w.name}這幾日聞到香火就想吐。${cn}替${HE(w)}把了脈，點點頭：「是喜脈。」`,
        both ? `孩子的父親是同在社廟的${L.name}。社廟裡的人早就心照不宣，消息傳開時，連見習神官都偷偷笑了。` : `孩子的父親是來社廟教習的${L.name}。神官不婚不嫁，社廟的孩子由社廟養，這是老規矩，用不著稟報誰。`];
      if (both) {
        opts.push([`${L.name}說：孩子由我們兩個在社廟養大`, () => { rel(L, 10); diary(w, `有孕，與${L.name}商定孩子在社廟由兩人養大。`); diary(L, `${w.name}有孕，孩子是他的。`); return [`${L.name}把${w.name}的手攏在掌心裡，說往後早課他替${HE(w)}去。`, `兩人之間的交情 +10。`]; }]);
        opts.push([`照規矩，交給${cn}`, () => { diary(w, `有孕，照社廟規矩，孩子將由${cn}撫養。`); return [`${w.name}說神官的孩子是社神的，不該由自己私養。${L.name}沒有反對，只是那天晚上替${HE(w)}多點了一盞燈。`]; }]);
      } else {
        opts.push([`告訴${L.name}`, () => { lvBump(L, w, 4); diary(L, `得知社廟的${w.name}懷了他的孩子。`); return [`${L.name}聽了，第二天就送來一盒安胎的補品，說孩子將來若想認他，他不會不認。`, `情意 +4。`]; }]);
        opts.push(["不告訴任何人，只在社廟待產", () => { diary(w, `有孕，沒有告訴孩子的父親。`); return [`${w.name}照常上早課、教習，只是把腰帶繫鬆了一些。社廟裡的人什麼也沒問。`]; }]);
      }
    } else if (n.kind === "rite_mid") {
      title = `${w.name}・胎動`;
      body = [`孩子在肚子裡動了第一下，正是${w.name}站在香案前念祝文的時候。${HE(w)}的聲音頓了一頓，又念了下去。`];
      if (both) opts.push([`${L.name}把耳朵貼上去聽`, () => { rel(L, 4); return [`${L.name}半夜摸進${w.name}的寢房，跪在床邊，把耳朵貼在${HE(w)}的肚子上，聽了很久很久。`, `兩人交情 +4。`]; }]);
      else opts.push([`${L.name}托人送來平安符`, () => { lvBump(L, w, 3); return [`平安符是城裡最大的寺廟求來的。${w.name}看了笑出聲：「社廟的人，戴寺廟的符。」還是縫進了小衣裳裡。`]; }]);
      opts.push([`${cn}免了${HE(w)}的晚課`, () => [`${cn}說，往後晚課由見習神官代，${w.name}只管養胎。`]]);
    } else {
      if (!b) return nextNews();
      b.riteBorn = rite; b.riteYear = b.riteYear || Y(); if (!/社神子/.test(b.notes || "")) b.notes = ((b.notes || "") + `神官${w.name}所生的社神子。`).trim();
      if (b.role === "私生子女") b.role = "社神子";
      title = `${w.name}生下孩子`;
      body = [`${w.name}在社廟的偏殿生了，是個${b.gender === "女" ? "女孩" : "男孩"}，取名${b.name}。`,
        both ? `${L.name}一直守在產房門外，孩子一哭，他就推門衝了進去，被穩婆罵了出來，又笑著擠了進去。` : `${cn}親自替孩子點了第一炷香，說社廟又多了一個社神子。`];
      if (both) {
        opts.push(["兩人在社廟一起把孩子養大", () => { const out = []; toShrine(b, null, out); rel(L, 8); diary(w, `與${L.name}一同在社廟養大${b.name}。`); diary(L, `與${w.name}一同在社廟養大${b.name}。`); return [`${b.name}在社廟長大，白天跟著父親學${(window.zongzuShrine2 && L.shrineBio && window.zongzuShrine2.SPEC[L.shrineBio.spec]) ? window.zongzuShrine2.SPEC[L.shrineBio.spec].name : "本事"}，晚上跟著母親念祝文。`, `孩子記為神社撫養的社神子，滿十八歲那年直接成為${b.gender === "女" ? "春社神女" : "秋社神子"}。兩人交情 +8。`]; }]);
        opts.push([`交給${cn}撫養`, () => { const out = []; toShrine(b, null, out); return [`${w.name}抱了孩子一夜，天亮時交到了${cn}手裡。`, `孩子記為神社撫養的社神子。`]; }]);
      } else {
        opts.push(["留在社廟，由社廟撫養", () => { const out = []; toShrine(b, null, out); return [`孩子留在社廟，跟著神官們長大。`, `記為神社撫養的社神子，滿十八歲那年直接成為${b.gender === "女" ? "春社神女" : "秋社神子"}。`]; }]);
        const lf = famOfP(L);
        if (lf) opts.push([`讓${L.name}把孩子接回${famName(lf)}`, () => { const out = []; renameTo(b, lf, w); b.familyId = lf.id; b.role = "庶出子女"; lvBump(L, w, 5); famBump(L, "prestige", 1, out, "社神子入族"); diary(L, `把社廟${w.name}所生的${b.name}接回家中。`); try { saveState(); } catch (e) {} return [`${L.name}親自到社廟，把孩子抱上了馬車。${w.name}站在社廟門口，看著馬車走遠。`, `孩子改入${famName(lf)}，身分記為庶出子女。`, ...out]; }]);
      }
    }
    newsRun = { opts: opts.map(o => [o[0], o[1]]), w, b, title, kind: "clinic", kicker: kick }; setM(M());
    box(`<div class="h-k">${esc(kick)}・${esc(dateOf(n.at != null ? n.at : abs(M())))}</div><h3>${esc(title)}</h3>${body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function riteNews(n) {
    const m = M(), w = P(n.id), b = n.baby ? P(n.baby) : null, pg = m.preg[n.id];
    const L = P(n.lover || (b && b.secretFather) || (pg && pg.secret)); if (!w || !L) return nextNews();
    const rite = n.rite || (pg && pg.rite) || (b && b.riteBorn) || "春社", spring = rite === "春社";
    const isShrineT = rite === "神社教習";
    const S2x = window.zongzuShrine2;
    if (S2x && S2x.isShrineFolk(w)) return shrineMomNews(n, w, L, b, rite);
    const offDad = !!(S2x && S2x.isShrineFolk(L));   // 生父是神官：不會遠遠看著，而是親自來祈福
    // 春社、秋社七日裡得來的孩子：誰也說不準生父是誰，劇情裡不提生父
    const unk = rite === "春社" || rite === "秋社";
    const H = husOf(w), home = famOfP(w) ? famName(famOfP(w)) : "她", rel = (AD() || {}).rel, opts = [];
    const isLead = spring ? !!w.goddessYear : !!L.godsonYear;   // 神女本人懷上；或懷的是神子的孩子
    const foW = riteFo(w), foL = riteFo(L);
    const foLine = foL && !unk ? `${L.name}是${foL}來的人，${foL === "草原" ? "鄉老說，草原上的孩子落地就會騎馬" : foL === "西域" ? "孩子的眼睛，說不定會是淺褐色的" : foL === "東海" ? "東海的規矩，孩子滿月要到海邊拜一拜" : foL === "南疆" ? "南疆的寨子裡，社祭得來的孩子要戴一副銀項圈" : "他家鄉的規矩，大周人都沒聽過"}。` : foW ? `${w.name}是${foW}來的人，照她家鄉的規矩，祭典上得來的孩子是最有福氣的。` : "";
    let title = "", body = [], kick = `${rite}・社神子`;
    if (n.kind === "rite_told") {
      title = H ? `${w.name}・${rite}的孩子` : `${w.name}・社神賜子`;
      body = [`大夫診完脈，掐著指頭算了算日子，笑了：「是${rite}那幾天的事。」`,
        unk ? (isLead && spring ? `${w.name}是今年的神女。祭禮之夜、七日之會，進過神女帳的不只一人，孩子的父親是誰，誰也說不準——鄉里人說，這就是社神點了頭，是一整年的好兆頭。` : `照鄉里的規矩，社祭七日得來的孩子叫「社神子」，不算私生，也不損家聲。社祭那幾天的事，誰也說不準孩子的父親是誰，也沒有人去問。`) : rite === "神社教習" ? `孩子的生父是社廟的${/神官/.test(L.occupation || "") ? "神官" : ""}${L.name}。在社廟教習時跟神官懷上的孩子，鄉里一樣叫社神子，不算私生，也不損家聲。` : isLead ? (spring ? `${w.name}是今年的神女。神女有孕，鄉里人說這是社神點了頭，是一整年的好兆頭。` : `孩子的生父是秋社神子${L.name}。穀場上的人說，神子的骨肉，是社神親手種下的。`) : `照鄉里的規矩，社祭七日得來的孩子叫「社神子」，不算私生，也不損家聲。至於生父是不是${L.name}，只有${w.name}自己數得清日子。`,
        H ? `可${w.name}是有丈夫的人。${H.name}聽到消息，坐在廊下很久沒有說話。` : "", foLine].filter(Boolean);
      if (!H) {
        opts.push(["奉為社神所賜，留在家中待產", () => { const out = []; famBump(w, "prestige", 1, out, "社神賜子"); diary(w, `${rite}有孕，奉為社神所賜。`); rec(M(), w, `${rite}有孕，奉為社神所賜`);
          return [`${home}在堂上擺了香案，謝過社神。左鄰右舍送來了紅蛋，誰也沒問孩子的父親是誰。`, `${w.name}摸著肚子說：「是社神給的，就是我的。」`, ...out]; }]);
        if (!unk) opts.push([`告訴${L.name}，看他怎麼說`, () => { const out = []; lvBump(L, w, 4); diary(L, `得知${w.name}在${rite}懷上了他的孩子。`); diary(w, `把${rite}有孕的事告訴了${L.name}。`);
          const take = Math.random() < (L.godsonYear || foL ? .45 : .6);
          if (take && rel && liveSpouses(L).length < 4) { const t = canWed(L, w) ? "婚配" : "妾"; rel.takeConc(L, w, t); famBump(w, "prestige", 1, out, "社神作媒"); out.unshift(`${L.name}第二天就請了媒人上門，說社神既然把孩子給了他，他就該把孩子的娘也接回家。${w.name}${t === "婚配" ? "嫁給他為妻" : "入門為妾"}，寫進族譜。`); return out; }
          return [`${L.name}托人送來一對金鐲子，話說得很客氣：社神的孩子是社神的，他不敢搶。若有需要，儘管開口。`, `${w.name}把鐲子收了，什麼也沒說。情意 +4。`]; }]);
        opts.push(["送進社廟，請鄉老為孩子記名", () => { const out = []; famBump(w, "prestige", 2, out, "社廟記名"); const mm = M(); if (mm.preg[w.id]) mm.preg[w.id].riteTemple = true; setM(mm); diary(w, `${rite}有孕，到社廟為孩子記了名。`);
          return [`鄉老在社廟的簿子上記下一行字：「${Y()} 年${rite}，${w.name}得社神子。」`, `記了名的孩子，日後社祭時會優先被選為${spring ? "神女、神子" : "神子、神女"}。`, ...out]; }]);
      } else {
        opts.push([`${H.name}說：社神給的，就是我們家的`, () => { const mm = M(); mm.fav[w.id] = clamp(favOf(mm, w) + 5); setM(mm); diary(H, `${w.name}在${rite}懷上的孩子，他認作自己的。`);
          return [`${H.name}到社廟上了一炷香，回來時對${w.name}說：「孩子落地，就叫我爹。」`, `${w.name}一下子哭了出來。好感 +5。`]; }]);
        opts.push([`${H.name}心裡有根刺`, () => { const mm = M(); mm.fav[w.id] = clamp(favOf(mm, w) - 5); setM(mm); diary(H, `${w.name}在${rite}懷了別人的孩子，他心裡過不去。`);
          return [`規矩是規矩，${H.name}嘴上沒說什麼。可是從那以後，他晚上常常宿在書房。`, `好感 −5。`]; }]);
        opts.push(["請鄉老到家裡作證", () => { const out = []; famBump(H, "prestige", 1, out, "社神子"); diary(w, `請鄉老作證，${rite}的孩子是社神所賜。`);
          return [`鄉老拄著拐杖上門，當著一家老小說：社祭得來的孩子，是全鄉的福氣，哪家得了都要好好養。`, `${H.name}的長輩聽了，臉色才緩和下來。`, ...out]; }]);
      }
    } else if (n.kind === "rite_mid") {
      title = `${w.name}・胎動`; kick = `${rite}・社神子`;
      body = [`孩子在肚子裡動了第一下。${w.name}按著肚子，想起了${rite}那幾天社廟後殿的燭火。`, foLine].filter(Boolean);
      opts.push(["社廟送來一道平安符", () => { diary(w, `社廟送來平安符，保${rite}的孩子平安。`); return [`鄉老親自送來一道平安符，說社神子要在社神眼皮底下平平安安地長大。`, `${w.name}把符縫進了孩子的小衣裳裡。`]; }]);
      if (unk) opts.push([`${home === "她" ? "家裡" : home}給孩子備小衣裳`, () => { diary(w, `替${rite}的孩子備小衣裳。`); return [`家裡的女眷們湊在一起，替孩子縫了一箱小衣裳，每件衣角都繡了一枝${spring ? "桃花" : "稻穗"}。`, `沒有人問孩子的父親是誰。社神的孩子，大家一起疼。`]; }]);
      else opts.push([`${L.name}托人送來補品`, () => { lvBump(L, w, 3); return [`一盒老參、兩匹軟緞，沒有落款。${w.name}知道是誰送的。`, `情意 +3。`]; }]);
    } else if (n.kind === "rite_born") {
      if (!b) return nextNews();
      b.riteBorn = rite; b.riteYear = b.riteYear || Y(); if (!/社神子/.test(b.notes || "")) b.notes = ((b.notes || "") + `${rite}社神子。`).trim();
      title = `${w.name}生下社神子`;
      body = [`${w.name}生了，是個${b.gender === "女" ? "女孩" : "男孩"}，取名${b.name}。`, unk ? `社廟的鄉老一早就到了門口，說社神子落地，全鄉都要沾沾喜氣。有人小聲問孩子像誰，鄉老只說：「像社神。」` : offDad ? `社廟的神官們一早就到了門口。孩子的生父${L.name}親自為孩子點了第一炷香，替${HE(b)}祈了福。` : `社廟的鄉老一早就到了門口，說社神子落地，全鄉都要沾沾喜氣。${L.name}也在人群裡，遠遠地看著。`, foLine].filter(Boolean);
      const lf = famOfP(L);
      if (!H) {
        opts.push(["孩子跟著母親，在社廟記名", () => { b.role = b.role === "私生子女" ? "社神子" : b.role; const out = []; famBump(w, "prestige", 1, out, "社神子"); diary(w, `生下${b.name}，在社廟記了名。`); try { saveState(); } catch (e) {}
          return [`孩子記在${home}，族譜上寫的是「社神子」。日後社祭，${b.name}會優先被選。`, ...out]; }]);
        if (lf && !unk) opts.push([`${L.name}認子，入${famName(lf)}族譜`, () => { const out = []; renameTo(b, lf, w); b.familyId = lf.id; b.role = "庶出子女"; lvBump(L, w, 5); famBump(L, "prestige", 1, out, "社神子入族"); diary(L, `認了${rite}所得的${b.name}。`); try { saveState(); } catch (e) {}
          return [`${L.name}從穩婆手裡接過孩子，說：「社神把他給了我，我就要。」`, `孩子改入${famName(lf)}，身分記為庶出子女。`, ...out]; }]);
        opts.push(["送至神社撫養", () => { const out = []; toShrine(b, w, out); return [...shrineLines(b, w), `${w.name}在社廟門口站了很久，才轉身回家。`, ...out]; }]);
        opts.push(["不問生父，社神的孩子就是社神的", () => { b.role = b.role === "私生子女" ? "社神子" : b.role; try { saveState(); } catch (e) {} return [`${w.name}抱著孩子，對鄉老說：「不用問是誰的。」`, `鄉老笑了，說這才是社祭的本意。`]; }]);
      } else {
        opts.push([`${H.name}抱起孩子`, () => { const mm = M(); mm.fav[w.id] = clamp(favOf(mm, w) + 4); setM(mm); diary(H, `抱起了${b.name}。`); return [`${H.name}從穩婆手裡接過孩子，看了很久，說：「眉眼像娘。」`, `好感 +4。`]; }]);
        opts.push(["送至神社撫養", () => { const out = [], mm = M(); toShrine(b, w, out); mm.fav[w.id] = clamp(favOf(mm, w) - 3); setM(mm); out.push(`${w.name}好感 −3（捨不得孩子）`); return [`${H.name}說，社神的孩子，還是還給社神養吧。`, ...shrineLines(b, w), ...out]; }]);
        if (!unk) opts.push([`${L.name}送來一副長命鎖`, () => { lvBump(L, w, 3); return [`長命鎖上刻著「社神所賜」四個字。${H.name}看了一眼，讓人收進了庫房。`]; }]);
      }
    }
    newsRun = { opts: opts.map(o => [o[0], o[1]]), w, b, title, kind: "clinic", kicker: kick }; setM(M());
    box(`<div class="h-k">${esc(kick)}・${esc(dateOf(n.at != null ? n.at : abs(m)))}</div><h3>${esc(title)}</h3>${body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function showNews() {
    const m = M(); const n = m.news.shift(); setM(m);
    if (["unstable", "lost", "sex", "blackmail", "labor"].includes(n.kind) || /^(blood|heir)_/.test(n.kind || "")) {
      const sc = clinicNews(M(), n); if (!sc) return nextNews();
      newsRun = { opts: sc.opts, w: P(n.id), title: sc.title, kind: "clinic", kicker: sc.kicker }; setM(M());
      return box(`<div class="h-k">${esc(sc.kicker)}・${esc(dateOf(n.at != null ? n.at : abs(m)))}</div><h3>${esc(sc.title)}</h3>${sc.body.filter(Boolean).map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
        <div class="h-opts">${sc.opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
    }
    if (/^rite_/.test(n.kind || "")) return riteNews(n);
    if (n.kind && (n.kind[0] === "s" || n.kind[0] === "u") && n.kind !== "sys") return secretNews(n);
    const w = P(n.id), pg = m.preg[n.id];
    // 外遇懷的孩子：原本的喜訊、胎動、誕生演完，接著演一段私情劇情
    if (AD() && ["told", "mid", "born"].includes(n.kind)) { const bb = n.baby ? P(n.baby) : null, lover = (pg && pg.secret) || (bb && bb.secretFather);
      const ww = P(n.id), hh = ww && husOf(ww);
      // 已經嫁給了情人：就是一般的孩子，不另演；沒有丈夫：未婚有孕那一套；嫁給別人：外遇那一套
      // 春社、秋社懷上的：演「社神子」那一套，不走私情、未婚生子
      const rite = (pg && pg.rite) || (bb && bb.riteBorn);
      if (lover && !(hh && hh.id === lover)) { m.news.unshift({ id: n.id, kind: rite ? "rite_" + n.kind : (hh ? "s" : "u") + n.kind, baby: n.baby, lover, rite, at: n.at }); setM(m); } }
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
    box(`<div class="h-k">${n.kind === "mid" ? "胎動" : "喜訊"}・${esc(dateOf(n.at != null ? n.at : abs(m)))}</div><h3>${esc(sc.title)}</h3>${sc.body.filter(Boolean).map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${sc.opts.map((o, i) => `<button data-news="${i}">${esc(o[0])}</button>`).join("")}</div>`);
  }
  function chooseNews(i) {
    if (!newsRun) return; const o = newsRun.opts[i]; let res = [];
    if (o[2] === "name") return nameBox();
    const retitle = () => { if (newsRun.kind === "born" && newsRun.b) newsRun.title = `${newsRun.w.name}誕下${newsRun.b.name}`; };
    let raw; try { raw = o[1](); } catch (e) { console.error(e); }
    if (raw === null) { newsRun = null; return; }   // 已換成別的畫面（例如私情敗露）
    res = raw || [];
    retitle();
    const m = M(); setM(m); try { saveState(); } catch (e) {}
    const more = (m.news || []).length;
    box(`<div class="h-k">${newsRun.kind === "clinic" ? esc(newsRun.kicker) : newsRun.kind === "born" ? "誕生" : newsRun.kind === "moon" ? "滿月" : newsRun.kind === "secret" ? "私情" : "喜訊"}</div><h3>${esc(newsRun.title)}</h3><div class="h-res">${res.map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div>
      <div class="h-opts"><button data-news-next>${more ? "還有喜訊" : afterNews ? "接著看" : "好"}</button></div>`);
    newsRun = null;
  }
  // 神社、書院等其他系統讓日子往前走時：診出有孕等喜訊不留到後宮，關掉當下的視窗就接著跳出來；
  // 見習儀式到了，也像節日一樣主動跳出提示（每一場只提示一次）
  let pendNews = false;
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-close-game]")) return;
    const S2 = window.zongzuShrine2, cp = S2 && S2.cerePrompt ? S2.cerePrompt() : "";
    if (cp) { e.stopPropagation(); e.preventDefault(); box(cp); return; }
    if (!pendNews) return; pendNews = false;
    const m = M(); if (!(m.news && m.news.length)) return;
    e.stopPropagation(); e.preventDefault(); showNews();
  }, true);
  function nextNews() { const m = M(); if (m.news && m.news.length) return showNews(); if (afterNews) { const h = afterNews; afterNews = null; box(h); } else document.getElementById("gameSheet").classList.remove("on"); }

  // ---------- 太醫院：全天下的有孕者、受孕週期、同房紀錄 ----------
  let docFrom = null, hospTab = "preg", hospFilter = "all", hospAll = false, hospDel = null;
  function hospital(tab) {
    try { riteScan(); } catch (e) { console.warn(e); }
    if (tab) { if (tab !== hospTab) hospDel = null; hospTab = tab; } docFrom = null;
    const m = M(), a = abs(m);
    const tabs = [["preg", "有孕"], ["cycle", "受孕週期"], ["bed", "同房紀錄"], ["blood", "驗親"], ["phys", "太醫"]];
    const nm = w => `<button class="g-pn" data-hosp-w="${w.id}">${esc(w.name)}</button>`;
    let body = "";
    if (hospTab === "preg") {
      const L = Object.keys(m.preg).map(k => ({ w: P(k), pg: m.preg[k] })).filter(x => x.w && !x.w.deceased).sort((p, q) => p.pg.at - q.pg.at);
      const row = ({ w, pg }) => { const h = (pg.father && P(pg.father)) || husOf(w), told = a >= pg.known, left = pg.at + 270 - a, sd = pg.secret && P(pg.secret), mine = sd && h && h.id === sd.id;
        const sec = sd && !mine ? `<br><i class="hp-sec">${pg && pg.rite ? pg.rite + "社神子" : h ? "私情" : "未婚有孕"}</i>生父 ${esc(sd.name)}${h ? "（族譜記在" + esc(h.name) + "名下）" : ""}` : "";
        return `<div class="hp-row"><div>${nm(w)}<small>${famOfP(w) ? esc(famName(famOfP(w))) : ""}${h ? (famOfP(w) ? "・" : "") + esc(h.name) + "之" + esc(((h.spouseRelations || []).find(r => r.id === w.id) || {}).type || "妻") : w.occupation ? (famOfP(w) ? "・" : "") + esc(w.occupation) : ""}${sec}</small></div>
          <p>受孕 ${esc(ymd(pg.at))}・${told ? "已診出" : `尚未診出（約 ${pg.known - a} 天後）`}${pg.hidden ? "・暗中安胎" : ""}${pg.labor != null ? "・<b class=\"hp-st\">難產中</b>" : pg.unstable && !pg.stable ? "・<b class=\"hp-st\">胎象不穩</b>" : ""}${pg.guess ? `・太醫斷${pg.guess.g}胎` : ""}${pg.twinsSaid ? "・脈有雙象" : ""}${pg.cover ? `・脈案記為 ${esc(ymd(pg.cover.day))}` : ""}<br>預產 ${esc(ymd(pg.at + 270))}・還有 ${left} 天　<button class="g-pn hp-del${hospDel === w.id ? " on" : ""}" data-hosp-del="${w.id}">${hospDel === w.id ? "確定刪除？" : "刪除"}</button></p></div>`; };
      const mine = L.filter(x => !x.pg.sys), sysL = L.filter(x => x.pg.sys);
      body = `<div class="g-kicker hp-sec">親自安排・後宮與太醫・${mine.length}</div>` + (mine.map(row).join("") || `<p class="hint">目前沒有。</p>`)
        + `<div class="g-kicker hp-sec">天命所定・過一年時自然有孕・${sysL.length}</div><p class="hint">按「過一年」時，系統依每年約 15% 的機率替天下已婚女子安排的身孕，受孕日隨機。到了預產期會自己出生、寫入族譜，不跳劇情。</p>` + (sysL.map(row).join("") || `<p class="hint">目前沒有。</p>`);
    } else if (hospTab === "blood") { body = bloodTab(m);
    } else if (hospTab === "phys") { body = physTab(m);
    } else if (hospTab === "cycle") {
      const lovers = AD() ? new Set(liveLiaisons(m).map(l => l.b)) : new Set();
      const L = state.persons.filter(w => !w.deceased && w.gender === "女" && (age(w) ?? 0) >= 18 && (age(w) ?? 99) <= 45 && (hospFilter === "single" ? !husOf(w) : (husOf(w) || lovers.has(w.id) || hospFilter !== "all"))).map(w => {
        const pg = m.preg[w.id]; let nf = null; for (let d = a; d < a + 60; d++) if (fertile(w, d) && (d === a || !fertile(w, d - 1))) { nf = d; break; }
        const st = pg ? (a >= pg.known ? "有孕" : "有孕（未診出）") : (m.rest[w.id] || 0) > a ? "產後調養" : menses(w, a) ? "月信" : fertile(w, a) ? "宜孕" : "";
        return { w, nf, st, pg };
      }).filter(x => hospFilter === "all" || hospFilter === "single" || (hospFilter === "today" ? x.st === "宜孕" : !x.pg && x.nf != null && x.nf - a <= 7)).sort((p, q) => (p.pg ? 1 : 0) - (q.pg ? 1 : 0) || (p.nf ?? 999) - (q.nf ?? 999));
      body = `<div class="qa-seg hp-filter">${[["all", "已婚・私情"], ["today", "今天宜孕"], ["week", "七天內宜孕"], ["single", "未婚"]].map(([k, t]) => `<button data-hosp-f="${k}" class="${hospFilter === k ? "on" : ""}">${t}</button>`).join("")}</div>` +
        (L.map(({ w, nf, st, pg }) => { const h = husOf(w);
          return `<div class="hp-row"><div>${nm(w)}<small>${age(w)}歲・${h ? esc(h.name) + (monog(h) ? "" : "（後宮）") : "未婚"}</small></div>
            <p>${st ? `<b class="hp-st">${st}</b>　` : ""}週期 ${cyc(w)} 天${!pg && nf != null ? `・${nf === a ? "今天起宜孕" : "下次宜孕 " + esc(dateOf(nf).split("・")[1]) + "（" + (nf - a) + " 天後）"}` : ""}<br>受孕數值 ${conceiveRate(m, w)}%</p></div>`; }).join("") || `<p class="hint">沒有符合的人。</p>`);
    } else {
      const rows = []; Object.keys(m.bed || {}).forEach(k => { const w = P(k); if (!w) return; (m.bed[k] || []).forEach(d => rows.push({ d, w })); });
      rows.sort((p, q) => q.d - p.d);
      const shown = hospAll ? rows : rows.slice(0, 40);
      body = shown.map(({ d, w }) => { const ow = m.bedWith && m.bedWith[w.id] && P(m.bedWith[w.id][d]), h = ow || husOf(w), pg = m.preg[w.id], hit = pg && pg.at === d;
        return `<div class="hp-row hp-bed"><span>${esc(dateOf(d).replace("星曆 ", "").replace(" 年・", "年 "))}</span><p>${(m.bedTag && m.bedTag[w.id] && m.bedTag[w.id][d]) ? `<i class="hp-sec">${esc(m.bedTag[w.id][d])}</i>` : ow ? `<i class="hp-sec">${husOf(w) ? "私會" : "露水"}</i>` : ""}${h ? esc(h.name) + " × " : ""}${nm(w)}${fertile(w, d) ? "<i>宜孕日</i>" : ""}${hit ? `<i class="hp-hit">這一夜有了</i>` : ""}</p></div>`; }).join("") || `<p class="hint">尚無同房紀錄。</p>`;
      if (rows.length > 40) body += `<button class="g-more" data-hosp-all>${hospAll ? "收起" : `看全部 ${rows.length} 筆`}</button>`;
    }
    const el = document.getElementById("hospView"); if (!el) return;
    document.getElementById("gameSheet").classList.remove("on");
    el.innerHTML = (`<section class="hp-page"><div class="g-kicker">太醫院・${esc(m.day < 360 ? dateOf(a) : "歲末")}</div><h2 class="hp-h">太醫院</h2>
      <div class="hp-tabs">${tabs.map(([k, t]) => `<button data-hosp="${k}" class="${hospTab === k ? "on" : ""}">${t}${k === "preg" ? `・${Object.keys(m.preg).length}` : ""}</button>`).join("")}</div>
      <div class="hp-body">${body}</div>
      <p class="hint">點名字看她的脈案與月曆。「有孕（未診出）」只有說書人看得到，府裡還不知道。</p></section>`);
  }

  // =====================================================================
  // 太醫院 v2：請脈太醫（醫術、忠誠、收買）、胎象與小產、難產、斷男女與雙胎、滴血認親、完整脈案
  // =====================================================================
  const DOC_RANKS = ["院使", "院判", "御醫", "御醫", "吏目", "吏目", "醫士", "醫士"];
  const rnd = n => Math.floor(Math.random() * n);
  const isDocJob = p => /醫|太醫|大夫|郎中/.test(p.occupation || "") && !/女醫/.test(p.occupation || "");
  // 太醫都是族譜裡的人：先用存檔裡職業是醫生／太醫的男子，不足六位時，從一般門第的家族裡生成新的太醫
  // ---------- 太醫院的職位掛在名位卷宗「太醫院」：院使、院判、御醫、吏目、醫士 ----------
  // 太醫名單依醫術排出品級，每次開太醫院都同步一次；在名位卷宗裡手動任命到太醫院的人，也會被收進太醫名單。
  const DOC_POS = [["院使", 1, "太醫院之首，總管院務。"], ["院判", 1, "院使之副。"], ["御醫", 2, "入宮請脈、診治后妃。"], ["吏目", 2, "掌藥材、脈案。"], ["醫士", 2, "太醫院醫士。"]];
  function docPositions() {
    state.positions = state.positions || []; let mx = state.positions.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0), ch = false;
    const out = {}; DOC_POS.forEach(([nm, q, note], i) => { let pos = state.positions.find(p => p.category === "太醫院" && p.position === nm);
      if (!pos) { pos = { id: ++mx, category: "太醫院", system: "太醫院", position: nm, rank: "太醫院", quota: q, note, sortKey: i + 1 }; state.positions.push(pos); ch = true; }
      out[nm] = pos; });
    return { pos: out, ch };
  }
  const docOpen = p => (p.appointments || []).filter(a => a.endYear == null && (state.positions || []).some(x => x.id === a.positionId && x.category === "太醫院"));
  function docAdopt(m) {
    // 名位卷宗裡被任命到太醫院、卻還不在太醫名單上的人：收進來
    state.persons.forEach(p => { if (p.deceased || m.doctors[p.id] || !docOpen(p).length) return; m.doctors[p.id] = { id: p.id, skill: 45 + rnd(40), loyal: 30 + rnd(65) }; if (!/醫/.test(p.occupation || "")) p.occupation = (p.occupation ? p.occupation + "・" : "") + "太醫"; });
  }
  function docSync(L) {
    const { pos, ch } = docPositions(); let changed = ch; const seen = new Set(), cnt = {};
    L.forEach(d => { const p = P(d.id); if (!p) return; seen.add(p.id);
      const nm = d.rank || "醫士", want = pos[nm], slot = (cnt[nm] = (cnt[nm] || 0) + 1) - 1;
      if (slot + 1 > want.quota) { want.quota = slot + 1; changed = true; }
      const open = docOpen(p), same = open.find(a => a.positionId === want.id);
      open.filter(a => a !== same).forEach(a => { a.endYear = Y(); a.note = `改任${nm}`; changed = true; });
      if (same) { if (same.slotIndex !== slot) { same.slotIndex = slot; changed = true; } }
      else { (p.appointments = p.appointments || []).push({ positionId: want.id, slotIndex: slot, startYear: Y(), endYear: null, note: "太醫院" }); changed = true; } });
    state.persons.forEach(p => { if (seen.has(p.id)) return; docOpen(p).forEach(a => { a.endYear = Y(); a.note = p.deceased ? "亡故" : "離開太醫院"; changed = true; }); });
    if (changed) { try { saveState(); } catch (e) {} }
  }
  function physList(m) {
    m.doctors = m.doctors && !Array.isArray(m.doctors) ? m.doctors : {};
    try { docAdopt(m); } catch (e) { console.warn(e); }
    // 舊版（虛構的太醫）的指派與紀錄，搬到新的太醫身上
    const oldPhys = Array.isArray(m.phys) ? m.phys : null;
    state.persons.filter(p => p.gender === "男" && !p.deceased && isDocJob(p) && (age(p) ?? 0) >= 20 && !m.doctors[p.id]).forEach(p => {
      m.doctors[p.id] = { id: p.id, skill: Math.max(35, Math.min(95, 45 + Math.min(30, ((age(p) ?? 30) - 20)) + rnd(20) - 5)), loyal: 30 + rnd(65) };
    });
    let L = Object.values(m.doctors).filter(d => { const p = P(d.id); return p && !p.deceased && !d.gone; });
    let guard = 0;
    while (L.length < 6 && guard++ < 8) { const d = hireDoc(m); if (!d) break; L.push(d); }
    L.sort((p, q) => q.skill - p.skill).forEach((d, i) => { d.rank = DOC_RANKS[Math.min(i, DOC_RANKS.length - 1)]; d.name = P(d.id).name; });
    if (oldPhys) { const map = {}; oldPhys.forEach((o, i) => { map[o.id] = L[i % L.length].id; });
      Object.keys(m.docOf || {}).forEach(k => { m.docOf[k] = map[m.docOf[k]] ?? m.docOf[k]; });
      Object.values(m.preg || {}).forEach(pg => { if (pg.guess && map[pg.guess.by]) pg.guess.by = map[pg.guess.by]; if (pg.cover && map[pg.cover.phys]) pg.cover.phys = map[pg.cover.phys]; });
      delete m.phys; }
    try { docSync(L); } catch (e) { console.warn(e); }
    return L;
  }
  function hireDoc(m) {
    const fams = state.families.filter(f => !f.foreign || f.foreign === "無").filter(f => /中品|尋常/.test(f.standing || "") && f.origin !== "皇室貴族");
    const f = fams.length ? fams[rnd(fams.length)] : null;
    const N = window.zongzuNaming, g = 32 + rnd(28);
    let name = N && f ? N.makeName(f.id, "男", null, null) : (f ? f.name : "王") + ["仲景", "懷仁", "濟世", "守正", "思邈", "延年"][rnd(6)];
    const p = addPerson({ name, gender: "男", role: "", familyId: f ? f.id : null, occupation: "太醫", residence: "京城", ageOrBirthInput: String(Y() - g), notes: "太醫院的太醫。" });
    if (!p) return null;
    p.deceased = false; if (!p.deathYear || p.deathYear < Y() + 10) p.deathYear = Y() + 10 + rnd(20);
    const d = m.doctors[p.id] = { id: p.id, skill: 45 + rnd(40), loyal: 30 + rnd(65) };
    try { normalizeRelations(); } catch (e) {}
    return d;
  }
  const docName = d => d ? `${d.rank || "太醫"}${d.name || (P(d.id) || {}).name || ""}` : "太醫";
  const docLink = d => d ? `${esc(d.rank || "")}<button class="g-pn" data-h-person="${d.id}">${esc((P(d.id) || {}).name || d.name)}</button>` : "太醫";
  function docOf(m, w) {
    const L = physList(m); m.docOf = m.docOf || {};
    let d = L.find(x => x.id === m.docOf[w.id]);
    if (!d) { d = L[(w.id * 7) % L.length]; m.docOf[w.id] = d.id; }
    return d;
  }
  const bestDoc = (m, not) => physList(m).filter(d => !not || d.id !== not.id).sort((p, q) => q.skill - p.skill)[0];
  // 太醫本家的家聲
  const docFam = (d, delta, lines, label) => { const p = d && P(d.id); if (p && p.familyId) famBump(p, "prestige", delta, lines, label); };
  const loyalFx = (d, delta) => { if (d) d.loyal = Math.max(5, Math.min(99, d.loyal + delta)); };
  const favLine = (m, w, delta, lines) => { const b = favOf(m, w); m.fav[w.id] = clamp(b + delta); if (lines) lines.push(`${w.name}好感 ${b} → ${m.fav[w.id]}`); };
  // 收買：忠誠越高越不肯
  const takesBribe = d => Math.random() < Math.max(.12, 1 - d.loyal / 120);
  // 脈案紀錄（完整脈案用）
  function rec(m, w, t, at) { if (!w) return; m.rec = m.rec || {}; const L = (m.rec[w.id] = m.rec[w.id] || []); L.push([at ?? abs(m), t]); if (L.length > 150) L.splice(0, L.length - 150); }
  // 受孕：同時決定胎兒男女、是否雙生（說書人知道，府裡要等太醫診）
  function newPreg(w, a, extra) {
    const g = age(w) ?? 25;
    return Object.assign({ at: a, known: a + 30, sex: Math.random() < .5 ? "男" : "女", twins: Math.random() < (g >= 35 ? .05 : .025) }, extra || {});
  }
  const pregMo = (pg, a) => Math.floor((a - pg.at) / 30) + 1;
  const knownPreg = (m, w) => { const pg = m.preg[w.id]; return pg && abs(m) >= pg.known ? pg : null; };
  const kidWord = (w, g) => { const h = husOf(w), emp = h && G().emperor && h === G().emperor(); return g === "男" ? (emp ? "皇子" : "公子") : (emp ? "公主" : "千金"); };

  // ---------- 有孕同房：小心為上，胎象不穩時有小產的風險 ----------
  function bedRisk(m, w, lines) {
    const pg = knownPreg(m, w); if (!pg) return false;
    const a = abs(m), early = a - pg.at < 90;
    const p = pg.unstable && !pg.stable ? .12 : early ? .02 : .006;
    if (Math.random() < p) { miscarry(m, w, lines, pg.unstable && !pg.stable ? "胎象本就不穩，同房後見了紅" : "同房後腹痛見紅"); return true; }
    return false;
  }
  function miscarry(m, w, lines, why) {
    const pg = m.preg[w.id]; if (!pg) return;
    const a = abs(m), mo = pregMo(pg, a);
    delete m.preg[w.id]; m.rest[w.id] = a + 30;
    if (pg.unstable) docFam(docOf(m, w), -1, lines, "照料不周");
    if (lines) lines.push(`${w.name}小產了。`);
    log(m, `${w.name}小產（有孕${mo}個月）`); rec(m, w, `小產（有孕${mo}個月）・${why}`);
    diary(w, `有孕${mo}個月時小產。`);
    (m.news = m.news || []).push({ id: w.id, kind: "lost", at: a, why, mo, secret: pg.secret || null });
    try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${w.name}有孕${mo}個月時小產`, actors: { person1Id: w.id, person2Id: (husOf(w) || {}).id || null } }); } catch (e) {}
  }
  // 胎象不穩的機率（每天）：年紀越大越容易；吃安胎方、請娘家照料的穩一些
  function unstableRate(w, pg) {
    const g = age(w) ?? 25; let r = .0012 * (1.3 - physOf(w) / 170);   // 體能好的胎象較穩
    if (g >= 35) r *= 1.6; if (g >= 40) r *= 1.5; if (g < 18) r *= 1.5;
    if (pg.care === 1 || pg.care === 2) r *= .6;
    return r;
  }
  // 難產機率
  function hardRate(w, pg) {
    const g = age(w) ?? 25; let r = .08;
    if (g >= 35) r += .07; if (g >= 40) r += .08; if (pg.twins) r += .12;
    if (pg.unstable && !pg.stable) r += .06; if (pg.care === 1) r -= .04; if (pg.care === 3) r -= .01;
    r -= (physOf(w) - 50) / 500;   // 體能 90 約 −8%，體能 20 約 +6%
    return Math.max(.03, r);
  }

  // 每天：胎象、太醫斷男女、被勒索（在 settle 裡呼叫；回傳 true 表示這一胎已經沒了）
  function dailyPreg(m, w, pg, lines) {
    const a = abs(m); if (pg.sys || !pg.told || pg.labor != null) return false;
    const mo = (a - pg.at) / 30;
    if (pg.bedrest && a >= pg.bedrest) { delete pg.bedrest; if (pg.unstable && !pg.stable) { pg.stable = Math.random() < .75; rec(m, w, pg.stable ? "臥床一個月，胎象穩了" : "臥床一個月，胎象仍不見好"); } }
    if (!pg.unstable && !pg.stable && mo < 6 && Math.random() < unstableRate(w, pg)) {
      pg.unstable = a; rec(m, w, "太醫診出胎象不穩"); lines.push(`太醫來報：${w.name}胎象不穩。`);
      (m.news = m.news || []).push({ id: w.id, kind: "unstable", at: a });
    }
    if (pg.unstable && !pg.stable && Math.random() < (pg.bedrest ? .002 : .006)) { miscarry(m, w, lines, "胎象不穩，終究沒能保住"); return true; }
    if (!pg.sexSaid && a >= pg.at + 120) { pg.sexSaid = true; (m.news = m.news || []).push({ id: w.id, kind: "sex", at: a }); }
    if (pg.cover && !pg.blackmail && Math.random() < .004) { const d = physList(m).find(x => x.id === pg.cover.phys); if (d && d.loyal < 60) { pg.blackmail = a; (m.news = m.news || []).push({ id: w.id, kind: "blackmail", at: a }); } }
    return false;
  }
  // 斷男女：準不準看醫術
  function readSex(m, w, pg, d) {
    const right = Math.random() < .5 + d.skill / 200;
    const g = right ? pg.sex : (pg.sex === "男" ? "女" : "男");
    const tw = !!pg.twins && Math.random() < d.skill / 100;
    return { g, tw, by: d.id };
  }

  // ---------- 生產（一般與難產共用） ----------
  function lordOfW(w) { return (w.spouseRelations || []).filter(r => !r.endYear && r.matchStage !== "已離異" && r.type !== "訂婚").map(r => P(r.id)).find(h => h && h.gender === "男" && !h.deceased) || null; }
  // opt: { hard, noBaby, momDies }
  function deliver(m, w, pg, bd, lines, opt) {
    opt = opt || {};
    const k = w.id, lord = lordOfW(w), born = []; let hst = null; try { if (!pg.rite) hst = heirState(w); } catch (e) {}   // 社神子不演「盼了多年」
    delete m.preg[k];
    m.rest[k] = bd + (opt.hard ? 90 : 40);
    if (!opt.noBaby) {
      const n = pg.twins ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const g = i === 0 ? (pg.sex || (Math.random() < .5 ? "男" : "女")) : (Math.random() < .5 ? "男" : "女");
        const b = makeBaby(w, lord, bd, false, g); if (!b) continue;
        secretDad(b, pg); born.push(b);
      }
    }
    if (!opt.momDies) m.fav[k] = clamp(favOf(m, w) + (born.length ? 12 : 0));
    const note = born.length && pg.care ? BIRTH_NOTE[pg.care].replace(/某/g, w.name) : "";
    if (note) diary(w, note);
    born.forEach((b, i) => {
      if (!opt.momDies) (m.news = m.news || []).push({ id: w.id, kind: "born", baby: b.id, care: pg.care || 0, hidden: !!pg.hidden, hard: !!opt.hard, at: bd, twin: born.length > 1 ? i + 1 : 0 });
      if (!opt.momDies) (m.after = m.after || []).push({ mom: w.id, baby: b.id, at: bd + 30 });
    });
    if (born.length) {
      const desc = born.length > 1 ? `一對雙生${born.map(b => kidWord(w, b.gender)).join("與")}` : `一位${kidWord(w, born[0].gender)}`;
      lines.push(`${w.name}${opt.hard ? "難產，" : ""}誕下${desc}！`);
      log(m, `${w.name}誕下${born.map(b => b.name).join("、")}${note ? "。" + note : ""}`, bd);
      rec(m, w, `${opt.hard ? "難產，" : ""}誕下${born.map(b => `${b.name}（${b.gender}）`).join("、")}`, bd);
      // 太醫先前斷的男女，應驗了沒有
      if (pg.guess) { const hit = pg.guess.g === born[0].gender, d = physList(m).find(x => x.id === pg.guess.by);
        if (d) { d.skill = Math.max(30, Math.min(98, d.skill + (hit ? 1 : -2))); docFam(d, hit ? 1 : -1, lines, hit ? "斷男女應驗" : "斷男女失準"); rec(m, w, hit ? `${docName(d)}先前斷的${pg.guess.g}胎，果然說中` : `${docName(d)}先前斷的${pg.guess.g}胎，斷錯了`, bd); }
        if (pg.fakeSex && pg.public && pg.public !== born[0].gender) { const h = husOf(w); m.fav[k] = clamp(favOf(m, w) - 8); if (h) famBump(w, "prestige", -1, lines, "斷男女一事露了餡"); docFam(d, -2, lines, "收賄謊報"); lines.push(`先前對外說是${pg.public}胎，如今生下的卻是${kidWord(w, born[0].gender)}。${h ? h.name : "府裡"}的臉色很難看。`); rec(m, w, `對外謊稱${pg.public}胎一事露了餡`, bd); }
      }
    }
    if (opt.momDies) momDeath(m, w, lines, bd); else try { heirOnBorn(m, w, born, bd, hst); } catch (e) {}
    return born;
  }
  function momDeath(m, w, lines, at) {
    w.deceased = true; w.deathYear = Math.floor(at / 360);
    w.notes = ((w.notes || "") + `星曆 ${w.deathYear} 年難產而亡。`).trim();
    lines.push(`${w.name}沒能撐過來。`); log(m, `${w.name}難產而亡`, at); rec(m, w, "難產而亡", at); diary(w, "難產而亡。");
    try { recordChronicle({ year: w.deathYear, kind: "death", personId: w.id, name: w.name, age: age(w) }); } catch (e) {}
    try { normalizeRelations(); } catch (e) {}
  }

  // ---------- 太醫院的劇情（放在喜訊佇列裡） ----------
  function clinicNews(m, n) {
    if (/^blood_/.test(n.kind)) return bloodNews(m, n);
    if (/^heir_/.test(n.kind)) return heirNews(m, n);
    const w = P(n.id); if (!w || w.deceased) return null;
    const pg = m.preg[n.id], c = { hus: husOf(w) }, hn = c.hus ? c.hus.name : "家裡", d = docOf(m, w);
    const others = c.hus ? liveSpouses(c.hus).map(v => v.w).filter(o => o.id !== w.id && !o.deceased && (age(o) ?? 0) >= 16) : [];
    const rival = others.slice().sort((p, q) => favOf(m, q) - favOf(m, p))[0] || null;
    const emp = c.hus && G().emperor && c.hus === G().emperor();
    const out = (title, kicker, body, opts) => ({ title, kicker, body, opts });
    if (n.kind === "unstable") {
      if (!pg) return null;
      const opts = [
        [`重金請${docName(d)}安胎（財帛 −2）`, () => { const L = []; famBump(w, "wealth", -2, L, "安胎");
          const ok = Math.random() < d.skill / 100 + .1; if (ok) { pg.stable = true; rec(m, w, `${docName(d)}安胎，胎象穩了`); favLine(m, w, 3, L); docFam(d, 1, L, "安胎有功"); }
          return [ok ? `${d.name}開了方子，親自守著煎了三天藥。第四天一早搭脈，終於點了頭：「穩了。」` : `藥一碗一碗地喝下去，${d.name}每天來搭脈，眉頭卻始終沒有鬆開。`, ...L]; }],
        ["臥床靜養一個月，暫停同房", () => { pg.bedrest = abs(m) + 30; rec(m, w, "胎象不穩，開始臥床靜養"); return [`${w.name}從那天起就沒下過床，連吃飯都是丫鬟端到床邊。`, `一個月後再看。這段日子，${hn}不能來她房裡過夜。`]; }]
      ];
      const alt = bestDoc(m, d);
      if (alt && alt.skill > d.skill) opts.push([`換${docName(alt)}來看`, () => { m.docOf[w.id] = alt.id; rec(m, w, `改由${docName(alt)}請脈`);
        const ok = Math.random() < alt.skill / 100 - .1, L = []; if (ok) { pg.stable = true; favLine(m, w, 2, L); docFam(alt, 1, L, "安胎有功"); }
        return [`${alt.name}搭了脈，把前一位太醫的方子看了一遍，劃掉了兩味藥。`, ok ? "幾帖藥下去，胎象竟真的穩了。" : "他說：「不好說，只能盡人事。」", ...L]; }]);
      if (rival) opts.push([`懷疑${rival.name}動了手腳`, () => { const caught = Math.random() < .3;
        if (caught) { m.fav[rival.id] = clamp(favOf(m, rival) - 8); diary(rival, `被查出在${w.name}的飲食裡動了手腳。`); rec(m, w, `查出${rival.name}在飲食裡動了手腳`);
          try { recordChronicle({ year: Y(), kind: "event", eventKind: "preg", decision: `${w.name}胎象不穩，查出是${rival.name}在飲食裡動了手腳`, actors: { person1Id: w.id, person2Id: rival.id } }); } catch (e) {}
          return [`${d.name}把${w.name}這一個月吃過的東西一樣樣查過，最後在一罐蜜漬梅子裡，驗出了麝香。`, `梅子是${rival.name}送的。${rival.name}好感 −8。`]; }
        m.fav[w.id] = clamp(favOf(m, w) - 2);
        return [`查了半個月，什麼也沒查出來。`, `倒是${rival.name}聽說自己被疑，在${hn}面前哭了一場。${w.name}好感 −2。`]; }]);
      const lead = [`${d.name}搭完脈，臉色沉了下來：「脈象滑而無力，胎氣不固。」`, (age(w) ?? 0) >= 35 ? `這個年紀有孕，本就比旁人辛苦。` : `${w.name}這幾天確實覺得腰痠，只當是累了。`];
      return out(`${w.name}胎象不穩`, "太醫院", lead, opts.slice(0, 3));
    }
    if (n.kind === "lost") {
      const lover = n.secret && P(n.secret);
      const opts = [
        [c.hus ? `${hn}來陪她` : "讓身邊的人陪著", () => { m.fav[w.id] = clamp(favOf(m, w) + 4); if (c.hus) diary(c.hus, `${w.name}小產，去陪了她。`);
          return [c.hus ? `${hn}在床邊坐了一夜。${w.name}背對著他，肩膀一直在抖，他什麼也沒說，只是一直握著她的手。` : "丫鬟守了她一夜。", `${w.name}好感 +4。`]; }],
        ["讓她一個人靜一靜", () => [`${w.name}讓所有人都出去，屋裡的燈亮到天明。`, `第二天她照常起身梳洗，只是很久都沒有再笑過。`]]
      ];
      if (rival) opts.push([`徹查是否有人動了手腳`, () => { const caught = Math.random() < .25;
        if (caught) { m.fav[rival.id] = clamp(favOf(m, rival) - 10); famBump(rival, "prestige", -1, null); rec(m, w, `徹查小產一事，牽出了${rival.name}`); diary(rival, `${w.name}小產一事，被查到她頭上。`);
          return [`一個灑掃的小丫頭終於鬆了口：那陣子，${rival.name}的人常往小廚房跑。`, `${rival.name}好感 −10，母家家聲 −1。`]; }
        return ["查了一圈，沒有查出什麼。", `太醫說，有些孩子，本就是留不住的。`]; }]);
      if (lover && !lover.deceased) opts.push([`託人告訴${lover.name}`, () => { lvBump(lover, w, 4); diary(lover, `得知${w.name}小產。`); return [`${lover.name}收到字條，一個人在河邊站了很久。`, `第二天，${w.name}的窗臺上多了一枝白梅，沒有落款。情意 +4。`]; }]);
      return out(`${w.name}小產`, "太醫院", [`${n.why || "見了紅"}。${d.name}趕到時，已經來不及了。`, `那是個${n.mo >= 4 ? "已經成形的孩子" : "還沒成形的孩子"}，${n.mo}個月。`], opts.slice(0, 3));
    }
    if (n.kind === "sex") {
      if (!pg) return null;
      const r = readSex(m, w, pg, d); pg.guess = r; if (r.tw) pg.twinsSaid = true;
      rec(m, w, `${docName(d)}斷為${r.g}胎${r.tw ? "，脈有雙象" : ""}`);
      const say = `「依臣看，是位${kidWord(w, r.g)}。」${r.tw ? `頓了頓，又說：「脈有兩象，怕是雙生。」` : ""}`;
      const opts = [
        ["重賞，讓消息傳出去", () => { pg.public = r.g; const L = [];
          if (r.g === "男" && c.hus) { m.fav[w.id] = clamp(favOf(m, w) + 3); L.push(`${hn}聽說是${kidWord(w, "男")}，當天就賞了${d.name}一錠金子。${w.name}好感 +3。`); if (rival) { m.fav[rival.id] = clamp(favOf(m, rival) - 2); L.push(`${rival.name}那邊，好幾天沒出過門。`); } }
          else L.push(`消息傳了出去。${r.g === "女" ? "有人說女兒貼心，也有人在背後嘆氣。" : ""}`);
          if (r.tw) L.push("雙生的消息一傳開，連街坊都在議論。");
          return L; }],
        ["先別張揚，等生了再說", () => [`${w.name}賞了${d.name}一包銀子，請他對誰也別提。`]]
      ];
      const alt = bestDoc(m, d);
      if (alt) opts.push([`請${docName(alt)}再診一次`, () => { const r2 = readSex(m, w, pg, alt); rec(m, w, `${docName(alt)}斷為${r2.g}胎`);
        return [r2.g === r.g ? `${alt.name}診完，說法和${d.name}一樣：是${kidWord(w, r2.g)}。` : `${alt.name}診完，卻說是${kidWord(w, r2.g)}。兩位太醫各執一詞，誰也不肯讓。`, r2.tw && !r.tw ? `${alt.name}還說，脈有兩象，怕是雙生。` : ""].filter(Boolean); }]);
      if (r.g === "女" && c.hus && liveSpouses(c.hus).length > 1) opts.push([`買通${d.name}，對外說是${kidWord(w, "男")}`, () => {
        if (!takesBribe(d)) { loyalFx(d, 3); m.fav[w.id] = clamp(favOf(m, w) - 2); rec(m, w, `想買通${docName(d)}謊稱男胎，被推辭`); return [`${d.name}把銀子推了回來：「臣只說脈象上看得到的。」`, `這事沒傳出去，可${w.name}心裡七上八下。好感 −2。`]; }
        const L = []; famBump(w, "wealth", -1, L, "打點太醫"); loyalFx(d, -8); pg.public = "男"; pg.fakeSex = true; m.fav[w.id] = clamp(favOf(m, w) + 4); rec(m, w, `買通${docName(d)}，對外謊稱男胎`);
        return [`第二天，${d.name}在${hn}面前跪下道喜：「是位${kidWord(w, "男")}。」`, `${hn}大喜，賞賜流水一樣送來。${w.name}好感 +4。`, `只是到了生產那天，紙就包不住火了。`, ...L]; }]);
      return out(`${w.name}・斷男女`, "太醫院", [`有孕四個月，${d.name}照例請脈。這回他搭了很久，換了一隻手又搭。`, say], opts.slice(0, 3));
    }
    if (n.kind === "blackmail") {
      if (!pg || !pg.cover) return null;
      const lover = pg.secret && P(pg.secret), dd = physList(m).find(x => x.id === pg.cover.phys) || d;
      const opts = [
        ["給他，讓他閉嘴（財帛 −2）", () => { const L = []; famBump(w, "wealth", -2, L, "封口"); rec(m, w, `${docName(dd)}上門勒索，給了封口銀`); return [`銀子送了過去。${dd.name}收下時，笑著說：「娘子放心。」`, `${w.name}知道，這不會是最後一次。`, ...L]; }],
        [c.hus ? `請娘家出面，把他調離${emp ? "京城" : "此地"}` : "請人把他打發走", () => { const L = []; famBump(w, "prestige", -1, L, "動用人情");
          if (m.doctors[dd.id]) m.doctors[dd.id].gone = true; const dp = P(dd.id); if (dp) { dp.residence = "外放"; dp.notes = ((dp.notes || "") + `星曆 ${Y()} 年被調離太醫院。`).trim(); }
          docFam(dd, -1, L, "外放"); delete pg.cover.phys; rec(m, w, `${docName(dd)}被調離`);
          return [`不到半個月，${dd.name}就接到調令，去了千里之外的地方。`, `新來的太醫什麼也不知道。`, ...L]; }],
        ["不理他", () => { if (Math.random() < .5) { const L = []; if (c.hus) { m.fav[w.id] = clamp(favOf(m, w) - 10); famBump(w, "prestige", -2, L, "脈案作假"); } delete pg.cover; docFam(dd, -2, L, "收賄改脈案"); rec(m, w, `拒絕${docName(dd)}的勒索，脈案作假一事被揭穿`); if (c.hus) diary(c.hus, `得知${w.name}的脈案被改過。`);
            return [`${dd.name}轉頭就去見了${hn}，把改脈案的事全說了。`, c.hus ? `${hn}看著那本脈案，看了很久。${lover ? `他沒問孩子是誰的，可他已經知道了。` : ""}${w.name}好感 −10。` : "", ...L].filter(Boolean); }
          loyalFx(dd, -5); return [`${dd.name}等了幾天，沒等到銀子，倒也沒敢聲張。`, "也許他只是虛張聲勢。"]; }]
      ];
      return out(`${dd.name}夜裡求見`, "太醫院", [`${dd.name}夜裡來了，說是請脈，一進門卻先把下人都支了出去。`, `「娘子那本脈案，」他慢條斯理地說，「臣這些日子，夜裡總睡不安穩。」`], opts);
    }
    if (n.kind === "labor") {
      if (!pg) return null;
      const best = bestDoc(m);
      const done = (opt, L0) => { const L = L0 || []; const born = deliver(m, w, pg, pg.labor, L, Object.assign({ hard: true }, opt)); setM(m); return { L, born }; };
      const mk = (label, fn) => [label, () => { const r = fn(); return r.L.filter(t => t); }];
      const opts = [
        mk(`請${docName(best)}全力救治（財帛 −3）`, () => { const L = []; famBump(w, "wealth", -3, L, "延請太醫");
          if (Math.random() < .35 + best.skill / 200) { docFam(best, 2, L, "救回難產"); L.unshift(`${best.name}在產房外守了一天一夜，開了三回方子。天快亮時，裡頭終於傳出了哭聲。`, "母子平安。"); return done({}, L); }
          const momLives = Math.random() < .5; docFam(best, -1, L, "沒能救回"); L.unshift(`${best.name}盡了全力。`, momLives ? "可孩子終究沒能保住。" : "孩子保住了，大人卻……");
          return done(momLives ? { noBaby: true } : { momDies: true }, L); }),
        mk("保大人", () => { const L = [`穩婆出來問話時，${hn}只說了兩個字：「保大。」`]; if (Math.random() < .25 + physOf(w) / 500) { L.push("老天開眼，孩子竟也活了下來。"); return done({}, L); } L.push("孩子沒能保住。"); return done({ noBaby: true }, L); }),
        mk("保孩子", () => { const L = [`穩婆出來問話時，${hn}沉默了很久，說：「保孩子。」`]; if (Math.random() < .2 + physOf(w) / 250) { L.push(`${w.name}撐了過來。`); return done({}, L); } return done({ momDies: true }, L); })
      ];
      return out(`${w.name}難產`, "產房", [`${w.name}從昨夜就發動了，到現在還沒生下來。產房裡的聲音一陣比一陣弱。`, `穩婆滿手是血地出來：「胎位不正${pg.twins ? "，裡頭還不只一個" : ""}……若再拖下去，怕是大人孩子都保不住。」`], opts);
    }
    return null;
  }

  // ---------- 收買太醫改脈案（私情懷的孩子，把受孕日改成丈夫在她房裡的日子） ----------
  function coverDays(m, w, pg) {
    const hus = husOf(w); if (!hus) return [];
    const bw = (m.bedWith || {})[w.id] || {};
    return (m.bed[w.id] || []).filter(d => d !== pg.at && Math.abs(d - pg.at) <= 25 && !bw[d]);
  }
  function doCover(id) {
    const m = M(), w = P(id), pg = w && knownPreg(m, w); if (!pg || !pg.secret || pg.cover) return;
    const days = coverDays(m, w, pg), d = docOf(m, w), hus = husOf(w), lover = P(pg.secret);
    if (!days.length) return flow("改脈案", `收買${docName(d)}`, [`近一個月，${hus ? hus.name : "丈夫"}都沒有在她房裡過夜。脈案就算改了，日子也對不上。`], []);
    const day = days.sort((x, y) => Math.abs(x - pg.at) - Math.abs(y - pg.at))[0];
    flow("改脈案", `收買${docName(d)}`, [`${w.name}把一匣銀子推到${d.name}面前，請他把脈案上的受孕日，改成${esc(ymd(day))}——那一夜，${hus.name}在她房裡。`, `${d.name}醫術 ${d.skill}・忠誠 ${d.loyal}。忠誠越高，越不肯收。`], [
      ["送過去（財帛 −2）", () => { const L = []; famBump(w, "wealth", -2, L, "打點太醫");
        if (takesBribe(d)) { loyalFx(d, -8); pg.cover = { day, phys: d.id }; rec(m, w, `買通${docName(d)}，脈案受孕日改為${ymd(day)}`); setM(m);
          return [`${d.name}沒有說話，把銀子收進了藥箱。第二天，脈案上的日子就改了。`, `從此，這個孩子在誰看來，都是${hus.name}的。`, ...L]; }
        rec(m, w, `想買通${docName(d)}改脈案，被拒`); loyalFx(d, 3); favLine(m, w, -2, L);
        if (Math.random() < .4 && lover) { setM(m); discovered(w, lover, ["§" + `${d.name}把銀子原封退回，轉身去見了${hus.name}。`]); return null; }
        setM(m); return [`${d.name}把銀子推了回來：「這種事，臣做不得。」`, "好在他答應守口如瓶。", ...L]; }],
      ["算了", () => ["她把銀子收了回去。"]]
    ]);
  }

  // ---------- 滴血認親 ----------
  function bloodTest(cid) {
    const m = M(), ch = P(cid); if (!ch) return;
    const ps = (ch.parentIds || []).map(P).filter(Boolean), mom = ps.find(p => p.gender === "女"), dads = ps.filter(p => p.gender === "男");
    const nom = dads.find(p => p.id !== ch.secretFather) || dads[0]; if (!nom) return;
    const d = mom ? docOf(m, mom) : bestDoc(m), real = !ch.secretFather || ch.secretFather === nom.id;
    if (ch.riteBorn) return riteBlood(m, ch, mom, nom, d, real);
    const run = forced => { const acc = Math.random() < .55 + d.skill / 250; const shown = forced != null ? forced : acc ? real : !real; return shown; };
    const result = shown => {
      rec(m, mom || ch, `${nom.name}與${ch.name}滴血認親：${shown ? "相融" : "不相融"}`);
      try { recordChronicle({ year: Y(), kind: "event", eventKind: "gossip", decision: `${nom.name}與${ch.name}滴血認親，${shown ? "血相融" : "血不相融"}`, actors: { person1Id: nom.id, person2Id: ch.id } }); } catch (e) {}
      if (shown) { const L = []; if (mom && !mom.deceased) { favLine(m, mom, -5, L); L[L.length - 1] += "（驗明了清白，可被懷疑過的心寒了）"; famBump(mom, "prestige", 1, L, "驗明清白"); } setM(m);
        return [`兩滴血在碗裡慢慢靠攏，融成了一滴。`, `${nom.name}長出一口氣，把${ch.name}抱了起來。${mom ? `${mom.name}背過身去擦了擦眼角。` : ""}`, real ? "" : "說書人知道：這碗水，不是真相。", ...L].filter(Boolean); }
      if (mom && !mom.deceased) m.fav[mom.id] = clamp(favOf(m, mom) - 12);
      const lostFav = mom && !mom.deceased ? `${mom.name}好感 −12` : "";
      const L = [`兩滴血在碗裡各自打轉，始終不肯相融。`, `屋裡靜得能聽見燭花爆開的聲音。${mom ? mom.name + "的臉一下子白了。" : ""}`, real ? "說書人知道：孩子其實是親生的，是這碗水錯了。" : "", lostFav];
      famBump(mom || ch, "prestige", -1, L, "滴血認親"); famBump(nom, "prestige", -1, L, "家醜");
      setM(m);
      return { flow: ["滴血認親", `血不相融`, L.filter(Boolean), [
        [`認定不是親生，從族譜除去${nom.name}這個父親`, () => { const sf = ch.secretFather && P(ch.secretFather); unlinkFather(nom, ch); rec(m, mom || ch, `${nom.name}不認${ch.name}`); bloodAfter(m, "disown", mom, nom, ch, sf, real); setM(m); return [`${nom.name}在族譜上，親手劃掉了自己的名字。`, `${ch.name}從此不再是${nom.name}的孩子。${sf ? `族譜上的父親，只剩下生父${sf.name}。` : ""}`]; }],
        mom && (nom.spouseRelations || []).some(r => r.id === mom.id && !r.endYear) && (AD() || {}).rel ? [`休了${mom.name}`, () => { const L2 = []; (AD().rel).divorce(nom, mom, "休妻"); famBump(mom, "prestige", -2, L2); bloodAfter(M(), "divorce", mom, nom, ch, ch.secretFather && P(ch.secretFather), real); setM(M()); return [`${nom.name}當天就寫了休書。`, ...L2]; }] : null,
        ["隱忍不發", () => { if (mom) diary(nom, `與${ch.name}滴血不融，沒有聲張。`); bloodAfter(m, "bear", mom, nom, ch, ch.secretFather && P(ch.secretFather), real); setM(m); return [`${nom.name}把那碗水潑了，什麼也沒說。`, "可從那以後，他再也沒抱過這個孩子。"]; }]
      ].filter(Boolean)] };
    };
    const opts = [["照實驗", () => result(run())]];
    if (mom && !mom.deceased) opts.push([`${mom.name}暗中買通${d.name}，讓血相融`, () => {
      if (takesBribe(d)) { const L = []; famBump(mom, "wealth", -2, L, "打點太醫"); loyalFx(d, -8); rec(m, mom, `買通${docName(d)}，在驗親的水裡動了手腳`); const r = result(true); return Array.isArray(r) ? [...L, `${d.name}悄悄在碗裡加了一撮白礬。`, ...r] : r; }
      rec(m, mom, `想買通${docName(d)}作假驗親，被拒`); loyalFx(d, 3); const r = result(run()); const pre = `${d.name}沒有收銀子，照規矩驗了。`;
      if (Array.isArray(r)) return [pre, ...r]; r.flow[2].unshift(pre); return r; }]);
    opts.push(["算了，不驗了", () => [`${nom.name}看著${ch.name}，終究沒有讓人端水來。`]]);
    flow("滴血認親", `${nom.name}與${ch.name}`, [`${nom.name}起了疑心，要與${ch.name}滴血認親。`, `${docName(d)}端來一碗清水，取了兩人指尖的血。（${d.name}醫術 ${d.skill}・忠誠 ${d.loyal}）`], opts);
  }
  // ---------- 舊存檔補記社神子：依太醫院的春社／秋社同房紀錄、神女神子名單，找出社祭懷上的孩子 ----------
  function riteScan() {
    const m = M(); let n = 0;
    const tags = m.bedTag || {}, withs = m.bedWith || {};
    // 尚未出生的：受孕那天是社祭
    Object.keys(m.preg || {}).forEach(k => { const pg = m.preg[k], t = (tags[k] || {})[pg.at]; if (pg && pg.secret && !pg.rite && (t === "春社" || t === "秋社" || t === "神社教習")) { pg.rite = t; n++; } });
    state.persons.forEach(c => {
      if (c.riteBorn || c.birthYear == null) return;
      const ps = (c.parentIds || []).map(P).filter(Boolean), mo = ps.find(q => q.gender === "女"), dads = ps.filter(q => q.gender === "男");
      if (!mo || !dads.length) return;
      let hit = null;
      // 1. 太醫院紀錄：母親在春社、秋社那天與孩子的某位父親同房，算日子孩子正好在這一年出生
      Object.entries(tags[mo.id] || {}).forEach(([d, t]) => { if (hit || (t !== "春社" && t !== "秋社" && t !== "神社教習")) return; const day = Number(d), who = (withs[mo.id] || {})[day];
        if (who && dads.some(q => q.id === Number(who)) && Math.floor((day + 270) / 360) === c.birthYear) hit = { rite: t, year: Math.floor(day / 360), dad: Number(who) }; });
      // 2. 神女、神子名單：母親是神女而父親入過她的帳，或父親是神子而母親入過他的帳
      if (!hit && mo.goddessYear > 0 && [mo.goddessYear, mo.goddessYear + 1].includes(c.birthYear)) { const d = dads.find(q => (mo.goddessMen || []).includes(q.id)); if (d) hit = { rite: "春社", year: mo.goddessYear, dad: d.id }; }
      if (!hit) { const d = dads.find(q => q.godsonYear > 0 && (q.godsonWomen || []).includes(mo.id) && [q.godsonYear, q.godsonYear + 1].includes(c.birthYear)); if (d) hit = { rite: "秋社", year: d.godsonYear, dad: d.id }; }
      if (!hit) return;
      // 生父若不是她當時的丈夫，記為生父
      const hus = dads.find(q => (q.spouseRelations || []).some(r => r.id === mo.id && r.type !== "訂婚" && (r.marryYear == null || r.marryYear <= hit.year)));
      if (!c.secretFather && (!hus || hus.id !== hit.dad)) c.secretFather = hit.dad;
      c.riteBorn = hit.rite; c.riteYear = hit.year;
      if (c.role === "私生子女") c.role = "社神子";
      if (!/社神子/.test(c.notes || "")) c.notes = ((c.notes || "") + `${hit.rite}社神子。`).trim();
      n++;
    });
    if (n) { setM(m); try { saveState(); } catch (e) {} }
    return n;
  }
  // ---------- 社神子的滴血認親：社祭得來的孩子，鄉里不論血緣 ----------
  function riteBlood(m, ch, mom, nom, d, real) {
    const sf = ch.secretFather && P(ch.secretFather), rite = ch.riteBorn, isSf = sf && sf.id === nom.id;
    const acc = () => Math.random() < .55 + d.skill / 250;
    const result = () => {
      const shown = acc() ? real : !real;
      rec(m, mom || ch, `${nom.name}與社神子${ch.name}滴血認親：${shown ? "相融" : "不相融"}`);
      if (shown) {
        const L = [`兩滴血在碗裡慢慢融成了一滴。`];
        if (isSf) { famBump(nom, "prestige", 1, L, "認了社神子"); diary(nom, `與${rite}所得的${ch.name}滴血相融，認了這個孩子。`); L.push(`${nom.name}看著碗裡的水，笑了：「社神沒有騙我。」`); }
        else { if (mom && !mom.deceased) favLine(m, mom, 2, L); L.push(`${nom.name}鬆了一口氣。鄉老在一旁說：「相融也好，不相融也罷，社神子都是福氣。」`); }
        if (!real) L.push("說書人知道：這碗水，不是真相。"); setM(m);
        if (ch.shrineRaised || (age(ch) ?? 0) >= 16) return L;
        return { flow: ["滴血認親・社神子", "血相融", L, [["孩子照舊留在家裡", () => [`${ch.name}照舊養在${mom ? mom.name : nom.name}身邊。`]],
          ["送至神社撫養", () => { const out = []; toShrine(ch, mom, out); return [...shrineLines(ch, mom), ...out]; }]]] };
      }
      const L = [`兩滴血各自打轉，始終不肯相融。`, `屋裡靜了一會兒。鄉老咳了一聲，說：「${rite}得來的孩子，本就是社神給的。社神子不論血緣，這是古禮。」`, real ? "說書人知道：孩子其實是親生的，是這碗水錯了。" : ""].filter(Boolean);
      setM(m);
      const opts = [[`依社祭的規矩，照樣當自己的孩子養`, () => { const mm = M(); const out = []; if (mom && !mom.deceased) favLine(mm, mom, 4, out); diary(nom, `與${ch.name}血不相融，仍照社祭的規矩養著。`); setM(mm); return [`${nom.name}把碗裡的水潑在院子裡，說：「社神給的，就是我的。」`, `從那天起，誰也沒再提過這碗水。`, ...out]; }]];
      if (sf && sf.id !== nom.id && !sf.deceased && rite !== "春社" && rite !== "秋社") opts.push([`請生父${sf.name}把孩子認回去`, () => { const mm = M(), out = []; unlinkFather(nom, ch); const lf = famOfP(sf); if (lf) { renameTo(ch, lf, mom); ch.familyId = lf.id; ch.role = "庶出子女"; } famBump(sf, "prestige", 1, out, "認回社神子"); rec(mm, mom || ch, `${ch.name}由生父${sf.name}認回`); diary(sf, `把${rite}所得的${ch.name}認了回去。`); setM(mm); try { normalizeRelations(); saveState(); } catch (e) {}
        return [`${sf.name}親自上門，當著鄉老的面，把${ch.name}的名字寫進了${lf ? famName(lf) : "自家"}的族譜。`, `${nom.name}送到門口，什麼也沒說。`, ...out]; }]);
      if (!ch.shrineRaised && (age(ch) ?? 0) < 16) opts.push(["送至神社撫養", () => { const mm = M(), out = []; toShrine(ch, mom, out); if (mom && !mom.deceased) favLine(mm, mom, -2, out); setM(mm); return [`${nom.name}說，社神的孩子，就讓社神去養。`, ...shrineLines(ch, mom), ...out]; }]);
      opts.push(["心裡終究過不去", () => { const mm = M(), out = []; if (mom && !mom.deceased) favLine(mm, mom, -6, out); bloodAfter(mm, "bear", mom, nom, ch, sf, real); setM(mm); return [`規矩是規矩，${nom.name}嘴上不說，看${ch.name}的眼神卻淡了。`, ...out]; }]);
      return { flow: ["滴血認親・社神子", "血不相融", L, opts] };
    };
    const opts = [["照驗", () => result()],
      ["聽鄉老的話，社神子不必驗", () => { const out = []; if (mom && !mom.deceased) favLine(m, mom, 3, out); setM(m); diary(nom, `想與社神子${ch.name}滴血認親，被鄉老勸下了。`); return [`鄉老拄著拐杖說：「社祭的孩子，驗什麼驗？社神會笑話你。」`, `${nom.name}想了想，讓人把水端了下去。`, ...out]; }],
      ["算了，不驗了", () => [`${nom.name}看著${ch.name}，終究沒有讓人端水來。`]]];
    flow("滴血認親・社神子", `${nom.name}與${ch.name}`, [`${ch.name}是${rite}所得的社神子。${nom.name}還是想驗一驗。`, `${docName(d)}端來一碗清水；社廟的鄉老聽說了，也趕了過來。（${d.name}醫術 ${d.skill}・忠誠 ${d.loyal}）`], opts);
  }
  // ---------- 血不相融之後：過些日子會跳出的後續劇情 ----------
  function bloodAfter(m, act, mom, nom, ch, sf, real) {
    const a = abs(m), L = (m.later = m.later || []), base = { mom: mom ? mom.id : null, nom: nom.id, ch: ch.id, sf: sf ? sf.id : null, real, act };
    const add = (kind, days) => L.push({ at: a + days, news: Object.assign({ kind, id: mom ? mom.id : ch.id }, base) });
    if (mom && !mom.deceased) add("blood_mom", 3 + rnd(6));
    if (act === "bear") add("blood_cold", 30 + rnd(40));
    if (!real && sf && !sf.deceased && act !== "bear") add("blood_dad", 12 + rnd(25));
    if (real && (act !== "bear" || Math.random() < .7)) add("blood_truth", 60 + rnd(90));
  }
  function relinkFather(f, ch, mom) {
    try { linkParentChild(f, ch, { ignoreRule: true, silent: true }); } catch (e) {}
    if (!(ch.parentIds || []).includes(f.id)) { ch.parentIds.push(f.id); f.childIds = f.childIds || []; if (!f.childIds.includes(ch.id)) f.childIds.push(ch.id); }
    const r = mom && (f.spouseRelations || []).find(x => x.id === mom.id);
    ch.role = r && ["婚配", "正妻", "正室", "繼室", "平妻"].includes(r.type) ? "嫡支子女" : "庶出子女";
    try { normalizeRelations(); } catch (e) {}
  }
  function bloodNews(m, n) {
    const mom = n.mom && P(n.mom), nom = P(n.nom), ch = P(n.ch), sf = n.sf && P(n.sf); if (!nom || !ch) return null;
    const out = (title, body, opts) => ({ title, kicker: "滴血認親之後", body, opts });
    const still = () => (nom.spouseRelations || []).some(r => mom && r.id === mom.id && !r.endYear && r.matchStage !== "已離異");
    if (n.kind === "blood_mom") {
      if (!mom || mom.deceased) return null;
      const body = n.act === "divorce" ? [`休書送到的那天，${mom.name}沒有哭。她把${ch.name}的小衣裳一件件疊好，抱著孩子上了回娘家的轎子。`, `${famName(famOfP(mom))}的人在門口站了一排，誰也沒說話。`]
        : n.act === "disown" ? [`${ch.name}的名字從${nom.name}名下劃掉那天，${mom.name}抱著孩子在祠堂外跪了一夜。`, `天亮時，${nom.name}從她身邊走過，沒有停下來。`]
        : [`${nom.name}什麼也沒說，可府裡的人都知道了。${mom.name}走過迴廊時，總覺得背後有人在指指點點。`];
      const opts = [
        [`${mom.name}去求${nom.name}`, () => { const L = []; if (Math.random() < (n.real ? .5 : .25)) { favLine(m, mom, 4, L); return [`她跪在書房外，一遍一遍地說孩子是${n.real ? "他的" : "無辜的"}。`, `${nom.name}終於開了門，嘆了口氣：「起來吧。」話雖冷，卻扶了她一把。`, ...L]; }
          favLine(m, mom, -3, L); return [`她在書房外跪到天黑，門始終沒有開。`, ...L]; }],
        [`${mom.name}咬著牙，一個人把孩子帶大`, () => { diary(mom, `滴血認親之後，打定主意一個人把${ch.name}帶大。`); return [`她把首飾一件件當了，請了先生教${ch.name}讀書。`, `「旁人怎麼說都不要緊，」她對孩子說，「你只要記得，你娘沒有做過對不起你的事。」`]; }]
      ];
      if (sf && !sf.deceased && !n.real) opts.push([`去找${sf.name}`, () => { lvBump(sf, mom, 6); diary(mom, `走投無路時，去找了${sf.name}。`); diary(sf, `${mom.name}帶著孩子來找他。`);
        const free = !still(), rel = (AD() || {}).rel;
        if (free && rel && Math.random() < .5) { rel.takeConc(sf, mom, canWed(sf, mom) ? "婚配" : "妾"); return [`${sf.name}看見她懷裡的孩子，眼眶一下子紅了。`, `「是我對不住你們。」第二天，他就讓人把母子倆接進了門。`]; }
        return [`${sf.name}聽完，沉默了很久，塞給她一包銀子：「眼下……我還不能認。」`, `她把銀子收下了，轉身時沒讓他看見自己的臉。情意 +6。`]; }]);
      return out(`${mom.name}的眼淚`, body, opts);
    }
    if (n.kind === "blood_dad") {
      if (!sf || sf.deceased) return null;
      const body = [`${ch.name}被${nom.name}除名的事，終究傳到了${sf.name}耳裡。`, `他在書房裡坐了一整夜。那孩子的眉眼，他其實早就認出來了。`];
      const opts = [
        ["認回孩子，帶回本家", () => { const L = []; const f = famOfP(sf); if ((ch.parentIds || []).includes(nom.id)) unlinkFather(nom, ch); if (f) { ch.familyId = f.id; const first = (f.name || "")[0]; if (first && ch.name[0] !== first) ch.name = first + ch.name.slice(1); }
          ch.role = "庶出子女"; delete ch.secretFather; famBump(sf, "prestige", -1, L, "認回私生子"); diary(sf, `認回了${ch.name}。`); rec(m, mom || ch, `${sf.name}認回${ch.name}`); try { normalizeRelations(); } catch (e) {}
          return [`${sf.name}親自上門，把${ch.name}的名字寫進了自家的族譜，改了姓。`, `滿城都在議論，他只說了一句：「我的孩子，我不認誰認？」`, ...L]; }],
        ["暗中接濟", () => { const L = []; famBump(sf, "wealth", -1, L, "接濟"); diary(sf, `暗中接濟${ch.name}。`); return [`從那以後，每到年節，${mom ? mom.name : "孩子"}的門口總會多出一包東西，沒有落款。`, ...L]; }],
        ["裝作不知", () => { if (mom) lvBump(sf, mom, -6); return [`${sf.name}什麼也沒做。`, `只是有一回在街上遠遠看見那孩子，他轉身走進了另一條巷子。`]; }]
      ];
      return out(`${sf.name}聽說了`, body, opts);
    }
    if (n.kind === "blood_cold") {
      const body = [`${nom.name}照舊養著${ch.name}，卻再也沒抱過他。`, `有一天，${ch.name}拉著${mom ? mom.name : "奶娘"}的袖子問：「爹爹是不是不喜歡我？」`];
      const opts = [
        [`${nom.name}心軟了`, () => { const L = []; if (mom && !mom.deceased) favLine(m, mom, 4, L); diary(nom, `終究還是心軟，抱了抱${ch.name}。`); return [`那天晚上，${nom.name}在孩子床邊站了很久，最後彎下腰，把被子掖好了。`, ...L]; }],
        ["從此冷落", () => { const L = []; if (mom && !mom.deceased) favLine(m, mom, -4, L); return [`${ch.name}漸漸不再問了。府裡的人都知道，這個孩子在${nom.name}跟前是說不上話的。`, ...L]; }]
      ];
      if (n.real) opts.push([`請另一位太醫重驗`, () => { const L = [], d2 = bestDoc(m), ok = Math.random() < .55 + d2.skill / 250;
        if (ok) { relinkFather(nom, ch, mom); if (mom && !mom.deceased) favLine(m, mom, 6, L); famBump(mom || ch, "prestige", 1, L, "冤屈得雪"); docFam(d2, 1, L, "重驗");
          return [`${docName(d2)}換了一碗新水，兩滴血一落下就融在了一起。`, `${d2.name}看了看先前那隻碗，說：「這碗水裡，怕是有白礬。」`, `${nom.name}半晌說不出話來。`, ...L]; }
        if (mom && !mom.deceased) favLine(m, mom, -5, L); return [`重驗的結果，還是不相融。`, `${mom ? mom.name : "孩子的母親"}這回連哭都哭不出來了。`, ...L]; }]);
      return out(`${ch.name}的心事`, body, opts);
    }
    if (n.kind === "blood_truth") {
      const body = pick1([[`${ch.name}一天天長大，眉眼越來越像${nom.name}，連笑起來嘴角往一邊歪的樣子都一模一樣。`, `府裡的老嬤嬤看著孩子，忍不住嘆氣：「這哪裡是別人的孩子？」`],
        [`另一位太醫無意間說起：滴血認親本就做不得準，碗裡若沾了白礬、鹽，親生的也融不到一處。`, `這話傳到${nom.name}耳裡，他手裡的茶盞，一下子摔在了地上。`]]);
      const opts = [
        [n.act === "disown" ? `重新把${ch.name}記回名下` : n.act === "divorce" ? `去把${ch.name}接回來` : `向${ch.name}認錯，把孩子抱回身邊`, () => { const L = []; const was = (ch.parentIds || []).includes(nom.id); relinkFather(nom, ch, mom); if (mom && !mom.deceased) favLine(m, mom, 8, L); famBump(nom, "prestige", 1, L, "認錯"); diary(nom, `知道錯怪了${ch.name}，把孩子認了回來。`); rec(m, mom || ch, `${nom.name}重新認回${ch.name}`);
          return [was ? `${nom.name}走進孩子房裡，把${ch.name}抱了起來，抱了很久。那是滴血認親之後，他第一次抱這個孩子。` : `${nom.name}親自在族譜上，把劃掉的名字重新寫了回去。`, mom && !still() ? `${mom.name}收到消息，只回了一句：「孩子是你的，我從來沒說過假話。」她沒有回來。` : (was ? `${mom ? mom.name : "孩子的母親"}站在門口看著，終於哭出了聲。` : `${mom ? mom.name : "孩子的母親"}看著那一行字，終於哭出了聲。`), ...L]; }],
        ["將錯就錯", () => { const L = []; if (mom && !mom.deceased) favLine(m, mom, -5, L); diary(nom, `知道可能錯怪了${ch.name}，卻沒有認回。`); return [`${nom.name}把那句話聽完，什麼也沒做。`, `面子比孩子要緊——這件事，${mom ? mom.name : "孩子的母親"}記了一輩子。`, ...L]; }]
      ];
      return out("真相", body, opts);
    }
    return null;
  }
  function unlinkFather(f, ch) {
    ch.parentIds = (ch.parentIds || []).filter(id => id !== f.id); f.childIds = (f.childIds || []).filter(id => id !== ch.id);
    if (!(ch.parentIds || []).some(id => { const q = P(id); return q && q.gender === "男"; }) || ch.secretFather) {
      if (!(ch.parentIds || []).some(id => { const q = P(id); return q && q.gender === "男" && q.id !== ch.secretFather; })) ch.role = "私生子女";
    }
    if (ch.secretFather && (ch.parentIds || []).includes(ch.secretFather)) { delete ch.secretFather; }
    try { normalizeRelations(); } catch (e) {}
  }

  // ---------- 小流程框（太醫院頁上的動作用） ----------
  let flowRun = null;
  function flow(kicker, title, body, opts) {
    flowRun = { kicker, title, opts };
    box(`<div class="h-k">${esc(kicker)}</div><h3>${esc(title)}</h3>${body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${opts.length ? opts.map((o, i) => `<button data-fl="${i}">${esc(o[0])}</button>`).join("") : `<button data-h-close>好</button>`}</div>`);
  }
  function flowChoose(i) {
    const f = flowRun; if (!f || !f.opts[i]) return; flowRun = null;
    let r = null; try { r = f.opts[i][1](); } catch (e) { console.error(e); }
    try { saveState(); } catch (e) {}
    if (r === null) return;   // 已經換成別的畫面（例如私情敗露）
    if (r && r.flow) return flow(...r.flow);
    if (document.getElementById("hospView") && document.querySelector('.sh-nav button.on[data-tab="hosp"]')) hospital();
    box(`<div class="h-k">${esc(f.kicker)}</div><h3>${esc(f.title)}</h3><div class="h-res">${(r || []).map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div><div class="h-opts"><button data-h-close>好</button></div>`);
  }

  // ---------- 太醫名冊、換太醫 ----------
  function physPicker(wid) {
    const m = M(), w = P(wid); if (!w) return; const cur = docOf(m, w);
    box(`<div class="h-k">太醫院・請脈太醫</div><h3>替${esc(w.name)}換太醫</h3>
      <p class="h-p">醫術影響安胎、斷男女、驗親與難產救治；忠誠越高越不肯收銀子（也越不會反過來要脅人）。</p>
      ${physList(m).map(d => `<div class="hp-row"><div>${docLink(d)}<small>醫術 ${d.skill}・忠誠 ${d.loyal}・${age(P(d.id)) ?? "?"}歲・${esc(famName(famOfP(P(d.id))))}</small></div><p>${d.id === cur.id ? "<b class=\"hp-st\">目前請脈</b>" : `<button class="g-pn" data-doc-set="${w.id}:${d.id}">改由他請脈</button>`}</p></div>`).join("")}
      <div class="h-opts"><button data-h-docw="${w.id}">回脈案</button></div>`);
  }

  // ---------- 完整脈案 ----------
  function timeline(wid) {
    const m = M(), w = P(wid); if (!w) return;
    const ev = [];
    (m.rec && m.rec[w.id] || []).forEach(([d, t]) => ev.push([d, t]));
    const bw = (m.bedWith || {})[w.id] || {}, byMonth = {};
    const bt = (m.bedTag || {})[w.id] || {};
    (m.bed[w.id] || []).forEach(d => { const k = Math.floor(d / 30); const x = (byMonth[k] = byMonth[k] || { n: 0, s: 0, d, t: {} }); x.n++; if (bt[d]) x.t[bt[d]] = (x.t[bt[d]] || 0) + 1; else if (bw[d]) x.s++; x.d = Math.max(x.d, d); });
    Object.keys(byMonth).forEach(k => { const x = byMonth[k], parts = [...Object.keys(x.t).map(t => `${t} ${x.t[t]} 次`), x.s ? `私會 ${x.s} 次` : ""].filter(Boolean); ev.push([x.d, `同房 ${x.n} 次${parts.length ? `（其中${parts.join("、")}）` : ""}`, "bed"]); });
    const pg = m.preg[w.id], a = abs(m);
    if (pg) { ev.push([pg.at, `受孕${pg.secret ? `（生父 ${(P(pg.secret) || {}).name || "不詳"}）` : ""}${pg.cover ? `・脈案記為 ${ymd(pg.cover.day)}` : ""}`, "sto"]); if (a >= pg.known && !(m.rec && (m.rec[w.id] || []).some(r => /診出有孕/.test(r[1]) && r[0] >= pg.at))) ev.push([pg.known, "診出有孕"]); }
    const recBorn = new Set((m.rec && m.rec[w.id] || []).filter(r => /誕下/.test(r[1])).map(r => Math.floor(r[0] / 360)));
    (w.childIds || []).map(P).filter(Boolean).forEach(c => { if (c.birthYear != null && !recBorn.has(c.birthYear)) { const mi = MONTHS.indexOf((c.birthDate || "").slice(0, 2)), di = mi >= 0 ? DAYN.indexOf(c.birthDate.slice(2)) : -1;
        ev.push([c.birthYear * 360 + (mi >= 0 ? mi * 30 + Math.max(0, di) : 0), `誕下${c.name}（${c.gender || ""}）${c.secretFather ? "・生父另有其人" : ""}`, "", mi < 0 ? "日期不詳" : di < 0 ? MONTHS[mi] : ""]); } });
    ev.sort((p, q) => q[0] - p[0]);
    const years = []; ev.forEach(e => { const y = Math.floor(e[0] / 360); let g = years.find(x => x.y === y); if (!g) years.push(g = { y, L: [] }); g.L.push(e); });
    const d = docOf(m, w);
    box(`<div class="h-k" data-h-docid="${w.id}">太醫院・完整脈案</div><h3>${esc(w.name)}</h3>
      <p class="h-p">${docLink(d)}請脈・醫術 ${d.skill}・忠誠 ${d.loyal}</p>
      ${years.length ? years.map(g => `<div class="g-kicker hp-sec">星曆 ${g.y} 年</div>${g.L.map(e => `<div class="hp-row hp-bed"><span>${esc(e[3] || dateOf(e[0]).split("・")[1])}</span><p>${e[2] === "sto" ? `<i class="hp-sec">說書人</i>` : ""}${esc(e[1])}</p></div>`).join("")}`).join("") : `<p class="hint">還沒有任何紀錄。</p>`}
      <p class="hint">同房按月合計；標「說書人」的只有說書人看得到。這個版本以前的小產、斷男女等事沒有留下紀錄。</p>
      <div class="h-opts"><button data-h-docw="${w.id}">回脈案</button></div>`);
  }
  // 脈案頁上多出來的一區：請脈太醫、改脈案、完整脈案、胎象
  function doctorExtra(m, w) {
    const d = docOf(m, w), pg = knownPreg(m, w), a = abs(m), hus = husOf(w);
    const sec = pg && pg.secret && hus && hus.id !== pg.secret;
    const cd = sec && !pg.cover ? coverDays(m, w, pg) : [];
    const tags = pg ? [pg.unstable && !pg.stable ? `<b class="hp-st">胎象不穩${pg.bedrest && a < pg.bedrest ? "・臥床中" : ""}</b>` : pg.stable ? "胎象已穩" : "胎象平穩", pg.guess ? `${esc(docName(physList(m).find(x => x.id === pg.guess.by)))}斷為${pg.guess.g}胎${pg.public && pg.public !== pg.guess.g ? `（對外說是${pg.public}胎）` : ""}` : a - pg.at < 120 ? "四個月後可斷男女" : "", pg.twinsSaid ? "脈有雙象" : "", pg.cover ? `脈案受孕日記為 ${esc(ymd(pg.cover.day))}` : ""].filter(Boolean) : [];
    return `<div class="g-kicker" style="margin-top:4px">請脈太醫</div>
      <p class="h-p">${docLink(d)}・醫術 ${d.skill}・忠誠 ${d.loyal}${tags.length ? "<br>" + tags.join("・") : ""}</p>
      <div class="h-row cp-row">
        <button class="h-btn" data-doc-chg="${w.id}">換太醫<span>醫術高的安胎、斷男女較準</span></button>
        <button class="h-btn" data-doc-tl="${w.id}">完整脈案<span>歷年同房、受孕、生產、小產</span></button>
        ${sec && !pg.cover ? `<button class="h-btn" data-doc-cover="${w.id}"${cd.length ? "" : " disabled"}>買通太醫改脈案<span>${cd.length ? `把受孕日改成${esc(hus.name)}在她房裡的日子` : `近一個月${esc(hus.name)}沒在她房裡過夜，改不了`}</span></button>` : ""}
        ${(w.childIds || []).some(id => { const c = P(id); return c && !c.deceased && (c.parentIds || []).some(x => { const q = P(x); return q && q.gender === "男"; }); }) ? `<button class="h-btn" data-blood-go="${w.id}">滴血認親<span>挑一個孩子來驗</span></button>` : ""}
      </div>`;
  }
  // 太醫院「驗親」「太醫」兩個分頁
  let bloodQ = "";
  function bloodTab(m) {
    const kids = state.persons.filter(c => !c.deceased && (c.parentIds || []).some(id => { const q = P(id); return q && q.gender === "男"; }) && (c.parentIds || []).some(id => { const q = P(id); return q && q.gender === "女"; }));
    const q = bloodQ.trim();
    const L = (q ? kids.filter(c => c.name.includes(q)) : kids.filter(c => c.secretFather || (c.birthYear != null && Y() - c.birthYear <= 3))).sort((x, y) => (y.secretFather ? 1 : 0) - (x.secretFather ? 1 : 0) || (y.birthYear || 0) - (x.birthYear || 0)).slice(0, 60);
    return `<div class="sh-formrow"><input type="text" id="bloodQ" placeholder="輸入孩子姓名搜尋" value="${esc(q)}"><button class="btn btn-small" data-blood-q>搜尋</button></div>
      <p class="hint">${q ? "" : "預設列出生父另有其人的孩子，與三歲以下的孩子。"}滴血認親不一定準，太醫醫術越高越可靠；也可以暗中買通太醫。</p>
      ${L.map(c => { const ps = (c.parentIds || []).map(P).filter(Boolean), mom = ps.find(p => p.gender === "女"), dad = ps.find(p => p.gender === "男" && p.id !== c.secretFather) || ps.find(p => p.gender === "男"), sf = c.secretFather && P(c.secretFather);
        return `<div class="hp-row"><div><button class="g-pn" data-h-person="${c.id}">${esc(c.name)}</button><small>${age(c) ?? "?"}歲${c.riteBorn ? "・" + esc(c.riteBorn) + "社神子" : ""}・父 ${esc(dad ? dad.name : "")}・母 ${esc(mom ? mom.name : "")}${sf && sf !== dad ? `<br><i class="hp-sec">說書人</i>生父 ${esc(sf.name)}` : ""}</small></div><p><button class="g-pn" data-blood="${c.id}">滴血認親</button></p></div>`; }).join("") || `<p class="hint">沒有符合的孩子。</p>`}`;
  }
  function physTab(m) {
    const who = {}; Object.keys(m.docOf || {}).forEach(k => { const w = P(k); if (w && !w.deceased) (who[m.docOf[k]] = who[m.docOf[k]] || []).push(w); });
    return `<p class="hint">每位女子由一位太醫請脈（點她的名字進脈案可以換）。醫術影響安胎、斷男女、驗親、難產；忠誠低的肯收銀子，也可能反過來勒索。</p>` +
      physList(m).map(d => `<div class="hp-row"><div>${docLink(d)}<small>醫術 ${d.skill}・忠誠 ${d.loyal}・${age(P(d.id)) ?? "?"}歲・${esc(famName(famOfP(P(d.id))))}</small></div><p>${(who[d.id] || []).slice(0, 8).map(w => `<button class="g-pn" data-hosp-w="${w.id}">${esc(w.name)}</button>`).join("、") || "目前沒有指派"}</p></div>`).join("");
  }

  // =====================================================================
  // 子嗣壓力：妻子成婚三年以上沒有子女，或連生三個以上女兒（沒有兒子）
  // 同房、再度懷孕、生產時，有機會跳出相關劇情
  // =====================================================================
  const WIFE_T = ["婚配", "正妻", "正室", "繼室", "平妻"];
  function heirState(w) {
    const h = husOf(w); if (!h || (G().emperor && h === G().emperor())) return null;
    const r = (h.spouseRelations || []).find(x => x.id === w.id && !x.endYear);
    if (!r || !WIFE_T.includes(r.type)) return null;
    const kids = (w.childIds || []).map(P).filter(c => c && (c.parentIds || []).includes(h.id));
    const sons = kids.filter(c => c.gender === "男").length, girls = kids.filter(c => c.gender === "女").length;
    const yrs = r.marryYear != null ? Y() - r.marryYear : null;
    if (!kids.length && yrs != null && yrs >= 3) return { h, r, kind: "none", yrs, sons, girls };
    if (!sons && girls >= 3) return { h, r, kind: "girls", yrs, sons, girls };
    return null;
  }
  const heirWhy = st => st.kind === "none" ? `成婚${st.yrs}年，膝下猶虛` : `一連生了${st.girls}個女兒，還沒有兒子`;
  // 新的妾室（侍女、外頭的女子、門第較低人家的女兒）
  function newConc(hus, opt) {
    opt = opt || {};
    const mx = state.persons.reduce((n, p) => Math.max(n, Number(p.id) || 0), 0); if (!(state.nextPersonId > mx)) state.nextPersonId = mx + 1;
    const f = opt.fam || null, N = window.zongzuNaming;
    const SUR = "王李張劉陳楊趙黃吳徐孫胡朱高林何郭馬羅梁宋鄭謝韓唐馮許蘇柳葉夏江白秦";
    const given = window.generateGivenName ? window.generateGivenName("女") : ["春桃", "秋月", "小蓮", "翠兒", "玉珠"][rnd(5)];
    const name = opt.name || (f && N ? N.makeName(f.id, "女", null, null) : SUR[rnd(SUR.length)] + given);
    const ag = opt.age || 18 + rnd(5);
    const p = addPerson({ name, gender: "女", role: opt.role || "", familyId: f ? f.id : null, occupation: opt.job || "", residence: hus.residence || "", ageOrBirthInput: String(Y() - ag), notes: opt.note || "" });
    if (!p) return null;
    p.deceased = false; p.deathYear = p.birthYear + 60 + rnd(25); p.looks = 55 + rnd(35);
    if (!opt.outside) { [[hus, p], [p, hus]].forEach(([x, y]) => { x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push({ id: y.id, type: "妾", marryYear: Y(), matchStage: "已婚" }); }); }
    try { normalizeRelations(); } catch (e) {}
    return p;
  }
  const lowerFam = hus => { const own = famOfP(hus), si = x => ["上品世家", "中品仕宦", "尋常人家", "寒微之家"].indexOf((x && x.standing) || "尋常人家");
    const L = state.families.filter(f => f !== own && (!f.foreign || f.foreign === "無") && f.origin !== "皇室貴族" && si(f) >= si(own) + 1); return L.length ? L[rnd(L.length)] : null; };
  const parentsOf = h => (h.parentIds || []).map(P).filter(p => p && !p.deceased);

  // 同房後：有機會跳出一段（同一人四十五天內最多一次）
  function heirAfterBed(m, w) {
    const st = heirState(w); if (!st) return;
    const a = abs(m); m.heirCd = m.heirCd || {};
    if ((m.heirCd[w.id] || 0) > a || Math.random() >= .3) return;
    m.heirCd[w.id] = a + 45;
    const pool = ["conc"];
    if (parentsOf(st.h).length) pool.push("elders", "elders");
    if ((age(st.h) ?? 0) >= 20) pool.push("outside");
    if (AD() && !knownPreg(m, w)) pool.push("risk");
    (m.news = m.news || []).push({ id: w.id, kind: "heir_" + pool[rnd(pool.length)], at: a });
  }
  // 診出有孕、生產時
  function heirOnTold(m, w) { const st = heirState(w); if (st) (m.news = m.news || []).push({ id: w.id, kind: "heir_told", at: abs(m) }); }
  function heirOnBorn(m, w, babies, at, st) { if (!st || !babies.length) return; (m.news = m.news || []).push({ id: w.id, kind: babies.some(b => b.gender === "男") ? "heir_son" : "heir_girl", at, baby: babies[0].id, prev: st.kind, girls: st.girls }); }

  function heirNews(m, n) {
    const w = P(n.id); if (!w || w.deceased) return null;
    const st = heirState(w), h = (st && st.h) || husOf(w); if (!h) return null;
    const out = (title, body, opts) => ({ title, kicker: "子嗣", body, opts });
    const elders = parentsOf(h), ma = elders.find(p => p.gender === "女"), pa = elders.find(p => p.gender === "男");
    const elderName = ma ? ma.name : pa ? pa.name : "長輩";
    if (n.kind === "heir_conc") {
      if (!st) return null;
      const opts = [
        [`從陪嫁丫鬟裡挑一個，開臉給${h.name}`, () => { const L = []; const c = newConc(h, { role: "妾", job: "侍女", note: `${w.name}的陪嫁丫鬟，由她作主開臉，抬給${h.name}為妾。` });
          if (!c) return ["沒能辦成。"]; favLine(m, w, -3, L); famBump(w, "prestige", 1, L, "賢慧"); m.fav[c.id] = clamp(55 + rnd(15)); diary(w, `${heirWhy(st)}，作主把陪嫁丫鬟${c.name}抬給${h.name}為妾。`); rec(m, w, `把陪嫁丫鬟${c.name}抬給${h.name}為妾`);
          return [`${w.name}挑了身邊最穩重的丫鬟${c.name}，親手替她開了臉。`, `那天夜裡，${w.name}一個人坐到很晚。是她自己點的頭，可心裡還是空了一塊。`, ...L]; }],
        [`替${h.name}去說一門良家妾`, () => { const L = []; const f = lowerFam(h); const c = newConc(h, { fam: f, role: "妾", note: `${w.name}作主，替${h.name}聘來的良妾。` });
          if (!c) return ["沒能辦成。"]; famBump(h, "wealth", -2, L, "聘禮"); famBump(w, "prestige", 1, L, "賢慧"); favLine(m, w, -2, L); m.fav[c.id] = clamp(50 + rnd(15)); rec(m, w, `替${h.name}聘${c.name}為妾`);
          return [`${w.name}托了媒人，挑來挑去，挑中了${f ? famName(f) : "一戶清白人家"}的女兒${c.name}。`, `${h.name}知道是她的主意，愣了很久，只說了一句：「委屈你了。」`, ...L]; }],
        [`${h.name}不肯`, () => { const L = []; favLine(m, w, 6, L); diary(h, `${w.name}要替他納妾，他沒有答應。`);
          return [`${w.name}還沒說完，${h.name}就打斷了她：「孩子的事，有就有，沒有也罷。這種話，以後別再說了。」`, `${w.name}低著頭，眼淚掉進了茶盞裡。`, ...L]; }]
      ];
      return out(`${w.name}的心事`, [`${heirWhy(st)}。夜裡，${w.name}靠在${h.name}肩上，忽然輕聲說：「要不……替你納一房妾吧。」`, `她說得很平靜，像是想了很久。`], opts);
    }
    if (n.kind === "heir_elders") {
      if (!st || !elders.length) return null;
      const opts = [
        [`${h.name}頂了回去`, () => { const L = []; favLine(m, w, 8, L); if (ma) diary(ma, `逼${h.name}納妾，被兒子頂了回來。`); famBump(h, "prestige", -1, L, "忤逆長輩");
          return [`「娘，這事兒子自有分寸。」${h.name}頭一回在${elderName}面前把話說得這麼重。`, `${elderName}氣得摔了茶盞。可那天晚上，${w.name}在他懷裡哭了很久。`, ...L]; }],
        [`${h.name}答應了`, () => { const L = []; const f = lowerFam(h); const c = newConc(h, { fam: f, role: "妾", note: `${elderName}作主，替${h.name}納的妾。` }); if (!c) return ["沒能辦成。"];
          favLine(m, w, -8, L); famBump(h, "wealth", -2, L, "聘禮"); m.fav[c.id] = clamp(50 + rnd(15)); rec(m, w, `${elderName}作主，替${h.name}納${c.name}為妾`); diary(w, `${elderName}作主替${h.name}納了妾，她沒能說上話。`);
          return [`不到一個月，${elderName}就把人選定了：${c.name}。`, `${w.name}親手給新人遞了茶。茶盞穩穩的，手卻是冰的。`, ...L]; }],
        [`${w.name}搶先自己張羅`, () => { const L = []; const c = newConc(h, { role: "妾", job: "侍女", note: `${w.name}為了堵住長輩的嘴，主動替${h.name}張羅的妾。` }); if (!c) return ["沒能辦成。"];
          favLine(m, w, -2, L); famBump(w, "prestige", 1, L, "賢慧"); if (ma) diary(ma, `${w.name}主動替${h.name}納妾，這個媳婦倒還識大體。`); m.fav[c.id] = clamp(55 + rnd(10));
          return [`與其讓${elderName}塞人進來，不如自己挑。${w.name}挑了一個老實本分的${c.name}。`, `${elderName}聽說了，難得誇了她一句：「還算識大體。」`, ...L]; }]
      ];
      return out(`${elderName}發話了`, [`${elderName}把${h.name}叫到跟前：「${heirWhy(st)}，你還要等到什麼時候？」`, `${w.name}站在屏風後頭，一個字也不敢出聲。`], opts);
    }
    if (n.kind === "heir_outside") {
      if (!st) return null;
      const a = abs(m), girl = newConc(h, { outside: true, role: "", job: "繡娘", note: `城南的繡娘，與${h.name}有過露水之緣。` }); if (!girl) return null;
      m.preg[girl.id] = newPreg(girl, a - 70, { known: a - 40, told: true, secret: h.id });
      m.bed = m.bed || {}; (m.bed[girl.id] = m.bed[girl.id] || []).push(a - 70); m.bedWith = m.bedWith || {}; (m.bedWith[girl.id] = m.bedWith[girl.id] || {})[a - 70] = h.id;
      const take = (label, fn) => [label, () => { const L = []; [[h, girl], [girl, h]].forEach(([x, y]) => { x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push({ id: y.id, type: "妾", marryYear: Y(), matchStage: "已婚" }); });
        const pg = m.preg[girl.id]; if (pg) delete pg.secret; try { normalizeRelations(); } catch (e) {} m.fav[girl.id] = clamp(50 + rnd(15)); return fn(L); }];
      const opts = [
        take(`${w.name}大度，把人抬進門`, L => { favLine(m, w, -4, L); famBump(w, "prestige", 1, L, "大度"); diary(w, `把有了身孕的${girl.name}抬進門做妾。`); rec(m, w, `${girl.name}懷了${h.name}的孩子，被抬進門`);
          return [`${w.name}聽完，沉默了一盞茶的工夫，說：「既然有了孩子，總不能讓骨肉流落在外。抬進來吧。」`, `${girl.name}進門那天，跪在她面前磕了三個頭。`, ...L]; }),
        take(`抬進門，孩子生下來由${w.name}來養`, L => { favLine(m, w, -2, L); diary(w, `${girl.name}進門，說好孩子生下來由她撫養。`); rec(m, w, `${girl.name}進門，孩子議定由${w.name}撫養`);
          return [`「人可以進門，」${w.name}說，「孩子生下來，記在我名下，由我來養。」`, `${girl.name}咬著唇點了頭。${h.name}看了${w.name}一眼，沒有說話。`, ...L]; }),
        [`${w.name}大鬧一場，不許進門`, () => { const L = []; favLine(m, w, -10, L); famBump(h, "prestige", -1, L, "家宅不寧"); diary(w, `${h.name}在外頭有了孩子，她大鬧一場，不許那女子進門。`);
          return [`${w.name}把一屋子的瓷器砸了個乾淨。`, `${girl.name}被打發了一包銀子，帶著肚子裡的孩子，一個人回了城南。那孩子生下來，便是外室子。`, ...L]; }]
      ];
      return out("外頭有了人", [`這天，一個面生的女子跪在門口，說要見${h.name}。她叫${girl.name}，是城南的繡娘，肚子已經微微隆起了。`, `${h.name}的臉一下子白了。${w.name}站在廊下，把一切都看在眼裡。`], opts);
    }
    if (n.kind === "heir_risk") {
      if (!st || !AD()) return null;
      const men = state.persons.filter(p => p.gender === "男" && !p.deceased && p.id !== h.id && (age(p) ?? 0) >= 20 && (age(p) ?? 99) <= 45 && !(w.parentIds || []).includes(p.id) && !(p.parentIds || []).some(x => (w.parentIds || []).includes(x)) && !(h.parentIds || []).includes(p.id) && !(p.parentIds || []).includes(h.id));
      const cand = men.length ? men[rnd(men.length)] : null; if (!cand) return null;
      const doIt = (man, label, scene) => [label, () => { const L = [], a = abs(m);
        m.bed = m.bed || {}; if (!(m.bed[w.id] || []).includes(a)) (m.bed[w.id] = m.bed[w.id] || []).push(a); m.bedWith = m.bedWith || {}; (m.bedWith[w.id] = m.bedWith[w.id] || {})[a] = man.id; noteLiaison(m, man, w, a);
        const hit = !m.preg[w.id] && Math.random() < ageFert(w) * maleFert(man) * .5;
        if (hit) m.preg[w.id] = newPreg(w, a, { secret: man.id });
        diary(w, `${heirWhy(st)}，鋌而走險，私下去找了${man.name}。`); diary(man, `與${w.name}私下往來。`);
        const caught = Math.random() < .15;
        const res = [...scene, hit ? "說書人知道：這一回，她懷上了。" : "說書人知道：這一回，沒有懷上。"];
        if (caught) { setM(m); discovered(w, man, res.map(t => "§" + t)); return null; }
        return [...res, ...L]; }];
      const opts = [
        doIt(cand, `私下去找${cand.name}`, [`${w.name}找了個由頭，在${cand.name}常去的茶樓雅間裡等他。她把話說得很直白，臉卻紅到了耳根。`, `${cand.name}起先愣住了，後來，他關上了門。`, `她始終沒有看他的眼睛。事後她整好衣襟，留下一句「今日之事，出了這扇門就忘了」，頭也不回地走了。`]),
        ["去廟裡求送子觀音", () => { const L = []; famBump(w, "wealth", -1, L, "香油錢"); diary(w, "去廟裡求子。"); m.fav[w.id] = clamp(favOf(m, w)); return [`${w.name}在觀音像前跪了一整天，捐了一大筆香油錢。`, `廟裡的老尼給了她一包香灰，說和著水喝下，三個月內必有好消息。`, ...L]; }],
        ["打消念頭", () => [`${w.name}在鏡子前坐了很久，最後把那支準備出門戴的珠釵放了回去。`, `有些路，走了就回不了頭。`]]
      ];
      return out(`${w.name}的念頭`, [`${heirWhy(st)}。太醫說${w.name}的身子沒有毛病。`, `那麼，問題出在誰身上？這個念頭一冒出來，就再也壓不下去了。`], opts);
    }
    if (n.kind === "heir_told") {
      const pg = m.preg[w.id]; if (!pg) return null;
      const opts = [
        ["去廟裡求一支籤", () => { const good = Math.random() < .5 + (pg.sex === "男" ? .2 : -.2); return [`籤筒搖了很久，掉出來一支${good ? "上上籤" : "中平籤"}。`, good ? `解籤的老和尚笑著說：「弄璋之喜。」${w.name}捏著籤紙的手一直在抖。` : `解籤的老和尚說：「花開花落，各有其時。」${w.name}聽不明白，也不敢再問。`]; }],
        ["吃偏方「轉胎藥」", () => { const L = []; famBump(w, "wealth", -1, L, "偏方"); if (Math.random() < .3 && !pg.stable) { pg.unstable = abs(m); rec(m, w, "吃了轉胎偏方，胎象不穩"); L.push("（胎象因此不穩。）"); }
          return [`不知從哪裡聽來的方子，說吃滿四十九天，女胎也能轉成男胎。藥苦得她一邊喝一邊掉眼淚。`, `太醫知道了，嘆了口氣：「哪有這種事。」`, ...L]; }],
        [elders.length ? `${elderName}送來了求子符` : "家裡上下都盯著她的肚子", () => { const L = []; favLine(m, w, 2, L); return [elders.length ? `${elderName}親自送來一道求子符，叮囑她貼身戴著。話說得客氣，意思卻再明白不過：這一胎，得是個兒子。` : `連廚房的婆子見了她，眼睛都先往她肚子上看。`, ...L]; }]
      ];
      return out(`${w.name}又有了`, [n.girls >= 3 || (st && st.kind === "girls") ? `${w.name}又診出了喜脈。前頭已經有了幾個女兒，這一胎，全家上下都盯著。` : `成婚這麼多年，${w.name}終於診出了喜脈。`, `高興是高興，可沒人敢把話說滿。`], opts);
    }
    if (n.kind === "heir_son" || n.kind === "heir_girl") {
      const b = P(n.baby); if (!b) return null;
      if (n.kind === "heir_son") {
        const opts = [
          ["大擺滿月酒", () => { const L = []; famBump(h, "wealth", -2, L, "滿月酒"); famBump(h, "prestige", 1, L, "得子"); favLine(m, w, 10, L); return [`滿月酒擺了三天，流水席從府門口一直排到街尾。`, `${w.name}抱著${b.name}坐在上首，這些年受過的白眼，好像一下子都不算什麼了。`, ...L]; }],
          ["抱去祠堂告慰祖宗", () => { const L = []; famBump(h, "prestige", 1, L, "得子"); favLine(m, w, 8, L); if (ma) diary(ma, `${w.name}終於生了兒子，她親自去祠堂上了香。`);
            return [`${h.name}抱著兒子，在祖宗牌位前跪了很久。`, ma ? `${ma.name}從那以後，見了${w.name}總是笑瞇瞇的。` : "", ...L].filter(Boolean); }]
        ];
        const concs = liveSpouses(h).map(v => v.w).filter(x => x.id !== w.id); if (concs.length) opts.push([`安撫${concs[0].name}`, () => { const L = []; favLine(m, w, 6, L); m.fav[concs[0].id] = clamp(favOf(m, concs[0]) + 3); return [`${w.name}讓人給${concs[0].name}送去一對鐲子：「往後都是一家人。」`, ...L]; }]);
        return out(`${w.name}生了兒子`, [n.prev === "girls" ? `連生了${n.girls}個女兒之後，${w.name}終於生下了兒子${b.name}。` : `盼了這麼多年，${w.name}終於生下了兒子${b.name}。`, `穩婆抱著孩子出來報喜時，${h.name}的手抖得接不住。`], opts);
      }
      const opts = [
        [`${h.name}說女兒也好`, () => { const L = []; favLine(m, w, 4, L); return [`${h.name}抱著女兒，看了很久：「女兒好，女兒貼心。」`, `${w.name}把臉埋進枕頭裡，不知道是哭還是笑。`, ...L]; }],
        [elders.length ? `${elderName}冷著臉走了` : "滿屋子的人都不說話", () => { const L = []; favLine(m, w, -4, L); return [elders.length ? `${elderName}來看了一眼，一句話也沒說就走了。` : "產房外靜悄悄的，連道喜的聲音都比往常小。", `${w.name}抱著女兒，輕輕說：「娘疼你。」`, ...L]; }],
        [`${w.name}下定決心，替${h.name}納妾`, () => { const L = []; const c = newConc(h, { role: "妾", job: "侍女", note: `${w.name}產下女兒後，主動替${h.name}納的妾。` }); if (!c) return ["沒能辦成。"]; favLine(m, w, -3, L); famBump(w, "prestige", 1, L, "賢慧"); m.fav[c.id] = clamp(55 + rnd(10));
          return [`出了月子，${w.name}親自替${h.name}挑了一房妾，叫${c.name}。`, `「我生不出兒子，」她說，「總不能讓你斷了香火。」`, ...L]; }]
      ];
      return out(`${w.name}又生了女兒`, [`${w.name}生下了${b.name}——又是一個女兒。`, `穩婆報喜的聲音，一聲比一聲小。`], opts);
    }
    return null;
  }

  window.zongzuHarem = {
    hospital: t => hospital(t),
    sysConceive: c => sysConceive(c),
    render: () => render(),
    // 說書等其他系統要「過一天」：回傳這一天發生的事、明天的日期、節日按鈕
    passDay() { const m = M(); if (m.day >= 360) return { end: true, lines: [], next: "歲末", fest: "" }; const lines = []; const born = nextDay(m, lines, true) || []; const mm = M();
      try { window.zongzuTalent && window.zongzuTalent.staff(); } catch (e) {}
      if ((mm.news || []).length) pendNews = true;
      return { end: false, lines: lines.filter(l => l[0] !== "§"), born: born.length, next: mm.day < 360 ? dateOf(abs(mm)).split("・")[1] : "歲末", fest: festBtn(), news: (mm.news || []).length }; },
    favOf: w => w ? favOf(M(), w) : 50,
    doctor: id => { docMonth = 0; docFrom = null; doctor(id); },
    // 節日裡的好感變化（只動已在主君名下的妻妾）
    bumpFav(w, d) { if (!w) return; const m = M(); m.fav[w.id] = clamp(favOf(m, w) + d); setM(m); },
    // 外遇：今天若是她的宜孕日，有機會懷上情人的孩子（孩子記在丈夫名下，生父另記）
    // 劇情裡的親密情節（說書人、節令）：寫進太醫院同房紀錄，並判斷是否受孕。
    // 對象不是她的丈夫時記為私會；若懷上，孩子記在丈夫名下（名義父），生父另記。
    intimate(w, man, tag) {
      const m = M(), a = abs(m);
      if (tag && w) { m.bedTag = m.bedTag || {}; (m.bedTag[w.id] = m.bedTag[w.id] || {})[a] = tag; } if (!w || !man || (age(w) ?? 0) < 18 || (age(man) ?? 0) < 18) return { fert: false, hit: false };
      const hus = husOf(w), secret = !hus || hus.id !== man.id;
      try { window.zongzuTalent && window.zongzuTalent.afterBed(w, man); } catch (e) {}
      m.bed = m.bed || {}; if (!(m.bed[w.id] || []).includes(a)) { (m.bed[w.id] = m.bed[w.id] || []).push(a); m.bed[w.id] = m.bed[w.id].slice(-60); }
      if (secret) { m.bedWith = m.bedWith || {}; (m.bedWith[w.id] = m.bedWith[w.id] || {})[a] = man.id; noteLiaison(m, man, w, a); }
      if (m.preg[w.id] || (m.rest[w.id] || 0) > a) { if (knownPreg(m, w)) bedRisk(m, w, null); setM(m); return { fert: false, hit: false, secret, busy: true }; }
      const fert = fertile(w, a), hit = Math.random() < ageFert(w) * maleFert(man) * (fert ? .22 + favOf(m, w) / 400 : .01);
      if (hit) m.preg[w.id] = secret ? newPreg(w, a, Object.assign({ secret: man.id }, tag === "春社" || tag === "秋社" || tag === "神社教習" ? { rite: tag } : {})) : newPreg(w, a);
      setM(m);
      return { fert, hit, secret };
    },
    affair(w, lover) { return this.intimate(w, lover); },
    canWed: (man, w) => canWed(man, w),
    pregOf: w => { if (!w) return null; const m = M(); return m.preg[w.id] || null; },
    liaisonOf: (man, w) => !!(man && w && lvList(M()).some(l => l.a === man.id && l.b === w.id)),
    // 私情成了名分：她對新丈夫的好感，從私會累積的情意接過去（+6）
    adoptLiaison(man, w) { const m = M(), l = man && w && lvOf(m, man, w); if (!l) return false; m.fav[w.id] = clamp(lvFav(l) + 6); l.end = abs(m); l.wed = true; setM(m); return true; },
    tryst: (w, man) => tryst(w, man),
    rec: (w, t) => { const m = M(); rec(m, w, t); setM(m); },
    riteScan: () => riteScan(),
    showNews: () => nextNews(),
    // 名帖用：多妻妾人家的女子今夜能不能同房
    bedStatus(id) { const m = M(), w = P(id), hus = w && husOf(w); if (!w || !hus) return null; if (m.day >= 360) return { ok: false, s: "已到歲末" };
      if (monog(hus)) { const a = abs(m), pg = knownPreg(m, w);
        if ((m.bed && m.bed[w.id] || []).includes(a)) return { ok: false, s: "今夜已同房", hus: hus.name };
        if ((m.rest[w.id] || 0) > a) return { ok: false, s: "產後調養中", hus: hus.name };
        if (pg && a >= pg.at + 210) return { ok: false, s: "臨盆在即，不宜同房", hus: hus.name };
        if (pg && pg.bedrest && a < pg.bedrest) return { ok: false, s: "胎象不穩，臥床安胎中", hus: hus.name };
        return { ok: true, s: pg ? `有孕${pregMo(pg, a)}個月` : fertile(w, a) ? "今天是宜孕日" : "今天非宜孕日", emp: false, hus: hus.name, couple: true }; }
      const x = liveSpouses(hus).find(v => v.w.id === w.id); if (!x) return null; const st = status(m, hus, x);
      return { ok: st.ok, s: st.ok ? (st.tag === "宜孕" ? "今天是宜孕日" : st.s) : st.s, emp: !!(G().emperor && hus === G().emperor()), hus: hus.name }; }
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
    // 太醫名單掛上名位卷宗（開檔時同步一次）
    setTimeout(() => { try { const m = M(); if (m) { physList(m); setM(m); } } catch (e) { console.warn(e); } }, 1200);
    setTimeout(() => { try { riteScan(); } catch (e) { console.warn(e); } render(); }, 0);
    const uyv = window.updateYearViews;
    if (uyv) window.updateYearViews = function () { const r = uyv.apply(this, arguments); try { showDate(); } catch (e) {} return r; };
    document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "harem") render(); if (e.detail.tab === "hosp") hospital(); });
    const hv2 = document.getElementById("hospView");
    if (hv2) hv2.addEventListener("keydown", e => { if (e.target.id === "bloodQ" && e.key === "Enter") { e.preventDefault(); bloodQ = e.target.value; hospital(); } });
    if (hv2) hv2.addEventListener("click", e => {
      const hp = e.target.closest("[data-hosp]"); if (hp) { hospAll = false; return hospital(hp.dataset.hosp); }
      const hf = e.target.closest("[data-hosp-f]"); if (hf) { hospFilter = hf.dataset.hospF; return hospital(); }
      if (e.target.closest("[data-hosp-all]")) { hospAll = !hospAll; return hospital(); }
      const hw = e.target.closest("[data-hosp-w]"); if (hw) { docMonth = 0; docFrom = "hosp"; return doctor(Number(hw.dataset.hospW)); }
      if (e.target.closest("[data-blood-go]")) { hospTab = "blood"; const t = document.querySelector('.sh-nav [data-tab="hosp"]'); if (t) t.click(); return hospital("blood"); }
      const bl = e.target.closest("[data-blood]"); if (bl) return bloodTest(Number(bl.dataset.blood));
      if (e.target.closest("[data-blood-q]")) { const i = document.getElementById("bloodQ"); bloodQ = i ? i.value : ""; return hospital(); }
      const hpn = e.target.closest("[data-h-person]"); if (hpn && window.zongzuSelect) return window.zongzuSelect(Number(hpn.dataset.hPerson));
      const hd = e.target.closest("[data-hosp-del]"); if (hd) { const id = Number(hd.dataset.hospDel); if (hospDel !== id) { hospDel = id; return hospital(); } const mm = M(), w = P(id); delete mm.preg[id]; mm.news = (mm.news || []).filter(n => n.id !== id); log(mm, `撤銷${w ? w.name : ""}有孕紀錄`); setM(mm); hospDel = null; toast(`已刪除${w ? w.name : ""}的有孕紀錄。`); return hospital(); }
    });
    // 私情：後宮名冊、名帖、敗露時的選擇，都在這裡接
    document.addEventListener("click", e => {
      // 名帖「私情」裡的名字：打開那個人的名帖
      const lp = e.target.closest("#shLiaison [data-h-person]"); if (lp && window.zongzuSelect) { e.preventDefault(); return window.zongzuSelect(Number(lp.dataset.hPerson)); }
      const g = e.target.closest("[data-lv-go]"); if (g && !g.disabled) { e.preventDefault(); return tryst(Number(g.dataset.lvGo), Number(g.dataset.lvMan)); }
      const en = e.target.closest("[data-lv-end]"); if (en) { e.preventDefault(); return lvEndClick(Number(en.dataset.lvEnd), Number(en.dataset.lvMan)); }
      const dc = e.target.closest("[data-lv-disc]"); if (dc) { e.preventDefault(); return discChoose(dc.dataset.lvDisc); }
      const mw = e.target.closest("[data-mw-bed]"); if (mw && !mw.disabled) { e.preventDefault(); const w = P(mw.dataset.mwBed), h = w && husOf(w); if (h && monog(h)) { try { document.getElementById("personSheet").classList.remove("on"); } catch (err) {} return coupleNight(w.id); } return summonFor(Number(mw.dataset.mwBed)); }
    });
    document.addEventListener("zongzu:quick", e => { try { lvQuick(e.detail.id); } catch (err) { console.warn(err); } });
    // 議親室每走一步，日子過一天：先讀進議親室剛存的檔，再過一天（存檔後議親室會自動重新讀取）
    window.addEventListener("message", e => {
      if (!e.data || e.data.type !== "zongzu-passday") return;
      try { if (window.zongzuOnExternalSave) window.zongzuOnExternalSave(); } catch (err) {}
      try { const d = window.zongzuHarem.passDay(); if (d && !d.end) toast(`日子過到${d.next}${d.news ? "・有 " + d.news + " 則喜訊，到後宮看" : ""}`); } catch (err) { console.warn(err); }
    });
    document.getElementById("haremView").addEventListener("click", e => {
      if (e.target.closest("[data-h-adult]")) { if (window.ZONGZU_ADULT && window.ZONGZU_ADULT.toggle()) { render(); toast(window.ZONGZU_ADULT.on() ? "已打開 18禁劇情" : "已關閉 18禁劇情"); } return; }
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
      const fl = e.target.closest("[data-fl]"); if (fl && flowRun) return flowChoose(Number(fl.dataset.fl));
      const dch = e.target.closest("[data-doc-chg]"); if (dch) return physPicker(Number(dch.dataset.docChg));
      const dst = e.target.closest("[data-doc-set]"); if (dst) { const [wid, pid] = dst.dataset.docSet.split(":").map(Number), mm = M(), w = P(wid), d = physList(mm).find(x => x.id === pid); if (w && d) { mm.docOf = mm.docOf || {}; const old = docOf(mm, w); if (old.id !== pid) { rec(mm, w, `改由${docName(d)}請脈`); const diff = d.skill - old.skill; if (Math.abs(diff) >= 5) { mm.fav[wid] = clamp(favOf(mm, w) + (diff > 0 ? 2 : -2)); toast(`${w.name}${diff > 0 ? "見換了醫術更好的太醫，好感 +2" : "見換了醫術較差的太醫，好感 −2"}`); } } mm.docOf[wid] = pid; setM(mm); } return doctor(wid); }
      const dtl = e.target.closest("[data-doc-tl]"); if (dtl) return timeline(Number(dtl.dataset.docTl));
      const dcv = e.target.closest("[data-doc-cover]"); if (dcv && !dcv.disabled) return doCover(Number(dcv.dataset.docCover));
      const bl = e.target.closest("[data-blood]"); if (bl) return bloodTest(Number(bl.dataset.blood));
      // 脈案裡的「滴血認親」：列出她有父親的孩子，挑一個來驗
      const bg = e.target.closest("[data-blood-go]"); if (bg) { const w = P(bg.dataset.bloodGo); if (!w) return;
        const kids = (w.childIds || []).map(P).filter(c => c && !c.deceased && (c.parentIds || []).some(x => { const q = P(x); return q && q.gender === "男"; }));
        return box(`<div class="h-k">太醫院・驗親</div><h3>${esc(w.name)}的孩子</h3><p class="h-p">挑一個孩子，與族譜上的父親滴血認親。</p>
          <div class="h-opts">${kids.map(c => { const f = (c.parentIds || []).map(P).find(q => q && q.gender === "男" && q.id !== c.secretFather) || (c.parentIds || []).map(P).find(q => q && q.gender === "男"); return `<button data-blood="${c.id}">${esc(c.name)}<span>${age(c) ?? "?"}歲・與${esc(f ? f.name : "父親")}驗</span></button>`; }).join("")}<button data-h-docw="${w.id}">回脈案</button></div>`); }
      const hpn = e.target.closest("[data-h-person], [data-scene-person]"); if (hpn) return openFromScene(Number(hpn.dataset.hPerson || hpn.dataset.scenePerson));
      const act = e.target.closest("[data-h-act]");
      if (act && !act.disabled) { const id = Number(act.dataset.id), k = act.dataset.hAct;
        if (k === "bed") return summon(id); if (k === "talk") return summon(id, true); if (k === "gift") return giftMenu(id); if (k === "home") return doHome(id); }
      const vs = e.target.closest("[data-h-visit]"); if (vs) return visitChild(Number(vs.dataset.id), Number(vs.dataset.hVisit), vs.dataset.lord ? Number(vs.dataset.lord) : null);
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
      const ct = e.target.closest("[data-cp-talk]"); if (ct) { const w = P(ct.dataset.cpTalk), hus = w && liveSpouses(w).map(v => v.w).find(h => h.gender === "男"); if (!w || !hus) return; const mm = M(), pk = mm.preg[w.id] && abs(mm) >= mm.preg[w.id].known;
        if (!pk) { const sc = TALKS[Math.floor(Math.random() * TALKS.length)]; pending = { id: w.id, sc, talk: true, lordId: hus.id, couple: true };
          return box(`<div class="h-k">${dateOf(abs(mm))}・談心</div><h3>${esc(hus.name)}與${esc(w.name)}談心</h3><p class="h-p">${esc(hus.name)}回到房中，陪${esc(w.name)}坐了一會兒。${esc(fillT(sc[0], hus, w))}</p><div class="h-opts">${sc[1].map((o, i) => `<button data-h-choice="${i}">${esc(o[0])}</button>`).join("")}</div>`); }
        const pt = pregTalk(mm, w); pending = { id: w.id, sc: pt.sc, talk: true, preg: true, lordId: hus.id, couple: true };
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
      // 補發上一年剩下月份與今年正月的俸祿，寫進年報
      try { const r = G().paySalary(Y() * 12), t = r && G().salaryLine(r, 99); const gbr0 = document.querySelector("#gameBox .g-report");
        if (t && gbr0) { if (gbr0.children.length === 1 && /天下平靜/.test(gbr0.textContent)) gbr0.innerHTML = ""; gbr0.insertAdjacentHTML("beforeend", `<p>${esc(t)}（共財帛 ${r.total}）</p>`); } } catch (e) {}
      sysBorn = [];
      settle(m, lines); setM(m); render();
      const gbr = document.querySelector("#gameBox .g-report");
      if (sysBorn.length && gbr) {
        if (gbr.children.length === 1 && /天下平靜/.test(gbr.textContent)) gbr.innerHTML = "";
        gbr.insertAdjacentHTML("afterbegin", sysBorn.sort((x, y) => x.bd - y.bd).map(({ w, b, bd }) => `<p>${esc(w.name)}誕下一${b.gender === "男" ? "子" : "女"}「${esc(b.name)}」（${esc(ymd(bd))}），入${esc(famName(state.families.find(f => f.id === b.familyId)))}族譜。</p>`).join(""));
        linkNames(gbr);
      }
      sysBorn = [];
      if (lines.length) toast(lines.join(" "));
      // 過完年立刻跳出這一年的喜訊（生產、滿月等），全部看完再回到歲末年報
      const nn = (M().news || []).length, gb = document.getElementById("gameBox"), sh = document.getElementById("gameSheet");
      if (nn) { afterNews = null; if (gb && sh.classList.contains("on")) { const tmp = gb.cloneNode(true); tmp.querySelectorAll(":scope > .g-x").forEach(x => x.remove()); afterNews = tmp.innerHTML; } showNews(); }
      return r;
    };
  });
})();
