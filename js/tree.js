/* 树：二叉排序树、四种遍历、AVL、哈夫曼。平衡因子 = 左高 − 右高，空树高度记为 -1。 */
(function () {
  let seq = 1;
  function make(v) {
    return { id: "n" + seq++, v, left: null, right: null };
  }
  function height(n) {
    if (!n) return -1;
    return 1 + Math.max(height(n.left), height(n.right));
  }
  function bfOf(n) {
    if (!n) return 0;
    return height(n.left) - height(n.right);
  }
  function exportTree(root, hi, ptrs, withBf) {
    const nodes = [];
    (function walk(n) {
      if (!n) return;
      nodes.push({
        id: n.id,
        v: n.v,
        left: n.left ? n.left.id : null,
        right: n.right ? n.right.id : null,
        bf: withBf ? bfOf(n) : null,
      });
      walk(n.left);
      walk(n.right);
    })(root);
    return {
      type: "tree",
      nodes,
      root: root ? root.id : null,
      hi: hi || {},
      ptrs: ptrs || [],
    };
  }
  function buildBST(nums) {
    let root = null;
    function ins(node, key) {
      if (!node) return make(key);
      if (key < node.v) node.left = ins(node.left, key);
      else if (key > node.v) node.right = ins(node.right, key);
      return node;
    }
    nums.forEach((k) => {
      root = ins(root, k);
    });
    return root;
  }
  function readNums(text) {
    const lines = DS.linesOf(text);
    if (!lines.length) throw new Error("请输入建树的整数序列。");
    const nums = DS.parseNums(lines[0], 12);
    return { lines, nums };
  }

  DS.add("树", {
    id: "bst-insert",
    name: "二叉排序树插入",
    blurb: "比当前结点小就去左边，大就去右边，走到空位置再把新结点接上。",
    complexity: "平均 O(log n)，最坏退化为一条链",
    hint: "一行整数，按从左到右的顺序插入。重复的数会跳过。",
    sample: "50 30 70 20 40 60 80",
    run(text) {
      const { nums } = readNums(text);
      const code = [
        "def bst_insert(node, key):",
        "    if node is None:",
        "        return Node(key)",
        "    if key < node.v:",
        "        node.left = bst_insert(node.left, key)",
        "    elif key > node.v:",
        "        node.right = bst_insert(node.right, key)",
        "    return node",
      ];
      const F = DS.shotFactory();
      let root = null;
      function paint(line, note, id) {
        const hi = id ? { [id]: "active" } : {};
        F.push(line, note, exportTree(root, hi, id ? [{ name: "当前", id }] : [], false));
      }
      function ins(node, key) {
        if (!node) return make(key);
        paint(3, "当前结点是 " + node.v + "，要插入 " + key + "。", node.id);
        if (key < node.v) {
          paint(4, key + " < " + node.v + "，进入左子树。", node.id);
          const grew = !node.left;
          node.left = ins(node.left, key);
          if (grew) paint(2, "空位接上新结点 " + key + "。", node.left.id);
        } else if (key > node.v) {
          paint(5, key + " > " + node.v + "，进入右子树。", node.id);
          const grew = !node.right;
          node.right = ins(node.right, key);
          if (grew) paint(2, "空位接上新结点 " + key + "。", node.right.id);
        } else {
          paint(6, key + " 和 " + node.v + " 相等，二叉排序树里不重复插入。", node.id);
        }
        return node;
      }
      nums.forEach((key) => {
        if (!root) {
          root = make(key);
          paint(2, "空树，" + key + " 成为根。", root.id);
        } else {
          root = ins(root, key);
          paint(7, key + " 插入后的树。", null);
        }
      });
      F.push(7, "结果：中序遍历就是从小到大。", exportTree(root, {}, [], false));
      return { code, frames: F.frames };
    },
  });

  DS.add("树", {
    id: "bst-search",
    name: "二叉排序树查找",
    blurb: "从根开始比较。小了去左，大了去右，相等就找到了。",
    complexity: "平均 O(log n)",
    hint: "第一行是建树序列，第二行是要查找的数。",
    sample: "50 30 70 20 40 60 80\n40",
    run(text) {
      const { lines, nums } = readNums(text);
      if (lines.length < 2) throw new Error("第一行是建树序列，第二行是要查找的数。");
      const key = DS.parseNums(lines[1], 1)[0];
      const code = [
        "def bst_search(node, key):",
        "    if node is None:",
        "        return None",
        "    if key == node.v:",
        "        return node",
        "    if key < node.v:",
        "        return bst_search(node.left, key)",
        "    return bst_search(node.right, key)",
      ];
      const F = DS.shotFactory();
      const root = buildBST(nums);
      function paint(line, note, id, state) {
        const hi = id ? { [id]: state || "active" } : {};
        F.push(line, note, exportTree(root, hi, id ? [{ name: "当前", id }] : [], false));
      }
      paint(0, "树已经按 " + nums.join(" ") + " 建好，开始找 " + key + "。", root && root.id, "compare");
      function search(node) {
        if (!node) {
          F.push(1, "走到空指针，结果：没找到 " + key + "。", exportTree(root, {}, [{ name: "空", id: null }], false));
          return;
        }
        paint(3, "比较 " + key + " 和 " + node.v + "。", node.id, "compare");
        if (key === node.v) {
          paint(4, "结果：找到 " + key + "。", node.id, "ok");
          return;
        }
        if (key < node.v) {
          paint(6, key + " < " + node.v + "，去左子树。", node.id, "active");
          search(node.left);
        } else {
          paint(7, key + " > " + node.v + "，去右子树。", node.id, "active");
          search(node.right);
        }
      }
      search(root);
      return { code, frames: F.frames };
    },
  });

  DS.add("树", {
    id: "bst-delete",
    name: "二叉排序树删除",
    blurb: "叶子直接摘掉；只有一个孩子就让孩子接上来；两个孩子时用右子树的最小结点（后继）顶上。",
    complexity: "平均 O(log n)",
    hint: "第一行是建树序列，第二行是要删除的数。",
    sample: "50 30 70 20 40 60 80\n30",
    run(text) {
      const { lines, nums } = readNums(text);
      if (lines.length < 2) throw new Error("第一行是建树序列，第二行是要删除的数。");
      const key = DS.parseNums(lines[1], 1)[0];
      const code = [
        "def bst_delete(node, key):",
        "    if node is None:",
        "        return None",
        "    if key < node.v:",
        "        node.left = bst_delete(node.left, key)",
        "    elif key > node.v:",
        "        node.right = bst_delete(node.right, key)",
        "    elif node.left is None:",
        "        return node.right",
        "    elif node.right is None:",
        "        return node.left",
        "    else:",
        "        succ = min_node(node.right)",
        "        node.v = succ.v",
        "        node.right = bst_delete(node.right, succ.v)",
        "    return node",
      ];
      const F = DS.shotFactory();
      let root = buildBST(nums);
      let found = false;
      function paint(line, note, id) {
        F.push(line, note, exportTree(root, id ? { [id]: "active" } : {}, [], false));
      }
      function minNode(n) {
        let cur = n;
        while (cur.left) cur = cur.left;
        return cur;
      }
      function del(node, target, parent, side) {
        function relink(next) {
          if (!parent) root = next;
          else parent[side] = next;
          return next;
        }
        if (!node) {
          paint(1, "走到空位置，树里没有 " + target + "。", null);
          return null;
        }
        paint(3, "当前 " + node.v + "，要删 " + target + "。", node.id);
        if (target < node.v) {
          paint(4, target + " < " + node.v + "，去左子树删。", node.id);
          return del(node.left, target, node, "left");
        }
        if (target > node.v) {
          paint(5, target + " > " + node.v + "，去右子树删。", node.id);
          return del(node.right, target, node, "right");
        }
        found = true;
        if (!node.left) {
          const next = relink(node.right);
          paint(7, node.v + " 没有左孩子，用右孩子接替它。", next && next.id);
          return next;
        }
        if (!node.right) {
          const next = relink(node.left);
          paint(9, node.v + " 没有右孩子，用左孩子接替它。", next && next.id);
          return next;
        }
        const succ = minNode(node.right);
        paint(12, node.v + " 有两个孩子，右子树最小的后继是 " + succ.v + "。", succ.id);
        node.v = succ.v;
        paint(13, "先把当前结点的值改成 " + succ.v + "，再去右子树删掉后继。", node.id);
        del(node.right, succ.v, node, "right");
        return node;
      }
      paint(0, "初始树。准备删除 " + key + "。", null);
      del(root, key, null, null);
      paint(15, found ? "结果：已删除 " + key + "。" : "结果：没有 " + key + "，树不变。", null);
      return { code, frames: F.frames };
    },
  });

  function addWalk(id, name, blurb, order) {
    DS.add("树", {
      id,
      name,
      blurb,
      complexity: "时间 O(n)，每个结点恰好访问一次",
      hint: "一行整数。先按二叉排序树插进去，再按选定的顺序遍历。",
      sample: "50 30 70 20 40 60 80",
      run(text) {
        const { nums } = readNums(text);
        const codes = {
          pre: [
            "def preorder(node):",
            "    if node is None:",
            "        return",
            "    visit(node)",
            "    preorder(node.left)",
            "    preorder(node.right)",
          ],
          in: [
            "def inorder(node):",
            "    if node is None:",
            "        return",
            "    inorder(node.left)",
            "    visit(node)",
            "    inorder(node.right)",
          ],
          post: [
            "def postorder(node):",
            "    if node is None:",
            "        return",
            "    postorder(node.left)",
            "    postorder(node.right)",
            "    visit(node)",
          ],
          level: [
            "def level_order(root):",
            "    q = [root]",
            "    while q:",
            "        node = q.pop(0)",
            "        visit(node)",
            "        if node.left: q.append(node.left)",
            "        if node.right: q.append(node.right)",
          ],
        };
        const code = codes[order];
        const F = DS.shotFactory();
        const root = buildBST(nums);
        const out = [];
        const seen = {};
        function paint(line, note, focus, side) {
          const hi = { ...seen };
          if (focus) hi[focus] = "active";
          const view = exportTree(root, hi, [], false);
          if (side) view.side = side;
          F.push(line, note, view);
        }
        paint(0, "按 " + nums.join(" ") + " 建成二叉排序树，开始" + name + "。", null, null);
        if (order === "level") {
          const q = root ? [root] : [];
          while (q.length) {
            const node = q.shift();
            paint(3, "队头出队：" + node.v + "。", node.id, {
              title: "队列（左边是队头）",
              items: q.map((x) => ({ text: String(x.v), state: "" })).concat([{ text: "出队 " + node.v, state: "active" }]),
            });
            out.push(node.v);
            seen[node.id] = "visit";
            if (node.left) q.push(node.left);
            if (node.right) q.push(node.right);
            paint(4, "访问 " + node.v + "。已得到：" + out.join(" ") + "。", node.id, {
              title: "队列（左边是队头）",
              items: q.map((x) => ({ text: String(x.v), state: "ok" })),
            });
          }
        } else {
          const stack = [];
          function walk(node, childName) {
            stack.push(node ? node.v : "空");
            if (!node) {
              paint(1, (childName || "这里") + "是空，直接返回。", null, {
                title: "递归栈",
                items: stack.map((t, i) => ({ text: t + (i === stack.length - 1 ? " ←顶" : ""), state: i === stack.length - 1 ? "active" : "" })),
              });
              stack.pop();
              return;
            }
            const side = () => ({
              title: "递归栈（下方后调用）",
              items: stack.map((t, i) => ({ text: String(t), state: i === stack.length - 1 ? "active" : "" })),
            });
            if (order === "pre") {
              out.push(node.v);
              seen[node.id] = "visit";
              paint(3, "先访问 " + node.v + "。序列：" + out.join(" ") + "。", node.id, side());
              paint(4, "再走进 " + node.v + " 的左子树。", node.id, side());
              walk(node.left, node.v + " 的左孩子");
              paint(5, "回到 " + node.v + "，走进右子树。", node.id, side());
              walk(node.right, node.v + " 的右孩子");
            } else if (order === "in") {
              paint(3, "先走进 " + node.v + " 的左子树，暂时不访问它。", node.id, side());
              walk(node.left, node.v + " 的左孩子");
              out.push(node.v);
              seen[node.id] = "visit";
              paint(4, "左子树结束，访问 " + node.v + "。序列：" + out.join(" ") + "。", node.id, side());
              walk(node.right, node.v + " 的右孩子");
            } else {
              paint(3, "后序要等左右都回来，先走 " + node.v + " 的左边。", node.id, side());
              walk(node.left, node.v + " 的左孩子");
              walk(node.right, node.v + " 的右孩子");
              out.push(node.v);
              seen[node.id] = "visit";
              paint(5, "左右都结束，访问 " + node.v + "。序列：" + out.join(" ") + "。", node.id, side());
            }
            stack.pop();
          }
          walk(root, "根");
        }
        const view = exportTree(root, seen, [], false);
        view.side = { title: "遍历结果", items: out.map((v) => ({ text: String(v), state: "ok" })) };
        F.push(code.length - 1, "结果：" + out.join(" "), view);
        return { code, frames: F.frames };
      },
    });
  }
  addWalk("preorder", "先序遍历", "根、左、右。递归栈里能看到“还没走完的祖先”。", "pre");
  addWalk("inorder", "中序遍历", "左、根、右。二叉排序树的中序结果是从小到大。", "in");
  addWalk("postorder", "后序遍历", "左、右、根。适合做“子树都处理完再处理自己”。", "post");
  addWalk("level", "层次遍历", "用队列一层层走。队头拿出来访问，它的孩子从队尾进去。", "level");

  DS.add("树", {
    id: "avl",
    name: "AVL 插入",
    blurb: "插入后如果某结点平衡因子变成 +2 或 -2，就用旋转把树扳正。bf = 左子树高 − 右子树高。",
    complexity: "每次插入 O(log n)",
    hint: "一行整数。试试 30 20 10（LL）、30 10 20（LR）、30 40 50（RR）、30 50 40（RL）。",
    sample: "30 20 10 25 40 50 22",
    run(text) {
      const { nums } = readNums(text);
      const code = [
        "def avl_insert(node, key):",
        "    if node is None:",
        "        return Node(key)",
        "    if key < node.v:",
        "        node.left = avl_insert(node.left, key)",
        "    elif key > node.v:",
        "        node.right = avl_insert(node.right, key)",
        "    else:",
        "        return node",
        "    bf = height(node.left) - height(node.right)",
        "    if bf > 1 and height(node.left.left) >= height(node.left.right):",
        "        return rotate_right(node)   # LL",
        "    if bf < -1 and height(node.right.right) >= height(node.right.left):",
        "        return rotate_left(node)    # RR",
        "    if bf > 1:",
        "        node.left = rotate_left(node.left)",
        "        return rotate_right(node)   # LR",
        "    if bf < -1:",
        "        node.right = rotate_right(node.right)",
        "        return rotate_left(node)    # RL",
        "    return node",
      ];
      const F = DS.shotFactory();
      let root = null;
      function paint(line, note, id) {
        F.push(line, note, exportTree(root, id ? { [id]: "active" } : {}, [], true));
      }
      function rotateRight(y) {
        const x = y.left;
        const t2 = x.right;
        x.right = y;
        y.left = t2;
        return x;
      }
      function rotateLeft(x) {
        const y = x.right;
        const t2 = y.left;
        y.left = x;
        x.right = t2;
        return y;
      }
      function insert(parent, side, key) {
        const node = parent ? parent[side] : root;
        if (!node) {
          const created = make(key);
          if (!parent) root = created;
          else parent[side] = created;
          paint(1, "空位置，放入 " + key + "。", created.id);
          return;
        }
        if (key < node.v) {
          paint(3, key + " < " + node.v + "，进入左子树。", node.id);
          insert(node, "left", key);
        } else if (key > node.v) {
          paint(4, key + " > " + node.v + "，进入右子树。", node.id);
          insert(node, "right", key);
        } else {
          paint(6, key + " 已存在，AVL 也不重复插入。", node.id);
          return;
        }
        const balance = bfOf(node);
        paint(8, "回到 " + node.v + "，平衡因子 bf = " + balance + "。", node.id);
        if (balance > 1 && bfOf(node.left) >= 0) {
          paint(9, "LL：左孩子更高，对 " + node.v + " 右旋。", node.id);
          const n2 = rotateRight(node);
          if (!parent) root = n2;
          else parent[side] = n2;
          paint(10, "右旋完成，" + n2.v + " 成为这棵子树的根。", n2.id);
        } else if (balance < -1 && bfOf(node.right) <= 0) {
          paint(11, "RR：右孩子更高，对 " + node.v + " 左旋。", node.id);
          const n2 = rotateLeft(node);
          if (!parent) root = n2;
          else parent[side] = n2;
          paint(12, "左旋完成，" + n2.v + " 升上来。", n2.id);
        } else if (balance > 1) {
          paint(13, "LR：左孩子的右边更高，先左旋 " + node.left.v + "。", node.left.id);
          node.left = rotateLeft(node.left);
          paint(14, "再右旋 " + node.v + "。", node.id);
          const n2 = rotateRight(node);
          if (!parent) root = n2;
          else parent[side] = n2;
          paint(15, "LR 完成。", n2.id);
        } else if (balance < -1) {
          paint(16, "RL：右孩子的左边更高，先右旋 " + node.right.v + "。", node.right.id);
          node.right = rotateRight(node.right);
          paint(17, "再左旋 " + node.v + "。", node.id);
          const n2 = rotateLeft(node);
          if (!parent) root = n2;
          else parent[side] = n2;
          paint(18, "RL 完成。", n2.id);
        }
      }
      nums.forEach((key) => {
        insert(null, null, key);
        paint(19, "插入 " + key + " 之后。", null);
      });
      paint(19, "结果：每个结点的 |bf| 都不超过 1。", null);
      return { code, frames: F.frames };
    },
  });

  DS.add("树", {
    id: "huffman",
    name: "哈夫曼树",
    blurb: "每次把权值最小的两棵树合成一棵，新根的权是两者之和。左分支记 0，右分支记 1。",
    complexity: "用堆实现是 O(n log n)",
    hint: "一行权值，至少 2 个正整数。",
    sample: "5 9 12 13 16 45",
    run(text) {
      const weights = DS.parseNums(text, 10);
      if (weights.length < 2) throw new Error("至少给 2 个权值。");
      if (weights.some((w) => w <= 0)) throw new Error("权值请用正整数。");
      const code = [
        "def huffman(weights):",
        "    forest = [Node(w) for w in weights]",
        "    while len(forest) > 1:",
        "        forest.sort(key=lambda t: t.v)",
        "        a = forest.pop(0)",
        "        b = forest.pop(0)",
        "        parent = Node(a.v + b.v)",
        "        parent.left, parent.right = a, b",
        "        forest.append(parent)",
        "    return forest[0]",
      ];
      const F = DS.shotFactory();
      let forest = weights.map((w) => make(w));
      function snap(line, note, codes) {
        F.push(line, note, {
          type: "forest",
          trees: forest.map((t) => exportTree(t, {}, [], false)),
          codes: codes || null,
          side: {
            title: "当前各树权值",
            items: forest
              .map((t) => t.v)
              .sort((x, y) => x - y)
              .map((v) => ({ text: String(v), state: "" })),
          },
        });
      }
      function collect(node, path, acc) {
        if (!node.left && !node.right) {
          acc.push({ w: node.v, code: path || "0" });
          return;
        }
        if (node.left) collect(node.left, path + "0", acc);
        if (node.right) collect(node.right, path + "1", acc);
      }
      snap(1, "每个权值先单独成一棵树：" + weights.join(" ") + "。", null);
      while (forest.length > 1) {
        forest.sort((a, b) => a.v - b.v || (a.id < b.id ? -1 : 1));
        snap(3, "按权值从小到大排好，准备取最小的两棵。", null);
        const a = forest.shift();
        const b = forest.shift();
        const parent = make(a.v + b.v);
        parent.left = a;
        parent.right = b;
        forest.push(parent);
        snap(8, "合并 " + a.v + " 和 " + b.v + "，新根权值 " + parent.v + "。左边是较小的 " + a.v + "。", null);
      }
      const acc = [];
      collect(forest[0], "", acc);
      snap(9, "结果：编码 " + acc.map((c) => c.w + ":" + c.code).join("  ") + "。", acc);
      return { code, frames: F.frames };
    },
  });
})();
