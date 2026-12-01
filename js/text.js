/* 串匹配、查找和哈希。 */
(function () {
  function textAndPattern(text) {
    const lines = DS.linesOf(text);
    if (lines.length < 2) throw new Error("第一行是文本，第二行是模式串。");
    return { text: lines[0], pattern: lines[1] };
  }
  function listAndKey(text, what) {
    const lines = DS.linesOf(text);
    if (lines.length < 2) throw new Error("第一行是表里的数，第二行是要" + what + "的数。");
    return { nums: DS.parseNums(lines[0], 14), key: DS.parseNums(lines[1], 1)[0] };
  }

  DS.add("字符串", {
    id: "naive",
    name: "朴素模式匹配",
    blurb: "模式串对齐文本，从左往右比。有一位不同，模式串就整体右移一格。",
    complexity: "最坏 O((n−m+1)·m)",
    hint: "第一行文本，第二行模式串。不要加空格。",
    sample: "ABABDABACDABABCABAB\nABABCABAB",
    run(raw) {
      const { text, pattern } = textAndPattern(raw);
      const code = [
        "def naive(text, pattern):",
        "    n, m = len(text), len(pattern)",
        "    for i in range(n - m + 1):",
        "        j = 0",
        "        while j < m and text[i + j] == pattern[j]:",
        "            j += 1",
        "        if j == m:",
        "            return i",
        "    return -1",
      ];
      const F = DS.shotFactory();
      const n = text.length;
      const m = pattern.length;
      if (m === 0 || n === 0) throw new Error("文本和模式串都不能是空的。");
      function view(i, j, bad) {
        return {
          type: "align",
          offset: i,
          text: [...text].map((ch, idx) => ({
            ch,
            state: idx >= i && idx < i + j ? "ok" : idx === i + j && bad ? "bad" : "normal",
          })),
          pattern: [...pattern].map((ch, idx) => ({
            ch,
            state: idx < j ? "ok" : idx === j && bad ? "bad" : idx === j ? "active" : "normal",
          })),
        };
      }
      F.push(1, "文本长度 " + n + "，模式串长度 " + m + "。", view(0, 0, false));
      let found = -1;
      for (let i = 0; i <= n - m; i++) {
        let j = 0;
        F.push(3, "模式串对齐文本下标 " + i + "。", view(i, 0, false));
        while (j < m && text[i + j] === pattern[j]) {
          j += 1;
          F.push(4, "前 " + j + " 位相同。", view(i, j, false));
        }
        if (j === m) {
          found = i;
          F.push(7, "结果：在下标 " + i + " 匹配成功。", view(i, m, false));
          break;
        }
        F.push(4, "下标 " + (i + j) + " 处 " + text[i + j] + " 对不上 " + pattern[j] + "，模式串右移一格。", view(i, j, true));
      }
      if (found < 0) F.push(8, "结果：没有匹配，返回 -1。", view(0, 0, false));
      return { code, frames: F.frames };
    },
  });

  DS.add("字符串", {
    id: "kmp",
    name: "KMP",
    blurb: "先算模式串的 next：失配时不用回到开头，模式串只滑到已经对过的最长前后缀。",
    complexity: "时间 O(n + m)",
    hint: "第一行文本，第二行模式串。",
    sample: "ABABDABACDABABCABAB\nABABCABAB",
    run(raw) {
      const { text, pattern } = textAndPattern(raw);
      const code = [
        "def build_next(p):",
        "    nxt = [0] * len(p)",
        "    length = 0",
        "    i = 1",
        "    while i < len(p):",
        "        if p[i] == p[length]:",
        "            length += 1",
        "            nxt[i] = length",
        "            i += 1",
        "        elif length:",
        "            length = nxt[length - 1]",
        "        else:",
        "            nxt[i] = 0",
        "            i += 1",
        "def kmp(text, p):",
        "    nxt = build_next(p)",
        "    i = j = 0",
        "    while i < len(text):",
        "        if text[i] == p[j]:",
        "            i += 1",
        "            j += 1",
        "            if j == len(p):",
        "                return i - j",
        "        elif j:",
        "            j = nxt[j - 1]",
        "        else:",
        "            i += 1",
        "    return -1",
      ];
      const F = DS.shotFactory();
      const p = pattern;
      const nxt = Array(p.length).fill(0);
      function nextView(i, length, noteLine) {
        return {
          type: "align",
          offset: 0,
          text: [...p].map((ch, idx) => ({ ch, state: idx === i ? "active" : idx < length ? "ok" : "normal" })),
          pattern: nxt.map((v, idx) => ({ ch: String(v), state: idx === i ? "active" : "normal" })),
          rows: [],
        };
      }
      // 复用 align：上面一行当模式串字符，下面一行用 pattern 字段会重复。改成 rows 更清楚。
      function phase1(i, length) {
        return {
          type: "align",
          offset: 0,
          text: [...p].map((ch, idx) => ({
            ch,
            state: idx === i ? "compare" : idx === length ? "active" : "normal",
          })),
          pattern: [],
          rows: [{ name: "next", cells: nxt.map((v, idx) => ({ v, state: idx === i ? "active" : "normal" })) }],
        };
      }
      let length = 0;
      let i = 1;
      F.push(1, "next[0] 固定是 0。开始看模式串：" + p, phase1(0, 0));
      while (i < p.length) {
        F.push(5, "比较 p[" + i + "]=" + p[i] + " 和 p[" + length + "]=" + p[length] + "。", phase1(i, length));
        if (p[i] === p[length]) {
          length += 1;
          nxt[i] = length;
          F.push(7, "相同，next[" + i + "] = " + length + "。", phase1(i, length));
          i += 1;
        } else if (length) {
          length = nxt[length - 1];
          F.push(10, "不同，length 退到 next[" + (length) + " 的来源]，现在 length = " + length + "。", phase1(i, length));
        } else {
          nxt[i] = 0;
          F.push(12, "length 已经是 0，next[" + i + "] = 0。", phase1(i, 0));
          i += 1;
        }
      }
      F.push(15, "next = [" + nxt.join(", ") + "]。开始在文本里匹配。", phase1(p.length - 1, 0));
      let ti = 0;
      let j = 0;
      let found = -1;
      function matchView(stateJ) {
        return {
          type: "align",
          offset: ti - j,
          text: [...text].map((ch, idx) => ({
            ch,
            state: idx === ti ? "compare" : idx >= ti - j && idx < ti ? "ok" : "normal",
          })),
          pattern: [...p].map((ch, idx) => ({
            ch,
            state: idx === j ? stateJ || "active" : idx < j ? "ok" : "normal",
          })),
          rows: [{ name: "next", cells: nxt.map((v) => ({ v, state: "normal" })) }],
          side: { title: "指针", items: [{ text: "文本 i=" + ti, state: "active" }, { text: "模式 j=" + j, state: "" }] },
        };
      }
      while (ti < text.length && found < 0) {
        F.push(18, "比较 text[" + ti + "]=" + text[ti] + " 和 p[" + j + "]=" + p[j] + "。", matchView("compare"));
        if (text[ti] === p[j]) {
          ti += 1;
          j += 1;
          F.push(20, "相同，两个指针都前进。已经对上 " + j + " 位。", matchView("ok"));
          if (j === p.length) {
            found = ti - j;
            F.push(22, "结果：在下标 " + found + " 匹配成功。", matchView("ok"));
          }
        } else if (j) {
          const nj = nxt[j - 1];
          F.push(24, "失配。j 从 " + j + " 跳到 next[" + (j - 1) + "] = " + nj + "，文本指针不动。", matchView("bad"));
          j = nj;
        } else {
          ti += 1;
          F.push(26, "模式串已经退到 0，文本指针前进。", matchView("bad"));
        }
      }
      if (found < 0) F.push(27, "结果：没有匹配，返回 -1。", matchView(""));
      return { code, frames: F.frames };
    },
  });

  DS.add("查找与哈希", {
    id: "seq",
    name: "顺序查找（乱序）",
    blurb: "从头看到尾，相等就停。没有利用数据的大小关系。",
    complexity: "时间 O(n)",
    hint: "第一行是表，第二行是要找的关键字。",
    sample: "64 34 25 12 22 11 90\n22",
    run(text) {
      const { nums, key } = listAndKey(text, "查找");
      const code = [
        "def sequential_search(a, key):",
        "    for i, x in enumerate(a):",
        "        if x == key:",
        "            return i",
        "    return -1",
      ];
      const F = DS.shotFactory();
      let found = -1;
      for (let i = 0; i < nums.length; i++) {
        const st = DS.blank(nums.length, "dim");
        for (let k = 0; k <= i; k++) st[k] = "normal";
        st[i] = "compare";
        F.push(2, "看下标 " + i + "：" + nums[i] + " 和 " + key + " 比。", DS.numsView(nums, st, [{ name: "i", index: i }]));
        if (nums[i] === key) {
          st[i] = "ok";
          found = i;
          F.push(3, "结果：在下标 " + i + " 找到 " + key + "。", DS.numsView(nums, st, [{ name: "i", index: i }]));
          break;
        }
      }
      if (found < 0) {
        F.push(4, "结果：扫完了也没有 " + key + "，返回 -1。", DS.numsView(nums, DS.blank(nums.length, "dim"), []));
      }
      return { code, frames: F.frames };
    },
  });

  DS.add("查找与哈希", {
    id: "seq-sorted",
    name: "顺序查找（有序）",
    blurb: "表是从小到大排好的。一旦当前元素已经大于关键字，后面不用再看。",
    complexity: "平均仍是 O(n)，查找失败可以提前停",
    hint: "第一行必须从小到大。第二行是关键字。",
    sample: "11 12 22 25 34 64 90\n30",
    run(text) {
      const { nums, key } = listAndKey(text, "查找");
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] < nums[i - 1]) throw new Error("有序表请从小到大写。");
      }
      const code = [
        "def ordered_search(a, key):",
        "    for i, x in enumerate(a):",
        "        if x == key:",
        "            return i",
        "        if x > key:",
        "            return -1",
        "    return -1",
      ];
      const F = DS.shotFactory();
      let done = false;
      for (let i = 0; i < nums.length; i++) {
        const st = nums.map((_, idx) => (idx === i ? "compare" : idx < i ? "dim" : "normal"));
        F.push(2, "a[" + i + "] = " + nums[i] + "，关键字是 " + key + "。", DS.numsView(nums, st, [{ name: "i", index: i }]));
        if (nums[i] === key) {
          st[i] = "ok";
          F.push(3, "结果：在下标 " + i + " 找到。", DS.numsView(nums, st, []));
          done = true;
          break;
        }
        if (nums[i] > key) {
          st[i] = "bad";
          F.push(5, nums[i] + " 已经大于 " + key + "，后面只会更大。结果：没找到。", DS.numsView(nums, st, []));
          done = true;
          break;
        }
      }
      if (!done) F.push(6, "结果：表结束了也没有，返回 -1。", DS.numsView(nums, DS.blank(nums.length), []));
      return { code, frames: F.frames };
    },
  });

  DS.add("查找与哈希", {
    id: "binary",
    name: "折半查找",
    blurb: "每次拿中间元素和关键字比，把区间切掉一半。表必须有序。",
    complexity: "时间 O(log n)",
    hint: "第一行从小到大，第二行是关键字。",
    sample: "11 12 22 25 34 64 90\n25",
    run(text) {
      const { nums, key } = listAndKey(text, "查找");
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] < nums[i - 1]) throw new Error("折半查找要求从小到大。");
      }
      const code = [
        "def binary_search(a, key):",
        "    lo, hi = 0, len(a) - 1",
        "    while lo <= hi:",
        "        mid = (lo + hi) // 2",
        "        if a[mid] == key:",
        "            return mid",
        "        if a[mid] < key:",
        "            lo = mid + 1",
        "        else:",
        "            hi = mid - 1",
        "    return -1",
      ];
      const F = DS.shotFactory();
      let lo = 0;
      let hi = nums.length - 1;
      let found = -1;
      F.push(1, "区间是整个表，lo = 0，hi = " + hi + "。", DS.numsView(nums, nums.map((_, i) => (i >= lo && i <= hi ? "range" : "dim")), [
        { name: "lo", index: lo },
        { name: "hi", index: hi },
      ]));
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const st = nums.map((_, i) => (i === mid ? "compare" : i >= lo && i <= hi ? "range" : "dim"));
        F.push(3, "mid = " + mid + "，a[mid] = " + nums[mid] + "。", DS.numsView(nums, st, [{ name: "mid", index: mid }]));
        if (nums[mid] === key) {
          st[mid] = "ok";
          found = mid;
          F.push(5, "结果：在下标 " + mid + " 找到 " + key + "。", DS.numsView(nums, st, [{ name: "mid", index: mid }]));
          break;
        }
        if (nums[mid] < key) {
          lo = mid + 1;
          F.push(7, nums[mid] + " < " + key + "，去右半边，lo = " + lo + "。", DS.numsView(nums, nums.map((_, i) => (i >= lo && i <= hi ? "range" : "dim")), lo <= hi ? [{ name: "lo", index: lo }, { name: "hi", index: hi }] : []));
        } else {
          hi = mid - 1;
          F.push(9, nums[mid] + " > " + key + "，去左半边，hi = " + hi + "。", DS.numsView(nums, nums.map((_, i) => (i >= lo && i <= hi ? "range" : "dim")), lo <= hi ? [{ name: "lo", index: Math.max(lo, 0) }, { name: "hi", index: hi }] : []));
        }
      }
      if (found < 0) F.push(10, "结果：区间空了，没有 " + key + "。", DS.numsView(nums, DS.blank(nums.length, "dim"), []));
      return { code, frames: F.frames };
    },
  });

  function hashSampleParse(text) {
    const lines = DS.linesOf(text);
    let m = null;
    const rest = [];
    lines.forEach((line) => {
      const mm = line.match(/^m\s*=\s*(\d+)$/i);
      if (mm) m = Number(mm[1]);
      else rest.push(line);
    });
    if (!rest.length) throw new Error("请写要插入的关键字。");
    const nums = DS.parseNums(rest[0], 12);
    const find = rest[1] ? DS.parseNums(rest[1], 1)[0] : null;
    if (!m) {
      m = 7;
    }
    if (m < 2 || m > 17) throw new Error("表长请设在 2 到 17。");
    return { m, nums, find };
  }

  DS.add("查找与哈希", {
    id: "hash-chain",
    name: "哈希表（拉链法）",
    blurb: "关键字模表长，落到同一个槽里的用一条链表串起来。",
    complexity: "平均查找接近 O(1)",
    hint: "可写 m=7。下一行是插入序列，再下一行可选一个要查找的数。",
    sample: "m=7\n23 14 9 6 30 12\n9",
    run(text) {
      const { m, nums, find } = hashSampleParse(text);
      const code = [
        "def insert(table, key):",
        "    slot = key % m",
        "    table[slot].append(key)",
        "def search(table, key):",
        "    slot = key % m",
        "    for x in table[slot]:",
        "        if x == key:",
        "            return True",
        "    return False",
      ];
      const F = DS.shotFactory();
      const slots = Array.from({ length: m }, () => ({ state: "", chain: [] }));
      function view(title, active) {
        return {
          type: "hash",
          title,
          slots: slots.map((s, i) => ({
            state: i === active ? "on" : "",
            chain: s.chain.map((it) => ({ ...it })),
          })),
        };
      }
      nums.forEach((key) => {
        const slot = ((key % m) + m) % m;
        F.push(1, key + " % " + m + " = " + slot + "，放到 " + slot + " 号链的末尾。", view("插入 " + key, slot));
        slots[slot].chain.push({ v: key, state: "ok" });
        F.push(2, "链上现在是 " + slots[slot].chain.map((x) => x.v).join(" → ") + "。", view("槽 " + slot, slot));
        slots[slot].chain.forEach((it) => {
          it.state = "";
        });
      });
      if (find !== null) {
        const slot = ((find % m) + m) % m;
        F.push(5, "查找 " + find + "，先算 " + find + " % " + m + " = " + slot + "。", view("查找", slot));
        let hit = false;
        slots[slot].chain.forEach((it) => {
          it.state = "compare";
          F.push(6, "顺着链看到 " + it.v + "。", view("槽 " + slot, slot));
          if (it.v === find) {
            it.state = "ok";
            hit = true;
          } else it.state = "dim";
        });
        F.push(hit ? 7 : 8, hit ? "结果：在槽 " + slot + " 找到 " + find + "。" : "结果：这条链上没有 " + find + "。", view("查找结果", slot));
      } else {
        F.push(2, "结果：全部插入完成。", view("哈希表", -1));
      }
      return { code, frames: F.frames };
    },
  });

  DS.add("查找与哈希", {
    id: "hash-open",
    name: "哈希表（开放定址）",
    blurb: "冲突了就顺着下一个槽探测。这里用线性探测：位置 +1，走到末尾再绕回 0。",
    complexity: "平均查找接近 O(1)，表装太满会变慢",
    hint: "可写 m=7。下一行是插入序列，再下一行可选查找。",
    sample: "m=7\n23 14 9 6 30 12\n9",
    run(text) {
      const { m, nums, find } = hashSampleParse(text);
      if (nums.length >= m) throw new Error("开放定址要留空位，关键字个数要小于表长。");
      const code = [
        "def probe(key):",
        "    slot = key % m",
        "    while table[slot] not in (None, key):",
        "        slot = (slot + 1) % m",
        "    return slot",
        "def insert(key):",
        "    table[probe(key)] = key",
      ];
      const F = DS.shotFactory();
      const table = Array(m).fill(null);
      function view(active, title) {
        return {
          type: "hash",
          title,
          slots: table.map((v, i) => ({
            state: i === active ? "on" : "",
            chain: v === null ? [] : [{ v, state: i === active ? "active" : "" }],
          })),
        };
      }
      function place(key, forSearch) {
        let slot = ((key % m) + m) % m;
        const start = slot;
        for (let step = 0; step < m; step++) {
          const cur = table[slot];
          F.push(2, key + " 探测槽 " + slot + (cur === null ? "，是空的。" : "，里面是 " + cur + "。"), view(slot, forSearch ? "查找 " + key : "插入 " + key));
          if (cur === null) return { slot, found: false };
          if (cur === key) return { slot, found: true };
          slot = (slot + 1) % m;
          if (slot === start) break;
        }
        return { slot: -1, found: false };
      }
      nums.forEach((key) => {
        const pos = place(key, false);
        if (pos.found) {
          F.push(6, key + " 已经在槽 " + pos.slot + "，不重复放。", view(pos.slot, "已存在"));
        } else if (pos.slot >= 0) {
          table[pos.slot] = key;
          F.push(6, "把 " + key + " 放进槽 " + pos.slot + "。", view(pos.slot, "放入"));
        }
      });
      if (find !== null) {
        const pos = place(find, true);
        F.push(6, pos.found ? "结果：在槽 " + pos.slot + " 找到 " + find + "。" : "结果：探测一圈也没有 " + find + "。", view(pos.slot, "结果"));
      } else {
        F.push(6, "结果：插入完成。", view(-1, "开放定址"));
      }
      return { code, frames: F.frames };
    },
  });
})();
