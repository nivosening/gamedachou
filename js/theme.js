// theme.js — 深色模式（夜讀）切換。選擇記在這台裝置（localStorage），內嵌的議親室、名位卷宗、輿圖一起切換。
(function () {
  const KEY = "zongzu_theme";
  const get = () => { try { return localStorage.getItem(KEY) === "dark" ? "dark" : "light"; } catch (e) { return "light"; } };
  function apply(t) {
    const set = d => { try { if (!d) return; if (t === "dark") d.documentElement.setAttribute("data-theme", "dark"); else d.documentElement.removeAttribute("data-theme"); } catch (e) {} };
    set(document);
    document.querySelectorAll("iframe").forEach(f => { try { set(f.contentDocument); } catch (e) {} });
    const b = document.getElementById("themeBtn");
    if (b) { b.textContent = t === "dark" ? "晝" : "夜"; b.setAttribute("aria-label", t === "dark" ? "切換成淺色模式" : "切換成深色模式"); b.title = b.getAttribute("aria-label"); }
  }
  window.zongzuTheme = { get, apply, toggle() { const t = get() === "dark" ? "light" : "dark"; try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); } };
  document.addEventListener("DOMContentLoaded", () => {
    apply(get());
    const b = document.getElementById("themeBtn"); if (b) b.addEventListener("click", () => window.zongzuTheme.toggle());
    // 內嵌頁載入後補上目前的模式
    document.querySelectorAll("iframe").forEach(f => f.addEventListener("load", () => apply(get())));
  });
})();
