// shrine.js：神社（與太醫院、書院並列的分頁）。目前收著春社・神女祭、秋社・神子祭：
// 今年的祭期、歷屆神女與神子、社神子、祭典緣分。祭典本身的劇情在 festival.js。
(function () {
  const sayT = m => { try { if (window.zongzuUndo && window.zongzuUndo.toast) window.zongzuUndo.toast(m); else advisorSay(m); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const P = id => state.persons.find(p => p.id === Number(id)) || null;
  const F = id => state.families.find(f => f.id === Number(id)) || null;
  const Y = () => state.gameYear;
  const age = p => p && p.birthYear != null ? (p.deceased && p.deathYear ? p.deathYear : Y()) - p.birthYear : null;
  const famLabel = p => { const f = F(p && p.familyId); if (!f) return "未歸宗族"; try { return getFamilyDisplayName(f) || f.name + "氏"; } catch (e) { return f.name + "氏"; } };
  const FE = () => window.zongzuFestival;
  const adultOn = () => !!(window.ZONGZU_ADULT && window.ZONGZU_ADULT.on());
  const RITES = [
    { key: "chunshe", name: "春社・神女祭", date: "二月初二", day: 31, lead: "神女", who: "女", text: "選出一位神女與一位祭祀者行祭；之後七日，男子在社場比試，由神女挑選入帳的人。" },
    { key: "qiushe", name: "秋社・神子祭", date: "八月廿一", day: 230, lead: "神子", who: "男", text: "選出一位神子與一位祭祀女行祭；之後七日，女子在穀場比試，由神子挑選入帳的人。" }
  ];
  const who = p => `<button class="a-who" data-s-pick="${p.id}"><b>${esc(p.name)}</b><span>${esc(famLabel(p))}${age(p) != null ? `・${age(p)}歲` : ""}${p.deceased ? "・已故" : ""}</span></button>`;

  // ---------- 月曆：一年十二個月、每月三十天；標出節日與祭典 ----------
  const MONTHS = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "臘月"];
  const DN = d => d < 10 ? "初" + "一二三四五六七八九十"[d] : d < 19 ? "十" + "一二三四五六七八九"[d - 10] : d === 19 ? "二十" : d < 29 ? "廿" + "一二三四五六七八九"[d - 20] : "三十";
  let calMonth = null;
  function calendar(day, adult, played) {
    const fe = FE(), FEST = (fe && fe.FEST) || [];
    const mo = calMonth == null ? Math.floor(day / 30) : calMonth;
    const isRite = k => k === "chunshe" || k === "qiushe";
    // 沒開 18禁劇情：春社、秋社照樣是節日（祭土地神），只是不顯示神女、神子祭與七日之會
    const label = f => isRite(f.key) ? (adult ? (f.key === "chunshe" ? "春社・神女祭" : "秋社・神子祭") : f.name) : f.name;
    const seven = d => adult && FEST.some(f => isRite(f.key) && d > f.day && d <= f.day + 7);
    const S2 = window.zongzuShrine2, cere = S2 && S2.cerePending ? S2.cerePending().filter(x => x.y === Y()) : [];
    const cereOn = d => cere.filter(x => x.day === d);
    const cells = Array.from({ length: 30 }, (_, i) => {
      const d = mo * 30 + i, f = FEST.find(x => x.day === d), done = f && played(f.key), cr = cereOn(d);
      const cls = ["sc-d", d === day ? "today" : "", f ? (isRite(f.key) && adult ? "rite" : "fest") : "", seven(d) ? "seven" : "", done ? "done" : "", d < day ? "past" : ""].filter(Boolean).join(" ");
      return `<div class="${cls}${cr.length ? " fest" : ""}"><b>${DN(i)}</b>${f ? `<span>${esc(label(f))}</span>` : seven(d) ? `<span class="sc-7" title="祭典後的七日之會">七日</span>` : ""}${cr.length ? `<span>${esc(cr[0].name)}・見習儀式</span>` : ""}</div>`;
    }).join("");
    const list = cere.map(x => { const left = x.day - day, p = P(x.id); return `<span class="sc-li"><b>${esc(x.name)}・見習儀式</b>${esc(x.date)}${p ? `・${esc(p.name)}` : ""}${left === 0 ? "・今天" : left > 0 ? `・${left} 天後` : "・已到"}</span>`; }).join("") + FEST.map(f => { const left = f.day - day; return `<span class="sc-li${isRite(f.key) && adult ? " rite" : ""}${played(f.key) || left < 0 ? " done" : ""}"><b>${esc(label(f))}</b>${esc(f.date)}${left === 0 ? "・今天" : left > 0 ? `・${left} 天後` : "・已過"}</span>`; }).join("");
    return `<section class="a-sec sc-cal"><h3><button class="sc-nav" data-s-cal="-1" aria-label="上個月">‹</button>${MONTHS[mo]}<small>星曆 ${Y()} 年</small><button class="sc-nav" data-s-cal="1" aria-label="下個月">›</button>${calMonth != null && calMonth !== Math.floor(day / 30) ? `<button class="sc-today" data-s-cal="0">回到本月</button>` : ""}</h3>
      <div class="sc-grid">${cells}</div>
      <p class="hint">框＝今天　${adult ? "朱底＝祭典　淡朱＝祭典後的七日之會　" : ""}墨字＝節日　灰＝已過${adult ? "" : "。春社、秋社的神女祭、神子祭要打開 18禁劇情才會顯示。"}</p>
      <div class="sc-list">${list}</div></section>`;
  }
  // ---------- 神社教習：跟神官學藝能（18禁劇情打開時另有風月） ----------
  const T = () => window.zongzuTalent;
  let lessonFam = null;
  const isBanned = p => { try { const G = window.zongzuGame; return (G && G.emperor && G.emperor() === p) || (G && G.consortRank && G.consortRank(p) < 99); } catch (e) { return false; } };
  function teacherFor(kind, student) {
    const L = T() ? T().officials() : []; if (!L.length) return null;
    const val = x => kind === "art" ? T().arts(x.p) : T().love(x.p);
    const pool = kind === "love" ? (L.filter(x => x.p.gender !== student.gender).length ? L.filter(x => x.p.gender !== student.gender) : L) : L;
    return pool.slice().sort((a, b) => val(b) - val(a))[0];
  }
  function lessonsHtml(adult) {
    const t = T(), S2 = window.zongzuShrine2; if (!t) return "";
    try { S2 && S2.ensureBios(); } catch (e) {}
    const offs = t.officials(), aps = S2 ? S2.apprentices() : [], inv = S2 ? S2.pendingInvites() : [], n2 = S2 && S2.pendingNight2 ? S2.pendingNight2() : [];
    const fams = state.families.filter(f => state.persons.some(p => p.familyId === f.id && !p.deceased));
    const sel = state.families.find(f => f.id === (lessonFam ?? state.selectedFamilyId)) || fams[0];
    const ms = sel ? state.persons.filter(p => p.familyId === sel.id && !p.deceased && (age(p) ?? 0) >= 6 && !isBanned(p)).sort((a, b) => (a.birthYear || 0) - (b.birthYear || 0)) : [];
    // 神官一列：名字、職位與擅長的領域；身世與風月作風寫在名帖備註
    const offRow = (p, title) => { const b = S2 ? S2.bio(p) : null; return `<div class="s2-row"><button class="s2-who" data-s-pick="${p.id}"><b>${esc(p.name)}</b><span>${esc(title)}${b ? `・擅長${esc(b.spec.name)}` : ""}・${esc(p.gender || "")}・${age(p) ?? "?"}歲</span></button><span class="s2-st">藝能 ${t.arts(p)}${adult ? `　風月 ${t.love(p)}` : ""}</span></div>`; };
    return `<section class="a-sec"><h3>神官・${offs.length}</h3>
        ${offs.map(x => offRow(x.p, x.title)).join("") || `<p class="hint">社廟還沒有神官。</p>`}
        ${aps.map(p => offRow(p, "見習神官") + (adult && (age(p) ?? 0) >= 18 ? `<div class="s2-seek">${offs.filter(x => x.title === "神官長").map(x => `<button class="btn" data-s2-seek="${p.id}:${x.p.id}">${esc(p.name)}求見神官長${esc(x.p.name)}</button>`).join("")}</div>` : "")).join("")}
        ${(() => { const c = S2 && S2.cereDue ? S2.cereDue() : null; const pend = S2 && S2.cerePending ? S2.cerePending() : []; return pend.map(x => { const p = P(x.id); if (!p) return ""; return c === x || (c && c.id === x.id) ? `<p class="hint">${esc(p.name)}的見習儀式（${esc(x.date)}${esc(x.name)}${esc(x.act)}）今天舉行。</p><button class="btn" data-s2-cere>舉行見習儀式</button>` : `<p class="hint">${esc(p.name)}的見習儀式：${x.y > Y() ? "明年" : ""}${esc(x.date)}${esc(x.name)}${esc(x.act)}，由兩位神官長當眾宣布。</p>`; }).join(""); })()}
        ${n2.map(p => `<p class="hint">神官們送給${esc(p.name)}的第二張夜帖還沒有回覆。</p><button class="btn" data-s2-night2="${p.id}">看第二張夜帖</button>`).join("")}
        ${inv.map(p => p.s2off ? `<p class="hint">神官長送給${esc(p.name)}的邀請帖還沒有回覆。</p><button class="btn" data-s2-inv="${p.id}">看邀請帖</button>` : `<p class="hint">神官送給${esc(p.name)}的夜帖還沒有回覆。</p><button class="btn" data-s2-night="${p.id}">看夜帖</button>`).join("")}
        <p class="hint">神官長一男一女、神官兩男、女神官兩女，由二十五到三十五歲的人就任（過了三十五歲卸任；成婚就必須辭職，兩者都改掛名位卷宗的「卸任神官」；空缺由見習神官接手，神官長出缺由同性別的神官遞補），各有擅長的領域，身世${adult ? "與風月作風" : ""}寫在名帖備註；與神官的交情可在名帖的「社廟交情」看到。${adult ? "見習神官最多兩位：當過神女、神子，且與神官有過肌膚之親的人，祭典結束時會收到神官長的邀請帖；沒有的，被選為神女、神子那天就會收到神官的夜帖（不去就換人），七日之會後再有第二張夜帖，撐到天亮才入社廟見習。" : ""}都可以在名位卷宗「神社」裡任免。</p>
      </section>
      ${offs.length >= 2 ? `<section class="a-sec"><h3>神官互學</h3>
        <div class="a-pick s2-mut"><select id="s2MutA">${offs.concat(aps.map(p => ({ p, title: "見習神官" }))).map((x, i) => `<option value="${x.p.id}"${i === 0 ? " selected" : ""}>${esc(x.title)}・${esc(x.p.name)}</option>`).join("")}</select><span>與</span><select id="s2MutB">${offs.concat(aps.map(p => ({ p, title: "見習神官" }))).map((x, i) => `<option value="${x.p.id}"${i === 1 ? " selected" : ""}>${esc(x.title)}・${esc(x.p.name)}</option>`).join("")}</select><button class="btn" data-s2-mut>互學</button></div>
        <p class="hint">兩位神官互教各自擅長的本事，藝能各 +2 到 +4，過一天，每位神官一天一次。${adult ? "神官之間互學一定會進 18禁劇情（同性、異性各有不同劇情；異性之間判定受孕），內容看兩人的交情：交情低的是較勁、中等的是默契、70 以上是舊情；風月各 +2、交情 +6（交情低的 +10）。" : ""}</p></section>` : ""}
      <section class="a-sec"><h3>神社教習</h3>
        ${(() => { const H0 = S2 && S2.lessonHist ? S2.lessonHist().map(P).filter(p => p && !p.deceased && !isBanned(p) && !(S2.isShrineFolk && S2.isShrineFolk(p))).slice(0, 10) : []; const now = ((state.harem || {}).year || Y()) * 360 + ((state.harem || {}).day || 0);
          return H0.length ? `<p class="hint">上過課的人：</p><div class="s2-recent">${H0.map(p => `<button data-s2-lesson="${p.id}"${p.s2last === now ? " disabled" : ""}>${esc(p.name)}</button>`).join("")}</div>` : ""; })()}
        <div class="a-pick"><label>家族<select id="sLessonFam">${fams.map(f => `<option value="${f.id}"${sel && f.id === sel.id ? " selected" : ""}>${esc(famLabel({ familyId: f.id }))}</option>`).join("")}</select></label></div>
        ${ms.map(p => { const a = t.arts(p), grown = (age(p) ?? 0) >= 18, l = grown ? t.love(p) : null, today = p.s2last != null && p.s2last === ((state.harem || {}).year || Y()) * 360 + ((state.harem || {}).day || 0);
          return `<div class="a-row"><button class="a-who" data-s-pick="${p.id}"><b>${esc(p.name)}</b><span>${age(p)}歲・${esc(p.gender || "")}・藝能 ${a}${adult && grown ? `・風月 ${l}` : ""}</span></button>
            <span class="a-bars"><span class="a-bar s-bar-art" title="藝能"><i style="width:${a}%"></i></span>${adult && grown ? `<span class="a-bar s-bar-love" title="風月"><i style="width:${l}%"></i></span>` : ""}</span><span class="a-num">${a}</span>
            <span class="a-acts"><button data-s2-lesson="${p.id}"${today ? " disabled" : ""}>${today ? "今天已上課" : "上課"}</button></span></div>`; }).join("") || `<p class="hint">這一家沒有六歲以上可以來學的人。</p>`}
        <p class="hint">社廟同一時段有兩對一對一的課：按「上課」選第一位學生，再選第二位學生（任何家族都可以），各配一位神官、各教一樣（藝能${adult ? "或風月，風月限滿十八歲" : ""}）。每位學生家族財帛 −1、過一天，每人一天一課；所學 +3 到 +6（老師本事 85 以上再 +2），與自己的神官交情 +4 到 +7。課堂上會有互動，同堂四人彼此的交情跟著增減。${adult ? "與自己的神官交情 65 以上、自己風月 55 以上，課後神官可能留人（不限異性；同性另有劇情；異性可能有孕，孩子是社神子）；四人的風月都在 70 以上、兩位學生與自己神官的交情都在 65 以上，約七成會有四人同堂。上面「上過課的人」可以直接點名字開課；選第二位學生時，上過課的人排在最前面，也可以輸入名字或家族篩選。" : ""}天子與后妃不到社廟學。</p>
      </section>`;
  }
  const LOVE_LESSON = [
    (s, t) => [`社廟的偏殿點著一爐沉香。${t.name}讓${s.name}坐在對面，先不說話，只教${s.gender === "女" ? "她" : "他"}看人的眼神：什麼時候該低頭，什麼時候該抬眼。`, `一個時辰下來，${s.name}的臉一直是紅的。${t.name}笑說：「頭一回都這樣，下回就好了。」`],
    (s, t) => [`${t.name}拿出一卷畫冊，一頁一頁翻給${s.name}看，一頁一頁講。講的不只是帳裡的事，還有怎麼體貼人、怎麼讓人安心。`, `${s.name}聽得很認真，走的時候把那卷畫冊的名字記在了心裡。`],
    (s, t) => [`${t.name}教的是怎麼說話：說哪一句會讓人心軟，哪一句會讓人心動。${s.name}學著說了一遍，${t.name}搖頭；說了第二遍，${t.name}笑了。`, `「記住這個語氣，」${t.name}說，「往後用得上。」`],
    (s, t) => [`偏殿裡只有一張琴、一壺酒。${t.name}說，風月不在帳裡，在帳外：一杯酒、一首曲子、一句恰到好處的話。`, `${s.name}陪${t.name}喝了三杯，聽了兩曲，出門時才發覺，自己已經學會了怎麼讓人捨不得走。`]
  ];
  function learn(kind, id) {
    const t = T(), p = P(id); if (!t || !p) return;
    p.shrineStudy = p.shrineStudy || {}; if (p.shrineStudy[kind] === Y()) return;
    const tc = teacherFor(kind, p); if (!tc) { try { sayT("社廟還沒有神官。"); } catch (e) {} return; }
    const f = F(p.familyId), G = window.zongzuGame;
    if (f && G && G.bump) G.bump(f, "wealth", -1);
    const bonus = (kind === "art" ? t.arts(tc.p) : t.love(tc.p)) >= 85 ? 2 : 0, g = 4 + Math.floor(Math.random() * 5) + bonus;
    if (kind === "art") { p.arts = t.clamp(t.arts(p) + g); }
    else { p.love = t.clamp(t.love(p) + g); }
    p.shrineStudy[kind] = Y();
    const what = kind === "art" ? "藝能" : "風月";
    (p.diary = p.diary || []).push({ year: Y(), text: `到社廟跟${tc.title}${tc.p.name}學${what}。` });
    try { saveState(); } catch (e) {}
    if (kind === "love") {
      const lines = LOVE_LESSON[Math.floor(Math.random() * LOVE_LESSON.length)](p, tc.p);
      const el = document.getElementById("gameBox");
      el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button><div class="h-k">神社教習・風月</div><h3>${esc(p.name)}跟${esc(tc.title)}${esc(tc.p.name)}學風月</h3><div class="h-res">${lines.map(l => `<p class="h-night">${esc(l)}</p>`).join("")}<p>${esc(p.name)}風月 +${g}（${p.love}）${f ? `・${esc(famLabel(p))}財帛 −1` : ""}</p></div><div class="h-opts"><button data-close-game>好</button></div>`;
      try { window.zongzuLinkNames && window.zongzuLinkNames(el); } catch (e) {}
      document.getElementById("gameSheet").classList.add("on");
    } else { try { sayT(`${p.name}跟${tc.title}${tc.p.name}學藝能，藝能 +${g}（${p.arts}）。`); } catch (e) {} }
    render();
  }
  const allThreads = () => (state.festival && state.festival.threads) || [];
  // 祭典緣分：重看兩人在社祭裡的劇情（祭典當時留下的段落），再附上兩人手記裡提到對方的部分
  function threadView(k) {
    const t = allThreads()[k]; if (!t) return; const a = P(t.a), b = P(t.b); if (!a || !b) return;
    const st = t.story || [];
    const notes = [[a, b], [b, a]].flatMap(([x, y]) => (x.diary || []).filter(d => (d.text || "").includes(y.name)).map(d => [d.year, x.name, d.text])).sort((p, q) => p[0] - q[0]);
    const html = `<div class="h-k">神社・祭典緣分</div><h3>${esc(a.name)} × ${esc(b.name)}</h3>
      <p class="hint">${esc((t.hist || []).map(x => `${x[0]}年${x[1]}`).join(" → "))}・日後議親合適度 +12</p>
      ${st.length ? st.map(([y, title, lines]) => `<div class="g-kicker" style="margin-top:14px">星曆 ${y} 年・${esc(title)}</div><div class="h-res">${lines.map(l => `<p class="h-night">${esc(l)}</p>`).join("")}</div>`).join("") : `<p class="hint">這段緣分是在劇情存檔功能加上之前結下的，當時的段落沒有留下來；下面是兩人手記裡的紀錄。</p>`}
      ${notes.length ? `<div class="g-kicker" style="margin-top:14px">手記</div><div class="h-res">${notes.map(([y, who, tx]) => `<p>星曆 ${y} 年・${esc(who)}：${esc(tx)}</p>`).join("")}</div>` : ""}
      <div class="h-opts"><button data-close-game>好</button></div>`;
    const el = document.getElementById("gameBox"); if (!el) return;
    el.innerHTML = `<button class="sh-close g-x" data-close-game>關閉</button>` + html;
    try { window.zongzuLinkNames && window.zongzuLinkNames(el); } catch (e) {}
    document.getElementById("gameSheet").classList.add("on");
  }
  function render() {
    const el = document.getElementById("shrineView"); if (!el) return;
    try { window.zongzuHarem && window.zongzuHarem.riteScan && window.zongzuHarem.riteScan(); } catch (e) {}
    const h = state.harem || {}, day = h.year === Y() ? (h.day || 0) : 0, fe = FE();
    const played = k => { try { return fe && fe.played(k); } catch (e) { return false; } };
    const today = (() => { try { return fe && fe.pendingToday(); } catch (e) { return null; } })();
    const next = RITES.map(r => ({ r, left: r.day - day })).filter(x => x.left >= 0 && !played(x.r.key)).sort((a, b) => a.left - b.left)[0];
    const head = !adultOn() ? "祭典需先打開 18禁劇情" : today && /chunshe|qiushe/.test(today.key) ? `今天是${today.name}` : next ? `${next.r.name.split("・")[0]}還有 ${next.left} 天` : "今年的社祭都已過了";
    const goddess = state.persons.filter(p => p.goddessYear > 0).sort((a, b) => b.goddessYear - a.goddessYear);
    const godson = state.persons.filter(p => p.godsonYear > 0).sort((a, b) => b.godsonYear - a.godsonYear);
    const raised = state.persons.filter(p => p.shrineRaised && !p.deceased).sort((a, b) => (a.birthYear || 0) - (b.birthYear || 0));
    const riteKids = state.persons.filter(p => p.riteBorn).sort((a, b) => (b.birthYear || 0) - (a.birthYear || 0));
    const threads = ((state.festival && state.festival.threads) || []).filter(t => t.stage === "rite" && P(t.a) && P(t.b)).slice().reverse();
    const parentOf = (c, g) => (c.parentIds || []).map(P).find(q => q && q.gender === g && (g === "女" || q.id !== c.secretFather));
    // 沒開 18禁劇情：只看得到月曆上的一般節日
    if (!adultOn()) {
      const nf = ((fe && fe.FEST) || []).map(f => ({ f, left: f.day - day })).filter(x => x.left >= 0 && !played(x.f.key)).sort((a, b) => a.left - b.left)[0];
      el.innerHTML = `${calendar(day, false, played)}
        <section class="a-hero"><div class="g-kicker">神社・星曆 ${Y()} 年</div>
          <h1 class="g-h1">${nf ? (nf.left === 0 ? `今天是${esc(nf.f.name)}` : `${esc(nf.f.name)}還有 ${nf.left} 天`) : "今年的節日都過了"}</h1>
          <p class="g-dek">社廟一年兩祭：春社祭土地神，秋社謝土地神。各家逢年過節，都會到社廟上一炷香，也送子女來跟神官學才藝。</p></section>
        ${lessonsHtml(false)}`;
      return;
    }
    el.innerHTML = `${calendar(day, adultOn(), played)}
      <section class="a-hero">
        <div class="g-kicker">神社・星曆 ${Y()} 年</div>
        <h1 class="g-h1">${esc(head)}</h1>
        <p class="g-dek">社廟一年兩祭：春社祭土地神、選神女，秋社謝土地神、選神子。全員年滿十八；天子與后妃不入社場，這是古禮。</p>
      </section>
      ${lessonsHtml(true)}
      <section class="a-sec"><h3>祭典</h3>
        ${RITES.map(r => { const done = played(r.key), now = today && today.key === r.key, left = r.day - day;
          return `<div class="a-row s-rite"><div class="a-who"><b>${esc(r.name)}</b><span>每年${esc(r.date)}・${done ? "今年已祭" : now ? "就是今天" : left > 0 ? `還有 ${left} 天` : "今年已過"}</span><span>${esc(r.text)}</span></div>
            <span>${now && adultOn() ? `<button class="btn" data-s-play="${r.key}">開始祭典</button>` : left > 0 && !done && adultOn() ? `<button class="btn" data-s-skip="${left}">日子過到${esc(r.date)}</button>` : ""}</span></div>`; }).join("")}
        ${adultOn() ? "" : `<p class="hint">春社、秋社的祭典屬於 18禁劇情，要先在輔佐官最上面打開「18禁劇情」開關，社祭當天才會舉行；關閉時只照常祭土地神。</p>`}
      </section>
      <section class="a-sec"><h3>歷屆神女・${goddess.length}</h3>
        ${goddess.map(p => `<div class="a-row">${who(p)}<span class="a-deg">${p.goddessYear} 年・入帳 ${(p.goddessMen || []).length} 人</span></div>`).join("") || `<p class="hint">還沒有選過神女。</p>`}
      </section>
      <section class="a-sec"><h3>歷屆神子・${godson.length}</h3>
        ${godson.map(p => `<div class="a-row">${who(p)}<span class="a-deg">${p.godsonYear} 年・入帳 ${(p.godsonWomen || []).length} 人</span></div>`).join("") || `<p class="hint">還沒有選過神子。</p>`}
      </section>
      <section class="a-sec"><h3>神社撫養・${raised.length}</h3>
        ${raised.map(c => { const a = age(c), yr = c.birthYear != null ? c.birthYear + 18 : null, role = c.gender === "女" ? "春社神女" : "秋社神子";
          return `<div class="a-row">${who(c)}<span class="a-deg">${c.goddessYear || c.godsonYear ? `已於 ${c.goddessYear || c.godsonYear} 年為${c.goddessYear ? "神女" : "神子"}` : a != null && a < 18 ? `${yr} 年成年・將為${role}` : a === 18 ? `今年成年・今年的${role}` : "已過成年之年"}</span></div>`; }).join("") || `<p class="hint">還沒有送到神社撫養的社神子。社神子出生或滴血認親之後，可以選擇送至神社撫養。</p>`}
      </section>
      <section class="a-sec"><h3>社神子・${riteKids.length}</h3>
        ${riteKids.map(c => { const mo = parentOf(c, "女"), sf = c.secretFather && P(c.secretFather);
          return `<div class="a-row">${who(c)}<span class="a-deg">${esc(c.riteBorn)}${c.riteYear ? `・${c.riteYear} 年` : ""}${c.shrineRaised ? "・神社撫養" : ""}${mo ? `・母 ${esc(mo.name)}` : ""}${c.riteBorn === "春社" || c.riteBorn === "秋社" ? "・生父不詳" : sf ? `・生父 ${esc(sf.name)}` : ""}</span></div>`; }).join("") || `<p class="hint">還沒有社神子。社祭七日裡懷上的孩子是社神子，日後社祭優先被選。</p>`}
      </section>
      <section class="a-sec"><h3>祭典緣分・${threads.length}</h3>
        ${threads.slice(0, 40).map(t => { const a = P(t.a), b = P(t.b), k = allThreads().indexOf(t); return `<div class="a-row"><div class="a-who"><b><button class="g-pn" data-s-pick="${a.id}">${esc(a.name)}</button> × <button class="g-pn" data-s-pick="${b.id}">${esc(b.name)}</button></b><span>${esc((t.hist || []).map(x => `${x[0]}年${x[1]}`).join(" → "))}</span></div><span><button class="btn" data-s-thread="${k}">看劇情${(t.story || []).length ? `（${t.story.length}）` : ""}</button></span></div>`; }).join("") || `<p class="hint">還沒有。</p>`}
      </section>`;
  }

  document.addEventListener("click", e => {
    const v = document.getElementById("shrineView"); if (!v || !v.contains(e.target)) return;
    const pk = e.target.closest("[data-s-pick]"); if (pk) { if (window.zongzuSelect) window.zongzuSelect(Number(pk.dataset.sPick)); return; }
    const ls = e.target.closest("[data-s-learn]"); if (ls && !ls.disabled) { const [k, id] = ls.dataset.sLearn.split(":"); learn(k, Number(id)); return; }
    const cm = e.target.closest("[data-s-cal]"); if (cm) { const h = state.harem || {}, cur = Math.floor((h.year === Y() ? (h.day || 0) : 0) / 30), n = Number(cm.dataset.sCal); calMonth = n === 0 ? null : (((calMonth == null ? cur : calMonth) + n) % 12 + 12) % 12; if (calMonth === cur) calMonth = null; render(); return; }
    const th = e.target.closest("[data-s-thread]"); if (th) { threadView(Number(th.dataset.sThread)); return; }
    const pl = e.target.closest("[data-s-play]"); if (pl && FE()) { FE().play(pl.dataset.sPlay); return; }
    const sk = e.target.closest("[data-s-skip]");
    if (sk) {
      const n = Number(sk.dataset.sSkip), H = window.zongzuHarem; if (!H || !H.passDay) return;
      const go = () => { for (let i = 0; i < n; i++) { H.passDay(); const t = FE() && FE().pendingToday(); if (t) break; } try { saveState(); } catch (err) {} render(); const t = FE() && FE().pendingToday(); if (t && /chunshe|qiushe|s2cere/.test(t.key)) FE().play(t.key); };
      if (window.zongzuAsk) window.zongzuAsk({ title: "日子過到社祭", body: `日子要往後過 ${n} 天，到社祭那天。途中遇到其他節日或見習儀式會先停下來；路上的喜訊會在關掉視窗後跳出。`, ok: "過去" }).then(v => { if (v) go(); }); else go();
    }
  });
  // 祭典演完、關掉視窗時，神社頁跟著更新
  document.addEventListener("click", e => { if (e.target.closest("[data-h-close], [data-close-game], [data-gd='end'], [data-gs='end']")) setTimeout(() => { const pn = document.querySelector('.sh-pane[data-pane="shrine"]'); if (pn && pn.classList.contains("on")) render(); }, 60); });
  document.addEventListener("change", e => { if (e.target.id === "sLessonFam") { lessonFam = Number(e.target.value); render(); } });
  document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "shrine") render(); });
  window.zongzuShrine = { render };
})();
