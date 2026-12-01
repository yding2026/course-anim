/* 各算法共用的小工具。页面脚本按顺序引入，最后都挂在 DS 上。 */
(function (g) {
  const catalog = [];

  function add(catName, item) {
    let cat = catalog.find((c) => c.name === catName);
    if (!cat) {
      cat = { name: catName, items: [] };
      catalog.push(cat);
    }
    cat.items.push(item);
  }

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function shotFactory() {
    const frames = [];
    return {
      frames,
      push(line, note, view) {
        frames.push({ line, note, view: clone(view) });
      },
    };
  }

  /* 从文本里取出整数。max 用来避免画面挤成一团。 */
  function parseNums(text, max) {
    const limit = max || 14;
    const nums = [...String(text).matchAll(/-?\d+/g)].map((m) => Number(m[0]));
    if (!nums.length) throw new Error("请输入整数，用空格、逗号或换行隔开。");
    if (nums.length > limit) throw new Error("最多 " + limit + " 个数，不然格子太小。");
    return nums;
  }

  function numsView(arr, states, pointers) {
    return {
      type: "bars",
      cells: arr.map((v, i) => ({ v, state: (states && states[i]) || "normal" })),
      pointers: (pointers || []).filter(
        (p) => Number.isInteger(p.index) && p.index >= 0 && p.index < arr.length
      ),
    };
  }

  function boxesView(arr, states, pointers, title) {
    return {
      type: "boxes",
      title: title || "",
      cells: arr.map((v, i) => ({
        v: v === null || v === undefined ? "" : v,
        state: (states && states[i]) || "normal",
      })),
      pointers: (pointers || []).filter(
        (p) => Number.isInteger(p.index) && p.index >= 0 && p.index < arr.length
      ),
    };
  }

  function blank(n, fill) {
    return Array.from({ length: n }, () => fill || "normal");
  }

  function linesOf(text) {
    return String(text)
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  g.DS = {
    catalog,
    add,
    clone,
    shotFactory,
    parseNums,
    numsView,
    boxesView,
    blank,
    linesOf,
  };
})(globalThis);
