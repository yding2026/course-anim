/* 顺序表、单链表、栈、循环队列、括号和表达式。 */
(function () {
  function opLine(lines) {
    return lines.length >= 2 ? lines[1] : "";
  }

  DS.add("线性结构", {
    id: "array-list",
    name: "顺序表插入删除",
    blurb: "元素在数组里挨着放。插入和删除都要移动一片元素，腾位置或补空洞。",
    complexity: "插入、删除最坏 O(n)",
    hint: "第一行是初始数据。第二行写 insert 下标 值，或 delete 下标。下标从 0 开始。只写一行时，会从空表依次尾插。",
    sample: "10 20 30 40\ninsert 1 25",
    run(text) {
      const lines = DS.linesOf(text);
      if (!lines.length) throw new Error("请输入初始数据。");
      const op = opLine(lines);
      const codeInsert = [
        "def insert(a, i, x):",
        "    if i < 0 or i > len(a):",
        "        raise IndexError",
        "    a.append(None)",
        "    j = len(a) - 1",
        "    while j > i:",
        "        a[j] = a[j - 1]",
        "        j -= 1",
        "    a[i] = x",
      ];
      const codeDelete = [
        "def delete(a, i):",
        "    if i < 0 or i >= len(a):",
        "        raise IndexError",
        "    j = i",
        "    while j < len(a) - 1:",
        "        a[j] = a[j + 1]",
        "        j += 1",
        "    a.pop()",
      ];
      const codeAppend = [
        "def append(a, x):",
        "    a.append(x)",
      ];
      const F = DS.shotFactory();
      if (!op) {
        const nums = DS.parseNums(lines[0], 12);
        const a = [];
        F.push(0, "从空的顺序表开始。", DS.boxesView(a, [], [], "顺序表"));
        nums.forEach((x) => {
          a.push(x);
          const st = DS.blank(a.length);
          st[a.length - 1] = "ok";
          F.push(1, "尾插 " + x + "，直接放到最后一个空位，不用搬家。", DS.boxesView(a, st, [{ name: "新", index: a.length - 1 }], "顺序表"));
        });
        F.push(1, "结果：" + a.join(" "), DS.boxesView(a, DS.blank(a.length, "sorted"), [], "顺序表"));
        return { code: codeAppend, frames: F.frames };
      }
      const a = DS.parseNums(lines[0], 12);
      F.push(0, "初始顺序表：" + a.join(" ") + "。", DS.boxesView(a, DS.blank(a.length), [], "顺序表"));
      if (/^insert\b/i.test(op)) {
        const parts = op.split(/\s+/);
        if (parts.length < 3) throw new Error("插入写成：insert 下标 值");
        const i = Number(parts[1]);
        const x = Number(parts[2]);
        if (!Number.isInteger(i) || !Number.isFinite(x)) throw new Error("下标和值都要是整数。");
        if (i < 0 || i > a.length) throw new Error("下标要在 0 到 " + a.length + " 之间。");
        F.push(1, "检查下标 " + i + " 合法。", DS.boxesView(a, DS.blank(a.length), [], "顺序表"));
        a.push(null);
        F.push(3, "表长加 1，末尾先空出来。", DS.boxesView(a, a.map((v, idx) => (v === null ? "active" : "normal")), [], "顺序表"));
        let j = a.length - 1;
        F.push(4, "j 从末尾 " + j + " 开始，把插入点右边的元素逐个右移。", DS.boxesView(a, DS.blank(a.length), [{ name: "j", index: j }], "顺序表"));
        while (j > i) {
          a[j] = a[j - 1];
          const st = DS.blank(a.length);
          st[j] = "swap";
          st[j - 1] = "compare";
          F.push(6, "a[" + j + "] = a[" + (j - 1) + "]，" + a[j] + " 向右挪一格。", DS.boxesView(a, st, [{ name: "j", index: j }], "顺序表"));
          j -= 1;
        }
        a[i] = x;
        const st = DS.blank(a.length, "normal");
        st[i] = "ok";
        F.push(8, "空位留在下标 " + i + "，放入 " + x + "。结果：" + a.join(" "), DS.boxesView(a, st, [{ name: "i", index: i }], "顺序表"));
        return { code: codeInsert, frames: F.frames };
      }
      if (/^delete\b/i.test(op)) {
        const parts = op.split(/\s+/);
        const i = Number(parts[1]);
        if (!Number.isInteger(i)) throw new Error("删除写成：delete 下标");
        if (i < 0 || i >= a.length) throw new Error("下标要在 0 到 " + (a.length - 1) + " 之间。");
        const removed = a[i];
        F.push(1, "要删除下标 " + i + " 的 " + removed + "。", DS.boxesView(a, a.map((_, idx) => (idx === i ? "bad" : "normal")), [{ name: "i", index: i }], "顺序表"));
        let j = i;
        while (j < a.length - 1) {
          a[j] = a[j + 1];
          const st = DS.blank(a.length);
          st[j] = "swap";
          F.push(4, "a[" + j + "] = a[" + (j + 1) + "]，左边的空洞用右边的数补上。", DS.boxesView(a, st, [{ name: "j", index: j }], "顺序表"));
          j += 1;
        }
        a.pop();
        F.push(6, "表长减 1。结果：" + (a.join(" ") || "空表") + "，删掉的是 " + removed + "。", DS.boxesView(a, DS.blank(a.length, "ok"), [], "顺序表"));
        return { code: codeDelete, frames: F.frames };
      }
      throw new Error("第二行写成 insert 下标 值，或 delete 下标。");
    },
  });

  DS.add("线性结构", {
    id: "linked-list",
    name: "单链表（带头结点）",
    blurb: "头结点不存数据。插入时先找到前驱，再改两个 next：新结点指向后继，前驱指向新结点。",
    complexity: "定位 O(n)，改指针 O(1)",
    hint: "第一行是初始数据。第二行写 insert 下标 值，或 delete 下标。下标从 0 开始，指的是数据结点。",
    sample: "10 20 30 40\ninsert 2 25",
    run(text) {
      const lines = DS.linesOf(text);
      if (!lines.length) throw new Error("请输入初始数据。");
      const nums = DS.parseNums(lines[0], 10);
      const op = opLine(lines);
      let sid = 1;
      const head = { id: "h", v: null, next: null };
      const nodes = [head];
      function fresh(v) {
        const n = { id: "s" + sid++, v, next: null };
        nodes.push(n);
        return n;
      }
      nums.forEach((v) => {
        let p = head;
        while (p.next) p = p.next;
        p.next = fresh(v);
      });
      function view(hi, ptrs) {
        // next 只存编号。若直接放结点对象，复制帧时会把整条链嵌套进去，画面就断了。
        return {
          type: "list",
          nodes: nodes.map((n) => ({ id: n.id, v: n.v, next: n.next ? n.next.id : null })),
          head: "h",
          hi: hi || {},
          ptrs: ptrs || [],
        };
      }
      const F = DS.shotFactory();
      const codeInsert = [
        "def insert(head, i, x):",
        "    p = head",
        "    j = 0",
        "    while p is not None and j < i:",
        "        p = p.next",
        "        j += 1",
        "    if p is None:",
        "        raise IndexError",
        "    s = Node(x)",
        "    s.next = p.next",
        "    p.next = s",
      ];
      const codeDelete = [
        "def delete(head, i):",
        "    p = head",
        "    j = 0",
        "    while p.next is not None and j < i:",
        "        p = p.next",
        "        j += 1",
        "    if p.next is None:",
        "        raise IndexError",
        "    p.next = p.next.next",
      ];
      F.push(0, "带头结点的单链表。头结点后面依次是 " + nums.join(" → ") + "。", view({}, [{ name: "head", id: "h" }]));
      if (!op) {
        F.push(0, "没有写第二行操作，这就是建好的链表。", view({}, [{ name: "head", id: "h" }]));
        return { code: codeInsert, frames: F.frames };
      }
      if (/^insert\b/i.test(op)) {
        const parts = op.split(/\s+/);
        if (parts.length < 3) throw new Error("插入写成：insert 下标 值");
        const i = Number(parts[1]);
        const x = Number(parts[2]);
        if (!Number.isInteger(i) || i < 0) throw new Error("下标要是非负整数。");
        if (i > nums.length) throw new Error("下标最大是 " + nums.length + "，表示插在末尾。");
        let p = head;
        let j = 0;
        F.push(1, "p 从头结点出发，要向后走 " + i + " 步，停在插入位置的前驱上。", view({ h: "active" }, [{ name: "p", id: "h" }]));
        while (p && j < i) {
          F.push(3, "j = " + j + "，还没走到，p 顺着 next 往后。", view({ [p.id]: "compare" }, [{ name: "p", id: p.id }]));
          p = p.next;
          j += 1;
          F.push(4, p ? "p 现在停在 " + p.v + "，j = " + j + "。" : "p 变成空，链表不够长。", view(p ? { [p.id]: "active" } : {}, [{ name: "p", id: p ? p.id : null }]));
        }
        if (!p) throw new Error("下标超出链表长度。");
        const s = fresh(x);
        F.push(8, "新建结点 s，值是 " + x + "。它还没接进链表。", view({ [s.id]: "ok", [p.id]: "active" }, [
          { name: "s", id: s.id },
          { name: "p", id: p.id },
        ]));
        s.next = p.next;
        F.push(9, "s.next 先指向 p 原来的后继，避免后面那段链表丢失。", view({ [s.id]: "ok" }, [
          { name: "s", id: s.id },
          { name: "p", id: p.id },
        ]));
        p.next = s;
        F.push(10, "p.next 改指向 s。结果：下标 " + i + " 插入了 " + x + "。", view({ [s.id]: "ok" }, [
          { name: "s", id: s.id },
          { name: "p", id: p.id },
        ]));
        return { code: codeInsert, frames: F.frames };
      }
      if (/^delete\b/i.test(op)) {
        const i = Number(op.split(/\s+/)[1]);
        if (!Number.isInteger(i) || i < 0) throw new Error("删除写成：delete 下标");
        if (i >= nums.length) throw new Error("下标要在 0 到 " + (nums.length - 1) + " 之间。");
        let p = head;
        let j = 0;
        F.push(1, "删除下标 " + i + " 的数据结点，p 要停在它的前驱。", view({ h: "active" }, [{ name: "p", id: "h" }]));
        while (p.next && j < i) {
          F.push(3, "j = " + j + "，p 继续往后。", view({ [p.id]: "compare" }, [{ name: "p", id: p.id }]));
          p = p.next;
          j += 1;
        }
        if (!p.next) throw new Error("下标超出链表长度。");
        const victim = p.next;
        F.push(6, "要摘掉的是 " + victim.v + "。让 p.next 直接指向它的后继。", view({ [victim.id]: "bad", [p.id]: "active" }, [
          { name: "p", id: p.id },
          { name: "删", id: victim.id },
        ]));
        p.next = victim.next;
        const pos = nodes.findIndex((n) => n.id === victim.id);
        if (pos >= 0) nodes.splice(pos, 1);
        F.push(6, "结果：已删除 " + victim.v + "。", view({ [p.id]: "ok" }, [{ name: "p", id: p.id }]));
        return { code: codeDelete, frames: F.frames };
      }
      throw new Error("第二行写成 insert 下标 值，或 delete 下标。");
    },
  });

  DS.add("线性结构", {
    id: "stack",
    name: "顺序栈",
    blurb: "后进先出。入栈放到栈顶，出栈拿走栈顶。这里用数组的末尾当栈顶。",
    complexity: "入栈、出栈 O(1)",
    hint: "每行一个操作：push 值，或 pop。也可以写 入栈、出栈。",
    sample: "push 3\npush 8\npush 1\npop\npush 5",
    run(text) {
      const lines = DS.linesOf(text).map((s) => s.replace(/^入栈/, "push").replace(/^出栈/, "pop"));
      if (!lines.length) throw new Error("请写几行 push 或 pop。");
      const code = [
        "def push(stack, x):",
        "    stack.append(x)",
        "def pop(stack):",
        "    if not stack:",
        "        raise IndexError",
        "    return stack.pop()",
      ];
      const F = DS.shotFactory();
      const st = [];
      function view(stateTop, noteLine) {
        return {
          type: "stack",
          title: "栈顶在上方",
          items: st.map((v, i) => ({ v, state: i === st.length - 1 ? stateTop : "" })),
        };
      }
      F.push(0, "空栈。", view("", 0));
      lines.forEach((line) => {
        const parts = line.split(/\s+/);
        if (/^push$/i.test(parts[0])) {
          const x = Number(parts[1]);
          if (!Number.isFinite(x)) throw new Error("push 后面要跟一个数。");
          st.push(x);
          F.push(1, "入栈 " + x + "。栈：" + st.join(" "), view("ok", 1));
        } else if (/^pop$/i.test(parts[0])) {
          if (!st.length) {
            F.push(4, "栈是空的，不能出栈。", view("bad", 4));
          } else {
            const x = st.pop();
            F.push(5, "出栈 " + x + "。栈：" + (st.join(" ") || "空"), view("active", 5));
          }
        } else {
          throw new Error("无法识别的操作：" + line);
        }
      });
      F.push(5, "结果：栈内（左为栈底）" + (st.join(" ") || "空"), view("", 5));
      return { code, frames: F.frames };
    },
  });

  DS.add("线性结构", {
    id: "queue",
    name: "循环队列",
    blurb: "数组当成一个环。队尾插入，队头删除。故意空出一个格子，用来区分队空和队满。",
    complexity: "入队、出队 O(1)",
    hint: "每行 en 值 或 de。容量固定是 6，能放 5 个元素。",
    sample: "en 3\nen 8\nen 1\nde\nen 5\nen 9\nen 7\nde",
    run(text) {
      const lines = DS.linesOf(text).map((s) => s.replace(/^入队/, "en").replace(/^出队/, "de"));
      if (!lines.length) throw new Error("请写几行 en 或 de。");
      const code = [
        "MAX = 6",
        "q = [None] * MAX",
        "front = rear = 0",
        "def enqueue(x):",
        "    if (rear + 1) % MAX == front:",
        "        raise OverflowError",
        "    q[rear] = x",
        "    rear = (rear + 1) % MAX",
        "def dequeue():",
        "    if front == rear:",
        "        raise IndexError",
        "    x = q[front]",
        "    q[front] = None",
        "    front = (front + 1) % MAX",
        "    return x",
      ];
      const MAX = 6;
      const q = Array(MAX).fill(null);
      let front = 0;
      let rear = 0;
      const F = DS.shotFactory();
      function view(states) {
        const st = states || DS.blank(MAX);
        return DS.boxesView(q.map((v) => (v === null ? "空" : v)), st, [
          { name: "front", index: front },
          { name: "rear", index: rear },
        ], "容量 " + MAX + "，front=" + front + "，rear=" + rear);
      }
      F.push(2, "front 和 rear 都是 0，队列为空。", view());
      lines.forEach((line) => {
        const parts = line.split(/\s+/);
        if (/^en$/i.test(parts[0])) {
          const x = Number(parts[1]);
          if (!Number.isFinite(x)) throw new Error("en 后面要跟一个数。");
          if ((rear + 1) % MAX === front) {
            F.push(4, " (rear+1)%MAX == front，队满，" + x + " 放不进去。", view(q.map((_, i) => (i === rear ? "bad" : "normal"))));
            return;
          }
          q[rear] = x;
          const at = rear;
          F.push(6, "q[" + at + "] = " + x + "。", view(q.map((_, i) => (i === at ? "ok" : "normal"))));
          rear = (rear + 1) % MAX;
          F.push(7, "rear 前进到 " + rear + "。", view());
        } else if (/^de$/i.test(parts[0])) {
          if (front === rear) {
            F.push(10, "front == rear，队空，没有元素可出。", view());
            return;
          }
          const x = q[front];
          const at = front;
          q[front] = null;
          F.push(12, "取出 q[" + at + "] = " + x + "，这个格子清空。", view(q.map((_, i) => (i === at ? "swap" : "normal"))));
          front = (front + 1) % MAX;
          F.push(13, "front 前进到 " + front + "。出队的是 " + x + "。", view());
        } else {
          throw new Error("无法识别的操作：" + line);
        }
      });
      const left = [];
      for (let i = front; i !== rear; i = (i + 1) % MAX) left.push(q[i]);
      F.push(14, "结果：从队头到队尾 " + (left.join(" ") || "空"), view(DS.blank(MAX, "ok")));
      return { code, frames: F.frames };
    },
  });

  DS.add("线性结构", {
    id: "brackets",
    name: "括号匹配",
    blurb: "左括号入栈。遇到右括号，就看栈顶是不是它要的那一半。最后栈必须空。",
    complexity: "时间 O(n)",
    hint: "一行字符串，里面可以有 ()[]{}。",
    sample: "{[()]}",
    run(text) {
      const s = String(text).trim();
      if (!s) throw new Error("请输入一串括号。");
      const code = [
        "pairs = {')': '(', ']': '[', '}': '{'}",
        "def match(s):",
        "    stack = []",
        "    for ch in s:",
        "        if ch in '([{':",
        "            stack.append(ch)",
        "        elif ch in ')]}':",
        "            if not stack or stack[-1] != pairs[ch]:",
        "                return False",
        "            stack.pop()",
        "    return not stack",
      ];
      const pairs = { ")": "(", "]": "[", "}": "{" };
      const F = DS.shotFactory();
      const stack = [];
      let ok = true;
      const chars = [...s];
      let stopped = false;
      function view(i, state) {
        return {
          type: "boxes",
          title: "正在看下标 " + i,
          cells: chars.map((ch, idx) => ({ v: ch, state: idx === i ? state : idx < i ? "dim" : "normal" })),
          pointers: [{ name: "i", index: i }],
          side: { title: "栈顶在下方最后一项", items: stack.map((ch, idx) => ({ text: ch, state: idx === stack.length - 1 ? "active" : "" })) },
        };
      }
      for (let i = 0; i < chars.length && ok; i++) {
        const ch = chars[i];
        if ("([{".includes(ch)) {
          stack.push(ch);
          F.push(5, "左括号 " + ch + " 入栈。", view(i, "ok"));
        } else if (")]}".includes(ch)) {
          const want = pairs[ch];
          if (!stack.length || stack[stack.length - 1] !== want) {
            ok = false;
            stopped = true;
            F.push(8, "右括号 " + ch + " 对不上栈顶 " + (stack[stack.length - 1] || "空") + "。结果：不匹配。", view(i, "bad"));
          } else {
            stack.pop();
            F.push(9, ch + " 和栈顶的 " + want + " 抵消，弹栈。", view(i, "compare"));
          }
        } else {
          F.push(3, ch + " 不是括号，跳过。", view(i, "dim"));
        }
      }
      if (ok && !stopped) {
        ok = stack.length === 0;
        F.push(10, ok ? "结果：匹配，栈也空了。" : "结果：还有左括号没被关掉：" + stack.join(" ") + "。", {
          type: "stack",
          title: "最后的栈",
          items: stack.map((v) => ({ v, state: ok ? "ok" : "bad" })),
        });
      }
      return { code, frames: F.frames };
    },
  });

  DS.add("线性结构", {
    id: "expr",
    name: "表达式求值",
    blurb: "两个栈：操作数一个，运算符一个。乘除比加减急，右括号会把栈算到最近的左括号。",
    complexity: "时间 O(n)",
    hint: "只支持非负整数和 + - * / ( )。除法是整除。",
    sample: "(3+4)*5-6",
    run(text) {
      const raw = String(text).replace(/\s+/g, "");
      if (!raw) throw new Error("请输入表达式，例如 (3+4)*5-6");
      if (!/^[\d+\-*/()]+$/.test(raw)) throw new Error("只支持数字、+ - * / 和括号。");
      const code = [
        "def apply(nums, ops):",
        "    op = ops.pop()",
        "    b, a = nums.pop(), nums.pop()",
        "    nums.append(calc(a, op, b))",
        "def eval_expr(s):",
        "    nums, ops = [], []",
        "    for token in tokens(s):",
        "        if token 是数字:",
        "            nums.append(token)",
        "        elif token == '(':",
        "            ops.append(token)",
        "        elif token == ')':",
        "            while ops[-1] != '(':",
        "                apply(nums, ops)",
        "            ops.pop()",
        "        else:",
        "            while 栈顶运算符更急或同样急:",
        "                apply(nums, ops)",
        "            ops.append(token)",
        "    while ops:",
        "        apply(nums, ops)",
      ];
      const tokens = raw.match(/\d+|[+\-*/()]/g) || [];
      const prec = { "+": 1, "-": 1, "*": 2, "/": 2 };
      const nums = [];
      const ops = [];
      const F = DS.shotFactory();
      function view(active) {
        return {
          type: "expr",
          tokens: tokens.map((ch, i) => ({ ch, state: i === active ? "active" : i < active ? "dim" : "normal" })),
          nums: nums.slice(),
          ops: ops.slice(),
        };
      }
      function calc(a, op, b) {
        if (op === "+") return a + b;
        if (op === "-") return a - b;
        if (op === "*") return a * b;
        if (b === 0) throw new Error("除数是 0。");
        return Math.trunc(a / b);
      }
      function apply() {
        const op = ops.pop();
        const b = nums.pop();
        const a = nums.pop();
        if (a === undefined || b === undefined || op === "(") throw new Error("表达式不完整。");
        const v = calc(a, op, b);
        nums.push(v);
        F.push(3, "计算 " + a + " " + op + " " + b + " = " + v + "，结果压回操作数栈。", view(-1));
      }
      tokens.forEach((tk, i) => {
        if (/^\d+$/.test(tk)) {
          nums.push(Number(tk));
          F.push(8, "数字 " + tk + " 压入操作数栈。", view(i));
        } else if (tk === "(") {
          ops.push(tk);
          F.push(10, "左括号入运算符栈，先挡住外面的运算。", view(i));
        } else if (tk === ")") {
          F.push(12, "右括号：把括号里的运算做完。", view(i));
          while (ops.length && ops[ops.length - 1] !== "(") apply();
          if (!ops.length || ops[ops.length - 1] !== "(") throw new Error("括号不匹配。");
          ops.pop();
          F.push(14, "弹出对应的左括号。", view(i));
        } else {
          while (ops.length && prec[ops[ops.length - 1]] >= prec[tk]) {
            F.push(16, "栈顶 " + ops[ops.length - 1] + " 不比 " + tk + " 松，先算栈顶。", view(i));
            apply();
          }
          ops.push(tk);
          F.push(17, "运算符 " + tk + " 入栈。", view(i));
        }
      });
      while (ops.length) {
        F.push(19, "表达式读完了，把运算符栈清空。", view(tokens.length));
        apply();
      }
      if (nums.length !== 1) throw new Error("表达式不完整。");
      F.push(19, "结果：" + nums[0], view(tokens.length));
      return { code, frames: F.frames };
    },
  });
})();
