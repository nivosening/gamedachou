// codex.js
// 背景設定：把存檔裡的世界觀資料（區域、據點、出身、門第、家族、名位制度、身分職業住所）
// 與遊戲規則整理成一頁可查閱的設定集。唯讀；要修改請用「＋ 新增 › 選項管理」或名位卷宗。

(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const famLabel = f => { try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const living = () => state.persons.filter(p => !p.deceased);
  const count = (L, fn) => L.filter(fn).length;
  const terrName = t => typeof t === "string" ? t : (t && t.name) || "";
  const FOREIGN = ["無", "北境草原（烏桓、阿史那）", "西域諸國", "東海外邦", "南疆部族", "其他異族"];
  let poolEdit = false, calcFams = new Set();
  let q = "", editFam = null, fq = "", fStand = "", fReg = "", openFams = new Set();
  function saveFam(id) {
    const f = state.families.find(x => x.id === id), G = window.zongzuGame || {}; if (!f || !G.stats) return;
    const st = G.stats(f);
    const pv = Math.round(Number(document.getElementById("cfPres").value)), wv = Math.round(Number(document.getElementById("cfWealth").value));
    if (Number.isNaN(pv) || pv < 0 || pv > 100) return say("基礎家聲請填 0 到 100。");
    if (Number.isNaN(wv) || wv < 0 || wv > 999) return say("財帛請填 0 到 999。");
    st.prestige = pv; st.wealth = wv;
    f.genPoem = (document.getElementById("cfPoem").value || "").replace(/[\s,，、]/g, "");
    const fo = document.getElementById("cfForeign").value; f.foreign = fo && fo !== "無" ? fo : "";
    const hid = Number(document.getElementById("cfHead").value) || null, old = G.headOf(f);
    if (hid && (!old || old.id !== hid)) {
      state.persons.filter(p => p.familyId === f.id && !p.deceased && (p.role || "").indexOf("家主") === 0 && p.id !== hid).forEach(p => p.role = "長老");
      const nh = state.persons.find(p => p.id === hid); if (nh) nh.role = "家主（主君）";
      recordChronicle({ year: state.gameYear, kind: "event", eventKind: "game", decision: `${famLabel(f)}改由${nh ? nh.name : ""}主持家業`, actors: { person1Id: hid } });
    }
    saveState(); editFam = null; render();
    try { if (window.zongzuRedraw) window.zongzuRedraw(); if (G.refresh) G.refresh(); } catch (e) {}
    say(`已更新${famLabel(f)}。`);
  }
  const say = t => { try { advisorSay(t); } catch (e) {} };

  const SPOUSE = [
    ["婚配（正配）", "明媒正娶的正室，一家只有一位。所出子女為嫡出。"],
    ["繼室", "正室過世後再娶的正妻，地位與正配相同，所出亦為嫡出。"],
    ["平妻", "與正室地位相近的妻子，多因兩家門第相當或政治聯姻而立。"],
    ["妾", "妾室，名分在妻之下，所出子女為庶出。"],
    ["入贅", "男方入女方家門，子女隨女方家族。"],
    ["訂婚", "已定親、尚未成婚。雙方都滿十八歲才能擇吉成婚。"]
  ];
  const RULES = [
    ["年齡", "可定親：12 歲起。入宮、選秀：16 歲起，16–17 歲冊封者列入「年幼妃嬪」學習禮儀。可娶妻、出嫁、納妾、同房：18 歲起。未滿十八的妃嬪只能賞賜母家。"],
    ["後宮每月同房次數", "皇后 8・皇貴妃 6・貴妃 6・妃 5・嬪 4・貴人 4・美人 3・常在 2・答應 2・官女子 1。一般家族：正室與繼室 8、平妻 6、妾室 3。"],
    ["受孕與生育", "每位女子有固定週期，可受孕日前後四天；懷胎約九個月，太醫在一個月後診出，四個月時斷男女（偶有雙生）。有孕期間仍可同房，但臨盆前兩個月、臥床安胎時不行；前三個月或胎象不穩時同房有小產的風險。產後調養四十天，難產九十天。生下的孩子歸父親家族，按輩分取名。"],
    ["同房的安排", "後宮主君在「後宮」翻牌子。已婚女子（不限年紀上限）的名帖都有「請太醫・同房」（妃嬪為「請太醫・侍寢」），點進脈案後按「今夜同房」；男子只有一位妻子時，他的名帖也有這顆按鈕，有多位妻妾的男子仍到「後宮」安排。多妻妾人家照名分的每月次數；一夫一妻的人家不限次數，每晚一次。"],
    ["俸祿", "有現任職務者，每月初一發放俸祿。因婚姻得來的名分（后妃、王妃、側妃、侯府妻妾、太后、儲妃等）俸祿夫家、娘家各半；女官、朝官、軍職、書院等自己的差事，歸本人家族。財帛只入整數，不足 1 的零頭累計到下個月；發放時會列出每家這次的俸祿、入帳多少、留下多少零頭。一年合計：一品 3、二品 2.4、三品 1.8、四品 1.5、五品 1.2、六品 0.9、七品 0.75、八品 0.6、九品 0.45，從品略少；不入品的名分依等第換算（例如皇后 3、妃 2.4、侯府主君 2.4、禁軍 0.9），皇帝本人不支俸。按「過一年」時補發剩下的月份。"],
    ["好感", "同房、談心、探望子女、賞賜會提高好感；連日往同一處增加減半；冷落太久或見旁人專寵會下降。"],
    ["書院與科舉", "6 至 20 歲可入學，每年束脩財帛 1。入學時學識：書香世家、皇室貴族 15–22，其他門第 5–12；之後每年 +6 到 +12（書香世家再 +2）。童試每年舉行（秀才）；鄉試、會試三年一次（舉人、進士），同年進士中學識最高且達 88 者為狀元。24 歲離院；不論男女，成婚即離開書院，除非成婚時選擇特許留院（已婚者入學也須特許）。學識、功名可在名帖上手動調整。皇室貴族的子女滿六歲不分男女自動入書院；書香世家、名門望族的男子滿六歲自動入書院（付得起束脩時）。書香、名門家中 6–15 歲男子未在書院，每人家聲 −1；女子在書院，每人家聲 +1。"],
    ["選秀與入宮", "選秀每三年一次，也可隨時把適齡女子送入宮中。冊封前會跳出視窗，依「家聲＋容貌」建議位分：175 以上妃、150 以上嬪、125 以上貴人、100 以上美人、75 以上常在、50 以上答應，其餘官女子；建議的位分已滿則降一級。可以直接確定，也可以改成其他未滿的位分。"],
    ["命名", "新生兒歸父親家族、冠父姓。家族設有字輩時，取父親輩字的下一個字作為輩字（例如字輩「秀世君」，父親名中為「世」，子女取「君」）；沒設字輩則沿用兄姊共用的輩字。名字的另一字從男女各一套字庫挑選，同一家族（含已故者）不會重名。字輩在家族志按「修改」設定；字庫內容在「命名字庫」查看與修改。"],
    ["快速建立家族", "家主為男性，年齡取區間上限。族人一律冠本家姓，男女各從自己的字庫取名，同一輩共用輩字（有字輩依字輩）。滿二十歲的男丁娶外姓妻室，滿二十歲的女子嫁外姓丈夫，都從現有家族（非皇室、非異族）挑選，配偶歸屬自己的家族；妻子比丈夫小零到八歲、最多大兩歲。子女都是母親二十到四十歲間所生，每對夫妻至多五名，隨父姓；外嫁的女兒不在本族生子。人數不夠時補入家主的兄弟姊妹（旁系宗親）。成員人數只算本家族人，娶入的妻室與女兒的夫婿另計。建立時可選男女比例（各半、男多女少、女多男少、幾乎都是男丁、幾乎都是女兒），只影響家主以外的族人。也可指定橫跨代數（一到六代）：會先從家主往下排出一條直系主幹，每代相隔至少二十歲；年齡區間容不下時，能排幾代算幾代，並由輔佐官說明。"],
    ["嫡庶", "看母親的名分：正妻（含繼室）與平妻所出為嫡支子女，側室、妾、通房等所出為庶出子女。新生兒、議親室新增子嗣、快速建立家族都依此判定。"],
    ["太醫", "後宮按「太醫請脈」，或點妻妾選「請太醫」，可看受孕數值、週期月曆、同房紀錄、受孕日與預產期。受孕數值＝宜孕日同房一次懷上的機率：女方年齡體質（三十歲前 100%、三十至三十四 85%、三十五至三十九 60%、四十至四十四 30%、四十五以上 0）× 男方年紀（三十五歲前 1、三十五至三十九 0.95、四十至四十四 0.9、四十五至四十九 0.8、五十至五十四 0.7、五十五至五十九 0.55、六十至六十四 0.4、六十五至六十九 0.3、七十以上 0.2，未滿十八 0）×（22% ＋ 好感 ÷ 4）；非宜孕日只有 1%。私會懷上的，看私會對象的年紀；過一年時系統安排的自然有孕也乘上男方年紀。懷上後約一個月太醫才診得出，預產期為受孕後九個月。脈案裡的「完整脈案」依年份列出同房（按月合計）、受孕、診出、胎象、斷男女、生產、小產。"],
    ["請脈太醫", "太醫都是族譜裡的人物：先用存檔中職業為醫生、太醫的男子，不足六位時從中品、尋常門第的家族生成新的太醫，可點名字開名帖。依醫術高低排為院使、院判、御醫、吏目、醫士，各有醫術與忠誠；每位女子由一位太醫請脈，可在脈案裡「換太醫」。醫術影響安胎能否成功、斷男女準不準（約 50% ＋ 醫術÷2）、能否診出雙生、滴血認親準不準、難產能否救回。忠誠越低越肯收銀子（收買成功率約 1 − 忠誠÷120），也越可能反過來勒索。斷男女應驗，醫術 +1、太醫本家家聲 +1；斷錯醫術 −2、家聲 −1。安胎成功：她好感 +3（換太醫成功 +2）、太醫家聲 +1；胎象不穩後小產：太醫家聲 −1；難產救回：太醫家聲 +2，沒救回 −1。換成醫術高 5 以上的太醫，她好感 +2，換成較差的 −2。收了銀子，太醫忠誠 −8；拒收，忠誠 +3（她好感 −2）；收賄被揭穿，太醫家聲 −2；被調離 −1。太醫院的職位實際掛在名位卷宗的「太醫院」類：依醫術由高到低排為院使（1）、院判（1）、御醫（2）、吏目（2）、醫士（其餘）；每次打開太醫院、以及開檔時同步一次，醫術名次變了就改任，被調離或亡故的人卸下職位。在名位卷宗裡手動任命到太醫院職位的人，也會被收進太醫名單。"],
    ["胎象、小產與難產", "診出有孕後到第六個月，每天有小機率胎象不穩（三十五歲後、未滿十八更容易；吃安胎方、娘家照料較穩）；私情敗露受驚也會胎象不穩。胎象不穩時可重金安胎（財帛 −2，成敗看醫術）、臥床一個月（不能同房，之後約 75% 穩住）、換醫術更高的太醫，或追查是否有人動手腳。胎象不穩拖著，每天約 0.6% 小產（臥床 0.2%）。臨盆時有機會難產（基本 8%，三十五歲、四十歲、雙生、胎象不穩都會提高），要選全力救治（財帛 −3，看醫術）、保大人或保孩子；三天內沒選，府裡自行決定。"],
    ["改脈案與勒索", "私情懷上的孩子，若前後二十五天內丈夫曾在她房裡過夜，可在脈案按「買通太醫改脈案」（財帛 −2），把受孕日改成那一夜。太醫不肯時，約四成會去告發（私情敗露）。收了錢、忠誠低於 60 的太醫，日後可能夜裡上門勒索：給封口銀（財帛 −2）、請娘家把他調走（家聲 −1），或不理他（一半機會被揭穿，好感 −10、家聲 −2）。斷男女時也可以買通太醫對外謊稱男胎，生產時露餡會扣好感與家聲。"],
    ["滴血認親", "太醫院「驗親」分頁，預設列出生父另有其人與三歲以下的孩子，可搜尋姓名。結果準確率約 55% ＋ 醫術÷2.5，不準時會顛倒；母親可以暗中買通太醫讓血相融。血相融：母親好感 −5（驗明了清白，但被懷疑過）、娘家家聲 +1。血不相融：母親好感 −12、娘家家聲 −1、名義父本家家聲 −1（家醜），接著可選從族譜除去名義父、休妻或隱忍不發；之後幾天到幾個月內會陸續跳出後續劇情：母親的處境（可去求情、獨自撫養、或去找生父，生父可能納她進門）、生父聽說後是否認回孩子（認回則孩子改入生父家族）、隱忍之後父子關係（可請另一位太醫重驗）；若孩子其實是親生的，日後還會有「真相」一段，可以重新認回。"],
    ["春社・神女祭", "每年二月初二春社（18禁開啟時）。從十八至二十八歲的未婚女子中抽出神女、十八至三十五歲的未婚男子中抽出祭祀者，容貌與家聲越高越容易被抽中，神女所生的女兒優先；被抽中的人可以推辭，推辭就改請下一位。順序是：開場式 → 選出神女（神子）與另一位主祭 → 神社的夜帖（從沒與神官有過 18禁劇情的由三位異性神官相待，有過的由當初那一位神官相待；不去就換人，見「見習神官」）→ 接下神冠、祭禮之夜 → 神官解說 → 七日之會 → 第二張夜帖（看體能，決定是否成為見習神官）→ 花朝節或重陽節的見習儀式。接下神冠：神女家聲 +3、祭祀者家聲 +2，兩人行祭同房。祭禮之後七日，每天有三位男子比試（多為未婚男子，偶有已婚男子），由神女挑選入帳，也可以歇一天或讓她隨心挑選；被選中的男子家聲 +1，已婚者的妻子好感 −5。每次同房照受孕公式判定，記入太醫院（標為「春社」），族譜上的生父依實際對象記下（劇情裡不提生父，誰也說不準是誰）；她與祭祀者、被選中的男子都會結下私會的緣分（議親合適度 +12）。日後有人向她提親，議親室有「春社神女」專屬劇情。天子與后妃、神官與見習神官都不參與春社、秋社：不會被抽為神女、神子、祭祀者，也不會上場比試。另一位主祭（祭祀者或祭祀女）由神女、神子從社廟擬出的三位人選裡親自挑選。抽選時看容貌、家聲與體能（體能取一半）。比試判定：比武藝（騎射、角力、擊鞠、舞劍等）看體能、比文墨看學識，再加容貌四分之一與臨場運氣，體能低於 40 比武藝會失手；當日分數最高的是魁首，選中魁首家聲再 +1。帳中劇情每一段都是寫好的完整段落，整段抽出、不拼接；依情況挑一組（每組六段），優先順序：主祭或入帳者是異族（草原、西域、東海、南疆各一組）→ 入帳者已婚 → 兩人早就認識 → 入帳者是當日魁首 → 比試失手 → 兩人相差八歲以上 → 兩人體能都在 70 以上（入帳者家聲 +1）／一強一弱／兩人都低於 40 → 入帳者風月低於 20（生手）／75 以上（老手）→ 一般（春社、秋社各一組）。入帳者容貌 85 以上時，主祭念念不忘（好感 +2、寫入手記）。祭禮之夜（神女與祭祀者、神子與祭祀女）另有四組：春社、秋社各分「依古禮行祭」與「先說了很久的話」。同一組的段落用過就先跳過，六段輪完一輪才會再出現。曾為神女、神子、祭祀者、祭祀女，或被選進帳中的人，日後成婚的洞房、納妾入府那一夜，議親室有專屬劇情；婚後同房也有機會出現（新婚約六成、平日約三成五），兩人若當年就在同一頂帳中，另有「社神牽的線」。說書人有春社、秋社奇聞：社神牽的線、穀場舊人、爭一枝桃花、帳外學禮、宮牆外的社鼓（后妃只能在角樓上遠遠聽社鼓）。社祭結下的緣分在議親室與定親名單裡標為「祭典緣分：祭典同帳」（合適度 +12），與節日裡的私下相會分開。主祭或入帳的人若是異族（草原、西域、東海、南疆等），選人時會照他們家鄉的規矩比試（賽馬、胡旋、和歌、對山歌等），祭禮之夜與帳中各有家鄉的作風。"],
    ["藝能", "每個人都有藝能（0–100）：琴棋書畫、歌舞、刺繡等才藝，名帖上列在體能下面，可按「調整」手動設定。第一次查看時依年紀推算（六歲前約 4–16，六到二十歲逐年長到約 46），再依容貌、學識、每人固定的個人差異加減，職業是樂師、伶人、繡娘、神官等的 +22。每年過一年：二十歲前 +1 到 +3，二十一到五十歲 0 到 +1，五十一到六十五歲 −1 到 0，六十五以上 −2 到 −1。到神社跟神官學，每次 +4 到 +8。影響：春社、秋社比試裡撫琴、刺繡、唱山歌、插花、胡旋、彈琵琶、和歌、對山歌、茶藝等項目看藝能；藝能低於 30 比這些會失手。分級：90 以上名動一方、75 才藝出眾、60 頗有才情、45 略通才藝、25 才藝平平、以下一竅不通。輔佐官的分布圖可看藝能分布。"],
    ["風月", "滿十八歲的人才有風月（0–100）：帳中的手段與風情。只在 18禁劇情打開時顯示（名帖、神社、分布圖），關閉時不顯示也不能學。第一次查看時依年紀、是否成過親、容貌推算，職業是風月女子、伶人、神官的 +28，當過神女、神子的 +12。每年過一年：四十歲前已婚 0 到 +2、未婚 0 到 +1，四十一到五十五歲 0 到 +1，五十五以上 −2 到 0；每次同房、私會、祭典入帳，兩人各有三成機會 +1；到神社跟神官學，每次 +4 到 +8。影響：同房時男方風月 75 以上好感多 +1，低於 20 少 0.5；春社、秋社帳中，入帳者風月 75 以上或低於 20、主祭風月 80 以上，各有專屬段落。說書人的風月奇聞裡，「迎娶風月女子」「看上良家女子」「抬侍女為妾」「討侍女」「討小妾」「一夜雙姝」「胡姬酒肆」等以男子為主的段落，主角風月越高越容易被選上、也越常被說到；「雨夜借宿」「紅杏出牆」「投懷送抱」「冤家」「圍場帳篷」「求神官指點」等女子主動的段落看女子的風月。分級：90 以上顛倒眾生、75 風情萬種、60 解得風情、40 尋常、20 生澀、以下不解風情。"],
    ["神官", "名位卷宗「神社」類：神官長兩位（一男一女）、神官兩位（男）、女神官兩位（女），由族譜裡的真實人物擔任，就任年齡二十五到三十五歲；過了三十五歲就卸任。神官一成婚就必須辭去神職（日子每往前走一天都會檢查）。卸任與成婚辭職的神官，都改掛名位卷宗「神社」的「卸任神官」（名額隨人數增加，備註寫明原任什麼、為何卸任）。空缺的遞補：神官、女神官出缺，由同性別、藝能加風月最高的見習神官接手（見習神官不看年齡）；神官長出缺，由同性別的神官（男神官長由神官、女神官長由女神官）遞補，空出來的神官位子再由見習神官接手。沒有見習神官可接時，找族譜裡二十五到三十五歲、未婚、沒有其他職位、跟社廟有關或神社撫養長大或當過神女神子的人，再找不到就由社廟另派新人（二十五到三十五歲）。卸任、辭職與遞補都會寫入手記，並跳出提示。每位神官各有一樣專長（男：琴道、劍舞、香道、推拿醫理、書畫、釀酒；女：舞蹈、琵琶、茶道、刺繡、詩詞、香囊與占卜）與一種風月作風（溫柔細膩、熱烈奔放、從容引導、戲謔撩人、沉默深情、強勢主導），還有一段身世，都寫在名帖備註；神社頁只列擅長的領域。"],
    ["見習神官", "名位卷宗「神社」另有見習神官兩席。資格：當過神女或神子、十八到三十二歲、沒有其他職位。①選出今年的神女（神子）後、戴神冠之前，社廟一定送來夜帖，不看體能；不去，今年的神女（神子）就換人。從沒與神官、見習神官有過 18禁劇情的人：由三位異性神官（神官長優先）在社廟後殿相待一夜，每人判定受孕，風月 +4、與三人交情各 +8；這個人若沒有任何同房紀錄、也沒有私情對象，這一夜是初夜，另有初夜劇情（風月 +3）。曾在社祭以外與神官、見習神官有過 18禁劇情的人（教習留宿、私會、互學、說書人奇聞等，同性也算）：夜帖只由當初那一位相待（有好幾位時，挑仍在社廟、交情最高的），異性判定受孕，同性另有劇情；風月 +3、交情 +8。②七日之會結束時，同樣的人再送第二張夜帖，這一夜才看體能：體能 70 以上且見習神官有空缺，當場成為見習神官（風月 +8，家聲 +1）；體能夠但名額已滿，風月 +6；不到 70 撐不住，風月 +4。第二張夜帖沒回覆的，可以在神社頁再看。③成為見習神官後另有見習儀式（儀式那天到了會像節日一樣主動跳出提示，也可以先按「稍後再說」，之後在後宮的節日列或神社頁舉行）：女子在二月十二花朝節，隨社廟出城踏青、在老桃樹上繫紅綢；男子在九月初九重陽節，登社廟後山、插茱萸、敬菊花酒。回到社廟前，兩位神官長並肩當眾宣布，藝能 +2、與神官長交情各 +4、家聲 +1。18禁劇情打開時，儀式當夜可以隨兩位神官長進靜室，由一男一女兩位神官長親自教導（與異性神官長判定受孕；風月 +5、交情各 +8），也可以回房歇下。儀式日子到了會像節日一樣停下來（與重陽節同一天時，先看重陽，再看儀式），月曆上也會標出。④祭典結束時，名單上若有往年的神女、神子曾與神官有過 18禁劇情、又有空缺，仍可能收到神官長的邀請帖。"],
    ["開場式", "春社、秋社一開場，先選兩位神官（一男一女，共九種組合）在社廟後殿行同房開場式，之後才選神女、神子。開場式的劇情每段都是完整段落，依兩人的情況挑一組（每組六段）：兩人風月都在 80 以上、一方風月低於 55（由另一方帶著）、兩人體能都在 70 以上、一方體能低於 40、一般。開場式照受孕公式判定，孩子是社神子。祭禮之夜（神女與祭祀者、神子與祭祀女）之後，改由神官在帳外解說、見習神官在旁紀錄，並隨機出現一段：兩位神官現場示範（可能有孕）、見習神官害羞（神官長替她解圍好感 +6，或咬牙記下去風月 +2）、見習神官夜裡去找異性神官長（留下可能有孕、風月 +4，或只教調息靜心）。社廟還沒有見習神官時，只有神官解說。"],
    ["與神官私會", "名帖數值區的「社廟交情」列出這個人與神官、見習神官、同堂學生的交情。18禁劇情打開、兩人都滿十八歲時，與神官（或見習神官）交情到 60，名字旁的「私會」才能按（不到 60 是灰的）；名帖「私情」裡的神官私會也一樣要交情 60。與神官私會的劇情每段都是完整段落，異性、同性各一組六段，各在社廟的一個角落（後園桃樹下、藏經閣、祭器庫、後山溫泉、神官寢房、正殿神像後）；異性判定受孕（孩子是社神子），交情 +5、風月 +2、過一天，每天一次。有幾段寫到被見習神官撞見（他與神官交情 −3）、被神官長發現（兩位神官交情 −4），或神官送一個護身符（交情 +3）。"],
    ["神官互學", "神社頁「神官互學」：選兩位神官（或見習神官），互教各自擅長的本事，藝能各 +2 到 +4，過一天，每位每天一次。18禁劇情打開時，神官之間互學一定進 18禁劇情，不限異性（異性之間判定受孕；同性另有一套較勁、默契、舊情的劇情），內容看兩人的交情：低於 45 是較勁、45 到 69 是多年的默契、70 以上是舊情（異性、同性各三組，每組六段完整段落）；風月各 +2，交情 +6（低於 45 時 +10）。見習神官旁邊有「求見神官長」（兩位神官長都可以求見，不限異性），也一定是 18禁劇情：交情越高越熟門熟路（初次、試探、熟門熟路三組，異性、同性各三組，每組六段完整段落）；風月 +4，交情 +6 到 +10。"],
    ["神社教習", "神社頁「神社教習」：同一時段兩對一對一。按某人的「上課」選第一位學生（教習一欄最上面列出最近上過課的人，點名字就能開課），再從任何家族選第二位學生（上過課的人排在最前面、名字標成朱色；上方的框可以輸入名字或家族篩選），各配一位神官（兩位不同）、各教一樣（藝能；18禁劇情打開且滿十八歲可選風月），兩對都選好才開始。每位學生家族財帛 −1、過一天，每人一天一課；所學 +3 到 +6（老師本事 85 以上再 +2），與自己的神官交情 +4 到 +7。課堂上會抽一到兩段互動：兩位學生投機（+5）或結怨（−4）、兩位神官一搭一唱（+4）或較勁（−3）、學生的眼神飄向另一位神官（與那位 +4、與自己的神官 −2）、兩位神官交換學生（交叉各 +3）；教的一樣是藝能一樣是風月時多一段（同堂各 +2 到 +3）；兩對都教風月時，兩位學生可能面對面練習（兩人 +7、風月各 +2）。18禁：與異性神官交情 65 以上、自己風月 55 以上，課後神官可能留人（教風月約六成、教藝能約三成），不限異性：異性留下會判定受孕，孩子是社神子（太醫院標為「神社教習」）；同性另有劇情（兩位女子、兩位男子各三種寫法）。留人的劇情每段都是完整段落：異性依神官的風月作風分六組（溫柔細膩、熱烈奔放、從容引導、戲謔撩人、沉默深情、強勢主導），同性分兩位女子、兩位男子兩組，每組六段；四人同堂另有一組六段；兩位學生都滿十八歲、四個人（兩位學生與兩位神官）的風月都在 70 以上、兩位學生與自己神官的交情都在 65 以上時（教什麼都可以），約七成機會出現四人同堂（四人都留下：彼此交情各 +6、異性之間各判定受孕、學生風月 +5；或各自一對一；或各自回家）。社廟交情記在名帖的「社廟交情」一欄。天子與后妃不到社廟學。"],
    ["神社", "底部分頁列「神社」，與太醫院、書院並列。最上面是月曆：一個月三十天分三列，標出今天、各個節日，可按 ‹ › 換月；下方列出一整年的節日與還有幾天。打開 18禁劇情時，月曆上的春社、秋社標為「春社・神女祭」「秋社・神子祭」（朱底），祭典後七天標「七日」；沒打開時只看得到一般節日，神社頁也只顯示月曆與下一個節日。月曆下面收著春社・神女祭與秋社・神子祭：顯示下一次社祭還有幾天，社祭當天可直接按「開始祭典」，也可以按「日子過到…」讓日子過到社祭那天（途中遇到其他節日會先停下）；另列歷屆神女、歷屆神子（入帳人數）、社神子（母親、生父）與祭典緣分。名字都可以點開名帖；祭典緣分按「看劇情」可以重看兩人在祭禮之夜、七日之會、說書人奇聞裡的段落，以及兩人手記裡提到對方的紀錄。舊存檔裡在社祭懷上、當時還沒標記的孩子，會依太醫院的春社／秋社同房紀錄與神女、神子名單自動補記為社神子。18禁劇情的開關在輔佐官頁面最上面。在神社上課、神官互學、求見神官長、私會等讓日子往前走時，太醫院的喜訊（診出有孕、胎動、臨盆、出生等）會在關掉當下的視窗後接著跳出，不必回後宮才看得到。"],
    ["社神子", "春社、秋社七日裡懷上的孩子叫「社神子」，大夫診出、胎動、出生時都有專屬劇情，與私情、未婚生子不同：社祭七日裡入帳的不只一人，孩子的父親是誰誰也說不準，所以劇情裡不提生父：沒有告訴生父、生父遠遠看著、生父認子、生父送長命鎖這些段落；神社頁的社神子名單也寫「生父不詳」。未婚的可以奉為社神所賜、到社廟記名；已婚的看丈夫能不能接受。（在社廟教習、私會時跟神官懷上的孩子，生父是清楚的，仍有告訴生父、認子的劇情。）社神子的有孕、出生不會出現「成婚多年終於有喜」「盼了多年終於生下兒子」這類子嗣劇情。社神子不算私生子女，不扣家聲，反而每人家聲 +1（至多 +3）；未婚所生的身分記為「社神子」。社神子日後社祭時優先被選為神女、神子。社神子滴血認親時有專屬劇情：鄉老會趕來說社神子不論血緣，可以聽勸不驗；驗了血不相融，可以照社祭的規矩照樣養，或心裡過不去（社祭得來的孩子沒有「請生父認回」；神社教習的孩子才有）；與生父驗出相融，生父家聲 +1。社神子出生時，或十六歲前滴血認親之後，可以選擇「送至神社撫養」：孩子身分記為社神子、由社廟撫養，母家家聲 +1（已婚者她的好感 −3）。神社撫養的社神子滿十八歲那一年的社祭，直接成為神女（女）或神子（男），不必抽籤；同一年有兩位以上，選容貌＋家聲＋體能最高的一位，其他人照常參加抽選。神社頁有「神社撫養」名單，列出每個孩子哪一年成年。"],
    ["神官有孕", "懷孕的是神官或見習神官時，劇情與一般的社神子不同：神官不婚不嫁，社廟的孩子由社廟養，不必稟報長輩，也沒有到族裡記名的事。孩子的父親是社廟外的人（例如來教習的學生）：診出有孕可以告訴他（情意 +4）或不告訴任何人只在社廟待產；胎動時他托人送平安符，或神官長免了她的晚課；出生後留在社廟撫養（神社撫養的社神子，滿十八歲那年直接成為神女或神子），或讓他把孩子接回自家族譜。兩位都是神官時：診出有孕，可以說好由兩人在社廟一起養大（交情 +10）或照規矩交給神官長；胎動時孩子的父親半夜來聽胎音（交情 +4）；出生時他守在產房門外，孩子由兩人在社廟一起養大（交情 +8）或交給神官長，都記為神社撫養的社神子。生父是神官、母親在社廟外時，出生那天生父會親自為孩子點香祈福，而不是遠遠看著。"],
    ["秋社・神子祭", "每年八月廿一秋社（18禁開啟時），與春社神女祭相對，主角是男子。從十八至二十八歲的未婚男子中抽出神子、十八至三十歲的未婚女子中抽出祭祀女，容貌與家聲越高越容易被抽中，神子的兒子優先；可以推辭。接下神冠：神子家聲 +3、祭祀女家聲 +2，兩人行祭同房。祭禮之後七日，每天有三位女子在穀場比試（刺繡、對詩、撫琴、跳舞、茶藝、投壺等，多為未婚，偶有已婚），由神子挑選；被選中的未婚女子家聲 +1，已婚者的夫家家聲 −1、她對丈夫的好感 −3。受孕照公式判定，已婚者懷上的孩子記在丈夫名下、生父另記。同房在太醫院標為「秋社」（春社標為「春社」）。日後他議親，議親室有「秋社神子」專屬劇情。"],
    ["子嗣壓力", "妻子（正室、繼室、平妻，皇帝的後宮除外）成婚三年以上沒有子女，或連生三個以上女兒、還沒有兒子時：同房後約 30% 機率（同一人四十五天內最多一次）跳出一段——妻子提議替丈夫納妾（陪嫁丫鬟開臉、聘良家妾，或丈夫不肯）、公婆逼丈夫納妾（頂回去、答應、妻子搶先張羅）、外頭女子懷了丈夫的孩子找上門（抬進門、孩子由妻子撫養、大鬧不許進門，孩子成為外室子），開啟 18禁時還可能鋌而走險私下找外男（可能懷上，也可能被撞破）。再度懷孕時有求籤、轉胎偏方（可能害胎象不穩）、長輩送求子符；生下兒子揚眉吐氣（家聲 +1、好感大增），又生女兒則看丈夫與長輩的反應，也可以決定替丈夫納妾。新納的妾都會寫入族譜。"],
    ["異族通婚", "家族設為異族（北境草原、西域、東海外邦、南疆、其他異族）時，跨族議親有專屬劇情（長輩顧忌、和親、婚俗之爭、學話、異族洞房），異族妻妾同房有家鄉劇情，問當事人意願時會稍微下降。與異族通婚，兩家家風每年各 −5（皇室和親除外）。"],
    ["復原與確認", "頂部「↶」可復原上一步，最多 30 步（電腦可按 Ctrl＋Z）；同一次點擊引起的多次存檔算一步，過一年也只算一步。過一年、退一年都會先詢問；退一年只改年份，不會把那年發生的事改回來。"],
    ["刪除人物", "輔佐官面板輸入姓名按「刪除人物」，或在指令框打「刪除 某某」。同名時會列出讓你挑；確認後解除所有親屬關係，並清掉後宮、太醫院、私情、議親裡的相關紀錄。刪錯可按「↶」復原。"],
    ["輔佐官手記", "在輔佐官輸入「記事 姓名 內容」，或在人物名帖的「輔佐官手記」直接寫，可為人物記下性情、心願、私下安排等。「查記事 姓名」看某人的手記，「查記事」列出有手記的人。「查體能 75」列出體能 75 以上的人（可加範圍、男／女、家族名、行伍，例如「查體能 30 到 50 女」「查體能 80 行伍」）。「查容貌 80」列出容貌 80 以上的人，可加範圍、男／女、家族名，例如「查容貌 70 到 89 女 慕容」。手記隨存檔匯出。"],
    ["分布圖", "在輔佐官輸入「分布圖」或點指令區的「分布圖」，選年齡、容貌、體能、學識、男女、功名其中一種，會畫出長條分布圖：年齡分十歲一級（八十歲以上合為一級），容貌、體能、學識分十分一級（二十以下合為一級），長條綠色是男、紅色是女，上方列出人數、平均、中位數與最高最低。也可直接輸入「分布 容貌 女」「分布 體能 行伍」「分布 年齡 慕容」，可加 男／女、行伍、家族名、含已故（預設只算在世的人）。學識只算讀過書的人；功名只算十二歲以上；男女依年齡層列出男女人數與男女比。點任一長條，會列出該區間的人，可點名字開名帖。"],
    ["體能", "每個人都有體能（0–100），名帖上和容貌、學識並列，可按「調整」手動設定。第一次查看時依年紀推算：六歲前約 10–25，六到二十歲逐年成長到約 60，二十到三十五歲持平，之後下降；男子 +5，軍職、武職（名位卷宗的軍職、侍衛、將軍等，或職業為軍士、武官）+15，再加上每人固定的 ±12 個人差異。每年「過一年」：六歲前 +2 到 +4；六到二十歲在書院 +3 到 +6、不在書院 +1 到 +3；二十一到三十歲 0 到 +1（行伍 +1 到 +2，十六到三十歲的行伍再 +1）；三十一到四十歲 −1 到 0；四十一到五十歲 −2 到 −1；五十一到六十歲 −3 到 −2；六十歲以上 −4 到 −3；行伍的人下降少 1。分級：90 以上矯健過人、75 身強體健、60 身體康健、45 體質尋常、30 體弱、30 以下弱不禁風。影響：男方受孕係數 ×（0.9 ＋ 體能÷500）；女方胎象不穩機率 ×（1.3 − 體能÷170）；難產機率 −（體能−50）÷500；難產時保大人孩子存活率 25% ＋ 體能÷500，保孩子大人存活率 20% ＋ 體能÷250；同房時男方體能 80 以上好感多 +1、30 以下 −1；五十歲後體能低於 20 每年約 12% 機會壽數減一年，80 以上約 12% 機會增一年；春社、秋社的比試項目依體能或學識決定，體能低於 40 比武藝會失手，神子人選與挑選也參考體能；議親時體能 80 以上或 30 以下的人有專屬劇情；說書人的風月奇聞改看風月（見「風月」）。書院可延請武師（每人每年一次，體能 +5 到 +9）。輔佐官可「查體能 75」。"],
    ["容貌", "新生兒的容貌取父母平均，再加上 −12 到 +12 的偏移（多半落在 ±5 之內），只登記父或母一方時另一半以 57 計；其餘人物首次查看時自動決定，之後可在名帖「完整資料與編輯」裡按「調整」手動設定（0–100）。分六級：90 以上傾國傾城、80–89 姿容出眾、65–79 清秀端麗、50–64 容貌端正、35–49 相貌平平、35 以下其貌不揚。影響議親合適度、選秀位分（85 以上高一級）、晉位成算與後宮初始好感。"]
  ];

  // 家族數值：每項的意義、初始值、升降來源、影響
  const STATS = [
    { k: "家聲", range: "0–100",
      what: "家族的門第與名望，是別家看待你的眼光。顯示的家聲＝基礎家聲（歷年事件累積）＋家風修正（依族中現況即時計算）。在家族志或天下頁點家聲數字，可看逐項計算。",
      init: ["上品世家 70・中品仕宦 50・尋常人家 35・寒微之家 20", "出身為皇室貴族者再 +15"],
      up: ["每年：恩寵每 10 點，家聲 +1", "族中添丁 +1；妃嬪誕下皇嗣，母家再 +2", "娶得門第較高的正妻：每差一級 +3（平妻每級 +2）", "女兒嫁入門第較高的人家：正配 +3、平妻 +2、妾室 +2", "定親：門第較低的一方 +2，相當或較高的一方 +1", "族女入宮或選秀入選 +3；晉位成功 +2", "受主君賞賜母家 +2", "書院功名：秀才 +1・舉人 +3・進士 +6・狀元 +10", "達成目標「族女入宮」+5、「晉至妃位以上」+8、「嗣子娶得門當戶對的正妻」+4", "家風：七十歲以上在世長者每人 +1", "家風：書香世家、名門望族 6–15 歲女子在書院每人 +1"],
      down: ["娶門第較低的正妻：每差一級 −3", "上品、中品之女嫁為妾室：娘家 −3", "納門第較高的女子為妾：夫家 −2", "退親：兩家各 −2", "晉位未成，宮中閒話 −1", "家中已無在世家主 −5", "家風：在世私生子女（父母俱在冊而無婚姻名分）每人 −1", "家風：男子妾室超過五名，每多一名 −1（皇帝除外）", "家風：與異族通婚，雙方家族各 −5，每位通婚族人算一次（皇室貴族和親、皇帝除外）", "家風：書香世家、名門望族 6–15 歲男子未在書院每人 −1"],
      use: ["議親、出嫁、選秀時影響對方是否點頭", "晉位成算：家聲每 25 點約 +10%", "聲勢計算"] },
    { k: "財帛", range: "0–999",
      what: "家族可支用的家產，所有花錢的動作都從這裡出。不足時動作無法進行。",
      init: ["皇室貴族 90・商賈或海商 80・名門 60・書香或將門 45・其他 30"],
      up: ["每年收入：商賈或海商 7・皇室 6・名門 4・書香、將門、地方豪強 3・其他 1", "受主君賞賜母家 +8", "達成目標「家聲達到 40／60／80／95」各 +10、「人丁達到 10／20／40／60」各 +8"],
      down: ["每年開銷：人丁每 12 人 −1（從收入中扣）", "娶正妻聘禮：依女方門第 上品 20・中品 12・尋常 6・寒微 3；平妻 8；納妾 4", "定親後擇吉成婚，依女方門第付聘禮", "主君賞賜妃嬪：珠釵 3・綾羅 5・珍玩 10；賞賜母家 8", "書院：入學束脩 2，在學每年每人 1"],
      use: ["財帛低於 15，天下看點會提醒家道中落", "聲勢計算（÷2）"] },
    { k: "恩寵", range: "依後宮而定",
      what: "族中女子在後宮的位分加總，代表與皇家的親疏。不另外儲存，隨位分即時計算。",
      init: ["依現有妃嬪位分換算：皇后 20・皇貴妃 15・貴妃 12・妃 9・嬪 6・貴人 4・美人 3・常在 2・答應 1・官女子 0"],
      up: ["族女入宮、選秀入選、晉位成功"],
      down: ["妃嬪辭世或卸任"],
      use: ["每年轉為家聲（每 10 點 +1）", "聲勢計算（×2）"] },
    { k: "人丁", range: "在世族人數",
      what: "同一家族在世的人數，含嫡庶旁系，不含嫁入的外姓妻妾。",
      init: ["依存檔中的族人計算"],
      up: ["出生（自然生育或後宮臨盆，孩子歸父親家族）"],
      down: ["辭世"],
      use: ["每 12 人每年多一份開銷", "目標「人丁達到 10／20／40／60」", "聲勢計算"] }
  ];
  function statsHtml() {
    const li = L => `<ul>${L.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return STATS.filter(s => hit(s.k, s.what, ...s.init, ...s.up, ...s.down, ...s.use)).map(s => `<div class="c-stat">
        <h3>${s.k}<span>${s.range}</span></h3><p>${s.what}</p>
        <div class="c-sgrid"><div><h4>初始</h4>${li(s.init)}</div><div><h4>增加</h4>${li(s.up)}</div><div><h4>減少</h4>${li(s.down)}</div><div><h4>影響</h4>${li(s.use)}</div></div></div>`).join("")
      + (hit("聲勢") ? `<div class="c-stat"><h3>聲勢<span>綜合排名</span></h3><p>聲勢 ＝ 家聲 ＋ 財帛 ÷ 2 ＋ 恩寵 × 2 ＋ 人丁。天下聲勢榜依此排序，年報會列出升降最多的家族。</p></div>` : "")
      + (hit("目標") ? `<div class="c-stat"><h3>家族目標<span>年末結算</span></h3><p>每家同時顯示最多四個目標：家聲門檻（40、60、80、95）、族女入宮、族女晉至妃位以上（周氏宗室除外）、為嗣子娶得門當戶對的正妻、人丁門檻（10、20、40、60）。開局已達成的不會重複獎勵。</p></div>` : "");
  }

  function hit(...texts) { return !q || texts.some(t => String(t || "").includes(q)); }

  function render() {
    const el = document.getElementById("codexView"); if (!el) return;
    const SB = window.ZONGZU_STORYBOOK || null;
    const fams = state.families.slice();
    const L = living();
    const regions = state.regions || [];
    const terr = state.territoryOptions || [];
    const famsIn = rid => fams.filter(f => f.regionId === rid);
    const origins = state.originOptions || [];
    const stands = (typeof DEFAULT_STANDINGS !== "undefined" ? DEFAULT_STANDINGS : ["上品世家", "中品仕宦", "尋常人家", "寒微之家"]);
    const cats = [];
    (state.positions || []).forEach(p => { if (!cats.includes(p.category)) cats.push(p.category); });
    const posHolders = id => state.persons.filter(p => !p.deceased && (p.appointments || []).some(a => a.positionId === id && !a.endYear));

    const sec = (id, title, body) => body ? `<section class="c-sec" id="c-${id}"><h2>${title}</h2>${body}</section>` : "";

    const world = `<div class="c-lead">
      <p>國號<b>大周</b>，紀年用<b>星曆</b>，現為星曆 <b>${state.gameYear}</b> 年。天下分 ${regions.length} 個區域、${terr.length} 處據點；族譜收錄 ${fams.length} 個家族、${state.persons.length} 位人物（在世 ${L.length} 位），名位卷宗登錄 ${(state.positions || []).length} 個職位。</p></div>`;

    const regionHtml = regions.filter(r => hit(r.name, r.desc, ...terr.filter(t => t.regionId === r.id).map(terrName), ...famsIn(r.id).map(famLabel))).map(r => {
      const ts = terr.filter(t => t.regionId === r.id).map(terrName);
      const fs = famsIn(r.id);
      return `<div class="c-item"><h3>${esc(r.name)}</h3><p>${esc(r.desc || "")}</p>
        ${ts.length ? `<div class="c-meta"><span>據點</span>${ts.map(esc).join("、")}</div>` : ""}
        ${fs.length ? `<div class="c-meta"><span>家族</span>${fs.map(f => `<button data-c-fam="${f.id}">${esc(famLabel(f))}</button>`).join("、")}</div>` : ""}</div>`;
    }).join("");

    const standHtml = stands.filter(s => hit(s)).map(s => `<div class="c-row"><b>${esc(s)}</b><span>${count(fams, f => f.standing === s)} 家</span></div>`).join("");
    const originHtml = origins.filter(o => hit(o, ...fams.filter(f => f.origin === o).map(famLabel))).map(o => { const fs = fams.filter(f => f.origin === o);
      return `<div class="c-row"><b>${esc(o)}</b><span>${fs.length} 家${fs.length ? "：" + fs.slice(0, 8).map(f => esc(famLabel(f))).join("、") + (fs.length > 8 ? "…" : "") : ""}</span></div>`; }).join("");

    const G = window.zongzuGame || {};
    const famList = fams.filter(f => hit(f.name, famLabel(f), f.notes, f.origin, f.standing, f.territory))
      .filter(f => (!fq || famLabel(f).includes(fq) || f.name.includes(fq) || state.persons.some(p => p.familyId === f.id && (p.name || "").includes(fq)))
        && (!fStand || f.standing === fStand) && (!fReg || f.regionId === fReg))
      .sort(window.zongzuStrokeSort || ((a, b) => a.id - b.id));
    const famTools = `<div class="c-ftools">
        <input id="cfFilter" type="search" placeholder="找家族：輸入姓氏、家族名或族人姓名" value="${esc(fq)}" autocomplete="off">
        <select id="cfStand"><option value="">全部門第</option>${stands.map(s => `<option${s === fStand ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
        <select id="cfReg"><option value="">全部區域</option>${regions.map(r => `<option value="${esc(r.id)}"${r.id === fReg ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select>
        <span class="hint">共 ${famList.length} 家・點一列展開</span></div>`;
    const famHtml = famTools + famList.map(f => {
        const open = openFams.has(f.id) || editFam === f.id || famList.length === 1;
        if (!open) {
          const alive = state.persons.filter(p => p.familyId === f.id && !p.deceased), st = G.stats ? G.stats(f) : null, head = G.headOf ? G.headOf(f) : null;
          return `<button class="c-frow" data-c-open="${f.id}"><b>${esc(famLabel(f))}</b><span>${esc(f.standing || "")}</span><span>家聲 ${G.pres ? G.pres(f) : st ? st.prestige : "—"}</span><span>${alive.length} 人</span><span class="c-fh">${head ? esc(head.name) : "家主未定"}</span><i>＋</i></button>`;
        }
        return famCard(f);
      }).join("") || `<p class="hint">找不到符合條件的家族。</p>`;
    function famCard(f) {
        const ms = state.persons.filter(p => p.familyId === f.id), alive = ms.filter(p => !p.deceased), reg = regions.find(r => r.id === f.regionId);
        const men = count(alive, p => p.gender === "男"), women = count(alive, p => p.gender === "女"), other = alive.length - men - women;
        const st = G.stats ? G.stats(f) : null, head = G.headOf ? G.headOf(f) : null;
        const editing = editFam === f.id;
        return `<div class="c-item c-fam"><h3><button data-c-fam="${f.id}">${esc(famLabel(f))}</button></h3>
          <div class="c-tags">${[f.standing, f.origin, reg && reg.name, f.territory].filter(Boolean).map(esc).join("・")}${f.foreign ? `・<b class="c-foreign">異族：${esc(f.foreign)}</b>` : ""}${f.genPoem ? `・字輩：${esc(f.genPoem)}` : ""}</div>
          ${editing ? `<div class="c-form">
              <label>基礎家聲（不含家風修正）<input type="number" id="cfPres" min="0" max="100" value="${st ? st.prestige : 0}"></label>
              <label>財帛<input type="number" id="cfWealth" min="0" max="999" value="${st ? st.wealth : 0}"></label>
              <label class="c-wide">異族<select id="cfForeign">${FOREIGN.map(o => `<option${(f.foreign || "無") === o ? " selected" : ""}>${o}</option>`).join("")}</select></label>
              <label class="c-wide">字輩（依輩份順序，例如「秀世君承」；新生兒按父親的下一輩取字）<input type="text" id="cfPoem" value="${esc(f.genPoem || "")}" placeholder="留空則沿用兄姊共用的輩字"></label>
              <label class="c-wide">家主<select id="cfHead"><option value="">（不指定）</option>${alive.filter(p => (p.birthYear == null || state.gameYear - p.birthYear >= 15)).sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999)).map(p => `<option value="${p.id}"${head && head.id === p.id ? " selected" : ""}>${esc(p.name)}（${p.birthYear != null ? state.gameYear - p.birthYear + "歲" : "年歲不詳"}・${esc(p.gender || "")}）</option>`).join("")}</select></label>
              <p class="hint c-wide">恩寵由族女在後宮的位分自動計算，人丁由在世族人自動計算，這兩項不能直接改。更換家主時，原家主改為「長老」。</p>
              <div class="c-wide g-kinds"><button data-c-save="${f.id}">儲存</button><button data-c-cancel="1">取消</button></div>
            </div>` : `<div class="c-statrow">
              <div><span>家聲</span><b><button class="c-presbtn" data-c-calc="${f.id}">${G.pres ? G.pres(f) : st ? st.prestige : "—"}</button></b><small>${calcFams.has(f.id) ? "點數字收起" : "點數字看計算"}</small></div>
              <div><span>財帛</span><b>${st ? st.wealth : "—"}</b></div>
              <div><span>恩寵</span><b>${G.favor ? G.favor(f) : "—"}</b></div>
              <div><span>人丁</span><b>${alive.length}</b><small>男 ${men}・女 ${women}${other ? `・未載 ${other}` : ""}</small></div>
              <div class="c-head"><span>家主</span><b>${head ? `<button data-c-p="${head.id}">${esc(head.name)}</button>` : "未定"}</b>${ms.length > alive.length ? `<small>已故 ${ms.length - alive.length} 人</small>` : ""}</div>
            </div>`}
          ${!editing && calcFams.has(f.id) && G.presHtml ? G.presHtml(f) : ""}
          ${f.notes ? `<p>${esc(f.notes)}</p>` : ""}${editing ? "" : `<div class="c-acts"><button data-c-edit="${f.id}">修改</button><button data-c-close="${f.id}">收起</button></div>`}</div>`; }

    const N = window.zongzuNaming || {};
    const poolBlock = (g, key) => { const L = N.poolOf ? N.poolOf(g) : []; const own = !!(state.namePool && state.namePool[key]);
      return `<div class="c-pool"><h3>${g === "男" ? "男子" : "女子"}用字<span>${L.length} 字${own ? "・已自訂" : "・內建"}</span></h3>
        ${poolEdit ? `<textarea id="cPool_${key}" rows="5">${esc(L.join(""))}</textarea>` : `<p class="c-chars">${L.map(esc).join(" ")}</p>`}</div>`; };
    const poolHtml = (hit("字庫", "命名", "名字") || !q) ? `<p class="hint">新生兒與快速建立的族人，名字從這裡挑字；有字輩時，輩字之外的那一個字從這裡挑。同一家族不會重名。</p>
      ${poolBlock("男", "male")}${poolBlock("女", "female")}
      <div class="c-acts">${poolEdit ? `<button data-c-poolsave="1">儲存字庫</button><button data-c-poolreset="1">恢復內建字庫</button><button data-c-poolcancel="1">取消</button>` : `<button data-c-pooledit="1">修改字庫</button>`}</div>
      ${poolEdit ? `<p class="hint">直接增刪文字即可，標點、空白、英數會自動略過，重複的字只算一次。每套至少要 5 個字。</p>` : ""}` : "";

    const posHtml = cats.map(c => {
      const ps = (state.positions || []).filter(p => p.category === c && hit(c, p.system, p.position, p.rank, p.note));
      if (!ps.length) return "";
      const systems = []; ps.forEach(p => { if (!systems.includes(p.system || "")) systems.push(p.system || ""); });
      return `<details class="c-det"${q ? " open" : ""}><summary>${esc(c)}<span>${ps.length} 個職位</span></summary>
        ${systems.map(s => `${s && s !== c ? `<div class="c-sys">${esc(s)}</div>` : ""}${ps.filter(p => (p.system || "") === s).sort((a, b) => (a.sortKey ?? a.id) - (b.sortKey ?? b.id)).map(p => { const h = posHolders(p.id);
          return `<div class="c-pos"><div><b>${esc(p.position)}</b>${p.rank ? `<span class="c-rank">${esc(p.rank)}</span>` : ""}${p.quota ? `<span class="c-rank">定員 ${p.quota}</span>` : ""}</div>
            ${p.note ? `<p>${esc(p.note)}</p>` : ""}${h.length ? `<div class="c-meta"><span>現任</span>${h.map(x => `<button data-c-p="${x.id}">${esc(x.name)}</button>`).join("、")}</div>` : ""}</div>`; }).join("")}`).join("")}
      </details>`;
    }).join("");

    const optList = (title, arr, key) => { const items = (arr || []).filter(x => hit(x)); return items.length ? `<div class="c-col"><h3>${title}</h3>${items.map(x => `<div class="c-row"><b>${esc(x)}</b><span>${count(L, p => p[key] === x)} 人</span></div>`).join("")}</div>` : ""; };
    const peopleHtml = `<div class="c-cols">${optList("身分", state.roleOptions, "role")}${optList("職業", state.occOptions, "occupation")}${optList("住所", state.resOptions, "residence")}</div>`;

    const spouseHtml = SPOUSE.filter(s => hit(...s)).map(s => `<div class="c-row"><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");
    const ruleHtml = RULES.filter(r => hit(...r)).map(r => `<div class="c-rule"><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join("");

    const parts = [
      ["world", "世界", q ? "" : world],
      ["regions", "天下區域", regionHtml],
      ["standing", "門第與出身", (standHtml || originHtml) ? `<div class="c-cols"><div class="c-col"><h3>門第</h3>${standHtml}</div><div class="c-col"><h3>出身</h3>${originHtml}</div></div>` : ""],
      ["families", "家族志", famHtml],
      ["positions", "名位制度", posHtml],
      ["people", "身分、職業、住所", peopleHtml.replace(/<div class="c-cols"><\/div>/, "")],
      ["stats", "家族數值", statsHtml()],
      ["marriage", "婚姻名分", spouseHtml],
      ["names", "命名字庫", poolHtml],
      ["rules", "遊戲規則", ruleHtml],
      ["story", "劇情總表", SB ? `<p class="hint">遊戲裡所有會跳出來讓你選的劇情：觸發條件、開場、每個選項，以及選了之後好感、合適度、家聲、財帛怎麼變。</p><div class="sb">${SB.html}</div>` : ""]
    ].filter(p => p[2]);

    el.innerHTML = `
      <div class="g-kicker">背景設定</div>
      <h1 class="g-h1">大周設定集</h1>
      <div class="c-tools"><input id="cSearch" placeholder="搜尋設定：例如 江南、貴妃、商賈" value="${esc(q)}" autocomplete="off"></div>
      <nav class="c-toc" id="cToc"><div class="c-toch">索引</div><ol>${parts.map((p, i) => `<li><button data-c-go="${p[0]}"><i>${String(i + 1).padStart(2, "0")}</i>${p[1]}</button>${p[0] === "story" && SB ? `<ol class="c-tocsub">${SB.nav.map(([id, t]) => `<li><button data-c-go="sb-${id}">${esc(t)}</button></li>`).join("")}</ol>` : ""}</li>`).join("")}</ol></nav>
      <button class="c-tocfab" id="cTocFab" hidden>索引</button>
      ${parts.map(p => sec(p[0], p[1], p[2])).join("") || `<p class="hint">找不到「${esc(q)}」相關的設定。</p>`}
      <p class="hint c-foot">這裡只供查閱。要新增出身、據點、身分、職業、住所，請到「更多 › ＋ 新增 › 選項管理」；職位請到名位卷宗。</p>`;
    // 劇情總表的搜尋：只留下含關鍵字的條目
    if (q) { el.querySelectorAll(".sb .ent, .sb tbody tr").forEach(x => { x.hidden = !x.textContent.includes(q); });
      el.querySelectorAll(".sb h3.stg").forEach(x => { x.hidden = true; });
      el.querySelectorAll(".sb-sec").forEach(x => { x.hidden = !x.querySelector(".ent:not([hidden]), tbody tr:not([hidden])"); });
      const st = document.getElementById("c-story"); if (st && !st.querySelector(".sb-sec:not([hidden])")) st.hidden = true; }
    const s = document.getElementById("cSearch");
    if (q && editFam == null && document.activeElement && document.activeElement.id !== "cfFilter") { s.focus(); s.setSelectionRange(q.length, q.length); }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "codex") render(); });
    // 捲過索引之後，右下角出現「索引」按鈕可跳回
    window.addEventListener("scroll", () => { const t = document.getElementById("cToc"), b = document.getElementById("cTocFab"); if (!t || !b) return; b.hidden = t.getBoundingClientRect().bottom > 0; }, { passive: true });
    const v = document.getElementById("codexView");
    v.addEventListener("input", e => {
      if (e.target.id === "cSearch") { q = e.target.value.trim(); render(); }
      if (e.target.id === "cfFilter") { fq = e.target.value.trim(); render(); const i = document.getElementById("cfFilter"); i.focus(); i.setSelectionRange(fq.length, fq.length); }
    });
    v.addEventListener("change", e => {
      if (e.target.id === "cfStand") { fStand = e.target.value; render(); }
      if (e.target.id === "cfReg") { fReg = e.target.value; render(); }
    });
    v.addEventListener("click", e => {
      const go = e.target.closest("[data-c-go]");
      if (go) { const t = document.getElementById("c-" + go.dataset.cGo); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (e.target.closest("#cTocFab")) { const t = document.getElementById("cToc"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      const f = e.target.closest("[data-c-fam]");
      if (f) { const id = Number(f.dataset.cFam), ms = state.persons.filter(p => p.familyId === id); const h = ms.find(p => (p.role || "").indexOf("家主") === 0 && !p.deceased) || ms[0]; if (h && window.zongzuCenter) window.zongzuCenter(h.id); return; }
      const op = e.target.closest("[data-c-open]"); if (op) { openFams.add(Number(op.dataset.cOpen)); render(); return; }
      const cl = e.target.closest("[data-c-close]"); if (cl) { openFams.delete(Number(cl.dataset.cClose)); render(); return; }
      const cc = e.target.closest("[data-c-calc]"); if (cc) { const id = Number(cc.dataset.cCalc); calcFams.has(id) ? calcFams.delete(id) : calcFams.add(id); render(); return; }
      if (e.target.closest("[data-c-pooledit]")) { poolEdit = true; render(); return; }
      if (e.target.closest("[data-c-poolcancel]")) { poolEdit = false; render(); return; }
      if (e.target.closest("[data-c-poolreset]")) { state.namePool = null; saveState(); poolEdit = false; render(); say("已恢復內建字庫。"); return; }
      if (e.target.closest("[data-c-poolsave]")) {
        const u = N2 => (window.zongzuNaming.uniq(document.getElementById("cPool_" + N2).value));
        const m = u("male"), w = u("female");
        if (m.length < 5 || w.length < 5) return say("男女字庫各至少要 5 個字。");
        const B = window.zongzuNaming, same = (L, D) => L.join("") === D.join("");
        state.namePool = { male: same(m, B.MALE) ? "" : m.join(""), female: same(w, B.FEMALE) ? "" : w.join("") };
        saveState(); poolEdit = false; render(); say(`字庫已更新：男子 ${m.length} 字、女子 ${w.length} 字。`); return;
      }
      const ed = e.target.closest("[data-c-edit]"); if (ed) { editFam = Number(ed.dataset.cEdit); render(); return; }
      const sv = e.target.closest("[data-c-save]"); if (sv) return saveFam(Number(sv.dataset.cSave));
      if (e.target.closest("[data-c-cancel]")) { editFam = null; render(); return; }
      const p = e.target.closest("[data-c-p]");
      if (p && window.zongzuSelect) window.zongzuSelect(Number(p.dataset.cP));
    });
  });
})();
