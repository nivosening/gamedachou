// shrine.js：神社（與太醫院、書院並列的分頁）。目前收著春社・神女祭、秋社・神子祭：
// 今年的祭期、歷屆神女與神子、社神子、祭典緣分。祭典本身的劇情在 festival.js。
(function () {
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
    el.innerHTML = `
      <section class="a-hero">
        <div class="g-kicker">神社・星曆 ${Y()} 年</div>
        <h1 class="g-h1">${esc(head)}</h1>
        <p class="g-dek">社廟一年兩祭：春社祭土地神、選神女，秋社謝土地神、選神子。全員年滿十八；天子與后妃不入社場，這是古禮。</p>
      </section>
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
          return `<div class="a-row">${who(c)}<span class="a-deg">${esc(c.riteBorn)}${c.riteYear ? `・${c.riteYear} 年` : ""}${c.shrineRaised ? "・神社撫養" : ""}${mo ? `・母 ${esc(mo.name)}` : ""}${sf ? `・生父 ${esc(sf.name)}` : ""}</span></div>`; }).join("") || `<p class="hint">還沒有社神子。社祭七日裡懷上的孩子是社神子，日後社祭優先被選。</p>`}
      </section>
      <section class="a-sec"><h3>祭典緣分・${threads.length}</h3>
        ${threads.slice(0, 40).map(t => { const a = P(t.a), b = P(t.b), k = allThreads().indexOf(t); return `<div class="a-row"><div class="a-who"><b><button class="g-pn" data-s-pick="${a.id}">${esc(a.name)}</button> × <button class="g-pn" data-s-pick="${b.id}">${esc(b.name)}</button></b><span>${esc((t.hist || []).map(x => `${x[0]}年${x[1]}`).join(" → "))}</span></div><span><button class="btn" data-s-thread="${k}">看劇情${(t.story || []).length ? `（${t.story.length}）` : ""}</button></span></div>`; }).join("") || `<p class="hint">還沒有。</p>`}
      </section>`;
  }

  document.addEventListener("click", e => {
    const v = document.getElementById("shrineView"); if (!v || !v.contains(e.target)) return;
    const pk = e.target.closest("[data-s-pick]"); if (pk) { if (window.zongzuSelect) window.zongzuSelect(Number(pk.dataset.sPick)); return; }
    const th = e.target.closest("[data-s-thread]"); if (th) { threadView(Number(th.dataset.sThread)); return; }
    const pl = e.target.closest("[data-s-play]"); if (pl && FE()) { FE().play(pl.dataset.sPlay); return; }
    const sk = e.target.closest("[data-s-skip]");
    if (sk) {
      const n = Number(sk.dataset.sSkip), H = window.zongzuHarem; if (!H || !H.passDay) return;
      const go = () => { for (let i = 0; i < n; i++) { H.passDay(); const t = FE() && FE().pendingToday(); if (t) break; } try { saveState(); } catch (err) {} render(); const t = FE() && FE().pendingToday(); if (t && /chunshe|qiushe/.test(t.key)) FE().play(t.key); };
      if (window.zongzuAsk) window.zongzuAsk({ title: "日子過到社祭", body: `日子要往後過 ${n} 天，到社祭那天。途中遇到其他節日會先停下來；喜訊會留到後宮再看。`, ok: "過去" }).then(v => { if (v) go(); }); else go();
    }
  });
  // 祭典演完、關掉視窗時，神社頁跟著更新
  document.addEventListener("click", e => { if (e.target.closest("[data-h-close], [data-close-game], [data-gd='end'], [data-gs='end']")) setTimeout(() => { const pn = document.querySelector('.sh-pane[data-pane="shrine"]'); if (pn && pn.classList.contains("on")) render(); }, 60); });
  document.addEventListener("zongzu:tab", e => { if (e.detail.tab === "shrine") render(); });
  window.zongzuShrine = { render };
})();
