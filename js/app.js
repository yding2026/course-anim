/* 目录、输入、播放。算法文件先把条目注册进 DS.catalog。 */
(function () {
  const nav = document.getElementById("nav");
  const titleEl = document.getElementById("title");
  const blurbEl = document.getElementById("blurb");
  const inputEl = document.getElementById("input");
  const hintEl = document.getElementById("hint");
  const errEl = document.getElementById("err");
  const stage = document.getElementById("stage");
  const noteEl = document.getElementById("note");
  const codeEl = document.getElementById("code");
  const progressEl = document.getElementById("progress");
  const playBtn = document.getElementById("play");

  let current = null;
  let frames = [];
  let code = [];
  let index = 0;
  let timer = null;

  function speedMs() {
    const v = Number(document.getElementById("speed").value);
    return [1400, 1000, 700, 450, 260][v - 1] || 700;
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    playBtn.textContent = "播放";
  }

  function findItem(id) {
    for (const cat of DS.catalog) {
      const hit = cat.items.find((it) => it.id === id);
      if (hit) return hit;
    }
    return DS.catalog[0] && DS.catalog[0].items[0];
  }

  function drawCode(active) {
    codeEl.innerHTML = code
      .map(
        (text, i) =>
          `<div class="ln${i === active ? " on" : ""}"><span>${i + 1}</span><code>${DSRender.esc(text) || " "}</code></div>`
      )
      .join("");
    const on = codeEl.querySelector(".on");
    /* 只滚动代码框自己。scrollIntoView 会把整页拽动，按钮就会离开鼠标。 */
    if (on) {
      const top = on.offsetTop;
      const bottom = top + on.offsetHeight;
      if (top < codeEl.scrollTop) codeEl.scrollTop = top - 4;
      else if (bottom > codeEl.scrollTop + codeEl.clientHeight) {
        codeEl.scrollTop = bottom - codeEl.clientHeight + 4;
      }
    }
  }

  function show(i) {
    if (!frames.length) {
      stage.innerHTML = "";
      noteEl.textContent = "生成动画后，这里会解释当前这一步在做什么。";
      progressEl.textContent = "0 / 0";
      drawCode(-1);
      return;
    }
    index = Math.max(0, Math.min(i, frames.length - 1));
    const fr = frames[index];
    stage.innerHTML = DSRender.render(fr.view);
    noteEl.textContent = fr.note;
    drawCode(fr.line);
    progressEl.textContent = index + 1 + " / " + frames.length;
    document.getElementById("prev").disabled = index === 0;
    document.getElementById("next").disabled = index === frames.length - 1;
    if (index === frames.length - 1) stop();
  }

  function play() {
    if (!frames.length) return;
    if (timer) {
      stop();
      return;
    }
    if (index >= frames.length - 1) index = 0;
    playBtn.textContent = "暂停";
    timer = setInterval(() => {
      if (index >= frames.length - 1) {
        stop();
        return;
      }
      show(index + 1);
    }, speedMs());
  }

  function generate() {
    stop();
    errEl.textContent = "";
    try {
      const res = current.run(inputEl.value);
      code = res.code || [];
      frames = res.frames || [];
      if (!frames.length) throw new Error("没有生成步骤。");
      show(0);
    } catch (err) {
      frames = [];
      code = [];
      stage.innerHTML = "";
      noteEl.textContent = "生成动画后，这里会解释当前这一步在做什么。";
      progressEl.textContent = "0 / 0";
      drawCode(-1);
      errEl.textContent = err.message || String(err);
    }
  }

  function select(id) {
    stop();
    current = findItem(id);
    localStorage.setItem("dsviz-id", current.id);
    titleEl.textContent = current.name;
    blurbEl.innerHTML = `${DSRender.esc(current.blurb)}　<span class="complex">${DSRender.esc(current.complexity || "")}</span>`;
    hintEl.textContent = current.hint || "";
    inputEl.value = current.sample || "";
    [...nav.querySelectorAll("button")].forEach((b) => {
      b.classList.toggle("on", b.dataset.id === current.id);
    });
    generate();
  }

  function buildNav() {
    const rank = ["树", "递归", "分治", "查找与哈希", "线性结构", "向量与矩阵", "迭代与枚举", "排序", "图", "字符串"];
    DS.catalog.sort((a, b) => {
      const ia = rank.indexOf(a.name);
      const ib = rank.indexOf(b.name);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    function lift(catName, ids) {
      const cat = DS.catalog.find((c) => c.name === catName);
      if (!cat) return;
      const front = [];
      ids.forEach((id) => {
        const i = cat.items.findIndex((it) => it.id === id);
        if (i >= 0) front.push(cat.items.splice(i, 1)[0]);
      });
      cat.items = front.concat(cat.items);
    }
    lift("树", ["bst-insert", "bst-search", "bst-path", "bst-delete", "preorder", "inorder", "postorder", "level", "tree-stats", "avl", "huffman"]);
    lift("分治", ["merge", "quick"]);
    nav.innerHTML = DS.catalog
      .map(
        (cat) =>
          `<h2>${DSRender.esc(cat.name)}</h2>` +
          cat.items
            .map(
              (it) =>
                `<button type="button" data-id="${DSRender.esc(it.id)}">${DSRender.esc(it.name)}</button>`
            )
            .join("")
      )
      .join("") +
      `<p class="foot">上面的分类按这学期课的重要性排。数据结构只是其中一块。红黑树、B 树、线索二叉树和关键路径还没做。</p>`;
    nav.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (btn) select(btn.dataset.id);
    });
  }

  document.getElementById("gen").addEventListener("click", generate);
  document.getElementById("prev").addEventListener("click", () => {
    stop();
    show(index - 1);
  });
  document.getElementById("next").addEventListener("click", () => {
    stop();
    show(index + 1);
  });
  document.getElementById("reset").addEventListener("click", () => {
    stop();
    show(0);
  });
  playBtn.addEventListener("click", play);
  document.getElementById("speed").addEventListener("input", () => {
    if (!timer) return;
    stop();
    play();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target === inputEl) return;
    if (e.code === "Space") {
      e.preventDefault();
      play();
    } else if (e.code === "ArrowRight") {
      stop();
      show(index + 1);
    } else if (e.code === "ArrowLeft") {
      stop();
      show(index - 1);
    }
  });

  buildNav();
  select(localStorage.getItem("dsviz-id") || "bst-insert");
})();
