// match-names.js：議親室裡的人名可以點，點了在主畫面打開此人的名帖
(function () {
  let re = null, map = null, key = "";
  function build() {
    const L = (state.persons || []).filter(p => p.name && p.name.length >= 2);
    const k = L.length + ":" + L.reduce((n, p) => n + p.name.length, 0);
    if (k === key) return; key = k; map = new Map();
    L.slice().sort((a, b) => (a.deceased ? 1 : 0) - (b.deceased ? 1 : 0)).forEach(p => { if (!map.has(p.name)) map.set(p.name, p.id); });
    const names = [...map.keys()].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    re = names.length ? new RegExp(names.join("|"), "g") : null;
  }
  let busy = false;
  function link(root) {
    if (!root || busy) return; build(); if (!re) return;
    busy = true;
    try {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("button, input, select, option, textarea, label, .mx-pn, h3") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(t => {
        const txt = t.nodeValue; re.lastIndex = 0; if (!re.test(txt)) return; re.lastIndex = 0;
        const frag = document.createDocumentFragment(); let last = 0, m;
        while ((m = re.exec(txt))) {
          if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const s = document.createElement("span"); s.className = "mx-pn"; s.dataset.mxPid = map.get(m[0]); s.textContent = m[0]; s.title = "看名帖"; frag.appendChild(s);
          last = m.index + m[0].length;
        }
        if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
        t.parentNode.replaceChild(frag, t);
      });
    } finally { busy = false; }
  }
  const IDS = ["caseTitle", "caseSummary", "pairScoreBox", "chapters", "pairFlags", "aInfo", "bInfo", "ongoingBox", "narrativeBody", "suggestionsBody", "archiveBody", "dissolveBody", "intentBody"];
  const pending = new Set(); let timer = null;
  function queue(el) { pending.add(el); clearTimeout(timer); timer = setTimeout(() => { const L = [...pending]; pending.clear(); L.forEach(link); }, 30); }
  function open(id) {
    try {
      if (window.parent && window.parent !== window) window.parent.postMessage({ type: "zongzu-card", id: Number(id) }, "*");
    } catch (e) {}
  }
  document.addEventListener("click", e => {
    const s = e.target.closest("[data-mx-pid]"); if (s) { e.preventDefault(); e.stopPropagation(); open(s.dataset.mxPid); return; }
    const b = e.target.closest("[data-mx-card]"); if (b) { const sel = document.getElementById(b.dataset.mxCard); if (sel && sel.value) open(sel.value); }
  }, true);
  window.addEventListener("load", () => {
    IDS.forEach(id => { const el = document.getElementById(id); if (!el) return; queue(el); new MutationObserver(() => { if (!busy) queue(el); }).observe(el, { childList: true, subtree: true, characterData: true }); });
    // A、B 兩邊的人選旁邊加一顆「看名帖」
    ["aPerson", "bPerson"].forEach(id => { const sel = document.getElementById(id); if (!sel || document.querySelector(`[data-mx-card="${id}"]`)) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "btn mx-card-btn"; b.dataset.mxCard = id; b.textContent = "看名帖"; sel.insertAdjacentElement("afterend", b); });
    const st = document.createElement("style");
    st.textContent = ".mx-pn{color:#A8321E;cursor:pointer;border-bottom:1px dotted currentColor}.mx-pn:hover{background:rgba(168,50,30,.08)}.mx-card-btn{font-size:12px;padding:4px 10px;margin:4px 0}";
    document.head.appendChild(st);
  });
})();
