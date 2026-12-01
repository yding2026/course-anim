/* 图：邻接矩阵、遍历、最小生成树、最短路、拓扑、Bellman-Ford。 */
(function () {
  function readGraph(text, directed) {
    const lines = DS.linesOf(text);
    if (!lines.length) throw new Error("至少写一条边：点 点 权值");
    let start = null;
    const adj = new Map();
    const edges = [];
    const seenEdge = new Set();
    function touch(id) {
      if (!adj.has(id)) adj.set(id, []);
    }
    lines.forEach((line) => {
      const parts = line.split(/\s+/);
      if (/^start$/i.test(parts[0]) && parts[1]) {
        start = parts[1];
        return;
      }
      if (parts.length < 2) throw new Error("每行写成：点 点 权值，例如 A B 4");
      const u = parts[0];
      const v = parts[1];
      const w = parts[2] === undefined ? 1 : Number(parts[2]);
      if (!Number.isFinite(w)) throw new Error("权值必须是数字：" + line);
      touch(u);
      touch(v);
      adj.get(u).push({ to: v, w });
      if (!directed) adj.get(v).push({ to: u, w });
      const key = directed ? u + ">" + v : [u, v].sort().join("|");
      if (!seenEdge.has(key)) {
        seenEdge.add(key);
        edges.push({ u, v, w, state: "" });
      }
    });
    const nodes = [...adj.keys()];
    if (!nodes.length) throw new Error("图是空的。");
    if (nodes.length > 10) throw new Error("最多 10 个点。");
    if (!start || !adj.has(start)) start = nodes[0];
    return { nodes, adj, edges, start, directed };
  }

  function baseView(g, nodeState, edgeState) {
    return {
      type: "graph",
      directed: g.directed,
      nodes: g.nodes.map((id) => ({ id, label: id, state: (nodeState && nodeState[id]) || "" })),
      edges: g.edges.map((e) => ({
        u: e.u,
        v: e.v,
        w: e.w,
        state: (edgeState && edgeState[e.u + ">" + e.v]) || e.state || "",
      })),
    };
  }

  DS.add("图", {
    id: "matrix",
    name: "邻接矩阵",
    blurb: "行是起点，列是终点。没有边的地方记成 ∞，自己到自己记 0。无向图会对称着填。",
    complexity: "建表 O(n²)",
    hint: "每行一条无向边：点 点 权值。不写权值就当 1。",
    sample: "A B 4\nA C 2\nB C 1\nB D 5\nC D 8",
    run(text) {
      const g = readGraph(text, false);
      const code = [
        "def build_matrix(edges, nodes):",
        "    inf = 10 ** 9",
        "    m = [[inf] * n for _ in nodes]",
        "    for i in range(n):",
        "        m[i][i] = 0",
        "    for u, v, w in edges:",
        "        m[u][v] = m[v][u] = w",
        "    return m",
      ];
      const F = DS.shotFactory();
      const n = g.nodes.length;
      const idx = Object.fromEntries(g.nodes.map((id, i) => [id, i]));
      const grid = Array.from({ length: n }, () => Array(n).fill("∞"));
      function snap(line, note, hi) {
        F.push(line, note, { type: "matrix", title: "邻接矩阵", labels: g.nodes, grid, hi: hi || [] });
      }
      snap(2, "先全部填成 ∞，表示还不知道有没有边。", []);
      for (let i = 0; i < n; i++) {
        grid[i][i] = 0;
        snap(4, g.nodes[i] + " 到自己是 0，没有自环。", [{ r: i, c: i, state: "ok" }]);
      }
      g.edges.forEach((e) => {
        const i = idx[e.u];
        const j = idx[e.v];
        grid[i][j] = e.w;
        grid[j][i] = e.w;
        snap(6, e.u + "—" + e.v + " 权值 " + e.w + "，无向图两个方向都写。", [
          { r: i, c: j, state: "active" },
          { r: j, c: i, state: "active" },
        ]);
      });
      snap(7, "结果：矩阵建好了。", []);
      return { code, frames: F.frames };
    },
  });

  function addSearch(id, name, blurb, kind) {
    DS.add("图", {
      id,
      name,
      blurb,
      complexity: "邻接表实现 O(n + m)",
      hint: "无向图。可在第一行写 start 起点。每行一条边：点 点 权值。",
      sample: "start A\nA B 1\nA C 1\nB D 1\nC E 1\nD F 1\nE F 1",
      run(text) {
        const g = readGraph(text, false);
        const code =
          kind === "bfs"
            ? [
                "def bfs(start):",
                "    q = [start]",
                "    vis = {start}",
                "    while q:",
                "        u = q.pop(0)",
                "        for v in adj[u]:",
                "            if v not in vis:",
                "                vis.add(v)",
                "                q.append(v)",
              ]
            : [
                "def dfs(u, vis):",
                "    vis.add(u)",
                "    for v in adj[u]:",
                "        if v not in vis:",
                "            dfs(v, vis)",
              ];
        const F = DS.shotFactory();
        const vis = {};
        const order = [];
        function snap(line, note, extra, side) {
          const st = { ...vis };
          if (extra) Object.assign(st, extra);
          const view = baseView(g, st, {});
          if (side) view.side = side;
          F.push(line, note, view);
        }
        if (kind === "bfs") {
          const q = [g.start];
          vis[g.start] = "visit";
          snap(1, "起点 " + g.start + " 入队。", { [g.start]: "start" }, {
            title: "队列",
            items: q.map((x) => ({ text: x, state: "ok" })),
          });
          while (q.length) {
            const u = q.shift();
            order.push(u);
            snap(4, "出队 " + u + "，看它的邻居。已访问：" + order.join(" "), { [u]: "active" }, {
              title: "队列",
              items: q.map((x) => ({ text: x, state: "" })),
            });
            g.adj.get(u).forEach((e) => {
              if (!vis[e.to]) {
                vis[e.to] = "visit";
                q.push(e.to);
                snap(7, e.to + " 还没访问过，入队。", { [e.to]: "ok", [u]: "active" }, {
                  title: "队列",
                  items: q.map((x) => ({ text: x, state: x === e.to ? "ok" : "" })),
                });
              }
            });
          }
        } else {
          const stack = [];
          function dfs(u) {
            vis[u] = "visit";
            stack.push(u);
            order.push(u);
            snap(1, "访问 " + u + "。序列：" + order.join(" "), { [u]: "active" }, {
              title: "递归栈",
              items: stack.map((x, i) => ({ text: x, state: i === stack.length - 1 ? "active" : "" })),
            });
            g.adj.get(u).forEach((e) => {
              if (!vis[e.to]) {
                snap(3, u + " 的邻居 " + e.to + " 还没去过，递归进去。", { [u]: "active", [e.to]: "compare" }, {
                  title: "递归栈",
                  items: stack.map((x) => ({ text: x, state: "" })),
                });
                dfs(e.to);
              }
            });
            stack.pop();
          }
          dfs(g.start);
        }
        const view = baseView(g, vis, {});
        view.side = { title: "访问顺序", items: order.map((x) => ({ text: x, state: "ok" })) };
        F.push(code.length - 1, "结果：" + order.join(" "), view);
        return { code, frames: F.frames };
      },
    });
  }
  addSearch("bfs", "广度优先搜索 BFS", "用队列。先把一层邻居都看完，再走下一层。", "bfs");
  addSearch("dfs", "深度优先搜索 DFS", "用递归。沿一条路走到头，再退回来走下一条岔路。", "dfs");

  DS.add("图", {
    id: "prim",
    name: "Prim 算法",
    blurb: "从起点长出一棵树。每次把离这棵树最近的点接进来。",
    complexity: "朴素实现 O(n²)",
    hint: "无向带权图。第一行可以写 start 起点。",
    sample: "start A\nA B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2",
    run(text) {
      const g = readGraph(text, false);
      const code = [
        "def prim(start):",
        "    in_tree = set()",
        "    key = {v: inf for v in nodes}",
        "    parent = {}",
        "    key[start] = 0",
        "    while len(in_tree) < len(nodes):",
        "        u = key 最小且还没进树的点",
        "        in_tree.add(u)",
        "        for v, w in adj[u]:",
        "            if v not in in_tree and w < key[v]:",
        "                key[v] = w",
        "                parent[v] = u",
      ];
      const F = DS.shotFactory();
      const inn = {};
      const key = {};
      const parent = {};
      g.nodes.forEach((id) => {
        key[id] = Infinity;
      });
      key[g.start] = 0;
      const taken = {};
      function edgeKey(u, v) {
        return [u, v].sort().join("|");
      }
      function snap(line, note, focus) {
        const edgeState = {};
        Object.keys(parent).forEach((v) => {
          if (parent[v]) edgeState[[parent[v], v].sort().join(">")] = inn[v] ? "take" : "consider";
        });
        g.edges.forEach((e) => {
          const k = [e.u, e.v].sort().join(">");
          if (taken[edgeKey(e.u, e.v)]) edgeState[k] = "take";
        });
        const st = {};
        g.nodes.forEach((id) => {
          st[id] = inn[id] ? "visit" : "";
        });
        if (focus) st[focus] = "active";
        const view = baseView(g, st, {});
        view.edges = g.edges.map((e) => {
          const k1 = [e.u, e.v].sort().join(">");
          return { u: e.u, v: e.v, w: e.w, state: taken[edgeKey(e.u, e.v)] ? "take" : edgeState[k1] || "" };
        });
        view.side = {
          title: "到树的距离",
          items: g.nodes.map((id) => ({
            text: id + "：" + (key[id] === Infinity ? "∞" : key[id]) + (parent[id] ? " ← " + parent[id] : ""),
            state: inn[id] ? "ok" : focus === id ? "active" : "",
          })),
        };
        F.push(line, note, view);
      }
      snap(4, "起点 " + g.start + " 到树的距离设为 0。", g.start);
      while (Object.keys(inn).length < g.nodes.length) {
        let u = null;
        g.nodes.forEach((id) => {
          if (!inn[id] && (u === null || key[id] < key[u])) u = id;
        });
        if (u === null || key[u] === Infinity) {
          snap(6, "剩下的点到不了，图不连通。", null);
          break;
        }
        inn[u] = true;
        if (parent[u]) taken[edgeKey(parent[u], u)] = true;
        snap(7, "选 " + u + " 进树" + (parent[u] ? "，使用边 " + parent[u] + "—" + u : "，它是起点") + "。", u);
        g.adj.get(u).forEach((e) => {
          if (!inn[e.to] && e.w < key[e.to]) {
            key[e.to] = e.w;
            parent[e.to] = u;
            snap(10, "经过 " + u + " 靠近 " + e.to + "，距离更新成 " + e.w + "。", e.to);
          }
        });
      }
      const cost = g.edges.reduce((s, e) => s + (taken[edgeKey(e.u, e.v)] ? e.w : 0), 0);
      snap(11, "结果：最小生成树权值和 " + cost + "。", null);
      return { code, frames: F.frames };
    },
  });

  DS.add("图", {
    id: "kruskal",
    name: "Kruskal 算法",
    blurb: "边按权值从小到大看。不会成环就收下，会成环就丢掉。用并查集判断是不是同一拨。",
    complexity: "O(m log m)",
    hint: "无向带权图，每行：点 点 权值。",
    sample: "A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2",
    run(text) {
      const g = readGraph(text, false);
      const code = [
        "def kruskal(edges):",
        "    edges.sort(key=lambda e: e.w)",
        "    parent = {v: v for v in nodes}",
        "    def find(x):",
        "        while parent[x] != x:",
        "            x = parent[x]",
        "        return x",
        "    for u, v, w in edges:",
        "        ru, rv = find(u), find(v)",
        "        if ru != rv:",
        "            parent[ru] = rv",
        "        else:",
        "            # 成环，丢掉",
        "            pass",
      ];
      const F = DS.shotFactory();
      const parent = {};
      g.nodes.forEach((id) => {
        parent[id] = id;
      });
      function find(x) {
        while (parent[x] !== x) x = parent[x];
        return x;
      }
      const edges = g.edges.slice().sort((a, b) => a.w - b.w);
      const taken = {};
      const rejected = {};
      function snap(line, note, focusEdge) {
        const view = baseView(g, {}, {});
        view.edges = g.edges.map((e) => {
          const k = e.u + "|" + e.v + "|" + e.w;
          let state = "";
          if (taken[k]) state = "take";
          else if (rejected[k]) state = "reject";
          else if (focusEdge && focusEdge.u === e.u && focusEdge.v === e.v && focusEdge.w === e.w) state = "consider";
          return { u: e.u, v: e.v, w: e.w, state };
        });
        view.side = {
          title: "并查集代表",
          items: g.nodes.map((id) => ({ text: id + " → " + find(id), state: "" })),
        };
        F.push(line, note, view);
      }
      snap(1, "边按权值排序：" + edges.map((e) => e.u + e.v + "(" + e.w + ")").join(" "), null);
      let cost = 0;
      edges.forEach((e) => {
        const k = e.u + "|" + e.v + "|" + e.w;
        const ru = find(e.u);
        const rv = find(e.v);
        snap(7, "看边 " + e.u + "—" + e.v + " 权 " + e.w + "。" + e.u + " 的代表是 " + ru + "，" + e.v + " 的代表是 " + rv + "。", e);
        if (ru !== rv) {
          parent[ru] = rv;
          taken[k] = true;
          cost += e.w;
          snap(9, "不是同一拨，收下。当前权值和 " + cost + "。", e);
        } else {
          rejected[k] = true;
          snap(11, "已经连通，这条边会成环，丢掉。", e);
        }
      });
      snap(12, "结果：最小生成树权值和 " + cost + "。", null);
      return { code, frames: F.frames };
    },
  });

  DS.add("图", {
    id: "dijkstra",
    name: "Dijkstra 算法",
    blurb: "每次确定一个离起点最近的未访问点，再用它去松弛邻居。边权不能是负数。",
    complexity: "朴素实现 O(n²)",
    hint: "有向带权图。第一行 start 起点。边：点 点 权值。",
    sample: "start A\nA B 4\nA C 2\nB C 1\nB D 5\nC E 10\nD E 2\nE F 3\nD F 6",
    run(text) {
      const g = readGraph(text, true);
      if (g.edges.some((e) => e.w < 0)) throw new Error("Dijkstra 不能有负权边，负权请看 Bellman-Ford。");
      const code = [
        "def dijkstra(start):",
        "    dist = {v: inf for v in nodes}",
        "    dist[start] = 0",
        "    used = set()",
        "    while len(used) < len(nodes):",
        "        u = 未确定的点里 dist 最小的",
        "        used.add(u)",
        "        for v, w in adj[u]:",
        "            if dist[u] + w < dist[v]:",
        "                dist[v] = dist[u] + w",
      ];
      const F = DS.shotFactory();
      const dist = {};
      const used = {};
      g.nodes.forEach((id) => {
        dist[id] = Infinity;
      });
      dist[g.start] = 0;
      function show(x) {
        return x === Infinity ? "∞" : String(x);
      }
      function snap(line, note, focus) {
        const st = {};
        g.nodes.forEach((id) => {
          if (used[id]) st[id] = "visit";
        });
        if (focus) st[focus] = "active";
        st[g.start] = st[g.start] || "start";
        const view = baseView(g, st, {});
        view.table = {
          title: "dist",
          headers: g.nodes,
          rows: [g.nodes.map((id) => show(dist[id]))],
        };
        F.push(line, note, view);
      }
      snap(2, "起点 " + g.start + " 的距离是 0，其余是 ∞。", g.start);
      for (let step = 0; step < g.nodes.length; step++) {
        let u = null;
        g.nodes.forEach((id) => {
          if (!used[id] && (u === null || dist[id] < dist[u])) u = id;
        });
        if (u === null || dist[u] === Infinity) break;
        used[u] = true;
        snap(6, "确定 " + u + "，最短距离 " + dist[u] + "。", u);
        g.adj.get(u).forEach((e) => {
          const nd = dist[u] + e.w;
          if (nd < dist[e.to]) {
            dist[e.to] = nd;
            snap(8, "松弛 " + u + "→" + e.to + "，" + e.to + " 的距离改成 " + nd + "。", e.to);
          } else {
            snap(8, u + "→" + e.to + " 不能把 " + show(dist[e.to]) + " 变得更短。", e.to);
          }
        });
      }
      snap(9, "结果：" + g.nodes.map((id) => id + "=" + show(dist[id])).join("，"), null);
      return { code, frames: F.frames };
    },
  });

  DS.add("图", {
    id: "floyd",
    name: "Floyd 算法",
    blurb: "允许经过的中转点从少到多。k 是中转点，看 i 绕路到 k 再到 j 会不会更近。",
    complexity: "时间 O(n³)",
    hint: "有向图，每行：点 点 权值。点不要超过 6 个。",
    sample: "A B 3\nB C 1\nA C 8\nC A 2",
    run(text) {
      const g = readGraph(text, true);
      if (g.nodes.length > 6) throw new Error("Floyd 的点请控制在 6 个以内。");
      const code = [
        "def floyd(m):",
        "    n = len(m)",
        "    for k in range(n):",
        "        for i in range(n):",
        "            for j in range(n):",
        "                if m[i][k] + m[k][j] < m[i][j]:",
        "                    m[i][j] = m[i][k] + m[k][j]",
      ];
      const F = DS.shotFactory();
      const n = g.nodes.length;
      const idx = Object.fromEntries(g.nodes.map((id, i) => [id, i]));
      const m = Array.from({ length: n }, () => Array(n).fill(Infinity));
      for (let i = 0; i < n; i++) m[i][i] = 0;
      g.edges.forEach((e) => {
        const i = idx[e.u];
        const j = idx[e.v];
        m[i][j] = Math.min(m[i][j], e.w);
      });
      function cell(x) {
        return x === Infinity ? "∞" : String(x);
      }
      function grid() {
        return m.map((row) => row.map(cell));
      }
      function snap(line, note, hi) {
        F.push(line, note, { type: "matrix", title: "最短路矩阵", labels: g.nodes, grid: grid(), hi: hi || [] });
      }
      snap(0, "初始矩阵：直接有边就写权值，否则是 ∞。", []);
      for (let k = 0; k < n; k++) {
        snap(2, "中转点 k = " + g.nodes[k] + "。", [{ r: k, c: k, state: "pivot" }]);
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (i === j) continue;
            const via = m[i][k] + m[k][j];
            const better = via < m[i][j];
            if (m[i][k] === Infinity || m[k][j] === Infinity) continue;
            snap(
              5,
              g.nodes[i] + "→" + g.nodes[j] + " 直接是 " + cell(m[i][j]) + "，绕 " + g.nodes[k] + " 是 " + cell(via) + (better ? "，更短，更新。" : "，不更新。"),
              [
                { r: i, c: j, state: better ? "ok" : "compare" },
                { r: i, c: k, state: "active" },
                { r: k, c: j, state: "active" },
              ]
            );
            if (better) m[i][j] = via;
          }
        }
      }
      snap(6, "结果：任意两点的最短路都在矩阵里。", []);
      return { code, frames: F.frames };
    },
  });

  DS.add("图", {
    id: "topo",
    name: "拓扑排序",
    blurb: "有向无环图里，每次拿出一个入度为 0 的点，并拆掉它指出去的边。",
    complexity: "时间 O(n + m)",
    hint: "有向边，每行：点 点。不要写成有环的图。",
    sample: "1 2\n1 3\n3 4\n2 4\n4 5",
    run(text) {
      const g = readGraph(text, true);
      const code = [
        "def topo(nodes, adj):",
        "    indeg = {v: 0 for v in nodes}",
        "    for u in nodes:",
        "        for v in adj[u]:",
        "            indeg[v] += 1",
        "    q = [v for v in nodes if indeg[v] == 0]",
        "    order = []",
        "    while q:",
        "        u = q.pop(0)",
        "        order.append(u)",
        "        for v in adj[u]:",
        "            indeg[v] -= 1",
        "            if indeg[v] == 0:",
        "                q.append(v)",
        "    return order",
      ];
      const F = DS.shotFactory();
      const indeg = {};
      g.nodes.forEach((id) => {
        indeg[id] = 0;
      });
      g.edges.forEach((e) => {
        indeg[e.v] += 1;
      });
      const removed = {};
      function snap(line, note, focus, q) {
        const st = {};
        g.nodes.forEach((id) => {
          if (removed[id]) st[id] = "ok";
        });
        if (focus) st[focus] = "active";
        const view = baseView(g, st, {});
        view.side = {
          title: "入度",
          items: g.nodes.map((id) => ({
            text: id + "：" + indeg[id] + (q && q.includes(id) ? " 在队列" : ""),
            state: indeg[id] === 0 && !removed[id] ? "ok" : "",
          })),
        };
        F.push(line, note, view);
      }
      let q = g.nodes.filter((id) => indeg[id] === 0);
      snap(5, "入度为 0 的点可以先做：" + (q.join(" ") || "没有") + "。", null, q);
      const order = [];
      while (q.length) {
        const u = q.shift();
        removed[u] = true;
        order.push(u);
        snap(8, "取出 " + u + "。序列：" + order.join(" "), u, q);
        g.adj.get(u).forEach((e) => {
          indeg[e.to] -= 1;
          if (indeg[e.to] === 0) q.push(e.to);
          snap(11, "拆掉 " + u + "→" + e.to + "，" + e.to + " 的入度变成 " + indeg[e.to] + "。", e.to, q);
        });
      }
      if (order.length !== g.nodes.length) {
        snap(14, "结果：图里有环，无法得到全部点的拓扑序。已排出 " + order.join(" "), null, []);
      } else {
        snap(14, "结果：" + order.join(" "), null, []);
      }
      return { code, frames: F.frames };
    },
  });

  DS.add("图", {
    id: "bellman",
    name: "Bellman-Ford",
    blurb: "把所有边放松 n−1 轮。能处理负权边；第 n 轮还能放松的话，说明有负环。",
    complexity: "时间 O(n·m)",
    hint: "有向图，可以有负权。第一行可写 start 起点。",
    sample: "start A\nA B 4\nA C 2\nB C -3\nC D 2\nB D 1",
    run(text) {
      const g = readGraph(text, true);
      const code = [
        "def bellman_ford(start, edges):",
        "    dist = {v: inf for v in nodes}",
        "    dist[start] = 0",
        "    for _ in range(len(nodes) - 1):",
        "        for u, v, w in edges:",
        "            if dist[u] + w < dist[v]:",
        "                dist[v] = dist[u] + w",
        "    for u, v, w in edges:",
        "        if dist[u] + w < dist[v]:",
        "            raise ValueError('负环')",
      ];
      const F = DS.shotFactory();
      const dist = {};
      g.nodes.forEach((id) => {
        dist[id] = Infinity;
      });
      dist[g.start] = 0;
      function show(x) {
        return x === Infinity ? "∞" : String(x);
      }
      function snap(line, note) {
        const view = baseView(g, { [g.start]: "start" }, {});
        view.table = { title: "dist", headers: g.nodes, rows: [g.nodes.map((id) => show(dist[id]))] };
        F.push(line, note, view);
      }
      snap(2, "起点 " + g.start + " 距离 0。", );
      const n = g.nodes.length;
      for (let round = 1; round <= n - 1; round++) {
        snap(3, "第 " + round + " 轮，放松每一条边。", );
        g.edges.forEach((e) => {
          if (dist[e.u] === Infinity) return;
          const nd = dist[e.u] + e.w;
          if (nd < dist[e.v]) {
            dist[e.v] = nd;
            snap(5, e.u + "→" + e.v + "（" + e.w + "）把 " + e.v + " 更新成 " + nd + "。", );
          }
        });
      }
      let neg = false;
      g.edges.forEach((e) => {
        if (dist[e.u] !== Infinity && dist[e.u] + e.w < dist[e.v]) neg = true;
      });
      snap(9, neg ? "结果：还能继续变短，图里有负环。" : "结果：" + g.nodes.map((id) => id + "=" + show(dist[id])).join("，"));
      return { code, frames: F.frames };
    },
  });
})();
