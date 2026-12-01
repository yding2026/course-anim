/* 九种排序。每一拍都对应 code 数组里的一行（从 0 开始数）。 */
(function () {
  const sample = "64 34 25 12 22 11 90";
  const hint = "输入一串整数，空格、逗号或换行都可以。建议 6 到 10 个。";

  function finish(F, a, code) {
    const m = DS.blank(a.length, "sorted");
    F.push(code.length - 1, "结果：" + a.join(" "), DS.numsView(a, m, []));
    return { code, frames: F.frames };
  }

  DS.add("排序", {
    id: "bubble",
    name: "冒泡排序",
    blurb: "相邻两项比较，逆序就交换。每一轮把当前最大值送到这一轮的末尾。",
    complexity: "时间 O(n²)，稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def bubble_sort(a):",
        "    n = len(a)",
        "    for i in range(n - 1):",
        "        swapped = False",
        "        for j in range(n - 1 - i):",
        "            if a[j] > a[j + 1]:",
        "                a[j], a[j + 1] = a[j + 1], a[j]",
        "                swapped = True",
        "        if not swapped:",
        "            break",
      ];
      const F = DS.shotFactory();
      const n = a.length;
      F.push(1, "n = " + n + "，准备从左往右比较相邻元素。", DS.numsView(a, DS.blank(n), []));
      let stopped = false;
      for (let i = 0; i < n - 1 && !stopped; i++) {
        const base = () => a.map((_, idx) => (idx >= n - i ? "sorted" : "normal"));
        F.push(2, "第 " + (i + 1) + " 轮开始。这一轮比较到下标 " + (n - 2 - i) + "。", DS.numsView(a, base(), [{ name: "i", index: i }]));
        F.push(3, "swapped = False，如果这一轮一次交换都没有，就可以提前结束。", DS.numsView(a, base(), []));
        let swapped = false;
        for (let j = 0; j < n - 1 - i; j++) {
          const m = base();
          m[j] = "compare";
          m[j + 1] = "compare";
          const left = a[j];
          const right = a[j + 1];
          F.push(
            5,
            "比较 a[" + j + "]=" + left + " 和 a[" + (j + 1) + "]=" + right + "。",
            DS.numsView(a, m, [
              { name: "j", index: j },
              { name: "j+1", index: j + 1 },
            ])
          );
          if (left > right) {
            a[j] = right;
            a[j + 1] = left;
            const s = base();
            s[j] = "swap";
            s[j + 1] = "swap";
            F.push(6, left + " > " + right + "，交换。", DS.numsView(a, s, [
              { name: "j", index: j },
              { name: "j+1", index: j + 1 },
            ]));
            swapped = true;
            F.push(7, "发生过交换，swapped = True。", DS.numsView(a, s, []));
          }
        }
        if (!swapped) {
          F.push(8, "这一轮没有交换，说明已经有序。", DS.numsView(a, DS.blank(n, "sorted"), []));
          F.push(9, "break，后面的轮次不用再走。", DS.numsView(a, DS.blank(n, "sorted"), []));
          stopped = true;
        }
      }
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "select",
    name: "简单选择排序",
    blurb: "每一轮在未排序区间里找出最小值，和区间开头交换。",
    complexity: "时间 O(n²)，不稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def select_sort(a):",
        "    n = len(a)",
        "    for i in range(n - 1):",
        "        min_i = i",
        "        for j in range(i + 1, n):",
        "            if a[j] < a[min_i]:",
        "                min_i = j",
        "        a[i], a[min_i] = a[min_i], a[i]",
      ];
      const F = DS.shotFactory();
      const n = a.length;
      F.push(1, "n = " + n + "。", DS.numsView(a, DS.blank(n), []));
      for (let i = 0; i < n - 1; i++) {
        const base = () => a.map((_, idx) => (idx < i ? "sorted" : "normal"));
        F.push(2, "第 " + (i + 1) + " 轮，要确定下标 " + i + " 的最终人选。", DS.numsView(a, base(), [{ name: "i", index: i }]));
        let minI = i;
        F.push(3, "先假设最小值下标 min_i = " + i + "。", DS.numsView(a, base().map((s, idx) => (idx === i ? "min" : s)), [{ name: "min", index: i }]));
        for (let j = i + 1; j < n; j++) {
          const m = base();
          m[minI] = "min";
          m[j] = "compare";
          F.push(5, "比较 a[" + j + "]=" + a[j] + " 和当前最小 a[" + minI + "]=" + a[minI] + "。", DS.numsView(a, m, [
            { name: "j", index: j },
            { name: "min", index: minI },
          ]));
          if (a[j] < a[minI]) {
            minI = j;
            const m2 = base();
            m2[minI] = "min";
            F.push(6, "更小，min_i 改成 " + minI + "。", DS.numsView(a, m2, [{ name: "min", index: minI }]));
          }
        }
        if (minI !== i) {
          const m = base();
          m[i] = "swap";
          m[minI] = "swap";
          const t = a[i];
          a[i] = a[minI];
          a[minI] = t;
          F.push(7, "把最小值 " + a[i] + " 换到下标 " + i + "。", DS.numsView(a, m, [
            { name: "i", index: i },
            { name: "min", index: minI },
          ]));
        } else {
          F.push(7, "最小值已经在下标 " + i + "，不用交换。", DS.numsView(a, base(), [{ name: "i", index: i }]));
        }
      }
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "insert",
    name: "直接插入排序",
    blurb: "左手边始终有序。把下一张牌拿出来，从右往左找到位置再插入。",
    complexity: "时间 O(n²)，稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def insertion_sort(a):",
        "    for i in range(1, len(a)):",
        "        key = a[i]",
        "        j = i - 1",
        "        while j >= 0 and a[j] > key:",
        "            a[j + 1] = a[j]",
        "            j -= 1",
        "        a[j + 1] = key",
      ];
      const F = DS.shotFactory();
      const n = a.length;
      F.push(0, "下标 0 自己就算一段有序区间。", DS.numsView(a, a.map((_, i) => (i === 0 ? "sorted" : "normal")), []));
      for (let i = 1; i < n; i++) {
        const key = a[i];
        F.push(1, "处理下标 " + i + "，准备把它插进左边的有序区。", DS.numsView(a, a.map((_, idx) => (idx < i ? "sorted" : idx === i ? "pivot" : "normal")), [{ name: "i", index: i }]));
        F.push(2, "key = " + key + "，先把这个值记下来。", DS.numsView(a, a.map((_, idx) => (idx === i ? "pivot" : idx < i ? "sorted" : "normal")), [{ name: "i", index: i }]));
        let j = i - 1;
        F.push(3, "j 从 " + j + " 开始，向左找第一个不大于 key 的位置。", DS.numsView(a, a.map((_, idx) => (idx === i ? "pivot" : idx <= j ? "sorted" : "normal")), [{ name: "j", index: j }]));
        while (j >= 0 && a[j] > key) {
          const m = a.map((_, idx) => (idx === j ? "compare" : idx === j + 1 ? "active" : idx < i ? "sorted" : "normal"));
          F.push(4, "a[" + j + "]=" + a[j] + " > key=" + key + "，这个元素要右移。", DS.numsView(a, m, [{ name: "j", index: j }]));
          a[j + 1] = a[j];
          const m2 = a.map((_, idx) => (idx === j + 1 ? "swap" : idx < i ? "sorted" : "normal"));
          F.push(5, "a[" + (j + 1) + "] = a[" + j + "]，空出一个位置。", DS.numsView(a, m2, [{ name: "j", index: j }]));
          j -= 1;
          if (j >= 0) F.push(6, "j 减到 " + j + "。", DS.numsView(a, a.map((_, idx) => (idx <= i ? "sorted" : "normal")), [{ name: "j", index: j }]));
        }
        a[j + 1] = key;
        const m = a.map((_, idx) => (idx <= i ? "sorted" : "normal"));
        m[j + 1] = "ok";
        F.push(7, "把 key=" + key + " 放到下标 " + (j + 1) + "。", DS.numsView(a, m, [{ name: "放入", index: j + 1 }]));
      }
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "bin-insert",
    name: "折半插入排序",
    blurb: "有序区里用折半查找插入点，找到后再整体右移。移动次数和直接插入一样，比较次数更少。",
    complexity: "时间 O(n²)，稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def binary_insertion_sort(a):",
        "    for i in range(1, len(a)):",
        "        key = a[i]",
        "        lo, hi = 0, i - 1",
        "        while lo <= hi:",
        "            mid = (lo + hi) // 2",
        "            if a[mid] > key:",
        "                hi = mid - 1",
        "            else:",
        "                lo = mid + 1",
        "        for j in range(i - 1, lo - 1, -1):",
        "            a[j + 1] = a[j]",
        "        a[lo] = key",
      ];
      const F = DS.shotFactory();
      const n = a.length;
      for (let i = 1; i < n; i++) {
        const key = a[i];
        F.push(1, "把下标 " + i + " 的 " + key + " 插入左边有序区。", DS.numsView(a, a.map((_, idx) => (idx < i ? "sorted" : idx === i ? "pivot" : "dim")), [{ name: "i", index: i }]));
        F.push(2, "key = " + key + "。", DS.numsView(a, a.map((_, idx) => (idx === i ? "pivot" : idx < i ? "sorted" : "dim")), []));
        let lo = 0;
        let hi = i - 1;
        F.push(3, "在下标 0 到 " + hi + " 里折半找插入点。相等时向右，保证稳定。", DS.numsView(a, a.map((_, idx) => (idx >= lo && idx <= hi ? "range" : idx === i ? "pivot" : "dim")), [
          { name: "lo", index: lo },
          { name: "hi", index: hi },
        ]));
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          const m = a.map((_, idx) => (idx === mid ? "compare" : idx >= lo && idx <= hi ? "range" : "dim"));
          m[i] = "pivot";
          F.push(5, "mid = " + mid + "，a[mid] = " + a[mid] + "，key = " + key + "。", DS.numsView(a, m, [{ name: "mid", index: mid }]));
          if (a[mid] > key) {
            hi = mid - 1;
            F.push(7, a[mid] + " > key，插入点在左半边，hi = " + hi + "。", DS.numsView(a, a.map((_, idx) => (idx === i ? "pivot" : "normal")), hi >= 0 ? [{ name: "hi", index: hi }] : []));
          } else {
            lo = mid + 1;
            F.push(9, a[mid] + " <= key，插入点在右半边，lo = " + lo + "。", DS.numsView(a, a.map((_, idx) => (idx === i ? "pivot" : "normal")), lo < n ? [{ name: "lo", index: lo }] : []));
          }
        }
        F.push(10, "插入点是 " + lo + "，把 lo 到 i-1 整体右移一格。", DS.numsView(a, a.map((_, idx) => (idx >= lo && idx < i ? "swap" : idx === i ? "pivot" : "normal")), [{ name: "lo", index: lo }]));
        for (let j = i - 1; j >= lo; j--) {
          a[j + 1] = a[j];
          F.push(11, "a[" + (j + 1) + "] = a[" + j + "]。", DS.numsView(a, a.map((_, idx) => (idx === j + 1 ? "swap" : "normal")), [{ name: "j", index: j }]));
        }
        a[lo] = key;
        F.push(12, "key 落到下标 " + lo + "。", DS.numsView(a, a.map((_, idx) => (idx <= i ? "sorted" : "normal")), [{ name: "lo", index: lo }]));
      }
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "shell",
    name: "希尔排序",
    blurb: "按间隔分组做插入排序。间隔每次减半，最后一轮间隔变成 1，就是普通插入。",
    complexity: "时间取决于间隔序列，不稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def shell_sort(a):",
        "    gap = len(a) // 2",
        "    while gap > 0:",
        "        for i in range(gap, len(a)):",
        "            key = a[i]",
        "            j = i",
        "            while j >= gap and a[j - gap] > key:",
        "                a[j] = a[j - gap]",
        "                j -= gap",
        "            a[j] = key",
        "        gap //= 2",
      ];
      const F = DS.shotFactory();
      const n = a.length;
      let gap = Math.floor(n / 2);
      F.push(1, "初始间隔 gap = " + gap + "。", DS.numsView(a, DS.blank(n), []));
      while (gap > 0) {
        F.push(2, "当前间隔 " + gap + "，下标相差 " + gap + " 的元素分成一组。", DS.numsView(a, DS.blank(n, "range"), []));
        for (let i = gap; i < n; i++) {
          const key = a[i];
          F.push(4, "组内插入：key = a[" + i + "] = " + key + "。", DS.numsView(a, a.map((_, idx) => (idx % gap === i % gap ? "range" : "dim")), [{ name: "i", index: i }]));
          let j = i;
          F.push(5, "j = " + j + "，和它左边相距 gap 的元素比较。", DS.numsView(a, DS.blank(n), [{ name: "j", index: j }]));
          while (j >= gap && a[j - gap] > key) {
            F.push(6, "a[" + (j - gap) + "]=" + a[j - gap] + " > key=" + key + "，右移 " + gap + " 格。", DS.numsView(a, a.map((_, idx) => (idx === j || idx === j - gap ? "compare" : "normal")), [
              { name: "j", index: j },
              { name: "j-gap", index: j - gap },
            ]));
            a[j] = a[j - gap];
            F.push(7, "a[" + j + "] 收到左边移过来的值。", DS.numsView(a, a.map((_, idx) => (idx === j ? "swap" : "normal")), [{ name: "j", index: j }]));
            j -= gap;
            F.push(8, "j 跳到 " + j + "。", DS.numsView(a, DS.blank(n), j >= 0 && j < n ? [{ name: "j", index: j }] : []));
          }
          a[j] = key;
          F.push(9, "key=" + key + " 放入下标 " + j + "。", DS.numsView(a, a.map((_, idx) => (idx === j ? "ok" : "normal")), [{ name: "j", index: j }]));
        }
        gap = Math.floor(gap / 2);
        F.push(10, gap > 0 ? "间隔减半，gap = " + gap + "。" : "间隔变成 0，排序结束。", DS.numsView(a, gap === 0 ? DS.blank(n, "sorted") : DS.blank(n), []));
      }
      return finish(F, a, code);
    },
  });

  DS.add("分治", {
    id: "quick",
    name: "快速排序",
    blurb: "选最右边做基准，小的放到左边、大的放到右边，再递归排两边。",
    complexity: "平均 O(n log n)，不稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def quick_sort(a, low, high):",
        "    if low < high:",
        "        pivot_i = partition(a, low, high)",
        "        quick_sort(a, low, pivot_i - 1)",
        "        quick_sort(a, pivot_i + 1, high)",
        "def partition(a, low, high):",
        "    pivot = a[high]",
        "    i = low - 1",
        "    for j in range(low, high):",
        "        if a[j] <= pivot:",
        "            i += 1",
        "            a[i], a[j] = a[j], a[i]",
        "    a[i + 1], a[high] = a[high], a[i + 1]",
        "    return i + 1",
      ];
      const F = DS.shotFactory();
      function paint(line, note, low, high, extra, ptrs) {
        const m = a.map((_, idx) => (idx < low || idx > high ? "dim" : "normal"));
        if (extra) extra(m);
        F.push(line, note, DS.numsView(a, m, ptrs || []));
      }
      function partition(low, high) {
        const pivot = a[high];
        paint(6, "划分区间 [" + low + ", " + high + "]，基准 pivot = a[" + high + "] = " + pivot + "。", low, high, (m) => {
          m[high] = "pivot";
        }, [{ name: "pivot", index: high }]);
        let i = low - 1;
        paint(7, "i = " + i + "，i 左边（含 i）都是已放入的 ≤ 基准的元素。", low, high, (m) => {
          m[high] = "pivot";
        }, []);
        for (let j = low; j < high; j++) {
          paint(9, "看 a[" + j + "]=" + a[j] + " 是否 ≤ 基准 " + pivot + "。", low, high, (m) => {
            m[j] = "compare";
            m[high] = "pivot";
          }, [{ name: "j", index: j }]);
          if (a[j] <= pivot) {
            i += 1;
            paint(10, a[j] + " ≤ 基准，i 前进到 " + i + "。", low, high, (m) => {
              m[high] = "pivot";
              m[i] = "active";
            }, [{ name: "i", index: i }]);
            if (i !== j) {
              const t = a[i];
              a[i] = a[j];
              a[j] = t;
              paint(11, "交换 a[" + i + "] 和 a[" + j + "]。", low, high, (m) => {
                m[i] = "swap";
                m[j] = "swap";
                m[high] = "pivot";
              }, [
                { name: "i", index: i },
                { name: "j", index: j },
              ]);
            }
          }
        }
        const t = a[i + 1];
        a[i + 1] = a[high];
        a[high] = t;
        paint(12, "基准归位到下标 " + (i + 1) + "。", low, high, (m) => {
          m[i + 1] = "pivot";
        }, [{ name: "pivot", index: i + 1 }]);
        F.push(13, "返回基准下标 " + (i + 1) + "。", DS.numsView(a, a.map((_, idx) => (idx === i + 1 ? "pivot" : "normal")), [{ name: "pivot", index: i + 1 }]));
        return i + 1;
      }
      function sort(low, high) {
        paint(1, "准备排区间 [" + low + ", " + high + "]。", low, high, null, [
          { name: "low", index: low },
          { name: "high", index: high },
        ]);
        if (low >= high) {
          F.push(1, "区间长度不超过 1，直接返回。", DS.numsView(a, a.map((_, idx) => (idx >= low && idx <= high ? "sorted" : "normal")), []));
          return;
        }
        const p = partition(low, high);
        F.push(2, "基准下标 pivot_i = " + p + "。", DS.numsView(a, a.map((_, idx) => (idx === p ? "pivot" : "normal")), [{ name: "pivot", index: p }]));
        F.push(3, "递归排左半边 [" + low + ", " + (p - 1) + "]。", DS.numsView(a, DS.blank(a.length), []));
        sort(low, p - 1);
        F.push(4, "递归排右半边 [" + (p + 1) + ", " + high + "]。", DS.numsView(a, DS.blank(a.length), []));
        sort(p + 1, high);
      }
      if (a.length) sort(0, a.length - 1);
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "heap",
    name: "堆排序",
    blurb: "先建成大根堆，再反复把堆顶最大值换到末尾，并缩小堆。",
    complexity: "时间 O(n log n)，不稳定",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const code = [
        "def heapify(a, n, i):",
        "    largest = i",
        "    left, right = 2 * i + 1, 2 * i + 2",
        "    if left < n and a[left] > a[largest]:",
        "        largest = left",
        "    if right < n and a[right] > a[largest]:",
        "        largest = right",
        "    if largest != i:",
        "        a[i], a[largest] = a[largest], a[i]",
        "        heapify(a, n, largest)",
        "def heap_sort(a):",
        "    n = len(a)",
        "    for i in range(n // 2 - 1, -1, -1):",
        "        heapify(a, n, i)",
        "    for end in range(n - 1, 0, -1):",
        "        a[0], a[end] = a[end], a[0]",
        "        heapify(a, end, 0)",
      ];
      const F = DS.shotFactory();
      function view(states, heapSize, ptrs) {
        return {
          type: "heap",
          cells: a.map((v, i) => ({ v, state: states[i] || "normal" })),
          pointers: (ptrs || []).filter((p) => p.index >= 0 && p.index < a.length),
          heapSize,
        };
      }
      function heapify(n, i) {
        let largest = i;
        const left = i * 2 + 1;
        const right = i * 2 + 2;
        const m = DS.blank(a.length, "dim");
        for (let k = 0; k < n; k++) m[k] = "normal";
        m[i] = "active";
        F.push(1, "调整下标 " + i + "。左孩子 " + left + "，右孩子 " + right + "。", view(m, n, [{ name: "i", index: i }]));
        if (left < n) {
          m[left] = "compare";
          m[largest] = "compare";
          F.push(3, "左孩子 a[" + left + "]=" + a[left] + " 和 a[" + largest + "]=" + a[largest] + " 比较。", view(m, n, [{ name: "L", index: left }]));
          if (a[left] > a[largest]) {
            largest = left;
            F.push(4, "左孩子更大，largest = " + largest + "。", view(m, n, [{ name: "largest", index: largest }]));
          }
        }
        if (right < n) {
          const m2 = DS.blank(a.length, "dim");
          for (let k = 0; k < n; k++) m2[k] = "normal";
          m2[right] = "compare";
          m2[largest] = "compare";
          F.push(5, "右孩子 a[" + right + "]=" + a[right] + " 和 a[" + largest + "]=" + a[largest] + " 比较。", view(m2, n, [{ name: "R", index: right }]));
          if (a[right] > a[largest]) {
            largest = right;
            F.push(6, "右孩子更大，largest = " + largest + "。", view(m2, n, [{ name: "largest", index: largest }]));
          }
        }
        if (largest !== i) {
          const m3 = DS.blank(a.length);
          m3[i] = "swap";
          m3[largest] = "swap";
          const t = a[i];
          a[i] = a[largest];
          a[largest] = t;
          F.push(8, "交换 " + a[i] + " 和 " + a[largest] + "，继续向下调整。", view(m3, n, [
            { name: "i", index: i },
            { name: "largest", index: largest },
          ]));
          heapify(n, largest);
        }
      }
      const n = a.length;
      F.push(11, "n = " + n + "，先从最后一个非叶子结点往前建大根堆。", view(DS.blank(n), n, []));
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        F.push(12, "建堆：调整下标 " + i + "。", view(DS.blank(n), n, [{ name: "i", index: i }]));
        heapify(n, i);
      }
      F.push(13, "大根堆建好了。接下来把堆顶换到末尾。", view(DS.blank(n, "ok"), n, []));
      for (let end = n - 1; end > 0; end--) {
        const m = DS.blank(n, "dim");
        for (let k = 0; k <= end; k++) m[k] = "normal";
        m[0] = "swap";
        m[end] = "swap";
        const t = a[0];
        a[0] = a[end];
        a[end] = t;
        F.push(15, "堆顶 " + a[end] + " 已就位，堆的大小变成 " + end + "。", view(a.map((_, idx) => (idx >= end ? "sorted" : "swap")), end, []));
        F.push(16, "新的堆顶可能破坏大根堆，从 0 向下调整。", view(a.map((_, idx) => (idx >= end ? "sorted" : "normal")), end, []));
        heapify(end, 0);
      }
      return { code, frames: finish(F, a, code).frames };
    },
  });

  DS.add("分治", {
    id: "merge",
    name: "归并排序",
    blurb: "先分成两半各自排好，再把两个有序段合并。合并时用一块辅助数组。",
    complexity: "时间 O(n log n)，稳定，需要额外空间",
    hint,
    sample,
    run(text) {
      const a = DS.parseNums(text);
      const aux = a.slice();
      const code = [
        "def merge_sort(a, lo, hi):",
        "    if lo >= hi:",
        "        return",
        "    mid = (lo + hi) // 2",
        "    merge_sort(a, lo, mid)",
        "    merge_sort(a, mid + 1, hi)",
        "    merge(a, lo, mid, hi)",
        "def merge(a, lo, mid, hi):",
        "    aux = a[:]",
        "    i, j, k = lo, mid + 1, lo",
        "    while i <= mid and j <= hi:",
        "        if aux[j] < aux[i]:",
        "            a[k] = aux[j]; j += 1",
        "        else:",
        "            a[k] = aux[i]; i += 1",
        "        k += 1",
        "    while i <= mid:",
        "        a[k] = aux[i]; i += 1; k += 1",
        "    while j <= hi:",
        "        a[k] = aux[j]; j += 1; k += 1",
      ];
      const F = DS.shotFactory();
      function view(states, ptrs) {
        return DS.numsView(a, states, ptrs);
      }
      function sort(lo, hi) {
        const m = a.map((_, idx) => (idx >= lo && idx <= hi ? "range" : "dim"));
        F.push(1, "处理区间 [" + lo + ", " + hi + "]。", view(m, [
          { name: "lo", index: lo },
          { name: "hi", index: hi },
        ]));
        if (lo >= hi) {
          F.push(2, "只剩一个元素，本身有序。", view(a.map((_, idx) => (idx === lo ? "sorted" : "normal")), []));
          return;
        }
        const mid = (lo + hi) >> 1;
        F.push(3, "从中间切开，mid = " + mid + "。", view(a.map((_, idx) => (idx === mid ? "active" : idx >= lo && idx <= hi ? "range" : "dim")), [{ name: "mid", index: mid }]));
        F.push(4, "先排左半 [" + lo + ", " + mid + "]。", view(DS.blank(a.length), []));
        sort(lo, mid);
        F.push(5, "再排右半 [" + (mid + 1) + ", " + hi + "]。", view(DS.blank(a.length), []));
        sort(mid + 1, hi);
        F.push(6, "两半都有序了，开始合并 [" + lo + ", " + hi + "]。", view(a.map((_, idx) => (idx >= lo && idx <= hi ? "sorted" : "dim")), []));
        for (let t = lo; t <= hi; t++) aux[t] = a[t];
        F.push(8, "辅助数组记下合并前的值：" + aux.slice(lo, hi + 1).join(" ") + "。", view(DS.blank(a.length), []));
        let i = lo;
        let j = mid + 1;
        let k = lo;
        F.push(9, "i 指向左半，j 指向右半，k 是写回位置。", view(DS.blank(a.length), [
          { name: "i", index: i },
          { name: "j", index: j },
        ]));
        while (i <= mid && j <= hi) {
          F.push(11, "比较辅助数组里的 " + aux[i] + " 和 " + aux[j] + "。", view(a.map((_, idx) => (idx === k ? "active" : "normal")), [
            { name: "i", index: i },
            { name: "j", index: j },
          ]));
          if (aux[j] < aux[i]) {
            a[k] = aux[j];
            F.push(12, "右边更小，a[" + k + "] = " + aux[j] + "。", view(a.map((_, idx) => (idx === k ? "swap" : "normal")), [{ name: "k", index: k }]));
            j += 1;
          } else {
            a[k] = aux[i];
            F.push(14, "左边更小或相等，a[" + k + "] = " + aux[i] + "。相等时先取左边，所以稳定。", view(a.map((_, idx) => (idx === k ? "swap" : "normal")), [{ name: "k", index: k }]));
            i += 1;
          }
          k += 1;
        }
        while (i <= mid) {
          a[k] = aux[i];
          F.push(16, "右半用完了，剩下左半 " + aux[i] + " 直接抄过来。", view(a.map((_, idx) => (idx === k ? "ok" : "normal")), []));
          i += 1;
          k += 1;
        }
        while (j <= hi) {
          a[k] = aux[j];
          F.push(18, "左半用完了，剩下右半 " + aux[j] + " 直接抄过来。", view(a.map((_, idx) => (idx === k ? "ok" : "normal")), []));
          j += 1;
          k += 1;
        }
      }
      if (a.length) sort(0, a.length - 1);
      return finish(F, a, code);
    },
  });

  DS.add("排序", {
    id: "radix",
    name: "基数排序",
    blurb: "按个位、十位、百位依次入桶。每一位都是稳定的，所以高位排完后低位的相对顺序还在。",
    complexity: "时间 O(d·(n+k))，稳定",
    hint: "请输入非负整数。建议位数不要差太多。",
    sample: "170 45 75 90 802 24 2 66",
    run(text) {
      const a = DS.parseNums(text, 12);
      if (a.some((x) => x < 0)) throw new Error("基数排序这里只演示非负整数。");
      const code = [
        "def radix_sort(a):",
        "    exp = 1",
        "    while max(a) // exp > 0:",
        "        buckets = [[] for _ in range(10)]",
        "        for x in a:",
        "            buckets[(x // exp) % 10].append(x)",
        "        a[:] = [x for bucket in buckets for x in bucket]",
        "        exp *= 10",
      ];
      const F = DS.shotFactory();
      const max = Math.max(0, ...a);
      let exp = 1;
      const names = "个位,十位,百位,千位,万位".split(",");
      F.push(1, "从个位开始，exp = 1。", DS.numsView(a, DS.blank(a.length), []));
      while (Math.floor(max / exp) > 0) {
        const digitName = names[Math.round(Math.log10(exp))] || "更高位";
        F.push(2, "按" + digitName + "分桶，exp = " + exp + "。", DS.numsView(a, DS.blank(a.length), []));
        const buckets = Array.from({ length: 10 }, () => []);
        F.push(3, "准备 0 到 9 共 10 个桶。", DS.numsView(a, DS.blank(a.length), []));
        a.forEach((x, idx) => {
          const d = Math.floor(x / exp) % 10;
          buckets[d].push(x);
          const m = DS.blank(a.length);
          m[idx] = "active";
          F.push(
            5,
            x + " 的" + digitName + "是 " + d + "，放进 " + d + " 号桶。",
            Object.assign(DS.numsView(a, m, [{ name: "x", index: idx }]), {
              side: {
                title: digitName + "的桶",
                items: buckets.map((b, i) => ({ text: i + "： " + (b.join(" ") || "空"), state: i === d ? "active" : "" })),
              },
            })
          );
        });
        const next = buckets.flat();
        for (let i = 0; i < a.length; i++) a[i] = next[i];
        F.push(6, "按桶的顺序倒回数组：" + a.join(" ") + "。", DS.numsView(a, DS.blank(a.length, "ok"), []));
        exp *= 10;
        F.push(7, exp > max ? "最高位已经排完。" : "exp 乘 10，去看下一位。", DS.numsView(a, DS.blank(a.length), []));
      }
      return finish(F, a, code);
    },
  });
})();
