/* 把一帧里的 view 画成页面。算法只负责产出数据，不碰 DOM。 */
(function (g) {
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sideHtml(side) {
    if (!side) return "";
    const items = (side.items || [])
      .map((it) => `<li class="${esc(it.state || "")}">${esc(it.text)}</li>`)
      .join("");
    return `<aside class="sidebox"><h3>${esc(side.title || "")}</h3><ul>${items}</ul></aside>`;
  }

  function wrap(main, view) {
    return `<div class="stage-row"><div class="stage-main">${main}</div>${sideHtml(view.side)}</div>`;
  }

  function cellsHtml(cells, pointers) {
    const labels = cells.map(() => []);
    (pointers || []).forEach((p) => {
      if (p.index >= 0 && p.index < labels.length) labels[p.index].push(p.name);
    });
    return `<div class="cells">${cells
      .map(
        (c, i) => `<div class="cellbox">
          <div class="cell ${esc(c.state)}">${esc(c.v)}</div>
          <span class="idx">${i}</span>
          <span class="ptr">${esc(labels[i].join(" "))}</span>
        </div>`
      )
      .join("")}</div>`;
  }

  function renderBars(view) {
    const nums = view.cells.map((c) => (typeof c.v === "number" ? c.v : 0));
    const max = Math.max(1, ...nums.map((n) => Math.abs(n)));
    const labels = view.cells.map(() => []);
    (view.pointers || []).forEach((p) => {
      if (p.index >= 0 && p.index < labels.length) labels[p.index].push(p.name);
    });
    const cols = view.cells
      .map((c, i) => {
        const h = Math.round((Math.abs(Number(c.v) || 0) / max) * 150) + 8;
        return `<div class="bar-col">
          <div class="bar ${esc(c.state)}" style="height:${h}px" title="${esc(c.v)}"></div>
          <div class="cell ${esc(c.state)}">${esc(c.v)}</div>
          <span class="idx">${i}</span>
          <span class="ptr">${esc(labels[i].join(" "))}</span>
        </div>`;
      })
      .join("");
    const legend = `<div class="legend">
      <span><i class="sw" style="background:#e6a23c"></i>比较</span>
      <span><i class="sw" style="background:#d86b4a"></i>交换 / 移动</span>
      <span><i class="sw" style="background:#3d8c6e"></i>已就位</span>
      <span><i class="sw" style="background:#3d5a80"></i>基准</span>
      <span><i class="sw" style="background:#3a7ca5"></i>当前最小</span>
    </div>`;
    return wrap(`<div class="bars">${cols}</div>${legend}`, view);
  }

  function renderBoxes(view) {
    const title = view.title ? `<div class="caption">${esc(view.title)}</div>` : "";
    return wrap(title + cellsHtml(view.cells, view.pointers), view);
  }

  function renderHeap(view) {
    const n = view.heapSize;
    const width = Math.max(520, (view.cells.length || 1) * 70);
    const levels = Math.ceil(Math.log2(Math.max(n, 1) + 1));
    const height = levels * 78 + 20;
    const pos = [];
    for (let i = 0; i < n; i++) {
      const level = Math.floor(Math.log2(i + 1));
      const indexIn = i - (2 ** level - 1);
      const count = 2 ** level;
      pos[i] = {
        x: ((indexIn + 1) / (count + 1)) * (width - 40) + 20,
        y: 36 + level * 74,
      };
    }
    let svg = "";
    for (let i = 0; i < n; i++) {
      const l = i * 2 + 1;
      const r = i * 2 + 2;
      if (l < n) {
        svg += `<line x1="${pos[i].x}" y1="${pos[i].y}" x2="${pos[l].x}" y2="${pos[l].y}" stroke="#cbbfaa" stroke-width="2"/>`;
      }
      if (r < n) {
        svg += `<line x1="${pos[i].x}" y1="${pos[i].y}" x2="${pos[r].x}" y2="${pos[r].y}" stroke="#cbbfaa" stroke-width="2"/>`;
      }
    }
    const fill = {
      normal: "#fffdf8",
      compare: "#ffe3b0",
      swap: "#ffd0c2",
      sorted: "#dcecde",
      active: "#ffd7c2",
      pivot: "#d5e2f2",
    };
    for (let i = 0; i < n; i++) {
      const c = view.cells[i];
      svg += `<circle cx="${pos[i].x}" cy="${pos[i].y}" r="18" fill="${fill[c.state] || "#fff"}" stroke="#1c2422" stroke-width="2"/>`;
      svg += `<text x="${pos[i].x}" y="${pos[i].y + 4}" text-anchor="middle" font-size="13" font-weight="700">${esc(c.v)}</text>`;
    }
    const labels = view.cells.map(() => []);
    (view.pointers || []).forEach((p) => {
      if (p.index >= 0 && p.index < labels.length) labels[p.index].push(p.name);
    });
    const cols = view.cells
      .map((c, i) => {
        const h = Math.round((Math.abs(Number(c.v) || 0) / Math.max(1, ...view.cells.map((x) => Math.abs(Number(x.v) || 0)))) * 120) + 8;
        const faded = i >= n ? "sorted" : c.state;
        return `<div class="bar-col"><div class="bar ${esc(faded)}" style="height:${h}px"></div><div class="cell ${esc(faded)}">${esc(c.v)}</div><span class="idx">${i}</span><span class="ptr">${esc(labels[i].join(" "))}</span></div>`;
      })
      .join("");
    return wrap(
      `<div class="caption">上面是堆，下面是同一份数组。堆里现在有 ${n} 个元素，绿色是已经离开堆的。</div>
       <div class="tree-wrap"><svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${svg}</svg></div>
       <div class="bars">${cols}</div>`,
      view
    );
  }

  function renderList(view) {
    const by = Object.fromEntries((view.nodes || []).map((n) => [n.id, n]));
    const seen = new Set();
    const order = [];
    let id = view.head;
    let guard = 0;
    while (id && by[id] && !seen.has(id) && guard < 40) {
      seen.add(id);
      order.push(id);
      id = by[id].next;
      guard += 1;
    }
    (view.nodes || []).forEach((n) => {
      if (!seen.has(n.id)) order.unshift(n.id);
    });
    const ptrs = {};
    (view.ptrs || []).forEach((p) => {
      const key = p.id == null ? "null" : p.id;
      ptrs[key] = ptrs[key] || [];
      ptrs[key].push(p.name);
    });
    const html = order
      .map((nid, idx) => {
        const n = by[nid];
        const head = n.v === null;
        const st = (view.hi && view.hi[nid]) || "";
        const nextTxt = n.next && by[n.next] ? "→" : "∧";
        const tags = (ptrs[nid] || []).join(" ");
        const arrow = idx === order.length - 1 ? "" : `<div class="arrow">→</div>`;
        return `<div class="lnode"><div class="tags">${esc(tags)}</div>
          <div class="nbox ${head ? "head" : ""} ${esc(st)}">
            <div class="v">${head ? "头" : esc(n.v)}</div>
            <div class="p">${nextTxt}</div>
          </div></div>${arrow}`;
      })
      .join("");
    const nullTag = (ptrs.null || []).length
      ? `<div class="caption">指向空：${esc(ptrs.null.join("、"))}</div>`
      : "";
    return wrap(`<div class="list">${html}</div>${nullTag}`, view);
  }

  function treeSvg(tree, originX) {
    const nodes = tree.nodes || [];
    const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
    if (!tree.root || !by[tree.root]) {
      return { svg: `<text x="20" y="40" font-size="14">空树</text>`, width: 160, height: 70 };
    }
    const pos = {};
    const depth = {};
    let x = 0;
    let maxD = 0;
    function dfs(id, d) {
      if (!id || !by[id]) return;
      dfs(by[id].left, d + 1);
      pos[id] = x++;
      depth[id] = d;
      maxD = Math.max(maxD, d);
      dfs(by[id].right, d + 1);
    }
    dfs(tree.root, 0);
    const width = Math.max(120, x * 68 + 36);
    const height = (maxD + 1) * 78 + 28;
    let svg = "";
    nodes.forEach((n) => {
      if (pos[n.id] == null) return;
      const px = originX + 24 + pos[n.id] * 68;
      const py = 28 + depth[n.id] * 74;
      n._px = px;
      n._py = py;
    });
    nodes.forEach((n) => {
      if (n._px == null) return;
      ["left", "right"].forEach((side) => {
        const c = n[side] && by[n[side]];
        if (c && c._px != null) {
          svg += `<line x1="${n._px}" y1="${n._py}" x2="${c._px}" y2="${c._py}" stroke="#cbbfaa" stroke-width="2"/>`;
        }
      });
    });
    const fill = {
      active: "#ffd7c2",
      ok: "#dcecde",
      visit: "#dcecde",
      compare: "#ffe3b0",
      bad: "#f8d4d4",
      pivot: "#d5e2f2",
    };
    nodes.forEach((n) => {
      if (n._px == null) return;
      const st = (tree.hi && tree.hi[n.id]) || "";
      svg += `<circle cx="${n._px}" cy="${n._py}" r="18" fill="${fill[st] || "#fffdf8"}" stroke="#1c2422" stroke-width="2"/>`;
      svg += `<text x="${n._px}" y="${n._py + 4}" text-anchor="middle" font-size="13" font-weight="700">${esc(n.v)}</text>`;
      if (n.bf != null) {
        svg += `<text x="${n._px}" y="${n._py + 32}" text-anchor="middle" font-size="11" fill="#1f6f69">bf ${n.bf}</text>`;
      }
      const names = (tree.ptrs || []).filter((p) => p.id === n.id).map((p) => p.name);
      if (names.length) {
        svg += `<text x="${n._px}" y="${n._py - 24}" text-anchor="middle" font-size="12" fill="#c4522a" font-weight="700">${esc(names.join(" "))}</text>`;
      }
    });
    return { svg, width: originX + width, height };
  }

  function renderTree(view) {
    const drawn = treeSvg(view, 0);
    return wrap(
      `<div class="tree-wrap"><svg width="${drawn.width}" height="${drawn.height}" viewBox="0 0 ${drawn.width} ${drawn.height}">${drawn.svg}</svg></div>`,
      view
    );
  }

  function renderForest(view) {
    let x = 0;
    let height = 80;
    let svg = "";
    (view.trees || []).forEach((t) => {
      const drawn = treeSvg(t, x);
      svg += drawn.svg;
      x = drawn.width + 16;
      height = Math.max(height, drawn.height);
    });
    const codes = view.codes
      ? `<div class="keys">${view.codes.map((c) => `${esc(c.w)} → ${esc(c.code)}`).join("　")}</div>`
      : "";
    return wrap(
      `<div class="forest"><svg width="${Math.max(x, 200)}" height="${height}" viewBox="0 0 ${Math.max(x, 200)} ${height}">${svg}</svg></div>${codes}`,
      view
    );
  }

  function renderGraph(view) {
    const nodes = view.nodes || [];
    const w = 560;
    const h = 360;
    const pos = {};
    nodes.forEach((n, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(nodes.length, 1);
      const r = 120;
      pos[n.id] = { x: w / 2 + r * Math.cos(ang), y: h / 2 + r * Math.sin(ang) + 10 };
    });
    const fill = {
      active: "#ffd7c2",
      visit: "#dcecde",
      ok: "#dcecde",
      start: "#d5e2f2",
      bad: "#f8d4d4",
    };
    const edgeColor = { take: "#2f6f4e", consider: "#c4522a", reject: "#b23b3b", tree: "#2f6f4e" };
    let svg = `<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#8a8175"/></marker></defs>`;
    (view.edges || []).forEach((e) => {
      const a = pos[e.u];
      const b = pos[e.v];
      if (!a || !b) return;
      const color = edgeColor[e.state] || "#b7a894";
      const dash = e.state === "reject" ? 'stroke-dasharray="5 4"' : "";
      if (view.directed) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const x1 = a.x + ux * 22;
        const y1 = a.y + uy * 22;
        const x2 = b.x - ux * 24;
        const y2 = b.y - uy * 24;
        svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" marker-end="url(#arrow)" ${dash}/>`;
        svg += `<text x="${(x1 + x2) / 2 + 6}" y="${(y1 + y2) / 2 - 6}" font-size="12">${esc(e.w ?? "")}</text>`;
      } else {
        svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="2" ${dash}/>`;
        svg += `<text x="${(a.x + b.x) / 2 + 6}" y="${(a.y + b.y) / 2 - 6}" font-size="12">${esc(e.w ?? "")}</text>`;
      }
    });
    nodes.forEach((n) => {
      const p = pos[n.id];
      svg += `<circle cx="${p.x}" cy="${p.y}" r="20" fill="${fill[n.state] || "#fffdf8"}" stroke="#1c2422" stroke-width="2"/>`;
      svg += `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="13" font-weight="700">${esc(n.label || n.id)}</text>`;
    });
    let table = "";
    if (view.table) {
      const head = (view.table.headers || []).map((x) => `<th>${esc(x)}</th>`).join("");
      const rows = (view.table.rows || [])
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
        .join("");
      table = `<div class="caption">${esc(view.table.title || "")}</div><table class="matrix"><tr>${head}</tr>${rows}</table>`;
    }
    return wrap(`<div class="graph-wrap"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg></div>${table}`, view);
  }

  function renderMatrix(view) {
    const head = `<tr><th></th>${(view.labels || []).map((l) => `<th>${esc(l)}</th>`).join("")}</tr>`;
    const hi = {};
    (view.hi || []).forEach((m) => {
      hi[m.r + "," + m.c] = m.state;
    });
    const body = (view.grid || [])
      .map((row, r) => {
        const tds = row
          .map((c, col) => `<td class="${esc(hi[r + "," + col] || "")}">${esc(c)}</td>`)
          .join("");
        return `<tr><th>${esc(view.labels[r] || r)}</th>${tds}</tr>`;
      })
      .join("");
    const title = view.title ? `<div class="caption">${esc(view.title)}</div>` : "";
    return wrap(`${title}<table class="matrix">${head}${body}</table>`, view);
  }

  function renderHash(view) {
    const rows = (view.slots || [])
      .map((slot, i) => {
        const pills = (slot.chain || [])
          .map((it) => `<span class="pill ${esc(it.state || "")}">${esc(it.v)}</span>`)
          .join('<span class="arrow">→</span>');
        const empty = pills || `<span class="caption">空</span>`;
        return `<div class="hash-row ${slot.state ? "on" : ""}"><div class="slot-i">${i}</div><div class="chain">${empty}</div></div>`;
      })
      .join("");
    const cap = view.title ? `<div class="caption">${esc(view.title)}</div>` : "";
    return wrap(`<div class="hash">${cap}${rows}</div>`, view);
  }

  function renderAlign(view) {
    function chars(arr) {
      return (arr || []).map((c) => `<div class="ch ${esc(c.state)}">${esc(c.ch)}</div>`).join("");
    }
    const pad = (view.offset || 0) * 32;
    const textName = view.textName || "文本";
    const patternName = view.patternName || "模式";
    const patternRow = (view.pattern || []).length
      ? `<div class="line"><div class="align-label">${esc(patternName)}</div><div style="width:${pad}px"></div>${chars(view.pattern)}</div>`
      : "";
    let extra = "";
    (view.rows || []).forEach((row) => {
      extra += `<div class="line"><div class="align-label">${esc(row.name)}</div>${(row.cells || [])
        .map((c) => `<div class="ch ${esc(c.state)}">${esc(c.v)}</div>`)
        .join("")}</div>`;
    });
    return wrap(
      `<div class="align">
        <div class="line"><div class="align-label">${esc(textName)}</div>${chars(view.text)}</div>
        ${patternRow}
        ${extra}
      </div>`,
      view
    );
  }

  function renderStack(view) {
    const items = (view.items || [])
      .map((it) => `<div class="stack-item ${esc(it.state || "")}">${esc(it.v)}</div>`)
      .join("");
    return wrap(
      `<div class="caption">${esc(view.title || "栈（上方是栈顶）")}</div><div class="stack-col">${items || '<div class="caption">空栈</div>'}</div>`,
      view
    );
  }

  function renderExpr(view) {
    const tokens = `<div class="cells">${(view.tokens || [])
      .map(
        (t, i) =>
          `<div class="cellbox"><div class="cell ${esc(t.state)}">${esc(t.ch)}</div><span class="idx">${i}</span></div>`
      )
      .join("")}</div>`;
    const nums = (view.nums || []).map((v) => `<div class="stack-item">${esc(v)}</div>`).join("");
    const ops = (view.ops || []).map((v) => `<div class="stack-item">${esc(v)}</div>`).join("");
    return wrap(
      `${tokens}
       <div class="stage-row" style="margin-top:12px">
         <div><div class="caption">操作数栈（上方是栈顶）</div><div class="stack-col">${nums || ""}</div></div>
         <div><div class="caption">运算符栈（上方是栈顶）</div><div class="stack-col">${ops || ""}</div></div>
       </div>`,
      view
    );
  }

  function renderHanoi(view) {
    const names = ["A", "B", "C"];
    const cols = (view.pegs || [])
      .map((peg, i) => {
        const disks = (peg || [])
          .map((size) => {
            const hot = view.moving === size ? "active" : "";
            return `<div class="disk ${hot}" style="width:${36 + size * 28}px">${size}</div>`;
          })
          .join("");
        return `<div class="peg"><div class="peg-pole"></div><div class="peg-stack">${disks}</div><div class="peg-name">${names[i] || i}</div></div>`;
      })
      .join("");
    return wrap(`<div class="hanoi">${cols}</div>`, view);
  }

  function renderPlot(view) {
    const pts = view.points || [];
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    let minX = Math.min(...xs);
    let maxX = Math.max(...xs);
    let minY = Math.min(...ys, view.minY ?? Infinity);
    let maxY = Math.max(...ys, view.maxY ?? -Infinity);
    if (!Number.isFinite(minY)) minY = Math.min(...ys);
    if (!Number.isFinite(maxY)) maxY = Math.max(...ys);
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    const w = 640;
    const h = 280;
    const coords = pts.map((p) => {
      const x = 28 + ((p.x - minX) / (maxX - minX)) * (w - 56);
      const y = 20 + ((maxY - p.y) / (maxY - minY)) * (h - 48);
      return { x, y, p };
    });
    let svg = "";
    for (let i = 1; i < coords.length; i++) {
      svg += `<line x1="${coords[i - 1].x}" y1="${coords[i - 1].y}" x2="${coords[i].x}" y2="${coords[i].y}" stroke="#3ee0ff" stroke-width="2"/>`;
    }
    coords.forEach((c, i) => {
      const fill = c.p.state === "ok" ? "#3dffb0" : i === coords.length - 1 ? "#ff5d8f" : "#7aa2ff";
      svg += `<circle cx="${c.x}" cy="${c.y}" r="5" fill="${fill}"/>`;
      svg += `<text x="${c.x}" y="${c.y - 10}" text-anchor="middle" font-size="11" fill="#d5e8f5">${esc(Number(c.p.y).toFixed(3))}</text>`;
    });
    const cap = view.title ? `<div class="caption">${esc(view.title)}</div>` : "";
    return wrap(`${cap}<div class="tree-wrap"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg></div>`, view);
  }

  function render(view) {
    if (!view) return "";
    switch (view.type) {
      case "bars":
        return renderBars(view);
      case "boxes":
        return renderBoxes(view);
      case "heap":
        return renderHeap(view);
      case "list":
        return renderList(view);
      case "tree":
        return renderTree(view);
      case "forest":
        return renderForest(view);
      case "graph":
        return renderGraph(view);
      case "matrix":
        return renderMatrix(view);
      case "hash":
        return renderHash(view);
      case "align":
        return renderAlign(view);
      case "stack":
        return renderStack(view);
      case "expr":
        return renderExpr(view);
      case "hanoi":
        return renderHanoi(view);
      case "plot":
        return renderPlot(view);
      default:
        return `<div class="caption">这一帧没有画面</div>`;
    }
  }

  g.DSRender = { render, esc };
})(globalThis);
