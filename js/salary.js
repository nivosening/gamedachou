// salary.js
// 俸祿表：名位卷宗與遊戲共用。月俸以財帛計，一品一年合計 3。
(function () {
  // 月俸（財帛）：依品級；不入品的名分依等第換算。累計不足 1 的零頭留到下個月。
  const GRADE_PAY = { "一": 1, "二": .8, "三": .6, "四": .5, "五": .4, "六": .3, "七": .25, "八": .2, "九": .15 };
  const TIER_PAY = { "中宮正位": 1, "副后級": .9, "高階妃嬪": .8, "一宮主位": .6, "中位嬪御": .5, "低階主位": .4, "低階后妃": .3, "準后妃／候召": .2,
    "至尊": 0, "太后": 1, "儲君": 1, "儲妃": .8, "皇子封王": 1, "皇女封號": .8, "王府正妃": .6, "親王嫡嗣": .6, "親王子嗣封號": .4, "親王女封號": .4, "郡王正妃": .5, "郡王子嗣封號": .3, "郡王女封號": .3, "遠支宗室男性封號": .2, "遠支宗室女性封號": .2,
    "最高": .6, "高階": .5, "中階": .4, "執行層": .3, "基層": .15, "見習": .1, "侯府主君": .8, "正妃": .4, "正妻": .4, "側妃": .3, "次等妻": .3, "高等側室": .2, "低等側室": .1, "妾室": .1, "未正式／府外名分": .05, "王府子女": .1, "侯府子女": .1,
    "禁軍": .3, "邊軍": .3, "女武官": .4, "教習": .3, "家學教習": .2, "不入品": .1, "中低品文官": .3, "副職": .4, "內廷官": .4, "醫官": .3, "內廷機構": .3, "宗室官": .5, "宗室司法官": .5 };
  function monthlyPay(pos) {
    if (!pos) return 0; const r = pos.rank || "", SCALE = .25; // 一品一年合計財帛 3
    const g = r.match(/[正從]?([一二三四五六七八九])品/); if (g) return (GRADE_PAY[g[1]] - (/^從/.test(g[0]) ? .05 : 0)) * SCALE;
    return (TIER_PAY[r] ?? .2) * SCALE;
  }
  // 因婚姻得來的名分（后妃、王妃側妃、侯府妻妾、太后、儲妃等）：俸祿夫家、娘家各半；其餘職務歸本人家族
  const WED_RANKS = new Set(["太后", "儲妃", "王府正妃", "郡王正妃"]);
  function byMarriage(pos) {
    if (!pos) return false;
    if (pos.category === "後宮") return true;
    if (pos.category === "王府") return pos.rank !== "王府子女";
    if (pos.category === "侯府") return !["侯府主君", "侯府子女"].includes(pos.rank);
    if (pos.category === "皇族") return WED_RANKS.has(pos.rank);
    return false;
  }

  const num = x => (Math.round(x * 100) / 100).toString();
  // 給名位卷宗顯示用：「月俸 0.25・年俸 3」＋歸屬說明
  function label(pos) {
    const v = monthlyPay(pos);
    if (!v) return { pay: "不支俸", note: "" };
    return { pay: `月俸 ${num(v)}・年俸 ${num(v * 12)}`, note: byMarriage(pos) ? "夫家、娘家各半" : "歸本人家族" };
  }
  window.zongzuSalary = { monthlyPay, byMarriage, label, num };
})();
