// festival.js
// 節令：元宵、七夕、中秋、除夕。跟著後宮的逐日日曆走，日子過到節日當天就開演。
// 每個節日演兩段短劇，人物從存檔裡挑；你在關鍵處選走向，結果寫進年史與人物手記。
// 節日裡結下的緣分（燈下相識、遞帕、私會）記在 state.festival.threads，之後的節日會接著演。
// 進度存在主存檔（state.festival），隨匯出一起帶走。

(function () {
  const FEST = [
    { key: "lantern", day: 14, name: "元宵", date: "正月十五" },
    { key: "qixi", day: 186, name: "七夕", date: "七月初七" },
    { key: "moon", day: 224, name: "中秋", date: "八月十五" },
    { key: "eve", day: 359, name: "除夕", date: "臘月三十" }
  ];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p.birthYear == null ? null : Y() - p.birthYear;
  const G = () => window.zongzuGame || {};
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const famLabel = f => { if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const famOf = p => famLabel(F(p && p.familyId));
  const STAND = ["上品世家", "中品仕宦", "尋常人家", "寒微之家"];
  const standIdx = f => { const i = STAND.indexOf(f && f.standing); return i < 0 ? 2 : i; };
  const alive = p => p && !p.deceased;
  const living = () => state.persons.filter(alive);
  const rels = p => (p.spouseRelations || []).filter(r => !r.endYear && r.matchStage !== "已離異");
  const spouses = p => rels(p).filter(r => r.type !== "訂婚" && r.matchStage !== "婚期籌備" && alive(P(r.id)));
  const married = p => spouses(p).length > 0;
  const betrothedTo = p => { const r = rels(p).find(r => r.type === "訂婚" || r.matchStage === "婚期籌備"); return r ? P(r.id) : null; };
  const free = p => !married(p) && !betrothedTo(p);
  const kin = (a, b) => a.id === b.id || (a.parentIds || []).includes(b.id) || (b.parentIds || []).includes(a.id) || (a.parentIds || []).some(x => (b.parentIds || []).includes(x));
  const isConsort = p => G().consortRank ? G().consortRank(p) < 99 : false;
  const he = p => p.gender === "女" ? "她" : "他";
  const lastChar = p => (p.name || "").slice(-1);
  const mother = p => (p.parentIds || []).map(P).find(x => x && x.gender === "女" && alive(x)) || null;
  const father = p => (p.parentIds || []).map(P).find(x => x && x.gender === "男" && alive(x)) || null;
  const elderOf = p => mother(p) || father(p) || (G().headOf ? G().headOf(F(p.familyId)) : null);
  const isConc = t => ["妾", "側室", "平妻"].includes(t);
  const isWife = t => ["婚配", "正妻", "正室", "繼室"].includes(t);
  const emperorP = () => (G().emperor ? G().emperor() : null);
  const place = f => f ? (f.territory || "") : "";

  // ---------- 進度 ----------
  function S() {
    if (!state.festival || typeof state.festival !== "object") state.festival = { played: {}, threads: [], log: [] };
    const s = state.festival; s.played = s.played || {}; s.threads = s.threads || []; s.log = s.log || [];
    return s;
  }
  const played = (key, y) => (S().played[y ?? Y()] || []).includes(key);
  const markPlayed = key => { const s = S(), y = Y(); (s.played[y] = s.played[y] || []).push(key); };
  const festOn = day => FEST.find(f => f.day === day) || null;
  // 今天（後宮日曆）是不是還沒演的節日
  function pendingToday() {
    const h = state.harem; if (!h || h.year !== Y()) return null;
    const f = festOn(h.day); return f && !played(f.key) ? f : null;
  }
  function nextFest(day) {
    const f = FEST.find(x => x.day >= day && !played(x.key)) || null;
    return f ? { f, days: f.day - day } : null;
  }

  // ---------- 記錄 ----------
  function diary(p, text) { if (!p) return; (p.diary = p.diary || []).push({ year: Y(), text }); }
  function chron(text, a, b) { try { recordChronicle({ year: Y(), kind: "event", eventKind: "festival", decision: text, actors: { person1Id: a ? a.id : null, person2Id: b ? b.id : null } }); } catch (e) {} }
  function thread(a, b) { return S().threads.find(t => (t.a === a.id && t.b === b.id) || (t.a === b.id && t.b === a.id)); }
  function setThread(man, woman, stage, note) {
    let t = thread(man, woman);
    if (!t) { t = { a: man.id, b: woman.id, since: Y(), stage, hist: [] }; S().threads.push(t); }
    t.stage = stage; t.hist.push([Y(), note || stage]);
    return t;
  }
  function favBump(w, d) { try { if (window.zongzuHarem) window.zongzuHarem.bumpFav(w, d); } catch (e) {} }

  // ---------- 選角工具 ----------
  const used = new Set();
  const avail = p => alive(p) && !used.has(p.id);
  const use = (...ps) => ps.forEach(p => p && used.add(p.id));
  function youthPair() {
    const men = shuffle(living().filter(p => avail(p) && F(p.familyId) && p.gender === "男" && (age(p) ?? 0) >= 15 && (age(p) ?? 99) <= 26 && free(p) && !isConsort(p) && p !== emperorP()));
    const women = shuffle(living().filter(p => avail(p) && F(p.familyId) && p.role !== "附庸" && p.gender === "女" && (age(p) ?? 0) >= 14 && (age(p) ?? 99) <= 23 && free(p) && !isConsort(p)));
    let best = null, bestScore = -99;
    men.slice(0, 30).forEach(m => women.slice(0, 30).forEach(w => {
      if (m.familyId === w.familyId || kin(m, w) || thread(m, w)) return;
      const sc = 5 - Math.abs(standIdx(F(m.familyId)) - standIdx(F(w.familyId))) * 2 - Math.abs((age(m) - age(w)) - 2) * 0.5 + Math.random() * 2;
      if (sc > bestScore) { bestScore = sc; best = [m, w]; }
    }));
    return best;
  }
  function liveThreads(stages) {
    return shuffle(S().threads.filter(t => stages.includes(t.stage) && avail(P(t.a)) && avail(P(t.b))));
  }

  // ============================================================
  // 劇本：每段回傳 { title, body:[段落], choices:[{label, hint, run() → [段落]}] }
  // ============================================================

  // ---------- 元宵 ----------
  function lanternReunion() {
    // 去年燈下相識、至今仍未婚的兩人，今年燈市再遇
    const t = liveThreads(["met", "glimpse", "token", "buried"]).find(t => free(P(t.a)) && free(P(t.b)));
    if (!t) return null;
    const m = P(t.a), w = P(t.b); use(m, w);
    const yrs = Y() - t.since;
    return {
      title: "燈市重逢", cast: [m, w],
      body: [
        `又是一年燈市。${w.name}跟著${famOf(w)}的女眷走到河邊，遠遠就看見那座畫著鵲橋的走馬燈——${yrs > 1 ? `${yrs}年前` : "去年"}，她就是在這座燈下遇見${m.name}的。`,
        `燈還是那盞燈，轉到鵲橋那一面時，燈影那頭站著的人，也還是他。${m.name}比${yrs > 1 ? "當年" : "去年"}高了些，手裡提著一盞兔子燈，像是特意在等什麼人。`
      ],
      choices: [
        { label: "上前說話", hint: "讓兩人的緣分再進一步", run() {
          setThread(m, w, "met", "燈市重逢");
          diary(w, `元宵燈市與${m.name}重逢，他說每年都會來這座燈下。`); diary(m, `元宵又在鵲橋燈下等到${w.name}。`);
          chron(`元宵燈市，${m.name}與${w.name}在舊地重逢`, m, w);
          return [`${m.name}把兔子燈遞過去，說這盞燈他等了一年才送得出手。${w.name}沒有接，也沒有走，只問他：「你怎知我今年會來？」`, `「不知道，」他說，「所以每年都來。」嬤嬤找來時，那盞兔子燈到底還是到了${w.name}手裡。`];
        } },
        { label: "遠遠望一眼就走", hint: "心裡記著，嘴上不說", run() {
          setThread(m, w, "buried", "燈市遙望");
          diary(w, `元宵燈市又看見${m.name}，沒有上前。`);
          return [`${w.name}在人群裡停了一停，終究沒有走過去。她轉身時，聽見身後有人喚了一聲，像是她的名字，又像不是。`, `回府的路上，她一句話也沒說，只把袖子裡那方舊帕子攥得很緊。`];
        } },
        { label: "讓別家公子先一步搭話", hint: "橫生枝節", run() {
          const rivals = living().filter(p => avail(p) && p.gender === "男" && free(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 30 && p.familyId !== w.familyId && !kin(p, w) && p !== emperorP());
          const r = pick(rivals);
          if (!r) { setThread(m, w, "met", "燈市重逢"); return [`正要開口，一陣人潮湧來，把兩人擠到了一處。${m.name}護著她退到橋邊，反倒說上了話。`]; }
          use(r); setThread(r, w, "glimpse", "燈市搭話");
          diary(m, `元宵燈市，眼看著${famOf(r)}的${r.name}先一步與${w.name}搭上了話。`);
          chron(`元宵燈市，${r.name}與${w.name}搭話，${m.name}在旁看著`, r, w);
          return [`${m.name}還沒走近，${famOf(r)}的${r.name}已搶先一步，指著燈上的謎面向${w.name}請教。${w.name}礙於禮數，只得應了兩句。`, `等她再抬頭，燈影那頭已經沒有人了。地上留著一盞兔子燈，燈芯還亮著。`];
        } }
      ]
    };
  }
  function lanternLost() {
    // 曾在節日裡結緣、如今一方已另嫁另娶
    const t = liveThreads(["met", "token", "glimpse", "buried", "tryst"]).find(t => { const m = P(t.a), w = P(t.b); return (married(m) || married(w)) && !spouses(m).some(r => r.id === w.id); });
    if (!t) return null;
    const m = P(t.a), w = P(t.b); use(m, w);
    const wHus = spouses(w).map(r => P(r.id))[0], mWife = spouses(m).map(r => P(r.id))[0];
    return {
      title: "物是人非", cast: [m, w],
      body: [
        wHus ? `燈市上，${m.name}在鵲橋燈前看見了${w.name}。她已梳起婦人髻，身旁是${famOf(wHus)}的${wHus.name}，正替她擋著擠過來的人潮。` : `燈市上，${w.name}在鵲橋燈前看見了${m.name}。他身旁跟著新婦${mWife ? mWife.name : ""}，兩人正在猜一盞燈上的謎。`,
        `當年燈下的事，像是很久以前，又像是昨天。`
      ],
      choices: [
        { label: "遠遠看一眼", hint: "放下", run() {
          t.stage = "ended"; t.hist.push([Y(), "物是人非"]);
          diary(wHus ? m : w, `元宵燈市遠遠看見${wHus ? w.name : m.name}，${wHus ? "她已嫁作人婦" : "他已娶妻"}。`);
          return [`看了一眼，就夠了。燈影一轉，人潮湧過，再找也找不到了。`];
        } },
        { label: "上前問一聲好", hint: "以禮相見", run() {
          t.stage = "ended"; t.hist.push([Y(), "燈下問好"]);
          diary(m, `元宵燈市與${w.name}以禮相見，互道了一聲安好。`); diary(w, `元宵燈市與${m.name}以禮相見。`);
          chron(`元宵燈市，${m.name}與${w.name}以禮相見`, m, w);
          return [`${wHus ? m.name : w.name}走上前，規規矩矩行了個禮，問了一聲安好。對方也回了禮。`, `${wHus ? wHus.name : (mWife ? mWife.name : "旁人")}在一旁看著，什麼也沒問。回府之後，卻多看了${wHus ? w.name : m.name}好幾眼。`];
        } },
        { label: "讓舊情在心裡翻湧", hint: "埋下心結", run() {
          t.stage = "longing"; t.hist.push([Y(), "舊情難忘"]);
          diary(wHus ? m : w, `元宵燈市又見${wHus ? w.name : m.name}。這些年以為忘了，原來沒有。`);
          chron(`元宵燈市，${wHus ? m.name : w.name}重見舊人，舊情難忘`, m, w);
          return [`${wHus ? m.name : w.name}站在原地，直到那盞鵲橋燈燒盡了蠟燭，才被家人拉回府去。`, `這一夜之後，${wHus ? m.name : w.name}常常一個人出神。家裡人問起，只說是燈市上吹了風。`];
        } }
      ]
    };
  }
  function lanternMeet() {
    const pair = youthPair(); if (!pair) return null;
    const [m, w] = pair; use(m, w);
    const opens = [
      [`正月十五，燈市從大街一路燒到河邊。${w.name}隨${famOf(w)}的女眷出門看燈，在一座走馬燈前停了腳步——燈上畫的是牛郎織女，轉到鵲橋那一面時，燈影那頭也有人正看著。`, `是${m.name}，${famOf(m)}的${m.degree ? m.degree : "公子"}。`],
      [`猜燈謎的攤子前擠滿了人。一盞蓮花燈下懸著一條謎面，${w.name}低聲念了出來，還沒想出謎底，身旁已有人笑著答了。`, `她轉頭，看見${famOf(m)}的${m.name}拱手致歉，說是唐突了。`],
      [`人潮推擠間，${w.name}的帕子被風捲走，落在橋下一個少年腳邊。`, `${m.name}拾起來，追了半條街才把帕子還到她手上。兩人站在花燈底下，一時都不知該說什麼。`]
    ];
    return {
      title: "燈下", cast: [m, w], body: pick(opens),
      choices: [
        { label: "讓他們多說幾句話", hint: "結下一段緣", run() {
          setThread(m, w, "met", "元宵燈下相識");
          diary(w, `元宵燈下與${famOf(m)}的${m.name}相識。`); diary(m, `元宵燈下與${famOf(w)}的${w.name}相識。`);
          chron(`元宵燈下，${m.name}與${w.name}相識`, m, w);
          return [`兩人沿著河岸走了一小段。${m.name}說起${famOf(m)}${place(F(m.familyId)) ? "在" + place(F(m.familyId)) : ""}的舊事，${w.name}說起家中姐妹。`, `直到${famOf(w)}的嬤嬤找來，${w.name}才匆匆告辭。走出幾步，又回頭看了一眼。`];
        } },
        { label: "被家人匆匆喚走", hint: "只有一方記得", run() {
          setThread(m, w, "glimpse", "元宵一瞥");
          diary(m, `元宵燈市見到一位姑娘，只知是${famOf(w)}的人。`);
          return [`話還沒說上兩句，${w.name}的家人已在人群那頭喚她。她低頭福了一福便走了。`, `${m.name}在原地站了很久，只記住了她袖口繡的那枝梅。`];
        } },
        { label: "錯身而過", hint: "什麼也沒發生", run() {
          return [`燈影一晃，人潮湧過，兩人就這樣錯開了。這一夜，誰也沒再想起誰。`];
        } }
      ]
    };
  }
  function lanternChild() {
    const kids = shuffle(living().filter(p => avail(p) && F(p.familyId) && (age(p) ?? 99) >= 5 && (age(p) ?? 0) <= 11));
    const c = kids[0]; if (!c) return null;
    const el = elderOf(c); use(c, el);
    const f = F(c.familyId);
    return {
      title: "走失", cast: [c, el].filter(Boolean),
      body: [`${famLabel(f)}一家出門看燈。${c.name}${age(c)}歲，看見賣糖人的攤子就鬆了手，一轉眼便不見了。`, `${el ? el.name : "家裡人"}回頭時只剩滿街燈火，${famLabel(f)}上下急得分頭去找。`],
      choices: [
        { label: `讓${el ? el.name : "長輩"}親自找到${he(c)}`, hint: "", run() {
          if (el) { diary(el, `元宵燈市，${c.name}走失，親自在城隍廟前找回。`); }
          diary(c, `元宵燈市走失，是${el ? el.name : "家裡人"}找到的。`);
          return [`${el ? el.name : "長輩"}在城隍廟前的石獅子旁找到了${he(c)}。${c.name}手裡捏著半個糖人，哭得滿臉花，一見人就撲了過來。`, `回府的路上，${el ? el.name : "長輩"}一直沒放開${he(c)}的手。`];
        } },
        { label: `讓${he(c)}自己找回來，還贏了一盞燈`, hint: "", run() {
          diary(c, `元宵燈市走失，自己猜中燈謎贏了一盞燈，提著燈找回家人。`);
          chron(`元宵燈市，${famLabel(f)}的${c.name}走失又自己找回`, c);
          return [`半個時辰後，${c.name}自己提著一盞鯉魚燈回來了。問${he(c)}燈哪來的，${he(c)}說是猜中了燈謎，攤主送的。`, `謎面是什麼，${he(c)}說忘了。${famLabel(f)}的大人們面面相覷，又好氣又好笑。`];
        } },
        { label: "讓別家的人送回來", hint: "兩家因此結識", run() {
          const o = shuffle(living().filter(p => avail(p) && p.familyId !== c.familyId && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 40))[0];
          if (!o) return [`一位賣燈的老漢把${he(c)}送到了${famLabel(f)}門口，連賞錢也不肯收。`];
          use(o); diary(o, `元宵燈市拾到${famLabel(f)}走失的${c.name}，送了回去。`); diary(c, `元宵燈市走失，是${famOf(o)}的${o.name}送回來的。`);
          chron(`元宵燈市，${o.name}送回${famLabel(f)}走失的${c.name}`, o, c);
          return [`${famOf(o)}的${o.name}牽著${c.name}找到了${famLabel(f)}的人。${c.name}一路上把家裡的事全說了，連誰家的狗叫什麼名字都沒落下。`, `第二天，${famLabel(f)}備了一份謝禮送到${famOf(o)}府上。`];
        } }
      ]
    };
  }

  // ---------- 七夕 ----------
  function qixiThread() {
    const t = liveThreads(["met", "token", "glimpse", "tryst"]).find(t => free(P(t.a)) && free(P(t.b)));
    if (!t) return null;
    const m = P(t.a), w = P(t.b); use(m, w);
    const tryBetroth = () => {
      const el = elderOf(w), ok = Math.abs(standIdx(F(m.familyId)) - standIdx(F(w.familyId))) <= 1 && (age(m) ?? 0) >= 12 && (age(w) ?? 0) >= 12;
      if (!ok) {
        t.stage = "denied"; t.hist.push([Y(), "門第不合"]);
        diary(w, `七夕求長輩說合與${m.name}的親事，被一口回絕。`); if (el) diary(el, `回絕了${w.name}與${famOf(m)}${m.name}的親事：門第不合。`);
        chron(`${famOf(w)}回絕${w.name}與${m.name}的親事`, m, w);
        return [`${el ? el.name : "家中長輩"}聽完，只說了一句：「${famOf(m)}是${F(m.familyId) && F(m.familyId).standing || "什麼人家"}，我們是${F(w.familyId) && F(w.familyId).standing || "什麼人家"}，這門親結不得。」`, `${w.name}跪了半夜，第二天照常去請安，眼睛是腫的。這件事，府裡再沒有人提起。`];
      }
      [[m, w], [w, m]].forEach(([x, y]) => { x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push({ id: y.id, type: "訂婚", marryYear: null, matchStage: "婚期籌備", betrothalYear: Y() }); });
      t.stage = "betrothed"; t.hist.push([Y(), "定親"]);
      diary(w, `七夕之後，${famOf(w)}與${famOf(m)}換了庚帖，與${m.name}定親。`); diary(m, `與${famOf(w)}的${w.name}定親。`);
      chron(`定親：${m.name} × ${w.name}（緣起節日）`, m, w);
      return [`${el ? el.name : "家中長輩"}聽完，沉默了很久，說：「${famOf(m)}倒也般配。」`, `媒人往返兩回，兩家換了庚帖。訂婚那天，${m.name}託媒人帶來一支竹簪，簪頭刻著一個小小的「${lastChar(w)}」字。`, `（兩人已定親，可到議親室或人物名帖為他們擇日成婚。）`];
    };
    if (t.stage === "glimpse") return {
      title: "打聽", cast: [m, w],
      body: [`七月初七，${m.name}又想起了那夜燈下的姑娘。他打聽了大半年，才知道她是${famOf(w)}的${w.name}，今年${age(w)}歲，尚未許人。`, `${famOf(m)}的人都說他近來魂不守舍，讀書也讀不進去。`],
      choices: [
        { label: "寫一首詩託人送去", hint: "讓她知道", run() {
          setThread(m, w, "met", "七夕寄詩");
          diary(m, `七夕寫了一首詩，託人送給${w.name}。`); diary(w, `七夕收到${famOf(m)}${m.name}的一首詩，才知道元宵那夜的人是他。`);
          return [`詩寫了三稿，最後只留下四句，說的是燈、是橋、是袖口的一枝梅。`, `${w.name}收到時愣了很久。她早已忘了那夜的事，讀到「梅」字，才想起燈下那個追了半條街的少年。`];
        } },
        { label: "請長輩上門提親", hint: "看門第合不合", run: tryBetroth },
        { label: "算了", hint: "", run() { t.stage = "ended"; t.hist.push([Y(), "作罷"]); diary(m, `七夕夜把那位姑娘的事放下了。`); return [`${m.name}把打聽來的消息壓在書底，再沒有翻出來看過。`]; } }
      ]
    };
    if (t.stage === "token" || t.stage === "tryst") return {
      title: "鵲橋夜", cast: [m, w],
      body: [`鵲橋相會之夜，${m.name}託人捎來一句話：子時，${famOf(w)}後園角門。`, `${w.name}把那張字條在燈上燒了，坐在窗前，看著更漏一點一點往下滴。`],
      choices: [
        { label: "赴約", hint: "可能被人撞見", run() {
          if (Math.random() < 0.4) {
            const el = elderOf(w);
            t.stage = "caught"; t.hist.push([Y(), "私會被撞破"]);
            diary(w, `七夕夜在後園與${m.name}私會，被撞破。`); diary(m, `七夕夜與${w.name}私會，被${famOf(w)}的人撞見。`); if (el) diary(el, `七夕夜撞破${w.name}與${m.name}私會。`);
            chron(`七夕夜，${w.name}與${m.name}私會被撞破`, m, w);
            try { G().bump(F(w.familyId), "prestige", -2); } catch (e) {}
            return [`角門才開了一條縫，廊下就亮起了燈籠。${el ? el.name : "巡夜的婆子"}站在那裡，臉色鐵青。`, `${m.name}被趕了出去，${w.name}被關進了祠堂。第二天，這件事就傳遍了半條街。`];
          }
          t.stage = "tryst"; t.hist.push([Y(), "七夕私會"]);
          diary(w, `七夕夜在後園角門見了${m.name}。`); diary(m, `七夕夜在${famOf(w)}後園角門見了${w.name}。`);
          return [`角門外的槐樹下，兩人只說了一盞茶的話。${m.name}說，等他${m.degree ? "再進一步功名" : "有了功名"}，就請人上門提親。`, `${w.name}回房時，更漏剛過丑時。沒有人知道她出去過。`];
        } },
        { label: "不去", hint: "守禮", run() { t.stage = "buried"; t.hist.push([Y(), "未赴約"]); diary(w, `七夕夜沒有去後園赴${m.name}的約。`); return [`更漏滴到子時，${w.name}吹熄了燈。角門外的人等到天快亮才走。`]; } },
        { label: "把事情告訴長輩，求他們說合", hint: "看門第合不合", run: tryBetroth }
      ]
    };
    return {
      title: "穿針", cast: [m, w],
      body: [`七月初七，${famOf(w)}院中擺了瓜果，姐妹們對月穿針。${w.name}的針穿了三次都沒穿過，旁人笑她心不在焉。`, `她自己知道，是想起了元宵那夜燈下的${m.name}。`],
      choices: [
        { label: "托人遞一方繡帕過去", hint: "定情信物", run() {
          setThread(m, w, "token", "七夕遞帕");
          diary(w, `七夕託人把一方繡帕送給${m.name}。`); diary(m, `七夕收到${w.name}的繡帕，回贈一支竹簪。`);
          chron(`七夕，${w.name}贈${m.name}繡帕`, m, w);
          return [`繡帕上是一枝梅，針腳細密。帕子幾經轉手送到${m.name}手裡。`, `隔了三日，回來一支竹簪，簪頭刻著一個小小的「${lastChar(w)}」字。`];
        } },
        { label: "求長輩出面說合", hint: "看門第合不合", run: tryBetroth },
        { label: "把心思壓下", hint: "", run() { t.stage = "buried"; t.hist.push([Y(), "壓下心事"]); diary(w, `七夕夜，把${m.name}的名字壓在心底。`); return [`那根針，${w.name}最後還是穿過去了。她把它別在衣襟上，誰也沒說。`]; } }
      ]
    };
  }
  function qixiSisters() {
    const fams = shuffle(state.families);
    for (const f of fams) {
      const girls = living().filter(p => avail(p) && p.familyId === f.id && p.gender === "女" && (age(p) ?? 0) >= 11 && (age(p) ?? 99) <= 22 && free(p) && !isConsort(p));
      if (girls.length < 2) continue;
      const [a, b] = shuffle(girls); use(a, b);
      const di = x => (x.role || "").includes("庶") ? "庶出" : (x.role || "").includes("嫡") ? "嫡出" : "";
      const tag = di(a) && di(b) && di(a) !== di(b) ? `${a.name}是${di(a)}，${b.name}是${di(b)}，平日裡吃穿用度就差著一截。` : `兩人年紀相仿，打小就被拿來比。`;
      const win = (x, y) => () => {
        diary(x, `七夕乞巧得了頭彩。`); diary(y, `七夕乞巧輸給了${x.name}。`);
        chron(`${famLabel(f)}七夕乞巧，${x.name}得巧`, x, y);
        return [`${x.name}的線先穿過了七孔針。長輩當眾賞了${he(x)}一對銀鐲，說這孩子手巧，將來必有好姻緣。`, `${y.name}笑著道賀，回房後卻把針線笸籮推到了地上。丫鬟收拾了半宿，第二天誰也沒敢提。`];
      };
      return {
        title: "乞巧", cast: [a, b],
        body: [`七夕夜，${famLabel(f)}的女孩們在院中對月穿七孔針，誰先穿過誰就得巧。`, `最後只剩${a.name}（${age(a)}歲）和${b.name}（${age(b)}歲）。${tag}`],
        choices: [
          { label: `讓${a.name}先穿過`, hint: "", run: win(a, b) },
          { label: `讓${b.name}先穿過`, hint: "", run: win(b, a) },
          { label: "兩人同時穿過", hint: "", run() { diary(a, `七夕乞巧與${b.name}同時穿過針。`); diary(b, `七夕乞巧與${a.name}同時穿過針。`); return [`兩根線幾乎同時穿出最後一孔。長輩笑說兩個都是巧手，各賞了一支簪子。`, `姐妹倆對看一眼，難得都笑了。`]; } }
        ]
      };
    }
    return null;
  }
  function qixiWife() {
    // 已婚婦人的七夕：丈夫忘了、記得、或在別處
    const ws = shuffle(living().filter(p => avail(p) && p.gender === "女" && married(p) && (age(p) ?? 0) >= 18 && (age(p) ?? 99) <= 40 && !isConsort(p)));
    for (const w of ws) {
      const hr = spouses(w).find(r => isWife(r.type) || isConc(r.type)) || spouses(w)[0];
      const h = hr && P(hr.id); if (!h || !avail(h) || h.gender !== "男") continue;
      const others = spouses(h).filter(r => r.id !== w.id).map(r => P(r.id)).filter(avail);
      use(w, h);
      const o = others[0];
      return {
        title: "等", cast: [w, h],
        body: [`七夕夜，${w.name}在房裡備了巧果和一壺${h.name}愛喝的酒。嫁進來${hr.marryYear ? Y() - hr.marryYear + "年" : "這些年"}，這是她第一回自己張羅過節。`, o ? `戌時過了，${h.name}還沒回來。丫鬟小聲說，看見他往${o.name}院子那邊去了。` : `戌時過了，${h.name}還在書房，門縫裡透著燈。`],
        choices: [
          { label: `讓${h.name}想起來`, hint: "", run() { diary(w, `七夕夜，${h.name}來陪她吃了巧果。`); diary(h, `七夕夜去了${w.name}房裡。`); favBump(w, 5);
            return [`亥時初，門外響起腳步聲。${h.name}推門進來，看見桌上的巧果，愣了一下，才說：「是今天？」`, `${w.name}沒答話，只替他斟了酒。那一壺酒喝到了半夜。`]; } },
          { label: "讓她等到天亮", hint: "埋下心結", run() { diary(w, `七夕夜等了${h.name}一整夜。`); favBump(w, -4); chron(`七夕夜，${w.name}獨守空房`, w, h);
            return [`燭火燒短了三回。天亮時，${w.name}讓丫鬟把巧果撤了，說：「拿去分給院裡的小丫頭吧。」`, `${h.name}一直不知道那天是什麼日子。`]; } },
          { label: "讓她自己去找他", hint: "", run() { diary(w, `七夕夜提著燈去找${h.name}。`); if (o) diary(o, `七夕夜，${w.name}提燈找到她院裡來。`); chron(`七夕夜，${w.name}提燈去尋${h.name}`, w, h);
            return o ? [`${w.name}提著燈走到${o.name}院門口，聽見裡頭在說笑。她站了一會兒，叩了門。`, `開門的是${o.name}。兩個女人隔著門檻對看了一眼，${o.name}先笑了：「姐姐來得正好，一起坐吧。」那一夜三個人坐到很晚，誰的心思都沒說破。`] : [`${w.name}端著酒到了書房。${h.name}抬頭看見她，放下了筆。`, `「我還以為你睡了。」他說。那一夜，書房的燈很晚才熄。`]; } }
        ]
      };
    }
    return null;
  }

  // ---------- 中秋 ----------
  function moonAbsent() {
    const cands = state.families.map(f => {
      const ms = state.persons.filter(p => p.familyId === f.id);
      const out = ms.filter(p => alive(p) && p.gender === "女" && spouses(p).some(r => { const h = P(r.id); return h && h.familyId !== f.id; }) && !isConsort(p));
      const pal = ms.filter(p => alive(p) && isConsort(p));
      const dead = ms.filter(p => p.deceased && p.deathYear != null && p.deathYear >= Y() - 3);
      // 家主若是入宮的妃嬪、或是嫁出去的女兒，就改由族中最年長、還在家裡的男丁主持
      let head = G().headOf ? G().headOf(f) : null;
      if (!head || isConsort(head) || out.includes(head)) head = ms.filter(p => alive(p) && p.gender === "男" && !isConsort(p)).sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999))[0] || null;
      return { f, out, pal, dead, head, n: out.length + pal.length * 2 + dead.length * 2 };
    }).filter(x => x.n > 0 && x.head && avail(x.head)).sort((a, b) => b.n - a.n + (Math.random() - .5) * 3);
    const c = cands[0]; if (!c) return null;
    const { f, out, pal, dead, head } = c; use(head);
    const lines = [];
    out.slice(0, 2).forEach(d => { const h = P(spouses(d)[0].id); lines.push(`${d.name}嫁到${famOf(h)}，今年怕是要在夫家過節了`); });
    pal.slice(0, 1).forEach(d => lines.push(`${d.name}在宮裡，${pick(["連一封家書也送不出來", "聽說今年得了賞，卻不知過得好不好", "宮宴上不知坐在第幾席"])}`));
    dead.slice(0, 2).forEach(d => lines.push(`${d.name}${d.deathYear === Y() ? "今年" : Y() - d.deathYear === 1 ? "去年" : "前些年"}此時還坐在這裡`));
    const absent = [...out.slice(0, 2), ...pal.slice(0, 1)];
    return {
      title: "空席", cast: [head],
      body: [`八月十五，${famLabel(f)}${place(f) ? "在" + place(f) + "的宅子裡" : ""}擺了團圓宴。月亮升到簷角時，${head.name}看著席上空出來的位子。`, lines.join("；") + "。"],
      choices: [
        { label: "遣人把月餅送到各處", hint: absent.length ? `送給${absent.map(x => x.name).join("、")}` : "", run() {
          absent.forEach(x => diary(x, `中秋收到娘家送來的月餅，裡頭夾著${head.name}親筆寫的箋。`));
          diary(head, `中秋遣人把月餅送到${absent.map(x => x.name).join("、") || "各處"}。`);
          chron(`中秋，${famLabel(f)}遣人送月餅給在外的女兒`, head);
          return [`${head.name}讓人連夜備了幾盒月餅，每盒裡夾一張箋，箋上只寫了四個字：月圓人安。`, ...absent.slice(0, 3).map((x, i) => pal.includes(x) ? `月餅送進宮時已是第三日。${x.name}拆開箋看了很久，把它收進了妝匣最底層。` : [`${x.name}收到時正在夫家席上，當著一屋子人，眼圈一下就紅了。`, `${x.name}把月餅掰了一半給孩子，另一半放在窗台上，對著月亮坐到很晚。`, `${x.name}讓送東西的家人帶話回去：一切都好，叫爹娘別掛心。家人走後，她把那張箋讀了三遍。`][i % 3])];
        } },
        { label: "舉杯遙敬不在席上的人", hint: "", run() {
          diary(head, `中秋夜舉杯遙敬${[...absent, ...dead].slice(0, 3).map(x => x.name).join("、")}。`);
          const kid = shuffle(state.persons.filter(p => avail(p) && p.familyId === f.id && (age(p) ?? 99) <= 12))[0];
          if (kid) { use(kid); diary(kid, `中秋夜第一次看見${head.name}落淚。`); }
          return [`${head.name}站起來，朝著月亮舉了舉杯，什麼也沒說，一口飲盡。`, dead.length ? `席上有人低低哭了出來。${kid ? kid.name + "年紀小，不懂大人為什麼哭，只記得那晚的月亮特別大。" : ""}` : `一桌子的人都跟著站了起來。${kid ? kid.name + "踮著腳，學大人的樣子舉起了茶盞。" : ""}`];
        } },
        { label: "不許人提起", hint: "", run() {
          const sp = spouses(head).map(r => P(r.id)).find(x => x && avail(x));
          const who = sp || shuffle(state.persons.filter(p => avail(p) && p.familyId === f.id && (age(p) ?? 0) >= 14))[0];
          if (who) { use(who); diary(who, `中秋夜，${head.name}不許人提起${[...absent, ...dead][0] ? [...absent, ...dead][0].name : "不在的人"}。散席後獨自在廊下站了很久。`); }
          diary(head, `中秋夜不許家人提起不在席上的人。`);
          return [`有人剛開口說了半句，${head.name}就放下了筷子：「過節，說這些做什麼。」`, `一桌子的人都不再說話。${who ? `散席後，${who.name}一個人在廊下站了很久，月亮照著，像是誰也沒在等。` : ""}`];
        } }
      ]
    };
  }
  function moonPalace() {
    const emp = emperorP(); if (!emp || !avail(emp)) return null;
    const cs = spouses(emp).map(r => P(r.id)).filter(x => x && avail(x) && (age(x) ?? 0) >= 18); // 年幼妃嬪還在學禮儀，不上宮宴獻曲
    if (cs.length < 2) return null;
    const rk = x => G().consortRank ? G().consortRank(x) : 99;
    const sorted = cs.slice().sort((a, b) => rk(a) - rk(b));
    const top = sorted[0], fav = shuffle(sorted.slice(1))[0];
    const posName = x => { try { const r = rk(x); return r < 99 ? G().haremPositions()[r].position : ""; } catch (e) { return ""; } };
    use(emp, top, fav);
    return {
      title: "宮宴", cast: [emp, top, fav],
      body: [`中秋夜，宮中在太液池邊設宴賞月。${posName(top) || ""}${top.name}陪坐在${emp.name}身側，${posName(fav) || ""}${fav.name}的席位在下首第${sorted.indexOf(fav) + 1}位。`, `酒過三巡，${fav.name}起身獻上一曲，說是家鄉${place(F(fav.familyId)) || ""}的小調。`],
      choices: [
        { label: `召${fav.name}到身邊同賞`, hint: "得寵，但得罪人", run() {
          favBump(fav, 6); favBump(top, -4);
          diary(fav, `中秋宮宴獻曲，${emp.name}召她到身邊同賞月。`); diary(top, `中秋宮宴上，${emp.name}當眾召${fav.name}近前。`);
          chron(`中秋宮宴，${emp.name}召${fav.name}近前同賞`, emp, fav);
          return [`${emp.name}招了招手，讓人在身側添了一個座。${fav.name}謝了恩坐下，${top.name}臉上的笑一分都沒變，只是端茶時，杯蓋碰出了一聲輕響。`, `第二天，${fav.name}宮裡收到的賞賜堆滿了半間偏殿。${famOf(fav)}的人在宮外聽說了，又喜又怕。`];
        } },
        { label: `與${top.name}共賞，賞${fav.name}一匹錦緞`, hint: "守規矩", run() {
          favBump(top, 3); favBump(fav, 1);
          diary(top, `中秋宮宴與${emp.name}共賞月。`); diary(fav, `中秋宮宴獻曲，得賞錦緞一匹。`);
          return [`${emp.name}讚了一聲好，讓人賞${fav.name}一匹錦緞，轉頭與${top.name}說起了月色。`, `${fav.name}謝恩退回下首，手裡捧著錦緞，再沒有抬頭。`];
        } },
        { label: "早早散席", hint: "", run() {
          diary(emp, `中秋宮宴，早早散席，獨自登樓賞月。`);
          return [`曲子還沒唱完，${emp.name}就說乏了，起駕回宮。滿池的人跪送，誰也不知道他是真的乏了，還是聽了那支曲子想起了什麼。`, `那一夜，${emp.name}一個人在樓上看了很久的月亮。`];
        } }
      ]
    };
  }
  function moonPoem() {
    const ys = shuffle(living().filter(p => avail(p) && (age(p) ?? 0) >= 10 && (age(p) ?? 99) <= 25 && ((p.study && p.study.on) || p.degree)));
    const a = ys[0] || shuffle(living().filter(p => avail(p) && (age(p) ?? 0) >= 10 && (age(p) ?? 99) <= 20))[0];
    if (!a) return null;
    const f = F(a.familyId), head = G().headOf ? G().headOf(f) : null; use(a, head);
    return {
      title: "賞月聯詩", cast: [a, head].filter(Boolean),
      body: [`中秋夜，${famLabel(f)}在園中賞月，${head && head !== a ? head.name : "長輩"}起了興致，要孩子們以月為題聯句。`, `輪到${a.name}時，滿座都靜了下來。`],
      choices: [
        { label: "讓他一鳴驚人", hint: "", run() { diary(a, `中秋聯詩得了滿堂彩。`); chron(`中秋，${famLabel(f)}的${a.name}聯詩驚座`, a);
          return [`${a.name}想了片刻，念出兩句。席上先是一靜，接著${head && head !== a ? head.name : "長輩"}一拍案，連說了三個好字。`, `那兩句詩第二天就傳了出去，有人抄在扇面上，說是${famLabel(f)}出了個人物。`]; } },
        { label: "讓他卡住了", hint: "", run() { diary(a, `中秋聯詩接不上來，當眾紅了臉。`);
          return [`${a.name}張了張口，腦子裡一片空白。底下有人偷笑，${he(a)}的臉一直紅到耳根。`, `散席後，${a.name}一個人在園子裡坐到半夜，第二天交上來一首詩，寫得比誰都好。`]; } },
        { label: "讓他念一首不合時宜的詩", hint: "", run() { diary(a, `中秋聯詩念了一首思念亡母／遠人的詩，滿座黯然。`);
          return [`${a.name}念的不是月圓，是月缺；不是團聚，是離人。`, `${head && head !== a ? head.name : "長輩"}沒有說好，也沒有說不好，只是叫人把燈撤了，一家人就這樣靜靜坐在月光底下。`]; } }
      ]
    };
  }

  // ---------- 除夕 ----------
  function eveSeating() {
    const heads = shuffle(living().filter(p => avail(p) && p.gender === "男" && p !== emperorP()));
    for (const h of heads) {
      const sp = spouses(h).map(r => ({ r, w: P(r.id) })).filter(x => x.w && avail(x.w));
      const wife = sp.find(x => isWife(x.r.type)), conc = sp.filter(x => isConc(x.r.type));
      if (!wife || !conc.length) continue;
      const c = conc.sort((a, b) => (age(a.w) ?? 99) - (age(b.w) ?? 99))[0];
      const shu = (h.childIds || []).map(P).find(k => k && avail(k) && (k.parentIds || []).includes(c.w.id));
      use(h, wife.w, c.w, shu);
      const f = F(h.familyId);
      return {
        title: "座次", cast: [h, wife.w, c.w],
        body: [`臘月三十，${famLabel(f)}祭過祖，年夜飯擺在正廳。座次是年年都要吵的事。`, `${wife.w.name}照例坐在${h.name}左手。${c.w.name}${shu ? `帶著${shu.name}` : ""}站在門邊，等著管事安排——今年${h.name}往她院裡去得最勤，滿府的人都在看這張座次單怎麼寫。`],
        choices: [
          { label: "依禮法排座，嫡庶分明", hint: "", run() {
            favBump(wife.w, 2); favBump(c.w, -3);
            diary(c.w, `除夕家宴坐在末席。`); diary(wife.w, `除夕家宴，座次依禮法排定。`); if (shu) diary(shu, `除夕家宴與生母坐在末席。`);
            return [`管事把${c.w.name}的位子排在了末席，與幾位族中遠親坐一桌。${c.w.name}謝了座，整頓飯都在給${shu ? shu.name : "旁人"}夾菜，自己沒吃幾口。`, shu ? `${shu.name}問：「為什麼我們不能坐那邊？」${c.w.name}捂住了${he(shu)}的嘴。` : `守歲時，她說身子不適，早早回了院子。`];
          } },
          { label: `讓${c.w.name}坐到${h.name}身邊`, hint: "正室失了顏面", run() {
            favBump(c.w, 5); favBump(wife.w, -6);
            diary(wife.w, `除夕夜，當著全家人的面，${c.w.name}坐到了${h.name}右手。`); diary(c.w, `除夕家宴，${h.name}讓她坐在身邊。`);
            chron(`除夕家宴，${h.name}讓妾室${c.w.name}坐在身側`, h, c.w);
            return [`${h.name}說了一句：「過年，熱鬧些。」便讓人在右手添了一張椅子。`, `${wife.w.name}親手給${c.w.name}斟了一杯酒，說：「妹妹辛苦。」酒是溫的，話是笑著說的，滿桌的人卻都低下了頭。`, `年初一一早，${wife.w.name}的陪房嬤嬤去了一趟${famOf(wife.w)}。`];
          } },
          { label: "撤了座次，一家人圍爐守歲", hint: "長輩不以為然", run() {
            diary(h, `除夕夜撤了座次，一家人圍爐守歲。`); if (shu) diary(shu, `除夕夜第一次和兄弟姐妹坐在一起守歲。`);
            return [`${h.name}讓人把桌子撤了，在廳中生了一盆炭火，誰愛坐哪就坐哪。`, `族中長輩看了直搖頭，說不成體統。孩子們倒是樂壞了，${shu ? shu.name + "擠在嫡出的兄姐中間，" : ""}一直鬧到放完爆竹才肯去睡。`];
          } }
        ]
      };
    }
    return null;
  }
  function eveElder() {
    const olds = shuffle(living().filter(p => avail(p) && (age(p) ?? 0) >= 58));
    const o = olds[0]; if (!o) return null;
    const f = F(o.familyId);
    const kid = shuffle(living().filter(p => avail(p) && p.familyId === o.familyId && (age(p) ?? 99) <= 16 && (age(p) ?? 0) >= 6))[0];
    use(o, kid);
    return {
      title: "守歲", cast: [o, kid].filter(Boolean),
      body: [`除夕夜，${famLabel(f)}的小輩們圍著${o.name}守歲。${o.name}今年${age(o)}歲，是族中最年長的人。`, `炭火燒得正旺，${kid ? kid.name : "孩子們"}纏著要聽故事。`],
      choices: [
        { label: "說起家族當年如何起家", hint: "", run() {
          if (kid) diary(kid, `除夕守歲，聽${o.name}說家族起家的事。`);
          return [`${o.name}說起${famLabel(f)}的祖上${place(f) ? "初到" + place(f) + "時" : "當年"}，只有兩畝薄田一頭牛，說到後來怎麼一步步掙下這份家業。`, `這故事小輩們年年聽，年年都說沒聽過。`];
        } },
        { label: "說起一樁不許外傳的舊事", hint: "埋下秘密", run() {
          diary(o, `除夕守歲，把一樁舊事說給了${kid ? kid.name : "小輩"}聽。`);
          if (kid) diary(kid, `除夕守歲，${o.name}說了一樁舊事，答應過永遠不說出去。`);
          chron(`除夕夜，${o.name}向${kid ? kid.name : "小輩"}透露一樁家族舊事`, o, kid);
          return [`等其他孩子都睡了，${o.name}把${kid ? kid.name : "最小的那個"}叫到跟前，壓低了聲音說了一件事。`, `說完，${o.name}看著炭火，又說：「這件事，你爹不知道，你也要忘了。」${kid ? kid.name + "點了點頭。那一夜" + he(kid) + "沒有睡著。" : ""}`, `（這樁舊事是什麼，留給你寫。）`];
        } },
        { label: "讓長者打著盹睡著了", hint: "", run() {
          if (kid) diary(kid, `除夕守歲，${o.name}說著說著就睡著了，替${o.name}蓋了毯子。`);
          return [`故事才說到一半，${o.name}的頭就一點一點地垂了下去。`, `${kid ? kid.name : "孩子們"}輕手輕腳地拿來一條毯子蓋上，圍著炭火，小聲把故事的後半截自己編完了。`];
        } }
      ]
    };
  }

  const SCRIPTS = {
    lantern: [[lanternLost, lanternReunion, lanternMeet], [lanternMeet, lanternChild]],
    qixi: [[qixiThread, qixiSisters], [qixiWife, qixiSisters]],
    moon: [[moonAbsent, moonPoem], [moonPalace, moonPoem]],
    eve: [[eveSeating, eveElder], [eveElder, eveSeating]]
  };
  const QUIET = {
    lantern: "這一年的燈市格外熱鬧，只是各家都閉門過節，沒有什麼故事。",
    qixi: "七夕夜，各家院中都擺了瓜果，月色很好，天下無事。",
    moon: "中秋夜，天下各家各自團圓。",
    eve: "除夕夜，爆竹聲從城東響到城西。這一年，就這樣過去了。"
  };

  // ---------- 節令緣分 → 議親加分（match.js 有同一張表，兩邊要一起改） ----------
  const FEST_STAGE = { glimpse: ["一面之緣", 4], met: ["節日相識", 6], buried: ["心事深埋", 5], longing: ["舊情難忘", 6], denied: ["親事曾被拒", 3], caught: ["私會被撞破", 8], token: ["互贈信物", 10], tryst: ["私下相會", 12], betrothed: ["節日定情", 12] };
  const pkey = (x, y) => [x, y].sort((a, b) => a - b).join("__");
  // 兩人若已在議親室開案，節日的進展立刻反映到合適度與「本案進展紀錄」
  function syncPairs() {
    const ps = state.pairScores || {};
    S().threads.forEach(t => {
      const pd = ps[pkey(t.a, t.b)], st = FEST_STAGE[t.stage]; if (!pd || !st) return;
      const d = st[1] - (pd.festApplied || 0); if (!d) return;
      pd.score = Math.max(0, Math.min(100, (pd.score || 0) + d)); pd.festApplied = st[1];
      (pd.history = pd.history || []).push({ stage: "節令", eventId: "festival", eventTitle: st[0], choiceLabel: t.hist.map(h => `${h[0]}年${h[1]}`).join(" → "), delta: d,
        consequence: d > 0 ? "兩人在節日裡結下的緣分，讓這門親事多了幾分把握。" : "節日裡生出的波折，讓這門親事添了變數。", year: Y() });
    });
  }

  // ---------- 演出 ----------
  let run = null;
  function play(key) {
    const fest = FEST.find(f => f.key === key); if (!fest || played(key)) return;
    used.clear();
    const scenes = [];
    SCRIPTS[key].forEach(slot => { for (const fn of slot) { let sc = null; try { sc = fn(); } catch (e) { console.error(e); } if (sc) { scenes.push(sc); break; } } });
    run = { fest, scenes, idx: 0, notes: [] };
    if (!scenes.length) return finale();
    showScene();
  }
  function head() { return `<div class="h-k">星曆 ${Y()} 年・${run.fest.date}・${run.fest.name}${run.scenes.length > 1 ? `　${run.idx + 1}／${run.scenes.length}` : ""}</div>`; }
  function showScene() {
    const sc = run.scenes[run.idx];
    box(`${head()}<h3>${esc(sc.title)}</h3>
      <div class="fe-cast">${sc.cast.filter(Boolean).map(p => `<span>${esc(p.name)}<i>${esc(famOf(p))}${age(p) != null ? "・" + age(p) + "歲" : ""}</i></span>`).join("")}</div>
      ${sc.body.map(t => `<p class="h-p">${esc(t)}</p>`).join("")}
      <div class="h-opts">${sc.choices.map((c, i) => `<button data-f-choice="${i}">${esc(c.label)}${c.hint ? `<span>${esc(c.hint)}</span>` : ""}</button>`).join("")}</div>`);
  }
  function choose(i) {
    const sc = run.scenes[run.idx], c = sc.choices[i]; if (!c) return;
    let res = []; try { res = c.run() || []; } catch (e) { console.error(e); }
    try { syncPairs(); } catch (e) {}
    // 若這段結下或推進了緣分，告訴玩家議親時會加分
    const bonusNote = (() => { const t = sc.cast.length >= 2 ? thread(sc.cast[0], sc.cast[1]) : null, st = t && FEST_STAGE[t.stage]; return st ? `${sc.cast[0].name}與${sc.cast[1].name}：${st[0]}。日後在議親室議親，合適度 +${st[1]}。` : ""; })();
    run.notes.push(`${sc.title}：${c.label}`);
    try { saveState(); } catch (e) {}
    const last = run.idx >= run.scenes.length - 1;
    box(`${head()}<h3>${esc(sc.title)}</h3>
      <div class="h-res">${res.map(t => `<p class="h-night">${esc(t)}</p>`).join("")}</div>
      ${bonusNote ? `<p class="hint fe-bonus">${esc(bonusNote)}</p>` : ""}
      <div class="h-opts"><button data-f-next>${last ? "節後" : "接著看下一段"}</button></div>`);
  }
  function next() { run.idx++; if (run.idx < run.scenes.length) showScene(); else finale(); }
  function finale() {
    const fest = run.fest;
    markPlayed(fest.key);
    const s = S(); s.log.unshift([Y(), fest.key, run.notes.join("；") || "平靜"]); s.log = s.log.slice(0, 80);
    try { if (state.harem) { state.harem.log.unshift([state.harem.year * 360 + state.harem.day, `${fest.name}・${run.notes.map(n => n.split("：")[0]).join("、") || "平靜"}`]); } } catch (e) {}
    try { saveState(); } catch (e) {}
    const nf = nextFest(fest.day + 1);
    box(`<div class="h-k">星曆 ${Y()} 年・${fest.date}</div><h3>${fest.name}過了</h3>
      ${run.scenes.length ? `<div class="h-res">${run.notes.map(n => `<p>${esc(n)}</p>`).join("")}</div><p class="hint">結果已寫進年史與人物手記。節日裡結下的緣分，之後的節日會接著演。</p>` : `<p class="h-p">${esc(QUIET[fest.key])}</p>`}
      <div class="h-opts"><button data-h-close>${nf ? `回到後宮・下一個節日是${nf.f.name}` : "回到後宮"}</button></div>`);
    run = null;
    try { window.zongzuHarem && window.zongzuHarem.render(); } catch (e) {}
    try { window.zongzuRedraw && window.zongzuRedraw(); } catch (e) {}
  }

  // ---------- 節令志（看歷年節日與進行中的緣分） ----------
  const STAGE = { met: "相識", glimpse: "一面之緣", token: "互贈信物", tryst: "私會", buried: "心事深埋", denied: "親事被拒", caught: "私會被撞破", betrothed: "已定親", longing: "舊情難忘", ended: "緣盡" };
  function journal() {
    const s = S(), name = k => (FEST.find(f => f.key === k) || {}).name || k;
    const ts = s.threads.filter(t => P(t.a) && P(t.b)).slice().reverse();
    box(`<div class="h-k">節令志</div><h3>節日裡的故事</h3>
      <div class="g-kicker">節日結下的緣分・${ts.length}</div>
      <div class="fe-threads">${ts.map(t => { const a = P(t.a), b = P(t.b); return `<div class="fe-t"><b>${esc(a.name)} × ${esc(b.name)}</b><span>${esc(STAGE[t.stage] || t.stage)}</span><small>${esc(t.hist.map(h => `${h[0]}年${h[1]}`).join(" → "))}</small></div>`; }).join("") || `<p class="hint">還沒有。元宵燈市是結緣的好時候。</p>`}</div>
      <div class="g-kicker" style="margin-top:14px">歷年節日</div>
      <div class="h-res">${s.log.map(l => `<p><b>${l[0]}年${esc(name(l[1]))}</b>　${esc(l[2])}</p>`).join("") || `<p class="hint">尚無紀錄。</p>`}</div>
      <div class="h-opts"><button data-h-close>好</button></div>`);
  }

  function box(html) { document.getElementById("gameBox").innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html; document.getElementById("gameSheet").classList.add("on"); }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("gameSheet").addEventListener("click", e => {
      const c = e.target.closest("[data-f-choice]"); if (c && run) return choose(Number(c.dataset.fChoice));
      if (e.target.closest("[data-f-next]") && run) return next();
      const p = e.target.closest("[data-f-play]"); if (p) return play(p.dataset.fPlay);
      if (e.target.closest("[data-f-journal]")) return journal();
    });
    const hv = document.getElementById("haremView");
    if (hv) hv.addEventListener("click", e => {
      const p = e.target.closest("[data-f-play]"); if (p) return play(p.dataset.fPlay);
      if (e.target.closest("[data-f-journal]")) return journal();
    });
  });

  window.zongzuFestival = { FEST, festOn, pendingToday, nextFest, played, play, journal };
})();
