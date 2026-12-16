// gossip.js
// 說書人・坊間奇聞：少見、八卦、有點荒唐的事件。每月茶館掛出三段，由你挑一段來聽，聽了就成真。
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? Y() - p.birthYear : null;
  const G = () => window.zongzuGame || {};
  const alive = p => p && !p.deceased;
  const living = () => state.persons.filter(alive);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const famLabel = f => { if (!f) return "無名之家"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const famOf = p => famLabel(F(p && p.familyId));
  const rels = p => (p.spouseRelations || []).filter(r => !r.endYear && r.matchStage !== "已離異");
  const spouseRels = p => rels(p).filter(r => r.type !== "訂婚" && r.matchStage !== "婚期籌備" && alive(P(r.id)));
  const married = p => spouseRels(p).length > 0;
  const betrothedTo = p => { const r = rels(p).find(r => r.type === "訂婚" || r.matchStage === "婚期籌備"); return r ? P(r.id) : null; };
  const free = p => !married(p) && !betrothedTo(p);
  const kin = (a, b) => a.id === b.id || (a.parentIds || []).includes(b.id) || (b.parentIds || []).includes(a.id) || (a.parentIds || []).some(x => (b.parentIds || []).includes(x));
  const isConsort = p => { try { return G().consortRank ? G().consortRank(p) < 99 : false; } catch (e) { return false; } };
  const emperorP = () => { try { return G().emperor ? G().emperor() : null; } catch (e) { return null; } };
  const isWife = t => ["婚配", "正妻", "正室", "繼室"].includes(t);
  const isConc = t => ["妾", "側室"].includes(t);
  const he = p => p && p.gender === "女" ? "她" : "他";
  const learn = p => (p && p.study && p.study.learn) || 0;
  const headOf = f => { try { return G().headOf ? G().headOf(f) : null; } catch (e) { return null; } };
  const wealth = f => { try { return f && G().stats ? G().stats(f).wealth : 0; } catch (e) { return 0; } };
  const bump = (f, k, d) => { try { if (f && G().bump) G().bump(f, k, d); } catch (e) {} };
  const fav = (w, d) => { try { if (window.zongzuHarem) window.zongzuHarem.bumpFav(w, d); } catch (e) {} };
  // 說書而來的事，手記裡註明【說書】
  const diary = (p, t) => { if (p) (p.diary = p.diary || []).push({ year: Y(), text: "【說書】" + t, src: "gossip" }); };
  const chron = (t, a, b) => { try { recordChronicle({ year: Y(), kind: "event", eventKind: "gossip", decision: t, actors: { person1Id: a ? a.id : null, person2Id: b ? b.id : null } }); } catch (e) {} };
  const sign = d => d > 0 ? "+" + d : String(d);
  // 與節令共用的緣分線（議親時加分）
  function setThread(man, woman, stage, note) {
    if (!state.festival || typeof state.festival !== "object") state.festival = { played: {}, threads: [], log: [] };
    const T = state.festival.threads = state.festival.threads || [];
    let t = T.find(t => (t.a === man.id && t.b === woman.id) || (t.a === woman.id && t.b === man.id));
    if (!t) { t = { a: man.id, b: woman.id, since: Y(), stage, hist: [] }; T.push(t); }
    t.stage = stage; t.hist.push([Y(), note || stage]);
  }
  function betroth(m, w) {
    [[m, w], [w, m]].forEach(([x, y]) => { x.spouseRelations = x.spouseRelations || []; x.spouseRelations.push({ id: y.id, type: "訂婚", marryYear: null, matchStage: "婚期籌備", betrothalYear: Y() }); });
    try { normalizeRelations(); } catch (e) {}
  }
  function unbetroth(a, b) {
    a.spouseRelations = (a.spouseRelations || []).filter(r => !(r.id === b.id && (r.type === "訂婚" || r.matchStage === "婚期籌備")));
    b.spouseRelations = (b.spouseRelations || []).filter(r => !(r.id === a.id && (r.type === "訂婚" || r.matchStage === "婚期籌備")));
    try { normalizeRelations(); } catch (e) {}
  }
  // 坐實是某人在外所生：把他記進孩子的父母欄（原本的父親成為名義父，他是生父）
  function markFather(m, k) {
    if (!m || !k || (k.parentIds || []).includes(m.id)) return;
    try { linkParentChild(m, k, { ignoreRule: true, silent: true }); } catch (e) {}
    if (!(k.parentIds || []).includes(m.id)) { k.parentIds = (k.parentIds || []).concat(m.id); m.childIds = (m.childIds || []).concat(k.id); }
    k.secretFather = m.id;
    try { normalizeRelations(); saveState(); } catch (e) {}
  }
  const wifeOf = h => { const r = spouseRels(h).find(r => isWife(r.type)); return r ? P(r.id) : null; };
  const concsOf = h => spouseRels(h).filter(r => isConc(r.type) || r.type === "平妻").map(r => P(r.id)).filter(alive);
  const hasFam = p => !!F(p.familyId);

  // ============================================================
  // 奇聞：find() 找得到人才會掛出來，回傳演員 id；play(演員) 回傳開場與選項
  // 選項：[標籤, 提示, run() → 結果段落]
  // ============================================================
  const TALES = [
    {
      id: "lookalike", w: 2, title: "長得太像了",
      find() {
        const men = shuffle(living().filter(p => p.gender === "男" && married(p) && (age(p) ?? 0) >= 28 && (age(p) ?? 99) <= 58 && hasFam(p)));
        const royal = c => (c.parentIds || []).map(P).some(x => x && (x === emperorP() || isConsort(x)));
        for (const m of men) { if (m === emperorP()) continue; const k = shuffle(living().filter(c => (age(c) ?? -1) >= 3 && (age(c) ?? 999) <= 14 && c.familyId !== m.familyId && !kin(c, m) && hasFam(c) && !royal(c)))[0]; if (k) return [m.id, k.id]; }
        return null;
      },
      teaser: ([m, k]) => `${famOf(k)}的${k.name}，眉眼跟${m.name}簡直一個模子刻出來的。`,
      play([m, k]) {
        const w = wifeOf(m);
        return {
          body: [`且說近來茶樓酒肆傳得最兇的，是一樁「相貌官司」。`, `${famOf(k)}有個孩子叫${k.name}，今年${age(k)}歲。前些日子在廟會上，有人看見${he(k)}跟${famOf(m)}的${m.name}站在一處——那眉毛、那下巴、連笑起來歪的那一邊嘴角，都一模一樣。`, `話傳到${famOf(m)}，${w ? w.name + "當晚就摔了一隻茶盞。" : "族裡的長輩臉都綠了。"}`],
          choices: [
            ["派人暗中去查", "一半機率坐實", () => {
              if (Math.random() < .5) { bump(F(m.familyId), "prestige", -2); if (w) { fav(w, -6); diary(w, `坊間傳聞${k.name}是${m.name}在外的骨肉，查了竟是真的。`); } diary(m, `${k.name}的事被人查了出來。`); diary(k, `長大後才聽說，自己的生父可能是${famOf(m)}的${m.name}。`); chron(`坊間傳聞：${k.name}乃${m.name}在外所生，查之屬實`, m, k); markFather(m, k);
                return [`派去的人回來，臉色很難看。${k.name}出生那年前後，${m.name}確實常往${famOf(k)}走動。`, `這件事再也壓不住了。${famOf(m)}家聲 −2${w ? `，${w.name}三天沒有開門` : ""}。`]; }
              diary(m, `被傳與${k.name}相貌相似，查無實據。`);
              return [`查了半個月，${k.name}的爹娘都是本分人，跟${m.name}八竿子打不著。`, `說書人一拍醒木：「天下長得像的人多了去了！」這樁官司就此了結。`]; }],
            ["一笑置之", "越描越黑", () => { bump(F(m.familyId), "prestige", -1); diary(m, `被傳與${k.name}是父子，只說了句「無稽之談」。`);
              return [`${m.name}聽了只是笑，說：「無稽之談。」`, `可他越是不當一回事，旁人越覺得有鬼。${famOf(m)}家聲 −1。`]; }],
            w ? [`讓${w.name}出面闢謠`, "正室撐場面", () => { fav(w, 2); diary(w, `出面替${m.name}闢謠，說${k.name}的事是有人眼紅造謠。`);
              return [`${w.name}在花宴上當著眾家女眷的面笑道：「我們家老爺若真有這本事，我早就知道了。」`, `滿座大笑，這話傳出去，再也沒人提起那孩子。${w.name}回府後，卻把${m.name}晾了好幾天。`]; }] : null
          ].filter(Boolean)
        };
      }
    },
    {
      id: "elope", w: 2, title: "花轎前夜",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && betrothedTo(p) && alive(betrothedTo(p)) && (age(betrothedTo(p)) ?? 0) >= 16 && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 26));
        return ws[0] ? [ws[0].id, betrothedTo(ws[0]).id] : null;
      },
      teaser: ([w, m]) => `${w.name}與${m.name}的婚事，聽說新娘子夜裡翻牆了。`,
      play([w, m]) {
        return {
          body: [`這一段，說的是${famOf(w)}的${w.name}。`, `${he(w) === "她" ? "她" : "他"}與${famOf(m)}的${m.name}訂親已久，聘禮都抬進門了。誰知某天夜裡，守門的婆子看見一個影子翻過後院的矮牆，手裡還提著一個小包袱。`, `第二天一早，${w.name}的房裡空空的，妝匣倒是一樣沒少。`],
          choices: [
            ["連夜派人追回來", "親事照舊", () => { bump(F(w.familyId), "prestige", -1); diary(w, `訂親後曾夜裡出逃，被家人追了回來。`); diary(m, `聽說${w.name}曾夜裡出逃，被追了回來。`); chron(`${w.name}婚前出逃，被家人追回`, w, m);
              return [`追到城外渡口，${w.name}正坐在船頭發呆。家人把她帶回去時，她一句話也沒說。`, `親事照舊，只是${famOf(w)}家聲 −1，${m.name}那邊從此多了個心眼。`]; }],
            ["就讓她走", "退親，兩家家聲各 −2", () => { unbetroth(w, m); bump(F(w.familyId), "prestige", -2); bump(F(m.familyId), "prestige", -2); diary(w, `婚前出逃，從此沒再回到原來的日子。`); diary(m, `與${w.name}的婚事，因她出逃而作罷。`); chron(`${w.name}婚前出逃，與${m.name}的婚事作罷`, w, m);
              return [`${famOf(w)}對外只說姑娘病了。過了一個月，退親的帖子送到了${famOf(m)}。`, `有人說在南邊的碼頭見過她，穿著粗布衣裳，笑得很開心。兩家家聲各 −2。`]; }],
            ["原來是虛驚一場", "", () => { diary(w, `婚前曾夜裡出門，去廟裡求了一支籤。`);
              return [`天亮時${w.name}自己回來了，裙角沾著露水。原來她是偷偷去城外的月老廟求籤。`, `籤文寫的是上上籤。她把籤紙壓在枕頭底下，一直到出嫁那天都沒拿出來。`]; }]
          ]
        };
      }
    },
    {
      id: "haunt", w: 1, title: "西院鬧鬼",
      find() {
        const fs = shuffle(state.families.filter(f => { const h = headOf(f); return h && alive(h) && living().filter(p => p.familyId === f.id).length >= 6; }));
        return fs[0] ? [headOf(fs[0]).id] : null;
      },
      teaser: ([h]) => `${famOf(h)}的西院，半夜總有人在哭。`,
      play([h]) {
        const f = F(h.familyId);
        return {
          body: [`各位看官，今日這段有點滲人。`, `${famLabel(f)}的西院，這一個月來，每到三更就傳出女人的哭聲，斷斷續續，一直哭到雞叫。守夜的小廝嚇病了兩個，連狗都不肯往那邊去。`, `家主${h.name}被吵得睡不著，召來管家商量。`],
          choices: [
            ["請道士來做法", "財帛 −2", () => { bump(f, "wealth", -2); diary(h, `府中鬧鬼，請道士做了三天法。`);
              return [`道士在院子裡跳了三天，貼了滿牆的符，吃了三天的素齋，拿了一包銀子走了。`, `那哭聲倒真停了。只是後來有人說，那幾天府裡少了一個丫鬟。`]; }],
            [`${h.name}親自夜探`, "揭開真相", () => {
              const cands = living().filter(p => p.familyId === f.id && p.id !== h.id && (age(p) ?? 0) >= 14);
              const who = pick(cands);
              const rs = who ? [
                [`三更天，${h.name}提著燈摸進西院，哭聲是從柴房傳出來的。推門一看，是${who.name}。`, who.gender === "女" ? `${who.name}抱著一件舊衣裳，哭得說不出話。後來才知道，那是她娘留給她的。` : `${who.name}正對著一本書掉眼淚——讀的是一部才子佳人的話本，讀到結局，哭了一個月。`],
                [`哭聲是從井邊傳來的。${h.name}走近一看，是兩個下人在偷偷說話，女的在哭，男的在哄。`, `${h.name}站了一會兒，悄悄退了出去。第二天，他讓管家給那對下人辦了喜事。`]
              ] : [];
              const r = who && Math.random() < .55 ? rs[0] : [`哭聲是從井邊傳來的。${h.name}走近一看，是兩個下人在偷偷說話，女的在哭，男的在哄。`, `${h.name}站了一會兒，悄悄退了出去。第二天，他讓管家給那對下人辦了喜事。`];
              if (who && r === rs[0]) diary(who, `夜裡在西院哭，被${h.name}撞見了。`);
              diary(h, `夜探西院，查清了鬧鬼的真相。`); chron(`${famLabel(f)}西院鬧鬼，家主夜探查明`, h);
              return r; }],
            ["封了那座院子", "記入年史", () => { diary(h, `下令封了西院。`); chron(`${famLabel(f)}西院鬧鬼，從此封閉`, h);
              return [`${h.name}一聲令下，西院的門上了鎖，貼了封條。`, `哭聲是聽不到了。可府裡的老人都說，那院子封住的，不只是一個鬼。`]; }]
          ]
        };
      }
    },
    {
      id: "carriage", w: 2, title: "兩家主母爭道",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "女" && (age(p) ?? 0) >= 30 && hasFam(p) && spouseRels(p).some(r => isWife(r.type))));
        for (const a of ms) { const b = ms.find(x => x.familyId !== a.familyId && x.id !== a.id); if (b) return [a.id, b.id]; }
        return null;
      },
      teaser: ([a, b]) => `${a.name}與${b.name}的馬車，在窄巷裡誰也不肯讓。`,
      play([a, b]) {
        return {
          body: [`這事發生在城東最窄的那條巷子。`, `${famOf(a)}的主母${a.name}去上香，${famOf(b)}的主母${b.name}去赴宴，兩輛馬車迎頭撞上，車轅都卡在了一起。巷子窄，只容一輛車過。`, `兩家的車夫都看著自家主母。看熱鬧的人，把巷口堵得水洩不通。`],
          choices: [
            [`${a.name}讓了`, `${famOf(a)}家聲 +1、${famOf(b)} −1`, () => { bump(F(a.familyId), "prestige", 1); bump(F(b.familyId), "prestige", -1); diary(a, `在窄巷給${b.name}讓了道。`); diary(b, `在窄巷與${a.name}爭道，${a.name}讓了。`); chron(`${a.name}窄巷讓道，${b.name}的馬車先行`, a, b);
              return [`${a.name}掀開車簾，笑著說：「${b.name}姐姐趕著赴宴，我是去上香，菩薩不急。」`, `車退出了巷子。第二天全城都在誇${famOf(a)}的主母有氣度，${famOf(b)}那邊，倒落了個跋扈的名聲。`]; }],
            [`${b.name}讓了`, `${famOf(b)}家聲 +1、${famOf(a)} −1`, () => { bump(F(b.familyId), "prestige", 1); bump(F(a.familyId), "prestige", -1); diary(b, `在窄巷給${a.name}讓了道。`); diary(a, `在窄巷與${b.name}爭道，${b.name}讓了。`); chron(`${b.name}窄巷讓道，${a.name}的馬車先行`, b, a);
              return [`${b.name}讓車夫退車，自己下了車，步行去赴宴，說：「正好走走。」`, `這話傳出去，人人都說${famOf(b)}的主母大度。`]; }],
            ["互不相讓", "兩家家聲各 −1，結下梁子", () => { bump(F(a.familyId), "prestige", -1); bump(F(b.familyId), "prestige", -1); diary(a, `與${b.name}在窄巷爭道，僵持了一個時辰。`); diary(b, `與${a.name}在窄巷爭道，僵持了一個時辰，從此不相往來。`); chron(`${a.name}與${b.name}窄巷爭道，僵持一個時辰`, a, b);
              return [`兩邊就這樣僵著，從日頭當中僵到日頭偏西。最後是巡街的官差來了，把兩輛車一起拆了轅，各自抬回去。`, `這件事成了那一年最大的笑話。兩家從此在任何宴席上都不同桌。`]; }]
          ]
        };
      }
    },
    {
      id: "wallpoem", w: 3, title: "牆上的和詩",
      find() {
        const men = shuffle(living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 28 && (learn(p) >= 20 || p.degree) && p !== emperorP()));
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        for (const m of men) { const w = ws.find(w => w.familyId !== m.familyId && !kin(m, w)); if (w) return [m.id, w.id]; }
        return null;
      },
      teaser: ([m, w]) => `${m.name}在寺牆上題的詩，底下被人和了一首。`,
      play([m, w]) {
        return {
          body: [`城外的青雲寺，有一面粉牆，專給文人題詩。`, `${famOf(m)}的${m.name}去年秋天在上頭題了四句，寫的是落葉。今年開春再去，詩底下竟多了四句，字跡秀麗，和得極妙，落款只有一個字：「${w.name.slice(-1)}」。`, `寺裡的小沙彌說，題字的是一位姑娘，每月初一都來上香。`],
          choices: [
            ["他再題一首回應", "結下緣分", () => { setThread(m, w, "met", "寺牆和詩"); diary(m, `在青雲寺牆上與一位姑娘以詩相和。`); diary(w, `在青雲寺牆上和了${m.name}的詩，他又回了一首。`); chron(`青雲寺粉牆，${m.name}與${w.name}以詩相和`, m, w);
              return [`${m.name}又題了四句。下個月初一，底下又多了四句。`, `這面牆成了城裡最熱鬧的地方，人人都去看那兩人一來一往。直到有一天，${w.name}在寺門口撞見了一個正在磨墨的年輕人。（兩人結下緣分，議親時加分）`]; }],
            ["他四處打聽是誰", "一面之緣", () => { setThread(m, w, "glimpse", "打聽題詩人"); diary(m, `四處打聽在寺牆和詩的姑娘。`);
              return [`${m.name}在寺門口守了三個初一，終於遠遠看見一位姑娘帶著丫鬟進香。他還沒走近，她已經上了轎。`, `他只記得她轎簾掀起時，袖口繡著一枝杏花。`]; }],
            ["那四句被人抹去了", "", () => { diary(m, `寺牆上那首和詩，被人抹去了。`);
              return [`再去時，那四句已經被人用石灰抹掉了，只剩${m.name}自己的詩孤零零地掛著。`, `小沙彌說，是姑娘家裡的人來抹的。${m.name}在牆前站了很久。`]; }]
          ]
        };
      }
    },
    {
      id: "gamble", w: 2, title: "賭坊欠債",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "男" && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 35 && wealth(F(p.familyId)) >= 8 && p !== emperorP()));
        return ms[0] ? [ms[0].id] : null;
      },
      teaser: ([m]) => `${famOf(m)}的${m.name}在賭坊欠了一屁股債。`,
      play([m]) {
        const f = F(m.familyId), debt = 6 + Math.floor(Math.random() * 5);
        return {
          body: [`這一段，說的是一位公子哥兒。`, `${famLabel(f)}的${m.name}，近來迷上了城南的金鉤賭坊，一開始手氣極好，連贏了七天。第八天，一夜之間輸光了，還倒欠賭坊一大筆。`, `今天一早，賭坊的人就堵在${famLabel(f)}門口，手裡拿著${m.name}親筆畫押的借據。`],
          choices: [
            ["家裡替他還", `財帛 −${debt}`, () => { bump(f, "wealth", -debt); diary(m, `在賭坊欠債，家裡替他還了。`); chron(`${m.name}賭坊欠債，${famLabel(f)}代償`, m);
              return [`管家抬了一箱銀子出去，把借據換了回來，當著全家人的面燒了。`, `${m.name}在祠堂跪了一整夜。${famLabel(f)}財帛 −${debt}。`]; }],
            ["讓他自己想辦法", "可能變賣家傳之物", () => { diary(m, `賭坊欠債，家裡不管，只能自己想辦法。`);
              if (Math.random() < .4) { bump(f, "prestige", -1); chron(`${m.name}為還賭債，偷當家傳玉璧`, m); return [`${m.name}想了三天，最後偷偷把祖傳的一塊玉璧拿去當了。`, `事情很快就被發現，鬧得滿城皆知。${famLabel(f)}家聲 −1。`]; }
              return [`${m.name}去碼頭扛了三個月的貨，把債一點一點還清了。`, `回來時人黑了一圈，也瘦了一圈，從此再也沒進過賭坊。`]; }],
            ["押著他去賭坊立誓", `財帛 −${Math.ceil(debt / 2)}`, () => { bump(f, "wealth", -Math.ceil(debt / 2)); diary(m, `被家人押到賭坊門口立誓戒賭。`);
              return [`家主親自押著${m.name}到了賭坊，當著所有賭客的面讓他立誓：此生再進賭坊，就斷一根指頭。`, `賭坊老闆看這陣仗，主動把債減了一半。${famLabel(f)}財帛 −${Math.ceil(debt / 2)}。`]; }]
          ]
        };
      }
    },
    {
      id: "incognito", w: 1, title: "微服",
      find() {
        const e = emperorP(); if (!alive(e)) return null;
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24 && hasFam(p) && !kin(p, e)));
        return ws[0] ? [e.id, ws[0].id] : null;
      },
      teaser: ([e, w]) => `有人說，${w.name}在茶樓裡跟一個陌生公子吵了一架。`,
      play([e, w]) {
        return {
          body: [`這一段，說書人壓低了聲音。`, `上個月某天，${famOf(w)}的${w.name}在茶樓聽書，隔壁桌一位公子對說書人講的朝政評頭論足。${w.name}聽不下去，回了他幾句，兩人越吵越凶，滿樓的人都在看。`, `那公子最後笑了，問她叫什麼名字。他身後的隨從臉都白了。——那人，正是微服出宮的${e.name}。`],
          choices: [
            ["他留下一枚玉佩就走", "她不知道他是誰", () => { diary(w, `在茶樓與一位陌生公子爭論，他留下一枚玉佩就走了。`); diary(e, `微服出宮，在茶樓被${famOf(w)}的${w.name}頂撞了一頓。`); chron(`坊間傳聞：微服的聖駕在茶樓被一位姑娘頂撞`, e, w);
              return [`他把一枚玉佩擱在她桌上，說：「改日再來領教。」`, `${w.name}把玉佩翻過來，背面刻著一條龍。她手一抖，玉佩差點掉在地上。`]; }],
            ["當場亮出身分", `${famOf(w)}家聲 +1`, () => { bump(F(w.familyId), "prestige", 1); fav(w, 6); diary(w, `在茶樓頂撞了微服的${e.name}，他不但沒怪罪，還賞了她。`); chron(`${e.name}微服出宮，賞了茶樓上頂撞他的${w.name}`, e, w);
              return [`隨從一亮腰牌，滿樓的人跪了一地。只有${w.name}還站著，臉色煞白。`, `他卻笑著說：「說得好，賞。」第二天，宮裡的賞賜送到了${famOf(w)}。全城都在猜，來年的選秀名冊上會不會有她的名字。`]; }],
            ["兩人不歡而散", "", () => { diary(w, `在茶樓與一位狂妄的公子大吵一架。`);
              return [`${w.name}拂袖而去，頭也不回。`, `她至今都不知道那天跟她吵架的人是誰。倒是宮裡的人說，聖上回宮後笑了好幾天。`]; }]
          ]
        };
      }
    },
    {
      id: "oldyoung", w: 3, title: "老夫少妻",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "男" && (age(p) ?? 0) >= 55));
        for (const m of ms) { const r = spouseRels(m).map(r => P(r.id)).find(w => (age(w) ?? 0) >= 18 && (age(w) ?? 99) <= 25); if (r) return [m.id, r.id]; }
        return null;
      },
      teaser: ([m, w]) => `${m.name}年近花甲，他年輕的${w.name}被撞見在寫信。`,
      play([m, w]) {
        return {
          body: [`說書人清了清嗓子：「老夫少妻，自古多是非。」`, `${famOf(m)}的${m.name}今年${age(m)}了，房裡的${w.name}才${age(w)}。府裡的丫鬟說，${w.name}近來常常一個人關在房裡寫信，寫完就封好，託一個小廝送出去。`, `今天，那個小廝在角門被${m.name}撞見了。`],
          choices: [
            ["拆開那封信", "", () => { const ok = Math.random() < .6;
              if (ok) { fav(w, 3); diary(w, `寫給娘家弟弟的信被${m.name}拆開，原來是託弟弟買他最愛吃的點心。`); return [`信拆開一看，是寫給她娘家弟弟的，託弟弟從家鄉捎一罐醃梅子——${m.name}年輕時最愛吃的那種。`, `${m.name}把信原樣封好，讓小廝送了出去。那天晚上，他破天荒地去她房裡坐了很久。`]; }
              fav(w, -8); diary(w, `寫的信被${m.name}拆開了。`); diary(m, `拆了${w.name}的信，信是寫給一個年輕男子的。`); chron(`${m.name}截下了年輕${w.name}寫給他人的書信`, m, w);
              return [`信是寫給一個年輕人的，沒有一句越矩的話，只說院子裡的海棠開了，問他那邊的春天來了沒有。`, `${m.name}看完，什麼也沒說，把信扔進了火盆。從那天起，${w.name}再也沒寫過信。`]; }],
            ["裝作沒看見", "", () => { diary(m, `撞見${w.name}託人送信，裝作沒看見。`);
              return [`${m.name}看了那小廝一眼，揮揮手讓他走了。`, `他這輩子見過的事太多了。有些信，不拆比拆了好。`]; }],
            ["讓她自己說", "", () => { fav(w, 2); diary(w, `${m.name}問起她寫的信，她說了實話。`);
              return [`${m.name}把信還給${w.name}，只問：「寫給誰的？」`, `${w.name}愣了半天，最後說了實話。說完，兩個人都很久沒有開口。那一晚，是他們成親以來說話最多的一晚。`]; }]
          ]
        };
      }
    },
    {
      id: "heir", w: 2, title: "庶子出頭",
      find() {
        const hs = shuffle(state.families.map(headOf).filter(h => alive(h) && h.gender === "男"));
        for (const h of hs) {
          const ks = (h.childIds || []).map(P).filter(k => alive(k) && k.gender === "男" && (age(k) ?? 0) >= 14);
          const d = ks.find(k => k.role === "嫡支子女"), s = ks.filter(k => k.role === "庶出子女").sort((a, b) => learn(b) + (b.degree ? 50 : 0) - learn(a) - (a.degree ? 50 : 0))[0];
          if (d && s && (learn(s) + (s.degree ? 50 : 0)) > (learn(d) + (d.degree ? 50 : 0))) return [h.id, d.id, s.id];
        }
        return null;
      },
      teaser: ([h, d, s]) => `都說${h.name}想讓庶出的${s.name}接位。`,
      play([h, d, s]) {
        return {
          body: [`坊間近來議論紛紛：${famOf(h)}的家主${h.name}，怕是要壞了規矩。`, `嫡長子${d.name}為人平平，庶出的${s.name}${s.degree ? "卻已中了" + s.degree : "卻是族學裡數一數二的"}。有人親耳聽見，${h.name}在酒席上說了一句：「若論本事，老${s.name.slice(-1)}比他哥哥強。」`, `這話傳到後院，${d.name}的生母當晚就病了。`],
          choices: [
            ["堅持立嫡", "", () => { diary(s, `父親${h.name}當眾說，家業還是要交給嫡長子。`); diary(d, `父親當眾表明由他承繼家業。`);
              return [`${h.name}在家宴上當著全族的面說：「長幼有序，家業是${d.name}的。」`, `${s.name}起身敬酒，面上看不出什麼。散席後，有人看見他一個人在書房坐到天亮。`]; }],
            ["屬意庶子", "家聲 −1，嫡庶結怨", () => { bump(F(h.familyId), "prestige", -1); diary(d, `父親屬意庶弟${s.name}接位，心中不平。`); diary(s, `父親屬意由他接位，嫡兄${d.name}從此不再與他說話。`); chron(`${famOf(h)}家主${h.name}屬意庶子${s.name}承繼家業`, h, s);
              return [`${h.name}把族裡的帳本交給了${s.name}。族老們聯名上書，說這是亂了禮法。`, `${famOf(h)}家聲 −1。${d.name}從那天起搬出了正院。`]; }],
            ["讓兩人各憑本事", "", () => { diary(d, `父親說家業各憑本事。`); diary(s, `父親說家業各憑本事。`);
              return [`${h.name}誰也沒有點名，只說：「三年之後，誰把家業打理得好，就是誰的。」`, `從此兄弟倆見面都客客氣氣的。客氣得讓人害怕。`]; }]
          ]
        };
      }
    },
    {
      id: "couplet", w: 3, title: "對得出就嫁",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 17 && (age(p) ?? 99) <= 28 && (learn(p) >= 40 || p.degree)));
        return ws[0] ? [ws[0].id] : null;
      },
      teaser: ([w]) => `才女${w.name}放話：對得出她的上聯，她就嫁。`,
      play([w]) {
        const men = shuffle(living().filter(p => p.gender === "男" && free(p) && hasFam(p) && p.familyId !== w.familyId && !kin(p, w) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 32 && p !== emperorP()));
        const best = men.slice().sort((a, b) => learn(b) + (b.degree ? 40 : 0) - learn(a) - (a.degree ? 40 : 0))[0];
        return {
          best,
          body: [`各位，今天這段是喜事——也可能不是。`, `${famOf(w)}的${w.name}，${w.degree ? "中過" + w.degree : "讀書比兄弟們都強"}，上門提親的人踏破了門檻，她一個也看不上。前幾天，她在家門口貼了一副上聯，說：誰對得出下聯，她就嫁誰。`, `上聯是：「煙鎖池塘柳」。五個字，偏旁暗藏金木水火土。全城的才子對了半個月，沒一個對得上。`],
          choices: [
            best ? [`讓${best.name}對出來`, "結下緣分", () => { setThread(best, w, learn(best) >= 50 || best.degree ? "token" : "met", "對出上聯"); diary(w, `貼出的上聯，被${famOf(best)}的${best.name}對上了。`); diary(best, `對出了${w.name}的上聯。`); chron(`${best.name}對出${w.name}的上聯「煙鎖池塘柳」`, best, w);
              return [`第十七天，${famOf(best)}的${best.name}揭下了那張紙，在底下寫了五個字：「炮鎮海城樓」。`, `${w.name}看了很久，說：「勉強。」可她把那張紙收進了妝匣。（兩人結下緣分，議親時加分）`]; }] : null,
            ["始終沒人對得出", "才名遠揚", () => { bump(F(w.familyId), "prestige", 1); diary(w, `貼出的上聯，全城無人能對。`); chron(`${w.name}的上聯「煙鎖池塘柳」，全城無人能對`, w);
              return [`那張紙在門口貼到褪了色，也沒人揭下來。`, `${w.name}的才名倒是傳遍了天下。${famOf(w)}家聲 +1。只是她的婚事，又往後拖了一年。`]; }],
            ["長輩把紙撕了", "", () => { diary(w, `貼出的上聯被長輩撕了，說女子不該如此張揚。`);
              return [`族裡的長輩看不下去，親手把那張紙撕了，說這是把家門當成了戲台。`, `${w.name}沒有哭也沒有鬧，只是從那天起，再也不肯見任何上門提親的人。`]; }]
          ].filter(Boolean)
        };
      }
    },
    {
      id: "foundling", w: 1, title: "門口的襁褓",
      find() {
        const fs = shuffle(state.families.filter(f => alive(headOf(f))));
        return fs[0] ? [headOf(fs[0]).id] : null;
      },
      teaser: ([h]) => `${famOf(h)}門口，天沒亮就多了一個襁褓。`,
      play([h]) {
        const f = F(h.familyId), mark = pick(["蘭", "玉", "瑾", "念", "安", "昭"]);
        return {
          body: [`這一段，說的是一個孩子。`, `那天天還沒亮，${famLabel(f)}的門房開門掃地，門檻外放著一個竹籃，籃裡是個不足月的嬰孩，裹著上好的蜀錦。`, `襁褓裡塞著一塊羊脂玉佩，刻著一個「${mark}」字。這樣的玉，不是尋常人家拿得出來的。`],
          choices: [
            ["收養入譜", "族譜多一人", () => {
              const g = Math.random() < .5 ? "男" : "女", N = window.zongzuNaming;
              const name = N ? N.makeName(f.id, g, h, null) : f.name + mark;
              let kid = null; try { kid = addPerson({ name, gender: g, role: "庶出子女", familyId: f.id, occupation: "", residence: h.residence || "", ageOrBirthInput: String(Y()), notes: `星曆 ${Y()} 年在${famLabel(f)}門口拾得，襁褓中有一塊刻著「${mark}」字的玉佩，身世不明。` }); } catch (e) {}
              if (kid) { try { linkParentChild(h, kid, {}); normalizeRelations(); } catch (e) {} diary(kid, `襁褓中留著一塊刻「${mark}」字的玉佩，身世不明。`); try { recordChronicle({ year: Y(), kind: "birth", personId: kid.id, name: kid.name, fatherId: h.id }); } catch (e) {} }
              diary(h, `門口拾得一名嬰孩，收養入譜。`); chron(`${famLabel(f)}門口拾得嬰孩，收養入譜`, h, kid);
              return [`${h.name}抱起孩子看了很久，說：「既然送到我家門口，就是我家的人。」`, kid ? `孩子取名${kid.name}，記在${h.name}名下。那塊玉佩，${h.name}收了起來，說等孩子長大再給${he(kid)}。` : `孩子留了下來。`]; }],
            ["暗中查那塊玉佩", "留下一個謎", () => { diary(h, `門口拾得嬰孩，暗中追查玉佩的來歷。`); chron(`${famLabel(f)}門口拾得嬰孩，玉佩來歷成謎`, h);
              return [`${h.name}派人拿著玉佩跑遍了城裡的玉器行。只有一個老師傅看了說：「這是宮裡的手藝。」再問，他就什麼都不肯說了。`, `孩子送去了城外的善堂。那塊玉，鎖進了${h.name}的書房暗格。`]; }],
            ["送去善堂", "", () => { diary(h, `門口拾得嬰孩，送去了善堂。`);
              return [`孩子連同玉佩一起送去了善堂，${h.name}另外捐了一筆錢。`, `過了些年，有人在善堂門口看見一個戴斗笠的人，站了很久，最後放下一包銀子走了。`]; }]
          ]
        };
      }
    },
    {
      id: "disguise", w: 1, title: "書院裡的假公子",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 13 && (age(p) ?? 99) <= 20 && learn(p) >= 25));
        return ws[0] ? [ws[0].id] : null;
      },
      teaser: ([w]) => `書院裡那個最用功的新生，好像是個姑娘。`,
      play([w]) {
        return {
          body: [`說書人一拍醒木：「今天說個祝英台！」`, `城南書院今年收了一個新生，自稱「${w.name.slice(0, 1)}公子」，生得清秀，不愛說話，文章卻寫得極好，先生誇了又誇。`, `只是同窗們發現，這位${w.name.slice(0, 1)}公子從不跟大家一起去河邊洗澡，下雨天鞋濕了也不肯換。前天，有人在他書箱裡翻出了一支銀簪。——那正是${famOf(w)}的${w.name}。`],
          choices: [
            ["當場揭穿", "家聲 −1", () => { bump(F(w.familyId), "prestige", -1); diary(w, `女扮男裝入書院，被同窗揭穿。`); chron(`${famOf(w)}的${w.name}女扮男裝入書院，被揭穿`, w);
              return [`消息傳開，${famOf(w)}的人連夜把她接了回去。`, `先生卻在她的最後一篇文章上批了八個字：「可惜是女子，可惜了。」${famOf(w)}家聲 −1。`]; }],
            ["同窗替她保密", "學識 +6", () => { w.study = Object.assign({ learn: 0, on: false }, w.study || {}); w.study.learn = Math.min(100, (w.study.learn || 0) + 6); diary(w, `女扮男裝在書院讀書，同窗們發現了，卻替她瞞了下來。`);
              return [`那個翻出銀簪的同窗，把簪子悄悄放回了她的書箱，什麼也沒說。`, `${w.name}在書院又讀了一年，學識 +6。後來她離開那天，全班同窗都來送她，誰也沒提那支簪子。`]; }],
            ["讓她堂堂正正讀下去", "記入年史", () => { w.study = Object.assign({ learn: 0, on: false }, w.study || {}); w.study.learn = Math.min(100, (w.study.learn || 0) + 3); diary(w, `女扮男裝入書院被發現後，山長准她以女子身分留下讀書。`); chron(`城南書院山長准${w.name}以女子身分留院讀書`, w);
              return [`山長聽說了，把${w.name}叫去，看了她三篇文章，最後說：「書院收的是讀書人。」`, `第二天，${w.name}換回了女裝，坐回原來的位子。全城為這件事吵了一整年。`]; }]
          ]
        };
      }
    },
    {
      id: "grabgroom", w: 3, title: "榜下捉婿",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "男" && free(p) && hasFam(p) && ["舉人", "進士", "狀元"].includes(p.degree) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 36));
        for (const m of ms) {
          const ws = shuffle(living().filter(w => w.gender === "女" && free(w) && hasFam(w) && !isConsort(w) && w.familyId !== m.familyId && !kin(m, w) && (age(w) ?? 0) >= 16 && (age(w) ?? 99) <= 24 && w.role !== "附庸"));
          const byFam = []; ws.forEach(w => { if (!byFam.some(x => x.familyId === w.familyId)) byFam.push(w); });
          if (byFam.length >= 2) return [m.id, ...byFam.slice(0, 3).map(w => w.id)];
        }
        return null;
      },
      teaser: ([m]) => `${P(m) ? P(m).name : ""}一出榜就被好幾家的家丁團團圍住。`,
      play([m, ...ws]) {
        return {
          body: [`放榜那天，榜下比菜市場還熱鬧。`, `${famOf(m)}的${m.name}才看到自己的名字，就被三四個家丁一把架住——${ws.map(w => famOf(w)).join("、")}都派了人來，要「捉」這位新科${m.degree}回去當女婿。`, `家丁們拉著他的袖子、扯著他的腰帶，誰也不肯撒手。${m.name}的帽子都被擠掉了。`],
          choices: [
            ...ws.map(w => [`被${famOf(w)}捉了去`, `與${w.name}定親`, () => { betroth(m, w); diary(m, `放榜那天被${famOf(w)}「捉」去當女婿，與${w.name}定了親。`); diary(w, `家裡在榜下捉了新科${m.degree}${m.name}，與她定了親。`); chron(`榜下捉婿：新科${m.degree}${m.name}被${famOf(w)}捉去，與${w.name}定親`, m, w);
              return [`${famOf(w)}的家丁力氣最大，硬是把${m.name}塞進了轎子。`, `進了門，${w.name}隔著屏風看了他一眼——帽子歪了，衣裳破了，臉上還有個巴掌印。她忍不住笑出聲來。當天晚上，兩家就換了庚帖。`]; }]),
            ["他掙脫了，誰也不要", "", () => { diary(m, `放榜那天被好幾家榜下捉婿，硬是掙脫跑了。`); chron(`新科${m.degree}${m.name}榜下掙脫，誰家的女婿都不做`, m);
              return [`${m.name}一矮身，從家丁胳膊底下鑽了出去，連鞋都跑掉了一隻。`, `第二天全城都在傳：今年新科，有一位是光著一隻腳跑回家的。`]; }]
          ]
        };
      }
    },
    {
      id: "jealous", w: 3, title: "醋罈子翻了",
      find() {
        const hs = shuffle(living().filter(p => p.gender === "男" && (age(p) ?? 0) >= 18 && wifeOf(p) && alive(wifeOf(p)) && concsOf(p).length));
        for (const h of hs) { const c = concsOf(h).filter(x => (age(x) ?? 0) >= 18).sort((a, b) => (age(a) ?? 99) - (age(b) ?? 99))[0]; if (c) return [h.id, wifeOf(h).id, c.id]; }
        return null;
      },
      teaser: ([h, w, c]) => `${w.name}把${h.name}的書房砸了，聽說是為了${c.name}。`,
      play([h, w, c]) {
        return {
          body: [`今天說一段河東獅吼。`, `${famOf(h)}的${h.name}，前些日子給${c.name}買了一支點翠的步搖，偏偏記錯了日子——那天正是正室${w.name}的生辰。`, `${w.name}什麼也沒說，只是當天下午，${h.name}的書房被砸了個稀爛：硯台、筆架、他最寶貝的那幅前朝字畫，全進了池塘。`],
          choices: [
            ["哄夫人", `${w.name} +4、${c.name} −2`, () => { fav(w, 4); fav(c, -2); diary(w, `生辰那天砸了書房，${h.name}賠了一整天的不是。`); diary(c, `${h.name}為了哄夫人，把給她的步搖收回去了。`);
              return [`${h.name}在${w.name}門外站了一個時辰，最後把那支步搖從${c.name}那兒要回來，雙手捧給了夫人。`, `${w.name}接過去，看也沒看就賞了丫鬟。可那天晚上，她房裡的燈亮到很晚。`]; }],
            [`護著${c.name}`, `${w.name} −6、${c.name} +3`, () => { fav(w, -6); fav(c, 3); diary(w, `生辰那天，${h.name}護著${c.name}，她把書房砸了。`); diary(c, `夫人大鬧，${h.name}護著她。`); chron(`${famOf(h)}後院不寧：${w.name}怒砸書房`, w, c);
              return [`${h.name}當著全家的面說：「東西是我買的，跟${c.name}無關。」`, `${w.name}冷笑一聲，轉身就回了娘家，一住就是一個月。這件事成了那一年各家女眷茶會上最愛講的笑話。`]; }],
            ["躲去書房（已經沒了）", "兩人各 −1", () => { fav(w, -1); fav(c, -1); diary(h, `夫人砸了書房，他無處可躲，在花園的亭子裡睡了三晚。`);
              return [`${h.name}想躲進書房，推開門才想起書房已經沒了。`, `他在花園的亭子裡睡了三個晚上，被蚊子叮得滿頭包。兩邊的人都沒有來找他。`]; }]
          ]
        };
      }
    },
    {
      id: "rivals", w: 2, title: "兩位閨秀看上同一人",
      find() {
        const men = shuffle(living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 17 && (age(p) ?? 99) <= 28 && p !== emperorP()));
        const ws = living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24);
        for (const m of men) { const c = shuffle(ws.filter(w => w.familyId !== m.familyId && !kin(m, w))); const a = c[0], b = c.find(x => x.familyId !== (a && a.familyId)); if (a && b) return [m.id, a.id, b.id]; }
        return null;
      },
      teaser: ([m, a, b]) => `${a.name}和${b.name}，在詩會上為了${m.name}較上了勁。`,
      play([m, a, b]) {
        return {
          body: [`這一段，說的是兩位閨秀。`, `${famOf(m)}的${m.name}在詩會上作了一首詠梅，滿座叫好。散席時，${famOf(a)}的${a.name}託丫鬟送去一方親手繡的帕子；誰知前腳剛走，${famOf(b)}的${b.name}後腳就送去了一盒親手做的梅花糕。`, `兩樣東西擺在${m.name}的案頭。兩家的丫鬟，在門外互相瞪著眼。`],
          choices: [
            [`他收下了${a.name}的帕子`, `與${a.name}結下緣分`, () => { setThread(m, a, "met", "詩會贈帕"); diary(a, `詩會後送帕子給${m.name}，他收下了。`); diary(b, `詩會後送梅花糕給${m.name}，被他退了回來，心中不快。`); chron(`詩會之後，${a.name}與${b.name}為${m.name}爭風`, a, b);
              return [`${m.name}把帕子收進袖子，梅花糕原封不動地退了回去。`, `${b.name}聽說了，當著丫鬟的面把那盒糕倒進了池塘。這一年各家的花宴，她與${a.name}從不同桌。`]; }],
            [`他收下了${b.name}的梅花糕`, `與${b.name}結下緣分`, () => { setThread(m, b, "met", "詩會贈糕"); diary(b, `詩會後送梅花糕給${m.name}，他吃完了，還回了一首詩。`); diary(a, `詩會後送帕子給${m.name}，被他退了回來，心中不快。`); chron(`詩會之後，${a.name}與${b.name}為${m.name}爭風`, a, b);
              return [`${m.name}把梅花糕吃得乾乾淨淨，還附了一首詩讓人送回去。帕子，原樣退了。`, `${a.name}收到退回的帕子，拿剪子剪成了碎片。`]; }],
            ["他兩樣都退了", "誰也不得罪", () => { diary(m, `詩會後收到兩位閨秀的禮物，都退了回去。`);
              return [`${m.name}把帕子和糕點一起退了回去，附了一張字條：「心領了。」`, `兩位閨秀倒因此結成了好友，常常一起罵他不解風情。`]; }]
          ]
        };
      }
    },
    {
      id: "snack", w: 1, title: "半夜偷吃",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && isConsort(p) && (age(p) ?? 0) >= 18));
        return ws[0] ? [ws[0].id] : null;
      },
      teaser: ([w]) => `${w.name}半夜溜進御膳房，被人撞個正著。`,
      play([w]) {
        const e = emperorP();
        return {
          body: [`說書人一笑：「今天說個嘴饞的。」`, `宮裡規矩，過了戌時就不許再傳膳。偏偏${w.name}那天晚上餓得睡不著，換了一身宮女的衣裳，摸黑溜進了御膳房。`, `她才剛掀開一籠還溫著的蟹黃包，身後就有人咳了一聲。`],
          choices: [
            e ? [`回頭一看，是${e.name}`, "好感 +5", () => { fav(w, 5); diary(w, `半夜溜進御膳房偷吃，被${e.name}撞見，兩人分吃了一籠蟹黃包。`); if (e) diary(e, `半夜在御膳房撞見${w.name}偷吃。`); chron(`宮中傳聞：${w.name}深夜偷吃，與聖駕分食一籠蟹黃包`, w, e);
              return [`${e.name}也是餓醒了出來找吃的。兩人對看了一眼，誰也沒說話，各拿了一個包子。`, `那一籠蟹黃包，兩個人蹲在灶台邊分著吃完了。第二天，御膳房多了一條新規矩：戌時之後，給${w.name}留一籠。`]; }] : null,
            ["被管事嬤嬤撞見", "", () => { diary(w, `半夜溜進御膳房偷吃，被管事嬤嬤撞見，罰抄宮規。`);
              return [`管事嬤嬤提著燈，看清了是誰，臉都綠了。`, `${w.name}被罰抄宮規十遍。抄到第三遍，她在紙角畫了一個蟹黃包。`]; }],
            ["一個小宮女替她頂了罪", "", () => { diary(w, `半夜偷吃被發現，一個小宮女替她頂了罪，她暗中把人調到了身邊。`);
              return [`一個值夜的小宮女眼明手快，搶過那籠包子說是自己偷的，挨了十下手板。`, `第二天，${w.name}把那個小宮女要到了自己宮裡。從此她身邊多了一個最忠心的人。`]; }]
          ].filter(Boolean)
        };
      }
    },
    {
      id: "fortune", w: 2, title: "算命先生的一句話",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 12 && (age(p) ?? 99) <= 20));
        return ws[0] ? [ws[0].id] : null;
      },
      teaser: ([w]) => `算命先生說，${w.name}「貴不可言」。`,
      play([w]) {
        return {
          body: [`城隍廟前有個瞎眼的算命先生，據說說什麼準什麼。`, `${famOf(w)}的女眷去上香，順手讓他給${w.name}摸了摸骨。他摸了半天，忽然站起來，朝著${w.name}深深一揖，說了四個字：「貴不可言。」`, `這四個字當天就傳遍了半個城。`],
          choices: [
            ["家裡信了，四處宣揚", "家聲 +1，提親的人變多", () => { bump(F(w.familyId), "prestige", 1); diary(w, `算命先生說她「貴不可言」，家裡從此對她另眼相看。`); chron(`坊間傳聞：算命先生斷言${w.name}「貴不可言」`, w);
              return [`${famOf(w)}對外說得天花亂墜，上門打聽的人家多了好幾倍。${famOf(w)}家聲 +1。`, `只有${w.name}自己不以為然：「他眼睛都看不見，摸骨能摸出什麼？」`]; }],
            ["家裡覺得是禍不是福", "", () => { diary(w, `算命先生說她「貴不可言」，家裡卻怕招禍，從此不許她出門。`);
              return [`家中長輩聽了反而變了臉色：「貴不可言，也可能是不能言。」`, `從那天起，${w.name}被拘在家裡，連元宵燈市都不許去了。`]; }],
            ["原來先生收了錢", "", () => { diary(w, `算命先生說她「貴不可言」，後來才知道是有人花錢買的。`);
              return [`過了些天，有人看見那算命先生在酒館裡喝得爛醉，嘴裡嘟囔著：「一句話十兩銀子，這生意划算。」`, `到底是誰花的這十兩銀子，至今沒人知道。`]; }]
          ]
        };
      }
    },
    {
      id: "cricket", w: 2, title: "一隻蟋蟀",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "男" && hasFam(p) && (age(p) ?? 0) >= 14 && (age(p) ?? 99) <= 40 && p !== emperorP()));
        for (const m of ms) { const o = ms.find(x => x.familyId !== m.familyId); if (o) return [m.id, o.id]; }
        return null;
      },
      teaser: ([m, o]) => `${m.name}跟${o.name}鬥蟋蟀，押上了一座莊子。`,
      play([m, o]) {
        const fm = F(m.familyId), fo = F(o.familyId);
        return {
          body: [`秋天是鬥蟋蟀的季節。`, `${famOf(m)}的${m.name}花了三十兩銀子，買來一隻號稱「鐵頭將軍」的蟋蟀，連勝了十二場。這天，他遇上了${famOf(o)}的${o.name}和他的「青面虎」。`, `圍觀的人起鬨，兩人一時上頭，竟各自押上了家裡在城外的一座小莊子。`],
          choices: [
            ["鐵頭將軍贏了", `${famOf(m)}財帛 +4、${famOf(o)} −4`, () => { bump(fm, "wealth", 4); bump(fo, "wealth", -4); diary(m, `鬥蟋蟀贏了${o.name}一座莊子。`); diary(o, `鬥蟋蟀輸給${m.name}一座莊子，被家裡罰跪。`); chron(`${m.name}與${o.name}鬥蟋蟀，贏走一座莊子`, m, o);
              return [`青面虎被咬斷了一條腿，${o.name}當場臉色發白。`, `莊子的地契第二天就送到了${famOf(m)}。${o.name}回家後被罰跪了三天祠堂。`]; }],
            ["青面虎贏了", `${famOf(o)}財帛 +4、${famOf(m)} −4`, () => { bump(fo, "wealth", 4); bump(fm, "wealth", -4); diary(o, `鬥蟋蟀贏了${m.name}一座莊子。`); diary(m, `鬥蟋蟀輸給${o.name}一座莊子。`); chron(`${o.name}與${m.name}鬥蟋蟀，贏走一座莊子`, o, m);
              return [`鐵頭將軍連勝十二場，第十三場敗了。`, `${m.name}把那隻蟋蟀放回了草叢裡，說：「你也累了。」地契，是他親手送過去的。`]; }],
            ["兩隻蟋蟀都跳跑了", "", () => { diary(m, `與${o.name}鬥蟋蟀，兩隻都跳跑了。`); diary(o, `與${m.name}鬥蟋蟀，兩隻都跳跑了，兩人一起趴在地上找了半天。`);
              return [`罐子一開，兩隻蟋蟀對看了一眼，一齊跳了出去，鑽進了人堆裡。`, `${m.name}和${o.name}趴在地上找了半天，一隻也沒找到，倒成了朋友。`]; }]
          ]
        };
      }
    },
    {
      id: "inlaw", w: 3, title: "上門被考",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && betrothedTo(p) && alive(betrothedTo(p)) && (age(p) ?? 0) >= 16));
        for (const w of ws) { const mo = (w.parentIds || []).map(P).find(x => alive(x) && x.gender === "女"); if (mo) return [betrothedTo(w).id, w.id, mo.id]; }
        return null;
      },
      teaser: ([m, w, mo]) => `${m.name}頭一回上門，被未來岳母${mo.name}考得滿頭大汗。`,
      play([m, w, mo]) {
        return {
          body: [`訂親之後，按規矩，${m.name}要到${famOf(w)}拜見未來的岳家。`, `${w.name}的母親${mo.name}出了名的難纏。${m.name}才坐下，茶還沒喝一口，她就開始考：讀過什麼書、一年收成多少、將來打算納幾房妾。`, `屏風後頭，${w.name}捏著帕子，大氣都不敢出。`],
          choices: [
            ["他對答如流", "岳家滿意", () => { diary(m, `頭一回上門拜見岳家，被${mo.name}考了一個時辰，對答如流。`); diary(mo, `考了未來女婿${m.name}一個時辰，挑不出毛病。`);
              return [`${m.name}一題一題答得滴水不漏。問到納妾，他說：「不納。」`, `${mo.name}挑了挑眉，半晌才說：「茶涼了，換一盞。」屏風後頭，${w.name}鬆了一口氣。`]; }],
            ["他答錯了最要緊的一題", "", () => { diary(m, `頭一回上門拜見岳家，答錯了話，被${mo.name}當場冷了臉。`); diary(w, `${m.name}上門時答錯了話，母親到現在還在數落他。`);
              return [`問到納妾，${m.name}老老實實地說：「看家裡的意思。」`, `${mo.name}當場就把茶盞放下了。那天晚上，${w.name}被母親叫去說了一夜的話。`]; }],
            [`${w.name}從屏風後頭走了出來`, "記入年史", () => { diary(w, `${m.name}上門被母親考校時，她從屏風後走出來替他解了圍。`); chron(`${w.name}當眾從屏風後走出，替未婚夫${m.name}解圍`, w, m);
              return [`考到第三題，屏風後頭忽然傳來一聲：「娘，夠了。」`, `${w.name}走出來，對${m.name}行了一禮。滿屋子的人都愣住了。${mo.name}看了女兒半天，竟然笑了：「行，你們自己的事，自己作主。」`]; }]
          ]
        };
      }
    },
    {
      id: "kidsfight", w: 3, title: "兩家孩子打起來了",
      find() {
        const ks = shuffle(living().filter(p => hasFam(p) && (age(p) ?? -1) >= 6 && (age(p) ?? 999) <= 12));
        for (const a of ks) { const b = ks.find(x => x.familyId !== a.familyId); if (b) return [a.id, b.id]; }
        return null;
      },
      teaser: ([a, b]) => `${a.name}和${b.name}在學堂裡打起來，打破了頭。`,
      play([a, b]) {
        return {
          body: [`學堂裡出了事。`, `${famOf(a)}的${a.name}和${famOf(b)}的${b.name}，為了一支毛筆吵了起來，越吵越凶，最後滾在地上扭打。先生趕到時，${b.name}的額頭已經磕出了血。`, `兩家的大人都被請到了學堂。`],
          choices: [
            [`${famOf(a)}登門賠罪`, `${famOf(a)}家聲 +1`, () => { bump(F(a.familyId), "prestige", 1); diary(a, `學堂裡與${b.name}打架，家裡帶著他登門賠罪。`); diary(b, `學堂裡被${a.name}打破了頭，${famOf(a)}登門賠罪。`);
              return [`${famOf(a)}的長輩押著${a.name}，提著兩盒點心登門賠罪。`, `${a.name}憋紅了臉，給${b.name}作了個揖。${famOf(a)}知禮的名聲傳了出去，家聲 +1。`]; }],
            ["兩家吵到了衙門", "兩家家聲各 −1", () => { bump(F(a.familyId), "prestige", -1); bump(F(b.familyId), "prestige", -1); diary(a, `學堂打架鬧到衙門。`); diary(b, `學堂打架鬧到衙門。`); chron(`${famOf(a)}與${famOf(b)}為孩子打架鬧上衙門`, a, b);
              return [`誰也不肯認錯，兩家的大人在學堂吵完，又吵到了衙門。`, `縣官聽完，哭笑不得，各打五十大板——打的是兩支毛筆。這件事成了全城的笑話，兩家家聲各 −1。`]; }],
            ["兩個孩子自己和好了", "", () => { diary(a, `與${b.name}打架之後，兩人成了最好的朋友。`); diary(b, `與${a.name}打架之後，兩人成了最好的朋友。`);
              return [`大人們還在吵，兩個孩子已經蹲在牆角，一人一半分著那支毛筆。`, `從那天起，他們成了學堂裡最好的一對朋友。`]; }]
          ]
        };
      }
    },
    {
      id: "opera", w: 2, title: "迷上了戲班名角",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && married(p) && !isConsort(p) && (age(p) ?? 0) >= 18 && (age(p) ?? 99) <= 40));
        for (const w of ws) { const h = spouseRels(w).map(r => P(r.id)).find(x => x && x.gender === "男"); if (h) return [w.id, h.id]; }
        return null;
      },
      teaser: ([w, h]) => `${w.name}一連聽了二十場戲，${h.name}的臉色越來越難看。`,
      play([w, h]) {
        return {
          body: [`城裡新來了一個戲班，唱小生的叫玉生煙，一開嗓，滿樓的夫人小姐都屏住了氣。`, `${famOf(w)}的${w.name}自從聽了一場，就再也坐不住了，一連包了二十場的雅座，還託人送去了一對玉扣。`, `這件事，${h.name}是從同僚的玩笑裡聽說的。`],
          choices: [
            [`${h.name}親自去聽了一場`, "", () => { diary(h, `${w.name}迷上了戲班的小生，他親自去聽了一場。`); diary(w, `${h.name}陪她去聽了一場戲。`);
              return [`${h.name}板著臉坐進雅座，聽到第二折，跟著拍子點起了頭。`, `散戲時，他悶悶地說了一句：「……是唱得好。」從此兩個人一起去。`]; }],
            ["把戲班請進府裡唱堂會", "財帛 −3", () => { bump(F(h.familyId), "wealth", -3); diary(w, `${h.name}把她迷上的戲班請進府裡唱了三天堂會。`); chron(`${h.name}為${w.name}請戲班入府唱堂會`, h, w);
              return [`${h.name}一咬牙，把整個戲班請進府裡唱了三天。`, `第三天，${w.name}偷偷說：「其實在府裡聽，沒有在樓裡熱鬧。」${h.name}差點把茶噴出來。財帛 −3。`]; }],
            ["不許她再去", "", () => { diary(w, `被${h.name}禁止再去聽戲。`); chron(`${h.name}禁止${w.name}出府聽戲`, h, w);
              return [`${h.name}下了令：從今往後，${w.name}出府要先問過他。`, `${w.name}什麼也沒說，只是那對沒送出去的玉扣，她一直收在枕頭底下。`]; }]
          ]
        };
      }
    },
    {
      id: "plagiary", w: 2, title: "詩會上的指控",
      find() {
        const ms = shuffle(living().filter(p => hasFam(p) && (age(p) ?? 0) >= 14 && (age(p) ?? 99) <= 35 && (learn(p) >= 15 || p.degree)));
        for (const a of ms) { const b = ms.find(x => x.familyId !== a.familyId && x.id !== a.id); if (b) return [a.id, b.id]; }
        return null;
      },
      teaser: ([a, b]) => `${b.name}當眾指控${a.name}的詩是抄來的。`,
      play([a, b]) {
        const strong = learn(a) >= 40 || !!a.degree;
        return {
          body: [`這一年的重陽詩會，出了一樁風波。`, `${famOf(a)}的${a.name}念完一首七律，滿座喝采。話音剛落，${famOf(b)}的${b.name}站了起來：「這首詩，我三年前在一本舊書裡見過。」`, `滿座一下子安靜了。`],
          choices: [
            [`${a.name}當場再作一首自證`, strong ? "他有真才實學" : "他學識不足", () => {
              if (strong) { bump(F(b.familyId), "prestige", -1); diary(a, `在詩會上被${b.name}誣指抄襲，當場再作一首，技驚四座。`); diary(b, `在詩會上指控${a.name}抄襲，反被打臉。`); chron(`重陽詩會，${a.name}被指抄襲，當場作詩自證`, a, b);
                return [`${a.name}也不辯解，提筆就寫，一炷香的工夫又成一首，比剛才那首還好。`, `${b.name}的臉一陣紅一陣白。那本「舊書」，他到底也沒拿出來。${famOf(b)}家聲 −1。`]; }
              bump(F(a.familyId), "prestige", -1); diary(a, `在詩會上被指抄襲，想當場作詩自證，卻寫不出來。`); chron(`重陽詩會，${a.name}被指抄襲，作詩自證未果`, a, b);
              return [`${a.name}提起筆，半天落不下去。墨滴在紙上，暈開一團。`, `他擱下筆走了。${famOf(a)}家聲 −1。`]; }],
            ["原來兩人讀的是同一本書", "", () => { diary(a, `詩會上被指抄襲，原來兩人讀過同一本舊書，一場誤會。`); diary(b, `詩會上指控${a.name}抄襲，原來是自己記錯了。`);
              return [`翻出那本舊書一對，原來書裡只有前兩句，後六句都是${a.name}自己續的。`, `${b.name}紅著臉賠了罪。兩人從此常常一起淘舊書。`]; }],
            ["不了了之", "", () => { diary(a, `詩會上被指抄襲，事情不了了之。`);
              return [`主人家出來打圓場，說今日是重陽，不提這個。`, `事情就這麼過去了。只是後來，${a.name}再也沒在詩會上念過自己的詩。`]; }]
          ]
        };
      }
    },
    {
      id: "cat", w: 1, title: "走失的貓",
      find() {
        const os = shuffle(living().filter(p => p.gender === "女" && (age(p) ?? 0) >= 50 && hasFam(p)));
        for (const o of os) { const k = shuffle(living().filter(x => hasFam(x) && x.familyId !== o.familyId && (age(x) ?? -1) >= 6 && (age(x) ?? 999) <= 16))[0]; if (k) return [o.id, k.id]; }
        return null;
      },
      teaser: ([o, k]) => `${o.name}的貓丟了，最後在${famOf(k)}找到。`,
      play([o, k]) {
        return {
          body: [`各位看官，今天說一隻貓。`, `${famOf(o)}的${o.name}養了一隻雪白的波斯貓，名叫「團雪」，平時睡的是錦緞墊子，吃的是現蒸的魚。前天，團雪不見了。${o.name}急得一天沒吃飯，派人滿城貼了告示。`, `今天一早，有人來報：團雪在${famOf(k)}的後院，被${k.name}抱在懷裡餵魚乾。`],
          choices: [
            [`${k.name}親自把貓送回去`, `${famOf(k)}家聲 +1`, () => { bump(F(k.familyId), "prestige", 1); diary(k, `撿到${o.name}走失的貓，親自送了回去，${o.name}很喜歡${he(k)}。`); diary(o, `走失的貓團雪被${k.name}送了回來。`);
              return [`${k.name}抱著團雪，一路送到了${famOf(o)}門口。`, `${o.name}一見就喜歡上了這個孩子，留${he(k)}吃了一頓飯，臨走還送了一塊玉。${famOf(k)}家聲 +1。`]; }],
            ["團雪自己不肯回去", "", () => { diary(o, `走失的貓團雪賴在${famOf(k)}不肯回來，她索性送給了${k.name}。`); diary(k, `${o.name}把愛貓團雪送給了${he(k)}。`); chron(`${o.name}愛貓團雪賴在${famOf(k)}，索性相贈`, o, k);
              return [`${o.name}親自來接，團雪卻一直往${k.name}懷裡鑽。`, `${o.name}看了半天，嘆氣：「罷了，貓也有貓的緣分。」團雪就這麼留了下來。`]; }],
            ["兩家為了一隻貓吵起來", "兩家家聲各 −1", () => { bump(F(o.familyId), "prestige", -1); bump(F(k.familyId), "prestige", -1); chron(`${famOf(o)}與${famOf(k)}為一隻貓爭執`, o, k);
              return [`${famOf(k)}說貓是自己跑來的，${famOf(o)}說是被拐走的，兩家吵到半條街都聽得見。`, `最後是團雪自己從牆頭跳回了${o.name}的院子。兩家的面子，倒是都丟光了。`]; }]
          ]
        };
      }
    },
    {
      id: "widower", w: 2, title: "老爺要續弦",
      find() {
        const ms = shuffle(living().filter(p => p.gender === "男" && (age(p) ?? 0) >= 48 && !married(p) && !betrothedTo(p) && (p.spouseRelations || []).length && hasFam(p) && p !== emperorP()));
        for (const m of ms) {
          const kid = (m.childIds || []).map(P).find(k => alive(k) && (age(k) ?? 0) >= 16);
          const w = shuffle(living().filter(x => x.gender === "女" && !married(x) && !betrothedTo(x) && !isConsort(x) && (age(x) ?? 0) >= 30 && (age(x) ?? 99) <= 50 && x.familyId !== m.familyId && !kin(m, x)))[0];
          if (kid && w) return [m.id, w.id, kid.id];
        }
        return null;
      },
      teaser: ([m, w]) => `喪偶多年的${m.name}，看上了${famOf(w)}的${w.name}。`,
      play([m, w, kid]) {
        return {
          body: [`這一段，說的是一樁老來的心事。`, `${famOf(m)}的${m.name}喪偶多年，今年${age(m)}了。這半年來，他常往城西的書肆跑，每回都「恰好」遇見來買書的${famOf(w)}${w.name}。`, `這事傳到家裡，${m.name}的${kid.gender === "女" ? "女兒" : "兒子"}${kid.name}第一個不答應。`],
          choices: [
            ["成全他們", "兩人定親", () => { betroth(m, w); diary(m, `喪偶多年後，與${w.name}定親。`); diary(w, `與${m.name}定親，是在書肆裡結下的緣分。`); diary(kid, `父親要續弦娶${w.name}，${he(kid)}起初不肯，後來也就認了。`); chron(`${m.name}續弦，與${w.name}定親`, m, w);
              return [`${kid.name}關在房裡想了三天，出來時只說了一句：「爹這些年，也夠苦了。」`, `兩家換了庚帖。書肆的掌櫃說，他早就看出來了。`]; }],
            [`${kid.name}出面攔下`, "", () => { diary(kid, `出面攔下了父親續弦的事。`); diary(m, `想續弦娶${w.name}，被${kid.name}攔了下來。`); diary(w, `與${m.name}的事，被他的${kid.gender === "女" ? "女兒" : "兒子"}攔了下來。`);
              return [`${kid.name}跪在${m.name}面前，說娘的牌位還在祠堂裡。`, `${m.name}沉默了很久，從此再也沒去過那家書肆。`]; }],
            ["兩人只做書友", "", () => { diary(m, `與${w.name}成了書友，常在書肆相遇，從不談別的。`); diary(w, `與${m.name}成了書友。`);
              return [`兩人誰也沒有說破。每個月初一，書肆裡總有兩個人，一個站在東邊的書架，一個站在西邊的書架。`, `掌櫃說，他們交換的書頁裡，夾著的都是讀書的心得。`]; }]
          ]
        };
      }
    },
    {
      id: "wrongbride", w: 1, title: "掀開蓋頭",
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && !isConsort(p) && spouseRels(p).some(r => r.marryYear != null && Y() - r.marryYear <= 1)));
        for (const w of ws) { const r = spouseRels(w).find(r => r.marryYear != null && Y() - r.marryYear <= 1); const h = P(r.id); if (h && h.gender === "男" && h !== emperorP()) return [h.id, w.id]; }
        return null;
      },
      teaser: ([h, w]) => `${h.name}新婚之夜掀開蓋頭，愣住了。`,
      play([h, w]) {
        return {
          body: [`說書人壓低聲音：「這一段，可是新婚之夜的事。」`, `${famOf(h)}的${h.name}迎娶${famOf(w)}的${w.name}。議親時，媒人說新娘子「溫柔嫻靜、不愛說話」。`, `洞房花燭，${h.name}掀開蓋頭——新娘子正嚼著一塊偷藏的喜餅，嘴角還沾著芝麻，兩人四目相對。`],
          choices: [
            ["他笑出了聲", "", () => { fav(w, 4); diary(h, `新婚之夜掀開蓋頭，新娘正在偷吃喜餅。`); diary(w, `新婚之夜偷吃喜餅被${h.name}撞見，他笑了一整晚。`);
              return [`${h.name}愣了一下，忽然笑出聲來，笑得直不起腰。`, `${w.name}把剩下的半塊餅遞過去：「餓了一整天，你要不要也吃一口？」那一晚，兩個人分完了一整盤喜餅。`]; }],
            ["他板著臉說不合規矩", "", () => { fav(w, -3); diary(w, `新婚之夜偷吃喜餅，被${h.name}說不合規矩。`);
              return [`${h.name}皺起眉頭：「這不合規矩。」`, `${w.name}把餅放下，擦了擦嘴，規規矩矩地坐好。從那天起，她在他面前再也沒有笑過那麼開心。`]; }],
            ["原來媒人說的全是假話", "記入年史", () => { diary(h, `新婚後才發現，媒人說的「溫柔嫻靜」全是假話。`); diary(w, `嫁過來後，${h.name}才發現她一點也不嫻靜。`); chron(`坊間笑談：${h.name}娶妻方知媒人之言不可信`, h, w);
              return [`過了三天，${h.name}就發現了：新娘子會騎馬、會射箭，罵起人來能把管家罵哭。`, `他去找媒人算帳，媒人兩手一攤：「她跟我說話的時候，確實不愛說話啊。」這段笑話，在城裡傳了好幾年。`]; }]
          ]
        };
      }
    },
    // ---------- 節令奇聞：只在節日當月出現 ----------
    {
      id: "f-riddle", w: 2, title: "燈謎狀元", fest: "元宵", month: [0],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 28 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; if (m) return [w.id, m.id]; }
        return null;
      },
      teaser: ([w, m]) => `元宵燈市，${w.name}一口氣猜中了十九道燈謎，只剩最後一道。`,
      play([w, m]) {
        return {
          body: [`正月十五，城中最大的燈樓掛出二十道燈謎，誰全猜中，誰就能拿走樓頂那盞八角走馬燈。`, `${famOf(w)}的${w.name}一路猜到第十九道，圍觀的人越聚越多。最後一道謎掛得最高，她踮著腳正要念，身旁有人也伸手去揭——是${famOf(m)}的${m.name}，他也猜到了第十九道。`],
          choices: [
            [`${w.name}搶先說出謎底`, "家聲 +1", () => { bump(F(w.familyId), "prestige", 1); diary(w, `元宵燈市猜中二十道燈謎，贏走了燈樓的走馬燈。`); diary(m, `元宵燈市猜燈謎，最後一道被${w.name}搶先猜中。`); chron(`元宵燈市，${w.name}連猜二十道燈謎奪得燈王`, w, m);
              return [`「是『月』字！」${w.name}脫口而出。燈樓的掌櫃敲了一聲鑼，八角走馬燈到了她手裡。`, `第二天，「${famOf(w)}出了個燈謎狀元」傳遍全城。${famOf(w)}家聲 +1。`]; }],
            ["兩人同時說出謎底", "結下緣分", () => { setThread(m, w, "met", "元宵同猜燈謎"); diary(w, `元宵燈市與${m.name}同時猜中最後一道燈謎。`); diary(m, `元宵燈市與${w.name}同時猜中最後一道燈謎。`); chron(`元宵燈市，${m.name}與${w.name}同時猜中最後一道燈謎`, m, w);
              return [`兩人異口同聲說出謎底，說完都愣了。掌櫃哈哈大笑，說燈只有一盞，請兩位自己商量。`, `${m.name}把燈遞給了她，只要了燈上的一張謎面紙。（兩人結下緣分，議親時加分）`]; }],
            [`${w.name}把燈讓給了他`, "一面之緣", () => { setThread(m, w, "glimpse", "元宵讓燈"); diary(w, `元宵燈市，把最後一道燈謎讓給了一位公子。`);
              return [`${w.name}看了他一眼，收回了手，轉身走進了人群。`, `${m.name}拿著燈追了半條街，到底沒追上。他只記得她的斗篷是杏色的。`]; }]
          ]
        };
      }
    },
    {
      id: "f-kite", w: 3, title: "斷線的紙鳶", fest: "清明", month: [1],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 28 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; if (m) return [w.id, m.id]; }
        return null;
      },
      teaser: ([w, m]) => `清明放紙鳶，${w.name}的紙鳶斷了線，落進了${famOf(m)}的院子。`,
      play([w, m]) {
        return {
          body: [`清明前後，城裡的天空掛滿了紙鳶。`, `${famOf(w)}的${w.name}放的是一隻自己糊的燕子，飛得最高。一陣風來，線斷了，燕子晃晃悠悠飄過了三道院牆，落進了${famOf(m)}的後院。`, `撿到它的，是正在院子裡讀書的${m.name}。燕子的翅膀上，寫著一行小字。`],
          choices: [
            ["他親自送回去", "結下緣分", () => { setThread(m, w, "met", "清明送紙鳶"); diary(m, `清明撿到${w.name}斷線的紙鳶，親自送了回去。`); diary(w, `清明紙鳶斷了線，${m.name}親自送了回來。`); chron(`清明，${m.name}拾得${w.name}斷線紙鳶，登門奉還`, m, w);
              return [`${m.name}捧著紙鳶上門，說是「物歸原主」。${w.name}躲在廊柱後頭，看見他把燕子翅膀上那行字，仔細地補了一筆墨。`, `（兩人結下緣分，議親時加分）`]; }],
            ["他在翅膀上回了一行字", "一面之緣", () => { setThread(m, w, "glimpse", "紙鳶題字"); diary(m, `在${w.name}的紙鳶上回了一行字，託人送還。`); diary(w, `斷線的紙鳶送回來時，翅膀上多了一行陌生人的字。`);
              return [`${m.name}在那行小字底下，又添了一行，託門房送了回去。`, `${w.name}看了很久。第二年清明，那隻燕子又飛起來了，這一次，線始終沒斷。`]; }],
            ["被他家的小孩撕壞了", "", () => { diary(w, `清明斷線的紙鳶落進別家院子，被孩子撕壞了。`);
              return [`還沒等${m.name}拿穩，家裡的小侄子就搶過去，三兩下撕成了兩半。`, `${m.name}賠了一隻新的過去。新的那隻，翅膀上沒有字。`]; }]
          ]
        };
      }
    },
    {
      id: "f-shoe", w: 1, title: "水邊的繡鞋", fest: "上巳", month: [2],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 30 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; if (m) return [w.id, m.id]; }
        return null;
      },
      teaser: ([w, m]) => `上巳祓禊，${w.name}的一隻繡鞋被水沖走，落到了${m.name}手裡。`,
      play([w, m]) {
        return {
          body: [`三月初三，女眷們在溪邊祓禊，脫了鞋在淺水裡洗腳。`, `${famOf(w)}的${w.name}一不留神，一隻繡鞋被水沖走了。那鞋順著溪水漂了半里，被下游釣魚的${famOf(m)}${m.name}撈了起來。`, `一隻姑娘家的繡鞋，在這個年頭，可不是小事。`],
          choices: [
            ["他託媒人送回去", "結下緣分", () => { setThread(m, w, "met", "上巳還鞋"); diary(m, `上巳撈到${w.name}的繡鞋，託媒人鄭重送回。`); diary(w, `上巳被沖走的繡鞋，${m.name}託媒人送了回來。`); chron(`上巳，${m.name}託媒送還${w.name}的繡鞋`, m, w);
              return [`${m.name}沒有聲張，用錦盒裝了，託城裡最有名的媒人送回去。`, `媒人一進門，${famOf(w)}的長輩就明白了。（兩人結下緣分，議親時加分）`]; }],
            ["他拿著鞋四處打聽", "女方家聲 −1", () => { bump(F(w.familyId), "prestige", -1); setThread(m, w, "glimpse", "上巳拾鞋"); diary(w, `上巳繡鞋被沖走，被人拿著四處打聽，鬧得滿城皆知。`); chron(`上巳，${w.name}的繡鞋被${m.name}拾得，滿城傳聞`, m, w);
              return [`${m.name}拿著鞋沿著溪邊一家一家問，問到第三家，全城都知道了。`, `鞋是找到主人了，${w.name}卻在家裡哭了一整天。${famOf(w)}家聲 −1。`]; }],
            ["丫鬟追了半里撿回來", "", () => { diary(w, `上巳繡鞋被沖走，丫鬟追了半里路才搶回來。`);
              return [`${w.name}的丫鬟提著裙子沿溪狂奔，在${m.name}伸手之前一把把鞋搶了回來。`, `${m.name}只看見一個氣喘吁吁的丫鬟，和遠處一個單腳站著、羞得滿臉通紅的姑娘。`]; }]
          ]
        };
      }
    },
    {
      id: "f-zongzi", w: 2, title: "粽子裡的字條", fest: "端午", month: [4],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 28 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; const dad = m && (m.parentIds || []).map(P).find(x => alive(x) && x.gender === "男"); if (m && dad) return [w.id, m.id, dad.id]; }
        return null;
      },
      teaser: ([w, m]) => `${w.name}把字條包進粽子送去${famOf(m)}，結果送錯了人。`,
      play([w, m, dad]) {
        return {
          body: [`端午，各家互送粽子。`, `${famOf(w)}的${w.name}親手包了一串，其中一顆用紅繩繫著，裡頭藏了一張字條，是給${famOf(m)}的${m.name}的。`, `誰知送粽子的小廝分錯了，那顆繫紅繩的，到了${m.name}的父親${dad.name}手上。${dad.name}剝開粽葉，字條掉了出來。`],
          choices: [
            [`${dad.name}笑著轉交給兒子`, "結下緣分", () => { setThread(m, w, "met", "端午粽中字條"); diary(dad, `端午剝粽子剝出一張字條，原來是給兒子${m.name}的。`); diary(m, `端午收到${w.name}藏在粽子裡的字條，是父親轉交的。`); diary(w, `端午藏在粽子裡的字條送錯了人，所幸${m.name}的父親沒有怪罪。`); chron(`端午，${w.name}藏在粽中的字條誤送${dad.name}之手`, w, m);
              return [`${dad.name}把字條看了兩遍，笑著讓人叫來${m.name}：「這是你的吧？粽子我吃了，字條還你。」`, `${m.name}的臉紅到了耳根。（兩人結下緣分，議親時加分）`]; }],
            [`${dad.name}登門興師問罪`, "女方家聲 −1", () => { bump(F(w.familyId), "prestige", -1); diary(w, `端午藏在粽子裡的字條被${dad.name}發現，登門問罪。`); chron(`端午，${dad.name}因粽中字條登門${famOf(w)}`, dad, w);
              return [`${dad.name}板著臉拿著字條上了${famOf(w)}的門，說：「姑娘家的心思，我們高攀不起。」`, `${w.name}被罰禁足一個月。${famOf(w)}家聲 −1。`]; }],
            ["字條上只寫了「粽子好吃嗎」", "", () => { diary(w, `端午在粽子裡藏了一張字條，只寫了「粽子好吃嗎」。`);
              return [`${dad.name}展開字條，上頭只有五個字：「粽子好吃嗎？」`, `他想了想，提筆回了兩個字：「好吃。」讓人送回了${famOf(w)}。${w.name}收到回信時，愣了半天。`]; }]
          ]
        };
      }
    },
    {
      id: "f-yuelao", w: 2, title: "月老廟裡的願", fest: "七夕", month: [6],
      find() {
        const hs = shuffle(living().filter(p => p.gender === "男" && (age(p) ?? 0) >= 20 && wifeOf(p) && alive(wifeOf(p)) && concsOf(p).length));
        for (const h of hs) { const c = concsOf(h).filter(x => (age(x) ?? 0) >= 18)[0]; if (c) return [h.id, wifeOf(h).id, c.id]; }
        return null;
      },
      teaser: ([h, w]) => `七夕夜，${h.name}在月老廟裡聽見了${w.name}許的願。`,
      play([h, w, c]) {
        return {
          body: [`七夕夜，月老廟裡擠滿了求姻緣的人。`, `${famOf(h)}的${h.name}陪著同僚來湊熱鬧，走到神像後頭，忽然聽見一個熟悉的聲音在低聲許願——是他的正室${w.name}。`, `她說的是：「求月老讓他……別再往家裡添人了。」`],
          choices: [
            ["他當場從神像後走出來", `${w.name} +6、${c.name} −2`, () => { fav(w, 6); fav(c, -2); diary(w, `七夕在月老廟許願，被${h.name}聽見了，他當場許諾不再納妾。`); diary(h, `七夕在月老廟聽見${w.name}的願，當場許諾。`); chron(`七夕，${h.name}在月老廟向${w.name}許諾`, h, w);
              return [`${h.name}從神像後走出來，${w.name}嚇得手裡的香都掉了。`, `他把香撿起來，替她插進香爐，說：「好。」${c.name}後來聽說了這件事，一整晚沒有出房門。`]; }],
            ["他假裝沒聽見", "", () => { diary(h, `七夕在月老廟聽見${w.name}的願，假裝沒聽見。`);
              return [`${h.name}悄悄退了出去，跟同僚說廟裡人太多，換個地方喝酒。`, `那一夜他喝得很醉。回府時，${w.name}已經睡了，桌上留著一盞溫著的醒酒湯。`]; }],
            [`${c.name}也來許了同一個願`, "", () => { diary(w, `七夕在月老廟許願，發現${c.name}也許了同一個願。`); diary(c, `七夕在月老廟許願，與${w.name}撞了個正著。`); chron(`七夕月老廟，${w.name}與${c.name}許了同一個願`, w, c);
              return [`${w.name}剛起身，就看見${c.name}也跪在旁邊，嘴裡念著幾乎一模一樣的話。`, `兩個女人對看了一眼，竟一起笑了出來。那一晚，她們在廟門口的茶棚坐了很久。`]; }]
          ]
        };
      }
    },
    {
      id: "f-mooncake", w: 2, title: "月餅裡的金葉子", fest: "中秋", month: [7],
      find() {
        const fs = shuffle(state.families.filter(f => alive(headOf(f)) && wealth(f) >= 10));
        for (const f of fs) { const g = shuffle(state.families.filter(x => x.id !== f.id && alive(headOf(x))))[0]; if (g) return [headOf(f).id, headOf(g).id]; }
        return null;
      },
      teaser: ([a, b]) => `${famOf(a)}送去${famOf(b)}的月餅裡，咬出了金葉子。`,
      play([a, b]) {
        const fa = F(a.familyId), fb = F(b.familyId);
        return {
          body: [`中秋各家互送月餅，本是平常事。`, `可今年${famLabel(fa)}送到${famLabel(fb)}的那盒月餅，${b.name}的小孫子一口咬下去，崩掉了一顆門牙——月餅裡包著一片金葉子。`, `這事還沒過夜，就傳遍了全城。有人說是賀禮，有人說是賄賂。`],
          choices: [
            ["說是中秋賀禮", `${famLabel(fa)}財帛 −3、${famLabel(fb)} +3`, () => { bump(fa, "wealth", -3); bump(fb, "wealth", 3); diary(a, `中秋送${famLabel(fb)}的月餅裡藏了金葉子，說是賀禮。`); chron(`中秋，${famLabel(fa)}贈${famLabel(fb)}的月餅中藏有金葉子`, a, b);
              return [`${a.name}對外說，這是家鄉的老規矩，月餅裡包金，取「團圓富貴」之意。`, `${famLabel(fb)}收下了，回禮回得也很重。兩家從此走得很近。`]; }],
            ["被人告發是賄賂", "兩家家聲各 −2", () => { bump(fa, "prestige", -2); bump(fb, "prestige", -2); diary(a, `中秋送月餅藏金葉子，被告發是賄賂。`); diary(b, `收了${famLabel(fa)}藏金的月餅，被人告發。`); chron(`中秋月餅藏金案：${famLabel(fa)}與${famLabel(fb)}被參`, a, b);
              return [`御史一本參上去，說${famLabel(fa)}借月餅行賄。`, `查了兩個月，什麼也沒查出來，可兩家的名聲都壞了。兩家家聲各 −2。`]; }],
            ["原來是廚子放錯了", "", () => { diary(a, `中秋送的月餅裡誤包了金葉子，原來是廚子放錯了。`);
              return [`查來查去，原來是${famLabel(fa)}的廚子把夫人存在廚房的金葉子，當成了做月餅的錫箔。`, `${a.name}親自上門賠了一顆金牙。那盒月餅，成了全城最貴的笑話。`]; }]
          ]
        };
      }
    },
    {
      id: "f-temple", w: 1, title: "山寺夜雨", fest: "重陽", month: [8],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 24));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 17 && (age(p) ?? 99) <= 28 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; if (m) return [w.id, m.id]; }
        return null;
      },
      teaser: ([w, m]) => `重陽登高遇上大雨，${w.name}和${m.name}兩家人被困在山寺一夜。`,
      play([w, m]) {
        const near = Math.abs(["上品世家", "中品仕宦", "尋常人家", "寒微之家"].indexOf((F(w.familyId) || {}).standing) - ["上品世家", "中品仕宦", "尋常人家", "寒微之家"].indexOf((F(m.familyId) || {}).standing)) <= 1;
        return {
          body: [`重陽登高，半山腰忽然下起了大雨，山路走不得了。`, `${famOf(w)}的女眷和${famOf(m)}的子弟，前後腳躲進了山頂的一座小寺。寺裡只有兩間禪房，一東一西，中間隔著一個天井。`, `夜裡雨聲很大。${w.name}睡不著，推開窗，看見對面窗下，${m.name}也還點著燈。`],
          choices: [
            ["隔著天井說了一夜的話", "結下緣分", () => { setThread(m, w, "met", "重陽山寺夜雨"); diary(w, `重陽困在山寺，與${m.name}隔著天井說了一夜的話。`); diary(m, `重陽困在山寺，與${w.name}隔著天井說了一夜的話。`);
              return [`兩人隔著雨幕，你一句我一句，從登高說到茱萸，從茱萸說到小時候。`, `天亮雨停時，誰也沒說再見。（兩人結下緣分，議親時加分）`]; }],
            ["兩家長輩順勢議親", near ? "門第相當，兩人定親" : "門第懸殊，對方婉拒", () => {
              if (near) { betroth(m, w); diary(w, `重陽困在山寺一夜，兩家長輩順勢為她和${m.name}定了親。`); diary(m, `重陽困在山寺一夜，與${w.name}定了親。`); chron(`重陽山寺夜雨，${m.name}與${w.name}兩家順勢定親`, m, w);
                return [`第二天下山時，兩家的長輩已經在山門口說好了：一夜同困，也是緣分。`, `回城不到半個月，兩家就換了庚帖。`]; }
              diary(w, `重陽困在山寺，長輩想順勢議親，被${famOf(m)}婉拒。`); setThread(m, w, "denied", "山寺議親被拒");
              return [`${famOf(w)}的長輩在山門口開了口，${famOf(m)}那邊卻客客氣氣地推了。`, `下山的路上，${w.name}一句話也沒說。`]; }],
            ["一夜無話", "一面之緣", () => { setThread(m, w, "glimpse", "重陽山寺"); diary(m, `重陽困在山寺，對面窗下的燈亮了一夜。`);
              return [`${w.name}看了一會兒，輕輕關上了窗。`, `對面的燈一直亮到天亮。下山後，${m.name}託人打聽，那晚西邊禪房住的是誰家的姑娘。`]; }]
          ]
        };
      }
    },
    {
      id: "f-porridge", w: 2, title: "粥棚裡的小姐", fest: "臘八", month: [11],
      find() {
        const ws = shuffle(living().filter(p => p.gender === "女" && free(p) && hasFam(p) && !isConsort(p) && (age(p) ?? 0) >= 16 && (age(p) ?? 99) <= 25));
        const ms = living().filter(p => p.gender === "男" && free(p) && hasFam(p) && (age(p) ?? 0) >= 17 && (age(p) ?? 99) <= 30 && p !== emperorP());
        for (const w of ws) { const m = shuffle(ms.filter(m => m.familyId !== w.familyId && !kin(m, w)))[0]; if (m) return [w.id, m.id]; }
        return null;
      },
      teaser: ([w]) => `臘八粥棚裡，有個舀粥的姑娘，原來是${famOf(w)}的小姐。`,
      play([w, m]) {
        return {
          body: [`臘八這天，城門口搭起了粥棚。`, `排隊的人裡，有個衣著樸素的年輕人，一連來了三天。舀粥的是個蒙著半張臉的姑娘，手腳俐落，從不多說一句話。`, `第三天，一陣風吹落了她的面紗——是${famOf(w)}的${w.name}。而那個排隊的年輕人，是${famOf(m)}的${m.name}，他來，是因為賭輸了，得假扮窮人喝三天粥。`],
          choices: [
            ["兩人相視一笑", "結下緣分", () => { setThread(m, w, "met", "臘八粥棚"); diary(w, `臘八在粥棚施粥，認出了假扮窮人的${m.name}。`); diary(m, `臘八假扮窮人去喝粥，舀粥的竟是${w.name}。`); chron(`臘八粥棚，${w.name}與${m.name}彼此識破`, w, m);
              return [`兩人都認出了對方，又都裝作沒認出來。${w.name}給他舀了滿滿一碗，比別人多了一勺棗子。`, `第四天，${m.name}也來了，這回是幫忙劈柴。（兩人結下緣分，議親時加分）`]; }],
            ["她當眾拆穿他", "", () => { diary(m, `臘八假扮窮人喝粥，被${w.name}當眾拆穿。`); chron(`臘八，${m.name}假扮窮人喝粥被當眾拆穿`, m, w);
              return [`「${famOf(m)}的公子，也來搶窮人的粥？」${w.name}一句話，排隊的人全轉過頭來。`, `${m.name}紅著臉，掏出身上所有的銀子，放進了粥棚的募捐箱。`]; }],
            ["他悄悄走了", "一面之緣", () => { setThread(m, w, "glimpse", "臘八粥棚"); diary(m, `臘八假扮窮人喝粥，認出了舀粥的${w.name}，悄悄走了。`);
              return [`${m.name}低著頭，端著碗走遠了。`, `那年臘月，${famOf(w)}的粥棚多收到一筆匿名的捐款，夠再施十天的粥。`]; }]
          ]
        };
      }
    },
    {
      id: "f-firecracker", w: 3, title: "除夕的爆竹", fest: "除夕", month: [11],
      find() {
        const olds = shuffle(living().filter(p => (age(p) ?? 0) >= 55 && hasFam(p)));
        for (const o of olds) { const k = shuffle(living().filter(x => x.familyId === o.familyId && (age(x) ?? -1) >= 5 && (age(x) ?? 999) <= 12))[0]; if (k) return [o.id, k.id]; }
        return null;
      },
      teaser: ([o, k]) => `除夕夜，${k.name}的爆竹燒了${o.name}的${o.gender === "女" ? "裙角" : "鬍子"}。`,
      play([o, k]) {
        const beard = o.gender === "女" ? "裙角" : "鬍子";
        return {
          body: [`除夕夜，${famOf(o)}的院子裡劈哩啪啦放著爆竹。`, `${k.name}今年${age(k)}歲，膽子最大，偷偷把一串小鞭炮塞進了${o.name}的椅子底下。`, `${o.name}正端著酒杯說吉祥話，椅子底下忽然炸開了花——${beard}著了。`],
          choices: [
            [`${o.name}哈哈大笑`, "", () => { diary(o, `除夕夜，${beard}被${k.name}的爆竹燒了，笑得直不起腰。`); diary(k, `除夕夜拿爆竹燒了${o.name}的${beard}，${o.name}沒生氣。`);
              return [`眾人手忙腳亂撲滅了火，${o.name}摸著燒焦的${beard}，忽然哈哈大笑：「好小子，有膽！跟我小時候一個樣。」`, `那天晚上，${k.name}坐在${o.name}腿上守了一整夜的歲。`]; }],
            [`${k.name}被罰跪祠堂`, "", () => { diary(k, `除夕夜拿爆竹燒了${o.name}的${beard}，被罰跪祠堂。`);
              return [`${k.name}的爹拎著${he(k)}的領子，扔進了祠堂。`, `半夜，${o.name}提著一盤餃子去了祠堂，祖孫倆蹲在供桌底下，把一盤餃子吃了個精光。`]; }],
            ["全家一起放起了更大的爆竹", "記入年史", () => { chron(`除夕夜，${famOf(o)}的爆竹放了一整夜`, o, k); diary(o, `除夕夜被爆竹燒了${beard}，索性帶著全家放了一整夜。`);
              return [`${o.name}一拍桌子：「放！把庫裡的都拿出來！」`, `那一夜，${famOf(o)}的爆竹放到天亮，三條街外都聽得見。第二天一早，全城都說，${famOf(o)}今年一定旺。`]; }]
          ]
        };
      }
    }
  ];

  // ============================================================
  // 下回分解：某些選項會埋下續集，一到兩個月後掛回茶館（標「下回」）
  // 選項第四格寫續集 id；續集的演員沿用上一回
  // ============================================================
  const SEQ = [
    {
      id: "s-lookalike", title: "長得太像了・下回：認不認", from: "lookalike",
      teaser: ([m, k]) => `${k.name}的事坐實之後，${famOf(m)}得給個說法了。`,
      play([m, k]) {
        const w = wifeOf(m);
        return {
          body: [`上回說到，${famOf(k)}的${k.name}，查來查去，果真與${m.name}脫不了干係。`, `這一個月，${famOf(m)}的大門前天天有人探頭探腦。族老們聚在祠堂，等著${m.name}給個說法。${w ? w.name + "那邊，一直沒有開口。" : ""}`],
          choices: [
            ["接回府中撫養", "孩子改入本家，家聲 −1", () => { const old = k.familyId; k.familyId = m.familyId; k.role = "庶出子女"; try { linkParentChild(m, k, {}); normalizeRelations(); } catch (e) {} bump(F(m.familyId), "prestige", -1); if (w) { fav(w, -5); diary(w, `${m.name}把在外的孩子${k.name}接回府裡，她什麼也沒說。`); } diary(k, `被${m.name}接回府中，改入${famOf(m)}。`); diary(m, `把${k.name}接回府中撫養。`); chron(`${m.name}認下${k.name}，接回府中撫養`, m, k);
              return [`${m.name}親自去把${k.name}接了回來，記在自己名下。`, `${k.name}站在新家的廳堂裡，看著滿屋子陌生的臉，緊緊抓著帶來的小包袱。${w ? w.name + "看了很久，最後讓人給孩子收拾了一間房。" : ""}（${k.name}改入${famOf(m)}，族譜已更新；家聲 −1）`]; }],
            ["給一筆銀子了斷", "財帛 −4", () => { bump(F(m.familyId), "wealth", -4); diary(m, `給了${famOf(k)}一筆銀子，了斷${k.name}的事。`); diary(k, `長大後才知道，小時候家裡收過${famOf(m)}一筆銀子。`);
              return [`管家送去一匣銀子，話說得很明白：從今往後，兩不相干。`, `${famOf(k)}收下了。只是每年${k.name}生辰那天，${famOf(m)}的後門總有人悄悄放下一份禮。財帛 −4。`]; }],
            ["死不承認", "家聲 −2", () => { bump(F(m.familyId), "prestige", -2); diary(m, `坊間傳言${k.name}是他的骨肉，他始終不認。`); diary(k, `始終沒能被${m.name}承認。`); chron(`${m.name}拒不承認${k.name}`, m, k);
              return [`${m.name}在族老面前拍了桌子：「無中生有！」`, `可流言是壓不住的。${famOf(m)}家聲 −2。很多年後，${k.name}長大了，在街上與${m.name}擦肩而過，兩人都停了一下。`]; }]
          ]
        };
      }
    },
    {
      id: "s-elope", title: "花轎前夜・下回：南方來信", from: "elope",
      teaser: ([w]) => `${w.name}走後，家裡收到一封從南方寄來的信。`,
      play([w, m]) {
        const el = (w.parentIds || []).map(P).find(alive);
        return {
          body: [`上回說到，${famOf(w)}的${w.name}在花轎前夜翻牆走了。`, `這一天，一個跑船的漢子送來一封信，信封上是${w.name}的字。信裡說，她在南邊的一個小鎮落了腳，開了一間繡坊，日子過得清苦，但很好。`, `信的最後一行寫著：「女兒不孝，不敢求原諒，只求知道家裡都好。」`],
          choices: [
            ["回信，說家裡原諒她", "", () => { if (el) diary(el, `收到${w.name}從南方寄來的信，回信原諒了她。`); diary(w, `收到家裡的回信，家裡原諒了她。`);
              return [`${el ? el.name : "家中長輩"}看完信，在書房裡坐了一夜，天亮時寫了一封回信，只有一句：「家裡都好，你也要好。」`, `從那以後，每年過年，南邊都會寄來一幅繡品。`]; }],
            ["派人把她接回來", "家聲 −1", () => { bump(F(w.familyId), "prestige", -1); diary(w, `出走後被家人從南方接了回來。`); chron(`${famOf(w)}派人從南方接回出走的${w.name}`, w);
              return [`家裡派了三個人，坐了半個月的船，把${w.name}接了回來。`, `她回來了，人卻瘦了一圈，話也少了。那間繡坊的鑰匙，她一直掛在腰上。家聲 −1。`]; }],
            ["把信燒了", "", () => { if (el) diary(el, `收到${w.name}的信，沒拆就燒了。`); diary(w, `寄回家的信，始終沒有回音。`);
              return [`${el ? el.name : "長輩"}看了看信封上的字，把信扔進了火盆。`, `只有${w.name}的乳母，偷偷從灰裡撿出了一角紙，上頭剩下兩個字：「都好」。`]; }]
          ]
        };
      }
    },
    {
      id: "s-wallpoem", title: "牆上的和詩・下回：寺門相見", from: "wallpoem",
      teaser: ([m, w]) => `那面詩牆前，${m.name}終於等到了題詩的人。`,
      play([m, w]) {
        const near = Math.abs(STAND.indexOf((F(m.familyId) || {}).standing) - STAND.indexOf((F(w.familyId) || {}).standing)) <= 1;
        return {
          body: [`上回說到，青雲寺的粉牆上，${m.name}與一位落款「${w.name.slice(-1)}」的姑娘，以詩相和。`, `這個月初一，${m.name}天沒亮就到了寺門口。辰時，一頂小轎停下，下來的姑娘袖口繡著一枝杏花，徑直走到了牆前——是${famOf(w)}的${w.name}。`, `兩人站在牆前，誰也沒有先開口。`],
          choices: [
            ["請長輩上門提親", near ? "門第相當，定親" : "門第懸殊，被婉拒", () => {
              if (near) { betroth(m, w); diary(m, `與在寺牆以詩相和的${w.name}定了親。`); diary(w, `與${m.name}定親，緣起青雲寺的詩牆。`); chron(`定親：${m.name} × ${w.name}（緣起寺牆和詩）`, m, w);
                return [`${m.name}回家便求了父母。媒人上門那天，${w.name}在屏風後頭，手裡捏著一張抄了半年詩的紙。`, `兩家換了庚帖。青雲寺的那面牆，從此成了城裡求姻緣的人必去的地方。`]; }
              setThread(m, w, "denied", "提親被拒"); diary(m, `向${w.name}提親，被${famOf(w)}以門第不合回絕。`); diary(w, `${m.name}上門提親，被家裡回絕了。`);
              return [`媒人去了，又原樣回來了。${famOf(w)}說：門第不合。`, `那面牆上，從此再也沒有新的詩。（緣分記為「親事曾被拒」，日後議親仍有加分）`]; }],
            ["互贈信物", "互贈信物（+10）", () => { setThread(m, w, "token", "寺門互贈信物"); diary(m, `在青雲寺與${w.name}相見，互贈了信物。`); diary(w, `在青雲寺與${m.name}相見，互贈了信物。`);
              return [`${m.name}取下腰間的玉佩，${w.name}解下了袖口那枝杏花繡樣。`, `誰也沒說什麼。（兩人互贈信物，議親時加分 +10）`]; }],
            ["她轉身走了", "", () => { setThread(m, w, "ended", "寺門不語"); diary(w, `在青雲寺見到了和詩的人，轉身走了。`); diary(m, `在青雲寺見到了和詩的${w.name}，她轉身走了。`);
              return [`${w.name}看了他一眼，福了一福，轉身上了轎。`, `第二天，牆上多了最後四句，說的是：「此生已許他人約，莫向東風問落花。」`]; }]
          ]
        };
      }
    },
    {
      id: "s-gamble", title: "賭坊欠債・下回：碼頭歸來", from: "gamble",
      teaser: ([m]) => `扛了三個月貨的${m.name}，回來了。`,
      play([m]) {
        const f = F(m.familyId);
        return {
          body: [`上回說到，${famLabel(f)}的${m.name}欠了賭債，家裡不管，他只好自己想辦法。`, `三個月後，${m.name}回來了，黑了，瘦了，手上全是繭。他把最後一筆欠款的收據放在家主面前，一句話也沒說。`, `碼頭上的人都說，這位公子哥兒扛貨扛得比誰都拚命，還順手幫碼頭理清了一筆爛帳。`],
          choices: [
            ["讓他管家裡的帳", "財帛 +3", () => { bump(f, "wealth", 3); diary(m, `賭債還清後，家裡讓他管帳，一年多賺了不少。`); chron(`${m.name}還清賭債，接手${famLabel(f)}帳務`, m);
              return [`家主看了收據很久，把帳房的鑰匙推了過去。`, `那一年，${famLabel(f)}的帳目清清楚楚，還多賺了一筆。財帛 +3。`]; }],
            ["讓他去考功名", "學識 +5", () => { m.study = Object.assign({ learn: 0, on: false }, m.study || {}); m.study.learn = Math.min(100, (m.study.learn || 0) + 5); m.study.on = true; diary(m, `還清賭債後，被家裡送進書院讀書。`);
              return [`家主說：「吃過苦，才知道讀書的好。」把他送進了書院。`, `${m.name}從此天天第一個到、最後一個走。學識 +5，已入學。`]; }],
            ["他又進了賭坊", "財帛 −4、家聲 −1", () => { bump(f, "wealth", -4); bump(f, "prestige", -1); diary(m, `還清賭債不到一個月，又進了賭坊。`); chron(`${m.name}再入賭坊`, m);
              return [`誰知道，不到一個月，有人又在金鉤賭坊看見了他。`, `這一回，家主什麼也沒說，只是讓人把他的名字，從族學的名冊上劃掉了。財帛 −4、家聲 −1。`]; }]
          ]
        };
      }
    },
    {
      id: "s-incognito", title: "微服・下回：選秀名冊", from: "incognito",
      teaser: ([e, w]) => `宮裡傳出消息：今年的選秀名冊上，有${w.name}的名字。`,
      play([e, w]) {
        const can = alive(e) && free(w) && !isConsort(w);
        return {
          body: [`上回說到，${famOf(w)}的${w.name}在茶樓頂撞了一位公子，事後才知道，那人是微服出宮的${e.name}。`, `這個月，宮裡的內侍到了${famOf(w)}，帶來一份名冊。名冊最上頭，硃筆圈著三個字：${w.name}。`, `${famOf(w)}上下亂成一團。${w.name}本人，坐在窗前一動也不動。`],
          choices: [
            can ? ["奉旨入宮", "入宮，封貴人", () => { const pos = G().admitPalace ? G().admitPalace(w, "貴人") : null; diary(w, `因茶樓一場爭論被${e.name}記住，奉旨入宮${pos ? "，封" + pos : ""}。`); diary(e, `把茶樓上頂撞他的${w.name}召進了宮。`);
              return [`${w.name}入宮那天，沒有哭。她只帶了一樣東西：那枚刻著龍的玉佩。`, `${e.name}召見她，第一句話是：「那天你說的，朕想了很久。」${pos ? `（${w.name}入宮，封${pos}；母家家聲 +3）` : ""}`]; }] : null,
            ["託病辭了", "", () => { diary(w, `被圈進選秀名冊，家裡替她報了病。`); diary(e, `想召${w.name}入宮，${famOf(w)}報了病。`);
              return [`${famOf(w)}連夜請了大夫，第二天報上去：姑娘染了風寒，恐污聖目。`, `內侍走後，${w.name}對著窗外說：「他會知道的。」——三天後，宮裡送來了一盒治風寒的藥。`]; }],
            ["她親自去見他", "記入年史", () => { fav(w, 4); diary(w, `被圈進選秀名冊，親自進宮求見${e.name}。`); chron(`${w.name}親自求見${e.name}，請辭選秀`, w, e);
              return [`${w.name}遞了牌子，求見聖駕。她跪在殿下，說的還是茶樓上那番話，一個字也沒改。`, `${e.name}聽完，把名冊上那三個字劃掉了：「你在宮外，比在宮裡有用。」`]; }]
          ].filter(Boolean)
        };
      }
    },
    {
      id: "s-couplet", title: "對得出就嫁・下回：下聯之後", from: "couplet",
      teaser: ([w]) => `對出下聯的人，帶著媒人上門了。`,
      play([w, b]) {
        const m = b || null;
        if (!m || !alive(m) || !free(m) || !free(w)) return { body: [`上回說到，${w.name}的上聯被人對出。可那人遲遲沒有上門，這段緣分，終究散了。`], choices: [["說書人嘆了一口氣", "", () => { diary(w, `那個對出下聯的人，始終沒有來。`); return [`${w.name}把那張紙從妝匣裡拿出來看了一眼，又放了回去。`]; }]] };
        return {
          body: [`上回說到，${famOf(w)}的${w.name}貼出上聯「煙鎖池塘柳」，被${famOf(m)}的${m.name}對了「炮鎮海城樓」。她說了一句「勉強」。`, `這個月，${m.name}帶著媒人上門了。媒人還沒開口，${w.name}隔著屏風又遞出一張紙：「再對一聯。」`],
          choices: [
            ["她答應了", "兩人定親", () => { betroth(m, w); diary(w, `與對出上聯的${m.name}定了親。`); diary(m, `與${w.name}定親。`); chron(`定親：${m.name} × ${w.name}（緣起一副對聯）`, m, w);
              return [`${m.name}看了那張紙，笑了：紙上沒有上聯，只寫了一個字——「可」。`, `兩家換了庚帖。成親那天，新房門口貼的對聯，就是那一副「煙鎖池塘柳，炮鎮海城樓」。`]; }],
            ["他又對上了", "互贈信物（+10）", () => { setThread(m, w, "token", "再對一聯"); diary(w, `又出了一聯，${m.name}又對上了。`);
              return [`第二聯更難，${m.name}想了三天，對上了。`, `${w.name}沒說嫁，也沒說不嫁，只是那天起，兩人書信不斷。（議親時加分 +10）`]; }],
            ["她反悔了", "家聲 −1", () => { bump(F(w.familyId), "prestige", -1); setThread(m, w, "ended", "反悔"); diary(w, `上聯被對出，她卻反悔了。`); diary(m, `對出了${w.name}的上聯，她卻反悔了。`); chron(`${w.name}上聯被對出後反悔`, w, m);
              return [`「對得出是一回事，嫁不嫁是另一回事。」屏風後頭的聲音很平靜。`, `媒人灰頭土臉地走了。全城都說${famOf(w)}的才女言而無信，家聲 −1。`]; }]
          ]
        };
      }
    },
    {
      id: "s-foundling", title: "門口的襁褓・下回：玉佩的主人", from: "foundling",
      teaser: ([h]) => `有人拿著另一半玉佩，找上了${famOf(h)}的門。`,
      play([h]) {
        const lady = shuffle(living().filter(p => p.gender === "女" && (age(p) ?? 0) >= 28 && hasFam(p) && p.familyId !== h.familyId && (married(p) || isConsort(p))))[0];
        return {
          body: [`上回說到，${famOf(h)}門口拾得一個嬰孩，襁褓裡有一塊玉佩。`, `這個月，一個蒙著面紗的女人在後門求見，手裡捧著另一半玉佩，兩半一合，嚴絲合縫。`, lady ? `面紗揭開的那一刻，${h.name}的手抖了一下——是${famOf(lady)}的${lady.name}。` : `面紗揭開，是一張誰也不認得的臉。`],
          choices: [
            ["讓她見孩子一面", "", () => { if (lady) diary(lady, `悄悄去${famOf(h)}見了當年送走的孩子一面。`); diary(h, `讓當年送走孩子的人，見了孩子一面。`);
              return [`她只看了一眼，就捂著嘴退了出去。走之前，她留下了一句話：「求您，別讓孩子知道。」`, `${h.name}答應了。這個秘密，他守了一輩子。`]; }],
            ["把孩子還給她", "", () => { if (lady) diary(lady, `從${famOf(h)}要回了當年的孩子，對外說是收養。`); diary(h, `把門口拾得的孩子，還給了生母。`); chron(`${famOf(h)}門口拾得之嬰，生母找上門來`, h, lady);
              return [`${h.name}想了一夜，第二天把孩子抱了出來。`, lady ? `${lady.name}對外說，是從善堂收養的。只有${h.name}知道，那孩子的眉眼，跟她一模一樣。` : `那女人抱著孩子，消失在巷子盡頭。`]; }],
            ["閉門不見", "", () => { diary(h, `拿著另一半玉佩的人找上門來，閉門不見。`);
              return [`${h.name}讓門房回話：府裡沒有這個孩子。`, `那女人在門口站到天黑。第二天一早，門檻上放著那另一半玉佩。`]; }]
          ]
        };
      }
    },
    {
      id: "s-jealous", title: "醋罈子翻了・下回：回娘家的夫人", from: "jealous",
      teaser: ([h, w]) => `${w.name}回娘家一個月了，${h.name}還沒去接。`,
      play([h, w, c]) {
        return {
          body: [`上回說到，${famOf(h)}的正室${w.name}砸了書房，${h.name}護著${c.name}，${w.name}一氣之下回了娘家。`, `一個月過去了。${famOf(w)}那邊一點動靜也沒有，${h.name}府裡倒是亂了套：帳沒人管，下人偷懶，連過節的禮都送錯了人家。`],
          choices: [
            ["親自去接", `${w.name} +5`, () => { fav(w, 5); diary(h, `親自去${famOf(w)}把${w.name}接了回來。`); diary(w, `回娘家一個月後，${h.name}親自來接。`);
              return [`${h.name}備了厚禮，親自登門。${famOf(w)}的長輩晾了他一個時辰，才讓${w.name}出來。`, `回府的馬車上，兩人一句話也沒說。到了門口，${w.name}先下了車，回頭說：「書房的字畫，我讓人去撈了。」`]; }],
            ["讓妾室去請", `${c.name} −3`, () => { fav(c, -3); diary(c, `被${h.name}派去請回娘家的${w.name}。`); diary(w, `${c.name}來請她回府。`); chron(`${c.name}奉命往${famOf(w)}請回${w.name}`, c, w);
              return [`${c.name}硬著頭皮去了，在${famOf(w)}的門口跪了半天。`, `${w.name}最後出來了，扶起她，說：「回去吧，跟他說，要請，讓他自己來。」`]; }],
            ["她提出和離", "兩家家聲各 −2", () => { bump(F(h.familyId), "prestige", -2); bump(F(w.familyId), "prestige", -2); diary(w, `回娘家一個月後，提出和離。`); diary(h, `${w.name}提出和離。`); chron(`${w.name}向${h.name}提出和離`, w, h);
              return [`${famOf(w)}派人送來一封信，信裡只有兩個字：和離。`, `${h.name}拿著信，在空蕩蕩的書房裡站了很久。兩家家聲各 −2。（族譜上的婚姻關係未變，可到名帖自行調整）`]; }]
          ]
        };
      }
    },
    {
      id: "s-rivals", title: "兩位閨秀・下回：花宴上的較量", from: "rivals",
      teaser: ([m, a, b]) => `${a.name}和${b.name}在花宴上狹路相逢。`,
      play([m, a, b]) {
        return {
          body: [`上回說到，${a.name}和${b.name}為了${m.name}較上了勁。`, `這個月，長公主府辦花宴，兩人都來了，偏偏被安排在同一桌。席間行酒令，輪到誰說不出來，罰酒一杯。`, `酒令一圈一圈地轉，桌上其他人都退了，只剩下她們兩個。`],
          choices: [
            [`${a.name}贏了`, `${famOf(a)}家聲 +1`, () => { bump(F(a.familyId), "prestige", 1); diary(a, `花宴上行酒令贏了${b.name}。`); diary(b, `花宴上行酒令輸給了${a.name}。`);
              return [`第十七輪，${b.name}卡住了。${a.name}端起酒杯，替她喝了。`, `「下回再比。」${a.name}說。${famOf(a)}家聲 +1。`]; }],
            [`${b.name}贏了`, `${famOf(b)}家聲 +1`, () => { bump(F(b.familyId), "prestige", 1); diary(b, `花宴上行酒令贏了${a.name}。`); diary(a, `花宴上行酒令輸給了${b.name}。`);
              return [`${b.name}對得又快又刁，${a.name}最後認輸，連罰三杯。`, `散席時，${a.name}扶著丫鬟，經過${b.name}身邊時說：「算你狠。」${famOf(b)}家聲 +1。`]; }],
            ["兩人都醉倒了", "結為好友", () => { diary(a, `花宴上與${b.name}拚酒令，雙雙醉倒，從此成了好友。`); diary(b, `花宴上與${a.name}拚酒令，雙雙醉倒，從此成了好友。`); chron(`長公主府花宴，${a.name}與${b.name}拚酒雙雙醉倒`, a, b);
              return [`到了第三十輪，兩人都趴在桌上了，還在嘟囔著對方的不是。`, `第二天醒來，兩人睡在同一張榻上。從此她們成了最好的朋友，一起把${m.name}忘得乾乾淨淨。`]; }]
          ]
        };
      }
    },
    {
      id: "s-temple", title: "山寺夜雨・下回：託人打聽", from: "f-temple",
      teaser: ([w, m]) => `${m.name}託人打聽，那晚山寺西邊住的是誰家的姑娘。`,
      play([w, m]) {
        return {
          body: [`上回說到，重陽登高遇雨，${famOf(w)}的${w.name}與${famOf(m)}的${m.name}隔著天井，各自點了一夜的燈。`, `下山後，${m.name}託人打聽了一個月，終於問到：那晚西邊禪房住的，是${famOf(w)}的${w.name}。`, `打聽的人回來說，${w.name}最近也在問，那晚對面點燈的是誰。`],
          choices: [
            ["他寫了一封信", "節日相識（+6）", () => { setThread(m, w, "met", "山寺之後書信"); diary(m, `重陽之後寫信給${w.name}。`); diary(w, `收到${m.name}的信，才知道那晚對面點燈的是他。`);
              return [`信裡只有一句：「那夜的雨，你也聽了一整夜嗎？」`, `回信也只有一句：「聽了。雨停的時候，你的燈還亮著。」（議親時加分 +6）`]; }],
            ["他請長輩去提親", "看門第", () => { const near = Math.abs(STAND.indexOf((F(m.familyId) || {}).standing) - STAND.indexOf((F(w.familyId) || {}).standing)) <= 1;
              if (near && free(m) && free(w)) { betroth(m, w); diary(m, `與${w.name}定親，緣起重陽山寺。`); diary(w, `與${m.name}定親。`); chron(`定親：${m.name} × ${w.name}（緣起重陽山寺）`, m, w); return [`媒人上門時，${w.name}的母親笑了：「這孩子這一個月，天天站在窗前看雨。」`, `兩家換了庚帖。`]; }
              setThread(m, w, "denied", "提親被拒"); return [`媒人去了，被客客氣氣地請了出來。`, `${m.name}聽了回話，什麼也沒說。（親事曾被拒，日後議親仍有加分）`]; }],
            ["打聽到她已許了人家", "", () => { setThread(m, w, "ended", "已許人家"); diary(m, `打聽到山寺那晚的姑娘已許了人家。`);
              return [`打聽的人支支吾吾，最後說：聽說${famOf(w)}正在給她議親了。`, `${m.name}把寫好的信收進抽屜，再也沒拿出來過。`]; }]
          ]
        };
      }
    }
  ];
  // 哪些選項會接到下回（[故事 id, 選項標籤開頭, 下回 id, 用哪些演員]）
  const NEXT = [
    ["lookalike", "派人暗中去查", "s-lookalike", c => c, r => /坐實|是真的|走動/.test(r)],
    ["elope", "就讓她走", "s-elope", c => c],
    ["wallpoem", "他再題一首回應", "s-wallpoem", c => c],
    ["gamble", "讓他自己想辦法", "s-gamble", c => c, r => /碼頭/.test(r)],
    ["incognito", "", "s-incognito", c => c, (r, lbl) => !/不歡而散/.test(lbl)],
    ["couplet", "讓", "s-couplet", (c, sc) => [c[0], sc.best ? sc.best.id : null]],
    ["foundling", "暗中查那塊玉佩", "s-foundling", c => c],
    ["jealous", "護著", "s-jealous", c => c],
    ["rivals", "他收下了", "s-rivals", c => c],
    ["f-temple", "一夜無話", "s-temple", c => c]
  ];

  // 18禁劇情（adult.js）：坊間風月、宮廷秘辛。開關打開才會抽到；已掛出的照樣能聽完
  const consortRank = p => { try { return G().consortRank ? G().consortRank(p) : 99; } catch (e) { return 99; } };
  const ADULT = () => window.ZONGZU_ADULT ? window.ZONGZU_ADULT.tales({ living, P, F, Y, age, shuffle, famOf, married, free, kin, isConsort, emperorP, spouseRels, wifeOf, diary, chron, fav, bump, setThread, betroth, hasFam, consortRank }) : [];
  const ADULT_ON = () => !!(window.ZONGZU_ADULT && window.ZONGZU_ADULT.on());
  const ALL = () => TALES.concat(SEQ, ADULT());
  const STAND = ["上品世家", "中品仕宦", "尋常人家", "寒微之家"];

  // ---------- 茶館：每月掛出三段 ----------
  function S() {
    const s = state.gossip = state.gossip || { month: null, offer: [], seen: [], reroll: null, log: [], next: [] };
    s.seen = s.seen || []; s.log = s.log || []; s.offer = s.offer || []; s.next = s.next || [];
    return s;
  }
  const monthKey = () => { const h = state.harem; return h && h.year === Y() ? Y() * 12 + Math.floor(Math.min(359, h.day) / 30) : Y() * 12; };
  const MONTHS = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];
  const key = (id, cast) => id + ":" + cast.join(",");
  function draw(n) {
    const s = S(), out = [], used = new Set();
    const mon = monthKey() % 12;
    // 節令奇聞只在節日當月出現
    const pool = shuffle(ADULT_ON() ? TALES.concat(ADULT().filter(t => t.find)) : TALES).filter(t => !t.month || t.month.includes(mon)).map(t => { let c = null; try { c = t.find(); } catch (e) { console.error(e); } return c && !s.seen.includes(key(t.id, c)) ? { t, c } : null; }).filter(Boolean);
    // 節日當月，至少掛一段應景的
    const fi = pool.findIndex(x => x.t.month);
    if (fi >= 0) { const x = pool.splice(fi, 1)[0]; used.add(x.t.id); out.push({ id: x.t.id, cast: x.c, done: false, teaser: x.t.teaser(x.c.map(P)) }); }
    while (out.length < n && pool.length) {
      // 風月：劇中男子（或女子）風月高的，這段奇聞更容易被說到（沒有風月資料時看體能）
      const PT = (window.ZONGZU_ADULT && window.ZONGZU_ADULT.physTales) || {};
      const statOf = q => window.zongzuTalent ? window.zongzuTalent.love(q) : window.zongzuPhys ? window.zongzuPhys.of(q) : 50;
      const wOf = x => { const g = PT[x.t.id]; if (!g) return x.t.w; const who = (x.c || []).map(P).find(q => q && q.gender === (g === "M" ? "男" : "女")); if (!who) return x.t.w; const v = Math.max(5, statOf(who)); return x.t.w * (.4 + .6 * Math.pow(v / 45, 3)); };
      const tot = pool.reduce((a, x) => a + wOf(x), 0); let r = Math.random() * tot, i = 0;
      for (; i < pool.length; i++) { r -= wOf(pool[i]); if (r <= 0) break; }
      const x = pool.splice(Math.min(i, pool.length - 1), 1)[0];
      if (used.has(x.t.id)) continue; used.add(x.t.id);
      out.push({ id: x.t.id, cast: x.c, done: false, teaser: x.t.teaser(x.c.map(P)) });
    }
    return out;
  }
  function offer() {
    const s = S(), mk = monthKey();
    if (s.month !== mk) {
      s.month = mk;
      // 到期的「下回」先掛出來（最多兩段），其餘照常抽
      const due = s.next.filter(x => x.due <= mk).slice(0, 2); s.next = s.next.filter(x => !due.includes(x));
      const seqs = due.map(x => { const t = ALL().find(t => t.id === x.id); return t ? { id: x.id, cast: x.cast, done: false, seq: true, teaser: t.teaser(x.cast.map(P)) } : null; }).filter(Boolean);
      s.offer = seqs.concat(draw(Math.max(1, 3 - seqs.length))); s.reroll = null; try { saveState(); } catch (e) {}
    }
    return s.offer;
  }
  // 三顆星＝稀有，兩顆＝罕見，一顆＝奇聞（越稀奇越難遇到）
  const stars = w => ({ 3: "稀有", 2: "罕見", 1: "奇聞" }[w]);
  function html() {
    const L = offer(), s = S(), mk = monthKey();
    const rows = L.map((o, i) => { const t = ALL().find(t => t.id === o.id); if (!t) return "";
      return `<div class="gs-row${o.done ? " done" : ""}"><div class="gs-tag ${o.seq ? "gs-seq" : t.adult ? "gs-adult" : t.fest ? "gs-fest" : "gs-r" + t.w}">${o.seq ? "下回" : t.adult || t.fest || stars(t.w)}</div><div class="gs-main"><b>${esc(t.title)}</b><p>${esc(o.teaser)}</p></div>
        <button class="h-btn" data-gs-play="${i}"${o.done ? " disabled" : ""}>${o.done ? "已說過" : "聽這一段"}</button></div>`; }).join("");
    return `<div class="g-gossip">
      <h3 class="gs-h">說書人・坊間奇聞<em>${MONTHS[mk % 12]}・茶館掛出 ${L.length} 段</em></h3>
      <p class="hint">說書人每月掛出三段少見的八卦，挑一段來聽，聽了就會成真；每聽一段，日子過一天。稀有、罕見、奇聞，越往後越難遇到；節日當月還會多一段應景的節令奇聞。</p>
      ${rows || `<p class="hint">這個月茶館冷清，說書人沒找到新鮮事。過些日子再來。</p>`}
      ${s.reroll === mk || !L.length ? "" : `<button class="g-more" data-gs-reroll>換一批（每月一次）</button>`}
      ${ADULT_ON() ? `<button class="g-more" data-gs-focus>點題・指定人物或家族</button>` : ""}
      <div class="gs-sep">已發生的大事</div>
    </div>`;
  }

  // ---------- 演出 ----------
  let run = null;
  function box(h) { const el = document.getElementById("gameBox"); el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + h; try { window.zongzuLinkNames && window.zongzuLinkNames(el); } catch (e) {} document.getElementById("gameSheet").classList.add("on"); }
  function play(i) {
    const s = S(), o = s.offer[i]; if (!o || o.done) return;
    const t = ALL().find(t => t.id === o.id), cast = o.cast.map(P);
    if (!t || cast.filter((p, i) => o.cast[i] != null).some(p => !alive(p))) { o.done = true; try { saveState(); } catch (e) {} rerender(); return say("這段故事的主角已經不在了，說書人換了別的題目。"); }
    let sc = null; try { sc = t.play(cast); } catch (e) { console.error(e); }
    if (!sc) return;
    run = { i, t, sc, o };
    box(`<div class="h-k">說書人・${o.seq ? "下回分解" : t.adult || (t.fest ? t.fest + "應景" : stars(t.w))}</div><h3>${esc(t.title)}</h3>${sc.body.map(p => `<p class="h-p">${esc(p)}</p>`).join("")}
      <div class="h-opts">${sc.choices.map((c, k) => `<button data-gs-choice="${k}">${esc(c[0])}${c[1] ? `<span>${esc(c[1])}</span>` : ""}</button>`).join("")}</div>`);
  }
  function choose(k) {
    if (!run) return; const { i, t, sc } = run, c = sc.choices[k]; if (!c) return;
    let res = []; try { res = (c[2]() || []).filter(Boolean); } catch (e) { console.error(e); }
    const s = S(), o = s.offer[i]; o.done = true; s.seen.push(key(o.id, o.cast));
    // 祭典相關的奇聞：劇情留在兩人的祭典緣分上，神社可以重看
    try { const ids = (o.cast || []).filter(x => x != null), T = (state.festival && state.festival.threads) || [];
      for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) { const th = T.find(q => q.stage === "rite" && ((q.a === ids[x] && q.b === ids[y]) || (q.a === ids[y] && q.b === ids[x]))); if (th && (th.hist || []).some(h => h[0] === Y())) { (th.story = th.story || []).push([Y(), `說書人・${t.title}`, [...(sc.body || []), ...res].filter(z => typeof z === "string" && z).slice(0, 12)]); th.story = th.story.slice(-8); } } } catch (e) {}
    // 這個選項有沒有下回
    let nextMon = null;
    const nx = NEXT.find(n => n[0] === o.id && c[0].startsWith(n[1]) && (!n[4] || n[4](res.join(""), c[0]))) || (() => { const a = (t.nx || []).find(n => c[0].startsWith(n[0])); return a ? [o.id, a[0], a[1], a[2] || (c => c)] : null; })();
    if (nx) { const due = monthKey() + 1 + (Math.random() < .5 ? 1 : 0); let cast = o.cast; try { cast = nx[3](o.cast, sc); } catch (e) {} s.next.push({ id: nx[2], cast, due }); nextMon = MONTHS[due % 12]; }
    s.log.unshift([Y(), t.title, c[0]]); s.log = s.log.slice(0, 60);
    run = null; try { saveState(); } catch (e) {}
    // 聽一段說書，日子過一天
    let day = null; try { day = window.zongzuHarem && window.zongzuHarem.passDay ? window.zongzuHarem.passDay() : null; } catch (e) { console.error(e); }
    const dayHtml = day ? (day.end ? `<p class="hint">已到歲末，日子不再往下走；按頂部「過一年」進入新的一年。</p>` : (day.lines.length ? `<div class="g-kicker gs-day">這一天</div><div class="h-res">${day.lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>` : "")) : "";
    const word = nextMon ? "欲知後事如何，且聽下回分解" : "此段已完，說書人收起醒木";
    const btn = day && !day.end ? `${day.fest || ""}<button data-h-close>${word}<span>迎來${esc(day.next)}${day.news ? "・還有 " + day.news + " 則喜訊" : ""}</span></button>` : `<button data-close-game>${word}</button>`;
    box(`<div class="h-k">說書人・${t.adult || (t.fest ? t.fest + "應景" : stars(t.w))}</div><h3>${esc(t.title)}</h3><div class="h-res">${res.map(p => `<p class="h-night">${esc(p)}</p>`).join("")}</div>
      <p class="hint">已寫進天下大事記（奇聞）與人物手記。聽完這一段，日子過了一天。</p>${nextMon ? `<p class="gs-next">這段故事還沒完。下回預計在${nextMon}掛回茶館，標著「下回」。</p>` : ""}${dayHtml}<div class="h-opts">${btn}</div>`);
    rerender();
  }
  function rerender() { try { if (G().refresh) G().refresh(); } catch (e) {} try { window.zongzuRedraw && window.zongzuRedraw(); } catch (e) {} }
  function say(t) { try { advisorSay(t); } catch (e) {} }

  // ---------- 點題：指定人物或家族，請說書人說一段（18禁劇情打開時才有） ----------
  function focusBox(msg) {
    const fams = state.families.filter(f => living().some(p => p.familyId === f.id));
    const people = living().filter(p => (age(p) ?? 0) >= 18);
    box(`<div class="h-k">說書人・點題</div><h3>想聽誰的故事？</h3>
      <p class="hint">選一個家族，或輸入一位滿十八歲的人物。說書人會找出跟他們有關的風月、宮闈之事。點了就會成真，聽完日子過一天。</p>
      <div class="gs-focus">
        <label>家族<select id="gsFam"><option value="">（不指定）</option>${fams.map(f => `<option value="${f.id}">${esc(famLabel(f))}</option>`).join("")}</select></label>
        <label>人物<input id="gsWho" list="gsWhoList" placeholder="輸入姓名"><datalist id="gsWhoList">${people.map(p => `<option value="${esc(p.name)}">`).join("")}</datalist></label>
        <button class="h-btn" data-gs-fgo>找故事</button>
      </div>${msg || ""}`);
  }
  function focusFind() {
    const who = (document.getElementById("gsWho") || {}).value || "", fid = Number((document.getElementById("gsFam") || {}).value) || null;
    const p = who.trim() ? living().find(x => x.name === who.trim()) : null;
    if (who.trim() && !p) return focusBox(`<p class="hint">找不到「${esc(who)}」。</p>`);
    if (!p && !fid) return focusBox(`<p class="hint">請先選一個家族或輸入人物。</p>`);
    const f = p ? { pid: p.id } : { fid }, s = S(), A = window.ZONGZU_ADULT;
    const okCast = c => c.some(id => { const q = P(id); return q && (f.pid ? q.id === f.pid : q.familyId === f.fid); });
    const found = ADULT().filter(t => t.find).map(t => { let c = null; try { c = A.withFocus(f, () => t.find()); } catch (e) { console.error(e); } return c && okCast(c) && !s.seen.includes(key(t.id, c)) ? { t, c } : null; }).filter(Boolean);
    const target = p ? p.name : famLabel(F(fid));
    const list = found.length ? `<div class="g-kicker" style="margin-top:14px">關於${esc(target)}，說書人有 ${found.length} 段</div>` + found.map(x => `<div class="gs-row"><div class="gs-tag gs-adult">${esc(x.t.adult)}</div><div class="gs-main"><b>${esc(x.t.title)}</b><p>${esc(x.t.teaser(x.c.map(P)))}</p></div><button class="h-btn" data-gs-fpick="${x.t.id}|${x.c.join(",")}">聽這一段</button></div>`).join("")
      : `<p class="hint" style="margin-top:14px">${esc(target)}眼下沒有合適的故事（可能年紀、婚配不合，或都已經說過了）。</p>`;
    focusBox(list);
    if (p) document.getElementById("gsWho").value = p.name; else document.getElementById("gsFam").value = String(fid);
  }
  function focusPick(v) {
    const [id, cs] = v.split("|"), cast = cs.split(",").map(Number), t = ADULT().find(t => t.id === id); if (!t) return;
    const s = S(); s.offer.push({ id, cast, done: false, pick: true, teaser: t.teaser(cast.map(P)) }); try { saveState(); } catch (e) {}
    play(s.offer.length - 1);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 補登：以前坐實的「在外所生」沒有寫進父母欄，依大事記補上生父（只補一次）
    // 補正：以前議親室「納」的大事記在女方選在 A 時會寫反（「某女 納 某男」）
    setTimeout(() => { try { let fixed = 0; (state.chronicle || []).forEach(c => { const mt = c && /^議親室納:(.+?) 納 (.+?)\((.+)\)$/.exec(c.decision || ""); if (!mt || !c.actors) return; const p1 = P(c.actors.person1Id), p2 = P(c.actors.person2Id);
        if (p1 && p2 && p1.gender === "女" && p2.gender === "男") { c.decision = `議親室納妾：${p2.name} 納 ${p1.name}（${mt[3]}）`; c.actors = { person1Id: p2.id, person2Id: p1.id }; fixed++; } else if (p1 && p2) c.decision = `議親室納妾：${p1.name} 納 ${p2.name}（${mt[3]}）`; });
        if (fixed) saveState(); } catch (e) { console.warn(e); } }, 400);
    setTimeout(() => { try { (state.chronicle || []).forEach(c => { if (c && /在外所生，查之屬實/.test(c.decision || "") && c.actors) { const m = P(c.actors.person1Id), k = P(c.actors.person2Id); if (m && k && !(k.parentIds || []).includes(m.id)) markFather(m, k); } }); } catch (e) { console.warn(e); } }, 500);
    const gv = document.getElementById("gameView");
    if (gv) gv.addEventListener("click", e => {
      const p = e.target.closest("[data-gs-play]"); if (p && !p.disabled) return play(Number(p.dataset.gsPlay));
      if (e.target.closest("[data-gs-focus]")) return focusBox();
      if (e.target.closest("[data-gs-reroll]")) { const s = S(); s.reroll = monthKey(); const keep = s.offer.filter(o => o.seq && !o.done); s.offer = keep.concat(draw(Math.max(1, 3 - keep.length))); try { saveState(); } catch (err) {} rerender(); }
    });
    document.getElementById("gameSheet").addEventListener("click", e => {
      const c = e.target.closest("[data-gs-choice]"); if (c && run) return choose(Number(c.dataset.gsChoice));
      if (e.target.closest("[data-gs-fgo]")) return focusFind();
      const fp = e.target.closest("[data-gs-fpick]"); if (fp) return focusPick(fp.dataset.gsFpick);
    });
  });
  window.zongzuGossip = { html, TALES, SEQ, NEXT, offer, S };
})();
