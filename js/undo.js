// undo.js：復原上一步、確認對話框
// 每次存檔前，把「存檔前的樣子」記一筆；按「復原」就回到上一筆。
// 同一次點擊引起的多次存檔（例如過一年會連存好幾次）只算一步。
// 紀錄放在瀏覽器的 IndexedDB（存檔太大，放不進 localStorage），重新整理後還在；關掉瀏覽器分頁也還在，最多留 30 步。
(function () {
  const MAX = 30, DB = "zongzu_undo", STORE = "steps";
  let stack = [], restoring = false, lastPushAt = 0, lastPushClick = -1;
  let clickSeq = 0, clickLabel = "", clickAt = 0;

  // ---------- IndexedDB（失敗時就只存在記憶體裡） ----------
  let dbp = null;
  // 有些環境（手機 App 內嵌視窗）的 IndexedDB 會卡住不回應：一律限時，逾時就當作沒有
  const within = (p, ms, dflt) => Promise.race([p, new Promise(r => setTimeout(() => r(dflt), ms))]);
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch (e) { rej(e); }
  }));
  const persist = () => within(db().then(d => new Promise(res => { const t = d.transaction(STORE, "readwrite"); t.objectStore(STORE).put(stack, "stack"); t.oncomplete = t.onerror = t.onabort = () => res(); })).catch(() => {}), 500);
  const restore = () => within(db().then(d => new Promise(res => { const r = d.transaction(STORE).objectStore(STORE).get("stack"); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); })).catch(() => []), 1500, []);

  // ---------- 記錄是哪個按鈕造成的變動，當作這一步的名稱 ----------
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button, [data-g], [data-h-choice], a");
    if (!b || b.id === "undoBtn" || b.closest(".zz-ask")) return;
    const first = (b.childNodes[0] && b.childNodes[0].nodeType === 3 ? b.childNodes[0].textContent : b.textContent).trim().replace(/\s+/g, " ");
    clickSeq++; clickLabel = first.slice(0, 18); clickAt = Date.now();
  }, true);
  document.addEventListener("change", e => {
    const t = e.target; if (!t || !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    const lab = (t.closest("label") && t.closest("label").textContent.trim()) || t.getAttribute("aria-label") || t.placeholder || "欄位";
    clickSeq++; clickLabel = "修改" + lab.replace(/\s+/g, " ").slice(0, 12); clickAt = Date.now();
  }, true);
  const label = () => Date.now() - clickAt < 4000 && clickLabel ? clickLabel : "修改";

  const bootAt = Date.now();
  function push(prev, ext) {
    if (restoring || !prev) return;
    const now = Date.now();
    if (now - bootAt < 3000 && clickSeq === 0) return;   // 剛打開頁面、還沒操作前的自動整理存檔不算一步
    // 同一次點擊引起的連續存檔算同一步；內嵌頁（議親室等）的點擊這裡看不到，只把半秒內的連續存檔併成一步
    const same = ext ? now - lastPushAt < 500 && lastPushClick === -2 : clickSeq === lastPushClick && now - lastPushAt < 8000;
    lastPushAt = now; lastPushClick = ext ? -2 : clickSeq;
    if (same && stack.length) return;
    let year = null; try { year = JSON.parse(prev).gameYear; } catch (e) {}
    stack.push({ json: prev, label: ext ? ext : label(), at: now, year });
    if (stack.length > MAX) stack.splice(0, stack.length - MAX);
    persist(); paint();
  }

  // ---------- 掛在存檔上 ----------
  const orig = saveState;
  saveState = function () {
    let prev = null; try { prev = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    const r = orig.apply(this, arguments);
    let now = null; try { now = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (prev && now !== prev) push(prev);
    known = now;
    return r;
  };
  window.saveState = saveState;
  // 議親室、名位卷宗（內嵌頁）存檔時也記一步：它們存完才通知主畫面，所以拿主畫面上次看到的存檔當「之前」
  let known = null; try { known = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  const external = () => { let now = null; try { now = localStorage.getItem(STORAGE_KEY); } catch (e) {} if (known && now && now !== known) push(known, extLabel()); known = now; };
  const extLabel = () => { const t = document.querySelector('.sh-nav button.on span'); return t ? `${t.textContent}頁的變動` : "內嵌頁的變動"; };
  window.addEventListener("message", e => { if (e.data && e.data.type === "zongzu-saved") external(); });
  window.addEventListener("storage", e => { if (e.key === STORAGE_KEY) external(); });

  // ---------- 復原 ----------
  function undo() {
    const s = stack[stack.length - 1];
    if (!s) return toast("沒有可以復原的步驟了。");
    ask({ title: "復原上一步", body: `要撤銷「${s.label}」嗎？存檔會回到這一步之前的樣子${s.year != null ? `（星曆 ${s.year} 年）` : ""}。`, ok: "復原" }).then(go => {
      if (!go) return;
      stack.pop(); restoring = true;
      try { localStorage.setItem(STORAGE_KEY, s.json); } catch (e) { restoring = false; return toast("復原失敗：瀏覽器無法寫入存檔。"); }
      // 直接在畫面上換回舊存檔（不重新整理，記憶體裡的復原紀錄才不會不見）
      try {
        document.querySelectorAll(".sh-sheet.on").forEach(e => e.classList.remove("on"));
        loadState();
        try { window.zongzuOnExternalSave && window.zongzuOnExternalSave(); } catch (e) {}
        ["updateYearViews", "renderFamilies", "renderFamilyDetail", "renderPersonDetail", "renderRegions", "renderOptionOverview"].forEach(f => { try { typeof window[f] === "function" && window[f](); } catch (e) {} });
        try { const t = document.querySelector(".sh-nav button.on"); t && t.click(); } catch (e) {}
        notifyOtherPages();
      } catch (e) {
        try { sessionStorage.setItem("zongzu_undone", s.label); } catch (e2) {}
        return persist().then(() => location.reload(), () => location.reload());
      }
      // 內嵌頁收到通知會重新讀檔，可能順手再存一次：這段時間的存檔不算新的一步
      setTimeout(() => { try { known = localStorage.getItem(STORAGE_KEY); } catch (e) {} restoring = false; }, 1500);
      persist(); paint(); toast(`已復原：${s.label}`);
    });
  }

  // ---------- 遊戲內的確認框（不用瀏覽器的 confirm，預覽環境和手機都能用） ----------
  function ask({ title, body, ok, cancel }) {
    return new Promise(res => {
      const el = document.createElement("div"); el.className = "zz-ask";
      el.innerHTML = `<div class="zz-ask-box" role="dialog" aria-modal="true"><h3></h3><p></p><div class="zz-ask-btns"><button class="zz-no"></button><button class="zz-yes"></button></div></div>`;
      el.querySelector("h3").textContent = title; el.querySelector("p").textContent = body;
      el.querySelector(".zz-yes").textContent = ok || "確定"; el.querySelector(".zz-no").textContent = cancel || "取消";
      const done = v => { el.remove(); document.removeEventListener("keydown", key); res(v); };
      const key = e => { if (e.key === "Escape") done(false); if (e.key === "Enter") done(true); };
      el.addEventListener("click", e => { if (e.target === el || e.target.classList.contains("zz-no")) done(false); if (e.target.classList.contains("zz-yes")) done(true); });
      document.addEventListener("keydown", key);
      document.body.appendChild(el); el.querySelector(".zz-yes").focus();
    });
  }
  function toast(msg) {
    const t = document.createElement("div"); t.className = "zz-toast"; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.classList.add("on"), 10); setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 300); }, 2600);
  }

  // ---------- 頂部按鈕 ----------
  function paint() {
    const b = document.getElementById("undoBtn"); if (!b) return;
    const s = stack[stack.length - 1];
    b.disabled = !s;
    b.title = s ? `復原：${s.label}（還可復原 ${stack.length} 步）` : "沒有可以復原的步驟";
    b.setAttribute("aria-label", b.title);
  }
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || "")) && !e.target.isContentEditable) { e.preventDefault(); undo(); }
  });
  function init() {
    const b = document.getElementById("undoBtn"); if (b) b.addEventListener("click", undo);
    restore().then(s => { if (Array.isArray(s) && s.length) stack = s.concat(stack).slice(-MAX); paint(); });
    paint();
    let msg = null; try { msg = sessionStorage.getItem("zongzu_undone"); sessionStorage.removeItem("zongzu_undone"); } catch (e) {}
    if (msg) setTimeout(() => toast(`已復原：${msg}`), 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  window.zongzuAsk = ask;
  window.zongzuUndo = { get _stack() { return stack; }, undo, ask, toast, size: () => stack.length, last: () => stack[stack.length - 1] };
})();
