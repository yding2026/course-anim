/* 这学期课上会反复用到、原来动画里还没有的部分。 */
(function () {
  function makeNode(v, seq) {
    return { id: "c" + seq.n++, v, left: null, right: null };
  }
  function buildBST(nums) {
    const seq = { n: 1 };
    let root = null;
    function ins(node, key) {
      if (!node) return makeNode(key, seq);
      if (key < node.v) node.left = ins(node.left, key);
      else if (key > node.v) node.right = ins(node.right, key);
      else node.right = ins(node.right, key);
      return node;
    }
    nums.forEach((k) => {
      root = ins(root, k);
    });
    return root;
  }
  function exportTree(root, hi, ptrs) {
    const nodes = [];
    (function walk(n) {
      if (!n) return;
      nodes.push({
        id: n.id,
        v: n.v,
        left: n.left ? n.left.id : null,
        right: n.right ? n.right.id : null,
        bf: null,
      });
      walk(n.left);
      walk(n.right);
    })(root);
    return { type: "tree", nodes, root: root ? root.id : null, hi: hi || {}, ptrs: ptrs || [] };
  }

  DS.add("树", {
    id: "bst-path",
    name: "查找路径",
    blurb: "从根往下走，经过的结点依次记下。找到就停；走到空了，路径末尾补一个 -1。",
    complexity: "平均 O(log n)",
    hint: "第一行是插入序列，第二行是要找的数。相等时作业里约定往右放。",
    sample: "50 30 70 20 40 60 80\n40",
    run(text) {
      const lines = DS.linesOf(text);
      if (lines.length < 2) throw new Error("第一行建树，第二行是要找的数。");
      const nums = DS.parseNums(lines[0], 12);
      const key = DS.parseNums(lines[1], 1)[0];
      const code = [
        "def search_path(root, target):",
        "    path = []",
        "    node = root",
        "    while node is not None:",
        "        path.append(node.v)",
        "        if node.v == target:",
        "            return path",
        "        if target < node.v:",
        "            node = node.left",
        "        else:",
        "            node = node.right",
        "    path.append(-1)",
        "    return path",
      ];
      const F = DS.shotFactory();
      const root = buildBST(nums);
      const path = [];
      const seen = {};
      let node = root;
      function paint(line, note, id) {
        const hi = { ...seen };
        if (id) hi[id] = "active";
        const view = exportTree(root, hi, id ? [{ name: "当前", id }] : []);
        view.side = { title: "路径", items: path.map((v) => ({ text: String(v), state: v === -1 ? "bad" : "ok" })) };
        F.push(line, note, view);
      }
      paint(2, "从根出发找 " + key + "。", root && root.id);
      while (node) {
        path.push(node.v);
        seen[node.id] = "visit";
        paint(4, "经过 " + node.v + "。路径：" + path.join(" "), node.id);
        if (node.v === key) {
          paint(6, "结果：" + path.join(" "), node.id);
          return { code, frames: F.frames };
        }
        if (key < node.v) {
          paint(8, key + " < " + node.v + "，去左孩子。", node.id);
          node = node.left;
        } else {
          paint(10, key + " > " + node.v + "，去右孩子。", node.id);
          node = node.right;
        }
      }
      path.push(-1);
      paint(12, "结果：没找到，路径是 " + path.join(" "), null);
      return { code, frames: F.frames };
    },
  });

  DS.add("树", {
    id: "tree-stats",
    name: "树高和叶子",
    blurb: "叶子的高度记 0。一个结点的高度是「最高的那棵子树 + 1」。没有孩子的就是叶子。",
    complexity: "时间 O(n)",
    hint: "一行整数，先按二叉排序树建好，再算高度和叶子个数。",
    sample: "50 30 70 20 40 60 80",
    run(text) {
      const nums = DS.parseNums(DS.linesOf(text)[0] || "", 12);
      const code = [
        "def height(node):",
        "    if node is None:",
        "        return -1",
        "    if node.left is None and node.right is None:",
        "        return 0",
        "    return 1 + max(height(node.left), height(node.right))",
        "def count_leaves(node):",
        "    if node is None:",
        "        return 0",
        "    if node.left is None and node.right is None:",
        "        return 1",
        "    return count_leaves(node.left) + count_leaves(node.right)",
      ];
      const F = DS.shotFactory();
      const root = buildBST(nums);
      const seen = {};
      let leaves = 0;
      function paint(line, note, id) {
        const hi = { ...seen };
        if (id) hi[id] = "active";
        F.push(line, note, exportTree(root, hi, []));
      }
      function height(node) {
        if (!node) {
          F.push(2, "空孩子，高度记 -1，不计入叶子。", exportTree(root, seen, []));
          return -1;
        }
        paint(4, "看结点 " + node.v + "。", node.id);
        if (!node.left && !node.right) {
          leaves += 1;
          seen[node.id] = "ok";
          paint(4, node.v + " 没有孩子，它是叶子，高度 0。叶子数 = " + leaves + "。", node.id);
          return 0;
        }
        const hl = height(node.left);
        const hr = height(node.right);
        const h = 1 + Math.max(hl, hr);
        seen[node.id] = "visit";
        paint(5, node.v + " 的左右高度是 " + hl + " 和 " + hr + "，所以它的高度是 " + h + "。", node.id);
        return h;
      }
      paint(0, "树已经建好。叶子画成绿色。", null);
      const h = height(root);
      paint(5, "结果：树高 " + h + "，叶子 " + leaves + " 个。", null);
      return { code, frames: F.frames };
    },
  });

  DS.add("递归", {
    id: "hanoi",
    name: "汉诺塔",
    blurb: "要把 n 个盘子从 A 搬到 C，就得先把上面 n-1 个借 B 挪开，再搬最大的，最后把 n-1 个从 B 搬到 C。",
    complexity: "步数 2ⁿ − 1",
    hint: "输入盘子个数，1 到 6。柱子固定是 A、B、C。",
    sample: "4",
    run(text) {
      const n = DS.parseNums(text, 1)[0];
      if (n < 1 || n > 6) throw new Error("盘子个数请用 1 到 6，不然步数太多。");
      const code = [
        "def hanoi(n, src, aux, dst):",
        "    if n == 1:",
        "        move(src, dst)",
        "        return",
        "    hanoi(n - 1, src, dst, aux)",
        "    move(src, dst)",
        "    hanoi(n - 1, aux, src, dst)",
      ];
      const F = DS.shotFactory();
      const pegs = [[], [], []];
      for (let s = n; s >= 1; s--) pegs[0].push(s);
      const names = ["A", "B", "C"];
      function snap(line, note, moving) {
        F.push(line, note, { type: "hanoi", pegs: pegs.map((p) => p.slice()), moving: moving ?? null });
      }
      function move(a, b) {
        const disk = pegs[a].pop();
        pegs[b].push(disk);
        snap(2, "把 " + disk + " 号盘从 " + names[a] + " 搬到 " + names[b] + "。", disk);
      }
      function solve(k, src, aux, dst) {
        if (k === 1) {
          snap(1, "只剩 1 个盘子，直接从 " + names[src] + " 搬到 " + names[dst] + "。", null);
          move(src, dst);
          return;
        }
        snap(4, "先把 " + names[src] + " 上面 " + (k - 1) + " 个盘子挪到 " + names[aux] + "。", null);
        solve(k - 1, src, dst, aux);
        snap(5, "最大的这层可以从 " + names[src] + " 搬到 " + names[dst] + " 了。", null);
        move(src, dst);
        snap(6, "再把 " + (k - 1) + " 个盘子从 " + names[aux] + " 搬到 " + names[dst] + "。", null);
        solve(k - 1, aux, src, dst);
      }
      snap(0, n + " 个盘子都在 A，目标是全部搬到 C。大盘子不能压在小盘子上。", null);
      solve(n, 0, 1, 2);
      snap(6, "结果：全部在 C 上，顺序仍然是从大到小。", null);
      return { code, frames: F.frames };
    },
  });

  DS.add("递归", {
    id: "fib",
    name: "斐波那契递归",
    blurb: "fib(n) = fib(n-1) + fib(n-2)。同一层会算很多遍，调用栈能看见「谁还在等结果」。",
    complexity: "朴素递归是 O(φⁿ)",
    hint: "输入 n，建议 1 到 7。",
    sample: "6",
    run(text) {
      const n = DS.parseNums(text, 1)[0];
      if (n < 0 || n > 7) throw new Error("n 请用 0 到 7。");
      const code = [
        "def fib(n):",
        "    if n <= 1:",
        "        return n",
        "    return fib(n - 1) + fib(n - 2)",
      ];
      const F = DS.shotFactory();
      const stack = [];
      function snap(line, note) {
        F.push(line, note, {
          type: "stack",
          title: "调用栈（上方是当前这次调用）",
          items: stack.map((s, i) => ({ v: s, state: i === stack.length - 1 ? "active" : "" })),
        });
      }
      function fib(k) {
        stack.push("fib(" + k + ")");
        snap(0, "调用 fib(" + k + ")。");
        if (k <= 1) {
          snap(2, "n = " + k + "，直接返回 " + k + "。");
          stack.pop();
          return k;
        }
        snap(3, "fib(" + k + ") 要等 fib(" + (k - 1) + ") 和 fib(" + (k - 2) + ")。");
        const a = fib(k - 1);
        const b = fib(k - 2);
        snap(3, "fib(" + k + ") = " + a + " + " + b + " = " + (a + b) + "。");
        stack.pop();
        return a + b;
      }
      const ans = fib(n);
      F.push(3, "结果：fib(" + n + ") = " + ans, {
        type: "stack",
        title: "调用已经全部返回",
        items: [{ v: "fib(" + n + ") = " + ans, state: "ok" }],
      });
      return { code, frames: F.frames };
    },
  });

  DS.add("递归", {
    id: "fact",
    name: "阶乘递归",
    blurb: "n! = n × (n-1)!。先一路调用到 1，再从栈顶把乘积乘回来。",
    complexity: "时间 O(n)",
    hint: "输入 n，建议 1 到 8。",
    sample: "5",
    run(text) {
      const n = DS.parseNums(text, 1)[0];
      if (n < 0 || n > 8) throw new Error("n 请用 0 到 8。");
      const code = [
        "def fact(n):",
        "    if n <= 1:",
        "        return 1",
        "    return n * fact(n - 1)",
      ];
      const F = DS.shotFactory();
      const stack = [];
      function snap(line, note) {
        F.push(line, note, {
          type: "stack",
          title: "调用栈",
          items: stack.map((s, i) => ({ v: s, state: i === stack.length - 1 ? "active" : "" })),
        });
      }
      function fact(k) {
        stack.push("fact(" + k + ")");
        snap(0, "调用 fact(" + k + ")。");
        if (k <= 1) {
          snap(2, "到底了，fact(" + k + ") 返回 1。");
          stack.pop();
          return 1;
        }
        const sub = fact(k - 1);
        snap(3, "fact(" + k + ") = " + k + " × " + sub + " = " + k * sub + "。");
        stack.pop();
        return k * sub;
      }
      const ans = fact(n);
      F.push(3, "结果：" + n + "! = " + ans, {
        type: "stack",
        title: "结果",
        items: [{ v: ans, state: "ok" }],
      });
      return { code, frames: F.frames };
    },
  });

  DS.add("递归", {
    id: "pascal",
    name: "杨辉三角",
    blurb: "每一行两头是 1，中间每一格等于上一行「左肩 + 右肩」。",
    complexity: "填到第 n 行是 O(n²)",
    hint: "输入最后一行的编号，从 0 开始，建议不超过 8。",
    sample: "6",
    run(text) {
      const n = DS.parseNums(text, 1)[0];
      if (n < 0 || n > 8) throw new Error("行号请用 0 到 8。");
      const code = [
        "def pascal(n):",
        "    row = [1]",
        "    for _ in range(n):",
        "        nxt = [1]",
        "        for j in range(1, len(row)):",
        "            nxt.append(row[j - 1] + row[j])",
        "        nxt.append(1)",
        "        row = nxt",
        "    return row",
      ];
      const F = DS.shotFactory();
      const rows = [[1]];
      function grid(hi) {
        const width = rows[rows.length - 1].length;
        const g = rows.map((r) => {
          const pad = width - r.length;
          const left = Math.floor(pad / 2);
          const line = Array(width).fill("");
          r.forEach((v, i) => {
            line[left + i] = v;
          });
          return line;
        });
        return {
          type: "matrix",
          title: "第 0 行到第 " + (rows.length - 1) + " 行",
          labels: rows.map((_, i) => String(i)),
          grid: g,
          hi: hi || [],
        };
      }
      F.push(1, "第 0 行只有一个 1。", grid([]));
      for (let r = 0; r < n; r++) {
        const row = rows[rows.length - 1];
        const nxt = [1];
        F.push(3, "新的一行先放左边的 1。", grid([]));
        for (let j = 1; j < row.length; j++) {
          const sum = row[j - 1] + row[j];
          nxt.push(sum);
          rows.push(nxt.slice());
          F.push(5, row[j - 1] + " + " + row[j] + " = " + sum + "。", grid([{ r: rows.length - 1, c: j, state: "active" }]));
          rows.pop();
        }
        nxt.push(1);
        rows.push(nxt);
        F.push(6, "右边再补一个 1。第 " + (r + 1) + " 行是 " + nxt.join(" ") + "。", grid([]));
      }
      F.push(8, "结果：第 " + n + " 行是 " + rows[n].join(" "), grid([]));
      return { code, frames: F.frames };
    },
  });

  DS.add("迭代与枚举", {
    id: "newton",
    name: "牛顿法求平方根",
    blurb: "猜一个 x，再用 (x + S/x) / 2 当下一猜。曲线上就是用切线去撞 x 轴。",
    complexity: "靠近之后收敛很快",
    hint: "第一行是被开方数 S，第二行是初始猜测。只写一个数时，从 1 开始猜。",
    sample: "3\n1",
    run(text) {
      const lines = DS.linesOf(text);
      const nums = DS.parseNums(lines[0], 2);
      const need = nums[0];
      let guess = lines[1] ? DS.parseNums(lines[1], 1)[0] : nums[1] || 1;
      if (need <= 0) throw new Error("被开方数请用正数。");
      if (guess <= 0) throw new Error("初始猜测请用正数。");
      const code = [
        "def newton_sqrt(need, guess):",
        "    for _ in range(30):",
        "        guess = (guess + need / guess) / 2",
        "        if abs(guess * guess - need) < 1e-6:",
        "            return guess",
      ];
      const F = DS.shotFactory();
      const points = [];
      function snap(line, note, state) {
        points.push({ x: points.length, y: guess, state: state || "" });
        F.push(line, note, { type: "plot", title: "纵轴是当前猜测", points: points.map((p) => ({ ...p })), maxY: Math.max(need, guess, 1) });
      }
      snap(0, "要算 √" + need + "，从 " + guess + " 开始。", "active");
      for (let i = 1; i <= 12; i++) {
        const nxt = (guess + need / guess) / 2;
        guess = nxt;
        const err = Math.abs(guess * guess - need);
        snap(2, "第 " + i + " 次：(猜测 + " + need + "/猜测) / 2 = " + guess.toFixed(6) + "。", err < 1e-6 ? "ok" : "");
        if (err < 1e-6) {
          F.push(4, "结果：√" + need + " ≈ " + guess.toFixed(6), { type: "plot", title: "已经够近", points: points.map((p) => ({ ...p, state: "ok" })) });
          return { code, frames: F.frames };
        }
      }
      F.push(4, "12 次后还没到阈值，当前是 " + guess.toFixed(6), { type: "plot", points });
      return { code, frames: F.frames };
    },
  });

  DS.add("迭代与枚举", {
    id: "secant",
    name: "弦截法",
    blurb: "拿两个点拉一条弦，看它和横轴交在哪，再用这个交点换掉较旧的那个点。",
    complexity: "每步用两次函数值，不用导数",
    hint: "第一行是 S，表示解 x² = S。第二行是两个初始猜测。",
    sample: "3\n1 2",
    run(text) {
      const lines = DS.linesOf(text);
      if (!lines.length) throw new Error("请输入被开方数。");
      const need = DS.parseNums(lines[0], 1)[0];
      const seeds = lines[1] ? DS.parseNums(lines[1], 2) : [1, need];
      if (seeds.length < 2) throw new Error("需要两个初始猜测。");
      let x0 = seeds[0];
      let x1 = seeds[1];
      const f = (x) => x * x - need;
      if (f(x0) === f(x1)) throw new Error("两个猜测的函数值一样，弦是平的。");
      const code = [
        "def secant(x0, x1):",
        "    for _ in range(20):",
        "        f0, f1 = f(x0), f(x1)",
        "        x2 = x1 - f1 * (x1 - x0) / (f1 - f0)",
        "        x0, x1 = x1, x2",
        "        if abs(f(x1)) < 1e-6:",
        "            return x1",
      ];
      const F = DS.shotFactory();
      const points = [];
      function snap(line, note) {
        points.push({ x: points.length, y: x1, state: "" });
        F.push(line, note, { type: "plot", title: "保留较新的那个猜测", points: points.map((p) => ({ ...p })) });
      }
      snap(0, "解 x² − " + need + " = 0。两端是 " + x0 + " 和 " + x1 + "。");
      for (let i = 1; i <= 12; i++) {
        const f0 = f(x0);
        const f1 = f(x1);
        if (f1 === f0) break;
        const x2 = x1 - (f1 * (x1 - x0)) / (f1 - f0);
        x0 = x1;
        x1 = x2;
        snap(3, "第 " + i + " 次弦截，新交点 x = " + x1.toFixed(6) + "。");
        if (Math.abs(f(x1)) < 1e-6) {
          F.push(6, "结果：x ≈ " + x1.toFixed(6), { type: "plot", points: points.map((p) => ({ ...p, state: "ok" })) });
          return { code, frames: F.frames };
        }
      }
      F.push(6, "还没到阈值，当前 x ≈ " + x1.toFixed(6), { type: "plot", points });
      return { code, frames: F.frames };
    },
  });

  DS.add("迭代与枚举", {
    id: "gcd",
    name: "辗转相除",
    blurb: "用大数去除小数，再用除数和余数继续除。余数变成 0 时，除数就是最大公约数。",
    complexity: "时间 O(log min(a, b))",
    hint: "输入两个正整数。",
    sample: "48 18",
    run(text) {
      const pair = DS.parseNums(text, 2);
      if (pair.length < 2) throw new Error("请输入两个正整数。");
      let a = pair[0];
      let b = pair[1];
      if (a <= 0 || b <= 0) throw new Error("请输入两个正整数。");
      const code = [
        "def gcd(a, b):",
        "    while b:",
        "        a, b = b, a % b",
        "    return a",
      ];
      const F = DS.shotFactory();
      function snap(line, note) {
        F.push(line, note, DS.boxesView([a, b], ["active", "compare"], [
          { name: "a", index: 0 },
          { name: "b", index: 1 },
        ], "左边是 a，右边是 b"));
      }
      snap(1, "从 a = " + a + "，b = " + b + " 开始。");
      while (b) {
        const r = a % b;
        F.push(2, a + " ÷ " + b + " 的余数是 " + r + "。下一轮 a、b 变成 " + b + " 和 " + r + "。", DS.boxesView([a, b, r], ["dim", "ok", "active"], [
          { name: "a", index: 0 },
          { name: "b", index: 1 },
          { name: "余数", index: 2 },
        ]));
        a = b;
        b = r;
      }
      F.push(3, "结果：最大公约数是 " + a + "。", DS.boxesView([a], ["ok"], [{ name: "gcd", index: 0 }]));
      return { code, frames: F.frames };
    },
  });

  DS.add("迭代与枚举", {
    id: "sieve",
    name: "埃氏筛",
    blurb: "从 2 开始，把每个素数的倍数划掉。没被划掉的就是素数。",
    complexity: "时间 O(n log log n)",
    hint: "输入一个上限 n，2 到 40。",
    sample: "30",
    run(text) {
      const n = DS.parseNums(text, 1)[0];
      if (n < 2 || n > 40) throw new Error("上限请用 2 到 40。");
      const code = [
        "def sieve(n):",
        "    prime = [True] * (n + 1)",
        "    prime[0] = prime[1] = False",
        "    for i in range(2, int(n ** 0.5) + 1):",
        "        if prime[i]:",
        "            for j in range(i * i, n + 1, i):",
        "                prime[j] = False",
        "    return [i for i in range(2, n + 1) if prime[i]]",
      ];
      const F = DS.shotFactory();
      const prime = Array(n + 1).fill(true);
      prime[0] = prime[1] = false;
      const nums = [];
      for (let i = 2; i <= n; i++) nums.push(i);
      function view(states) {
        return DS.boxesView(nums, states, []);
      }
      function states() {
        return nums.map((v) => (prime[v] ? "ok" : "bad"));
      }
      F.push(2, "0 和 1 不是素数。从 2 看到 " + n + "。", view(states()));
      for (let i = 2; i * i <= n; i++) {
        if (!prime[i]) continue;
        F.push(4, i + " 还在，它是素数。去划掉它的倍数。", view(nums.map((v) => (v === i ? "active" : prime[v] ? "ok" : "bad"))));
        for (let j = i * i; j <= n; j += i) {
          prime[j] = false;
          F.push(6, "划掉 " + j + "，它是 " + i + " 的倍数。", view(nums.map((v) => (v === j ? "bad" : prime[v] ? "ok" : "dim"))));
        }
      }
      const ps = nums.filter((v) => prime[v]);
      F.push(7, "结果：" + ps.join(" "), view(states()));
      return { code, frames: F.frames };
    },
  });

  DS.add("迭代与枚举", {
    id: "coins",
    name: "凑硬币",
    blurb: "用 25、10、5、1 这几种币值。每次尽量拿当前能用的最大面额，这套面额用贪心是对的。",
    complexity: "贪心，按面额种类数",
    hint: "输入要凑的金额，正整数，建议不超过 100。",
    sample: "41",
    run(text) {
      let amount = DS.parseNums(text, 1)[0];
      if (amount <= 0 || amount > 100) throw new Error("金额请用 1 到 100。");
      const denoms = [25, 10, 5, 1];
      const code = [
        "def coin_change(amount):",
        "    denoms = [25, 10, 5, 1]",
        "    used = []",
        "    for coin in denoms:",
        "        while amount >= coin:",
        "            used.append(coin)",
        "            amount -= coin",
        "    return used",
      ];
      const F = DS.shotFactory();
      const used = [];
      function snap(line, note, hot) {
        F.push(line, note, {
          type: "boxes",
          title: "还要凑 " + amount,
          cells: (used.length ? used : ["还没拿"]).map((v, i) => ({
            v,
            state: i === used.length - 1 && hot ? "ok" : "normal",
          })),
          pointers: [],
        });
      }
      snap(1, "面额从大到小试：25、10、5、1。目标 " + amount + "。", false);
      denoms.forEach((coin) => {
        F.push(4, "看面额 " + coin + "，现在还剩 " + amount + "。", {
          type: "boxes",
          title: "候选面额",
          cells: denoms.map((d) => ({ v: d, state: d === coin ? "active" : "dim" })),
          pointers: [],
        });
        while (amount >= coin) {
          used.push(coin);
          amount -= coin;
          snap(6, "拿一枚 " + coin + "，还剩 " + amount + "。", true);
        }
      });
      F.push(7, "结果：用了 " + (used.join(" + ") || "0") + "，共 " + used.length + " 枚。", {
        type: "boxes",
        title: "拿过的硬币",
        cells: used.map((v) => ({ v, state: "ok" })),
        pointers: [],
      });
      return { code, frames: F.frames };
    },
  });

  DS.add("向量与矩阵", {
    id: "cosine",
    name: "余弦相似度",
    blurb: "先做点积，再除以两个向量各自的长度。越接近 1，方向越像。",
    complexity: "时间 O(维度)",
    hint: "两行，每行一个向量，维数要一样，建议 2 到 6 维。",
    sample: "1 2 3\n2 0 1",
    run(text) {
      const lines = DS.linesOf(text);
      if (lines.length < 2) throw new Error("请写两行向量。");
      const a = DS.parseNums(lines[0], 6);
      const b = DS.parseNums(lines[1], 6);
      if (a.length !== b.length) throw new Error("两个向量维数要相同。");
      const code = [
        "def cosine(a, b):",
        "    dot = 0",
        "    for i in range(len(a)):",
        "        dot += a[i] * b[i]",
        "    na = sum(x * x for x in a) ** 0.5",
        "    nb = sum(x * x for x in b) ** 0.5",
        "    return dot / (na * nb)",
      ];
      const F = DS.shotFactory();
      let dot = 0;
      F.push(1, "向量 a = (" + a.join(", ") + ")，b = (" + b.join(", ") + ")。", DS.numsView(a, DS.blank(a.length), []));
      for (let i = 0; i < a.length; i++) {
        const prod = a[i] * b[i];
        dot += prod;
        const st = DS.blank(a.length, "dim");
        st[i] = "active";
        F.push(3, "第 " + i + " 维：" + a[i] + " × " + b[i] + " = " + prod + "，点积累加到 " + dot + "。", {
          type: "bars",
          cells: a.map((v, k) => ({ v, state: st[k] })),
          pointers: [{ name: "i", index: i }],
          side: { title: "b", items: b.map((v, k) => ({ text: String(v), state: k === i ? "active" : "" })) },
        });
      }
      const na = Math.hypot(...a);
      const nb = Math.hypot(...b);
      const cos = dot / (na * nb);
      F.push(6, "结果：点积 " + dot + "，|a|=" + na.toFixed(3) + "，|b|=" + nb.toFixed(3) + "，余弦 = " + cos.toFixed(4) + "。", DS.boxesView([Number(cos.toFixed(4))], ["ok"], [{ name: "cos", index: 0 }]));
      return { code, frames: F.frames };
    },
  });

  DS.add("向量与矩阵", {
    id: "matmul",
    name: "矩阵乘法",
    blurb: "结果里第 i 行第 j 列，是 A 的第 i 行和 B 的第 j 列逐个相乘再相加。",
    complexity: "m×n 乘 n×p 是 O(mnp)",
    hint: "用一行 * 把两个矩阵隔开。每个矩阵按行写，列数要能对上。",
    sample: "1 2\n3 4\n*\n5 6\n7 8",
    run(text) {
      const parts = text.split(/\*/);
      if (parts.length < 2) throw new Error("用 * 隔开左右两个矩阵。");
      function read(block) {
        return DS.linesOf(block).map((line) => DS.parseNums(line, 6));
      }
      const A = read(parts[0]);
      const B = read(parts[1]);
      if (!A.length || !B.length) throw new Error("两个矩阵都不能是空的。");
      const n = A[0].length;
      if (A.some((r) => r.length !== n) || B.some((r) => r.length !== B[0].length)) throw new Error("每一行的列数要一致。");
      if (B.length !== n) throw new Error("A 的列数要等于 B 的行数。");
      const code = [
        "def matmul(A, B):",
        "    m, n, p = len(A), len(B), len(B[0])",
        "    C = [[0] * p for _ in range(m)]",
        "    for i in range(m):",
        "        for j in range(p):",
        "            for k in range(n):",
        "                C[i][j] += A[i][k] * B[k][j]",
        "    return C",
      ];
      const F = DS.shotFactory();
      const m = A.length;
      const p = B[0].length;
      const C = Array.from({ length: m }, () => Array(p).fill(0));
      function snap(line, note, hi) {
        F.push(line, note, {
          type: "matrix",
          title: "结果矩阵 C",
          labels: C.map((_, i) => "r" + i),
          grid: C.map((row) => row.map((v) => String(v))),
          hi: hi || [],
        });
      }
      snap(2, "C 先全部写成 0。A 是 " + m + "×" + n + "，B 是 " + n + "×" + p + "。", []);
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < p; j++) {
          let acc = 0;
          for (let k = 0; k < n; k++) {
            acc += A[i][k] * B[k][j];
            C[i][j] = acc;
            snap(6, "C[" + i + "][" + j + "] 加上 A[" + i + "][" + k + "]×B[" + k + "][" + j + "] = " + A[i][k] + "×" + B[k][j] + "，现在是 " + acc + "。", [
              { r: i, c: j, state: "active" },
            ]);
          }
        }
      }
      snap(7, "结果：" + C.map((row) => row.join(" ")).join(" | "), []);
      return { code, frames: F.frames };
    },
  });

  DS.add("向量与矩阵", {
    id: "rotate",
    name: "旋转矩阵",
    blurb: "用 [[0, -1], [1, 0]] 去乘点的坐标，就是绕原点逆时针转 90 度：(x, y) 变成 (−y, x)。",
    complexity: "每个点 O(1)",
    hint: "每行一个点的 x y。不写就用一个长方形的四个角。",
    sample: "0 0\n2 0\n2 1\n0 1",
    run(text) {
      const lines = DS.linesOf(text);
      let pts = lines.map((line) => {
        const xy = DS.parseNums(line, 2);
        if (xy.length < 2) throw new Error("每个点写成 x y。");
        return [xy[0], xy[1]];
      });
      if (!pts.length) pts = [[0, 0], [2, 0], [2, 1], [0, 1]];
      if (pts.length > 8) throw new Error("最多 8 个点。");
      const code = [
        "R = [[0, -1], [1, 0]]",
        "def rotate(x, y):",
        "    # (x, y) -> (-y, x)",
        "    return -y, x",
      ];
      const F = DS.shotFactory();
      function plot(title, current) {
        const max = Math.max(2, ...pts.flat().map((v) => Math.abs(v)));
        return {
          type: "plot",
          title,
          minY: -max,
          maxY: max,
          points: pts.map((p, i) => ({ x: p[0], y: p[1], state: i === current ? "active" : "" })),
        };
      }
      F.push(1, "旋转矩阵把每个点逆时针转 90 度。", plot("旋转前的 y 值", -1));
      pts = pts.map(([x, y], i) => {
        const nx = -y;
        const ny = x;
        F.push(3, "点 (" + x + ", " + y + ") 变成 (" + nx + ", " + ny + ")。", plot("正在转第 " + (i + 1) + " 个点", i));
        return [nx, ny];
      });
      F.push(3, "结果：" + pts.map((p) => "(" + p[0] + "," + p[1] + ")").join(" "), plot("旋转后", -1));
      return { code, frames: F.frames };
    },
  });
})();
