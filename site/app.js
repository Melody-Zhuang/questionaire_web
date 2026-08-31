/* 心灵解忧杂货铺 · 单页应用引擎（纯前端，无依赖） */
(function () {
  "use strict";
  var Q = window.QUIZZES, UP = window.UPCOMING, CATS = window.CATEGORIES;
  var STORE_URL = "https://www.xiaohongshu.com/user/profile/67d4b079000000000601c574";
  var app = document.getElementById("app");

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function go(hash) { location.hash = hash; }
  function state() {
    // 解析 #/xxx/yyy
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    return parts;
  }
  function saveResult(qid, payload) {
    try {
      var all = JSON.parse(localStorage.getItem("xly_results") || "{}");
      all[qid] = payload;
      localStorage.setItem("xly_results", JSON.stringify(all));
    } catch (e) {}
  }
  function getResult(qid) {
    try {
      var all = JSON.parse(localStorage.getItem("xly_results") || "{}");
      return all[qid] || null;
    } catch (e) { return null; }
  }
  var session = { answers: [], idx: 0, nick: "", encouraged: false, quizId: null };

  /* ---------- 首页 ---------- */
  function cardHTML(q) {
    var done = getResult(q.id);
    var tags = (q.tags || []).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("");
    return '<button class="quiz-card" onclick="location.hash=\'/quiz/' + q.id + '\'">' +
      (q.hot ? '<span class="hot-ribbon">🔥 热门</span>' : "") +
      '<div class="qc-head"><div class="qc-emoji">' + q.emoji + '</div>' +
      '<div><div class="qc-title">' + esc(q.title) + '</div>' +
      '<div class="qc-sub">' + esc(q.subtitle) + "</div></div></div>" +
      '<div class="qc-tags">' + tags + "</div>" +
      '<div class="qc-foot"><span class="price">¥' + q.original + "</span></div>" +
      '<div class="qc-foot"><span class="qc-meta">' + q.questions.length + " 题 · " + esc(q.minutes) + "</span>" +
      '<span class="qc-meta">' + (done ? "✅ 已测过 · 可查看报告" : "点击开始 →") + "</span></div>" +
      "</button>";
  }
  function soonCardHTML(u) {
    return '<div class="quiz-card soon">' +
      '<div class="qc-head"><div class="qc-emoji">' + u.emoji + '</div>' +
      '<div><div class="qc-title">' + esc(u.title) + '</div>' +
      '<div class="qc-sub">' + esc(u.subtitle) + "</div></div></div>" +
      '<div class="qc-foot"><span class="price">¥' + u.original + '</span>' +
      '<span class="soon-badge">🔜 即将上线</span></div></div>';
  }
  function renderHome(filter) {
    filter = filter || "all";
    var quizzes = Object.keys(Q).map(function (k) { return Q[k]; });
    var hot = quizzes.filter(function (q) { return q.hot; });
    var list = quizzes.filter(function (q) { return filter === "all" || q.category === filter; });
    var ups = UP.filter(function (u) { return filter === "all" || u.category === filter; });

    var catBtns = '<button class="cat-btn' + (filter === "all" ? " active" : "") + '" data-cat="all">🧭 全部<small>全部测评</small></button>';
    Object.keys(CATS).forEach(function (k) {
      catBtns += '<button class="cat-btn' + (filter === k ? " active" : "") + '" data-cat="' + k + '">' +
        CATS[k].name + "<small>" + CATS[k].desc + "</small></button>";
    });

    app.innerHTML =
      '<header class="site-header"><div class="site-logo">🔮 心灵解忧<span class="accent">杂货铺</span></div>' +
      '<div class="site-slogan">在这里，读懂你未知的 90%</div></header>' +

      '<div class="hero"><h1>选对方向 = 成功一半<br>先来认识真正的自己</h1>' +
      "<p>为迷茫的上班族、搞钱焦虑者、35 岁危机预备役和内向的 i 人准备的专业心理测评矩阵。</p>" +
      '<div class="stats"><div class="stat"><b>' + Object.keys(Q).length + '</b><span>套深度测评</span></div>' +
      '<div class="stat"><b>' + Object.keys(Q).reduce(function(n,id){return n+Q[id].questions.length},0) + '</b><span>道专业题目</span></div>' +
      '<div class="stat"><b>4</b><span>大人生场景</span></div></div></div>' +

      '<div class="cat-nav">' + catBtns + "</div>" +

      (filter === "all" ?
        '<div class="section-title">🔥 热门急救箱 <span class="sub">转化率最高的王牌测评</span></div>' +
        '<div class="quiz-grid">' + hot.map(cardHTML).join("") + "</div>" : "") +

      '<div class="section-title">🧪 全部测评 <span class="sub">' + (filter === "all" ? "凭购买链接入场 · 一屏一题" : esc(CATS[filter].name)) + "</span></div>" +
      '<div class="quiz-grid">' + (list.map(cardHTML).join("") || '<p style="color:var(--muted)">该分类测评筹备中</p>') + "</div>" +

      (ups.length ? '<div class="section-title">🔜 即将上线 <span class="sub">更多有趣测评，敬请期待</span></div>' +
        '<div class="quiz-grid">' + ups.map(soonCardHTML).join("") + "</div>" : "") +

      '<div class="footer">测评分量仅供自我探索与娱乐参考，不构成医疗、职业或投资建议。<br>' +
      '© 心灵解忧杂货铺 · 心理实验室</div>';

    Array.prototype.forEach.call(document.querySelectorAll(".cat-btn"), function (b) {
      b.addEventListener("click", function () { renderHome(b.getAttribute("data-cat")); window.scrollTo(0, 0); });
    });
  }

  /* ---------- 详情页 ---------- */
  function renderDetail(id) {
    var q = Q[id];
    if (!q) return go("/");
    var done = getResult(id);
    app.innerHTML =
      '<div class="detail-hero"><div class="detail-emoji">' + q.emoji + "</div>" +
      "<h1>" + esc(q.title) + "</h1>" +
      '<div class="sub">' + esc(q.subtitle) + "</div></div>" +

      '<div class="meta-row"><span>📝 ' + q.questions.length + " 道题</span><span>⏱ " + esc(q.minutes) + "</span>" +
      "<span>🧬 " + esc(q.model) + "</span></div>" +

      '<div class="proof">已有 <b>34,201</b> 位职场人完成了本测评，好评率 <b>98%</b> · 一屏一题，凭直觉作答最准</div>' +

      '<div class="intro-box">' + esc(q.intro) + "</div>" +

      '<div class="nick-row"><label>你的昵称（选填，会印在报告上）：</label>' +
      '<input id="nick" maxlength="12" placeholder="例如：不服输的小李" value="' + esc(session.nick || "") + '"></div>' +

      '<div class="sticky-bar"><div class="sticky-inner">' +
      '<button class="btn-primary" id="startBtn">开始测试（¥' + q.original + "）</button>" +
      (done ? '<button class="btn-ghost" id="viewBtn">查看我上次的报告</button>' : "") +
      "</div></div>";

    document.getElementById("startBtn").addEventListener("click", function () {
      var nick = document.getElementById("nick").value.trim();
      session = { answers: [], idx: 0, nick: nick, encouraged: false, quizId: id };
      go("/q/" + id);
    });
    var vb = document.getElementById("viewBtn");
    if (vb) vb.addEventListener("click", function () { go("/result/" + id); });
  }

  /* ---------- 答题页 ---------- */
  function renderQuestion(id) {
    var q = Q[id];
    if (!q) return go("/");
    if (session.idx >= q.questions.length) return finishQuiz(id);
    var i = session.idx, item = q.questions[i];
    var pct = Math.round((i / q.questions.length) * 100);

    app.innerHTML =
      '<div class="progress-wrap"><div class="progress-label">' +
      "<span>" + esc(q.emoji + " " + q.title) + "</span>" +
      "<span>能量 " + pct + "% · " + (i + 1) + "/" + q.questions.length + "</span></div>" +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>' +

      '<div class="q-card"><div class="q-index">QUESTION ' + (i + 1) + "</div>" +
      '<div class="q-text">' + esc(item.q) + '</div><div id="opts">' +
      item.o.map(function (o, j) {
        return '<button class="opt-btn" data-j="' + j + '"><span class="opt-letter">' + o[0] + "</span><span>" + esc(o[1]) + "</span></button>";
      }).join("") + "</div>" +
      (i > 0 ? '<button class="back-link" id="prevBtn">← 上一题</button>' : "") +
      "</div>";

    var answered = false;
    Array.prototype.forEach.call(document.querySelectorAll(".opt-btn"), function (b) {
      b.addEventListener("click", function () {
        if (answered) return; answered = true;
        b.classList.add("picked");
        session.answers[i] = parseInt(b.getAttribute("data-j"), 10);
        // 50% 处的中途激励
        if (!session.encouraged && i + 1 === Math.ceil(q.questions.length / 2)) {
          session.encouraged = true;
          var tip = document.createElement("div");
          tip.className = "encourage";
          tip.textContent = "✨ 你的选择很特别，看来你是一个很有想法的人";
          document.body.appendChild(tip);
          setTimeout(function () { tip.remove(); }, 2200);
        }
        setTimeout(function () {
          session.idx++;
          renderQuestion(id);
          window.scrollTo(0, 0);
        }, 320);
      });
    });
    var pb = document.getElementById("prevBtn");
    if (pb) pb.addEventListener("click", function () { session.idx--; renderQuestion(id); });
  }

  /* ---------- 分析动画 ---------- */
  function finishQuiz(id) {
    var q = Q[id];
    var steps = ["正在分析你的大脑数据…", "生成雷达图中…", "匹配职业库中…", "撰写你的专属报告中…"];
    app.innerHTML = '<div class="analyzing"><div class="spinner"></div><div class="step" id="step"></div></div>';
    var s = 0;
    var el = document.getElementById("step");
    el.textContent = steps[0];
    var timer = setInterval(function () {
      s++;
      if (s < steps.length) { el.textContent = steps[s]; }
      else {
        clearInterval(timer);
        var result = computeResult(q);
        saveResult(id, { key: result.key, nick: session.nick, score: result.score, dims: result.dims, time: Date.now() });
        go("/result/" + id);
      }
    }, 800);
  }

  /* ---------- 计分引擎 ---------- */
  function computeResult(q) {
    var letters = ["A", "B", "C", "D"];
    if (q.mode === "score") {
      var total = 0;
      q.questions.forEach(function (item, i) {
        var a = session.answers[i];
        if (a != null) total += item.o[a][2] || 0;
      });
      var tier = q.tiers.find(function (t) { return total >= t.min && total <= t.max; }) || q.tiers[0];
      return { key: tier.key, score: total };
    }
    if (q.mode === "midlife") {
      var map = { A: 1, B: 3, C: 5, D: 7 };
      var dimScores = q.dims.map(function () { return 0; });
      var sum = 0;
      q.questions.forEach(function (item, i) {
        var a = session.answers[i];
        var letter = a != null ? item.o[a][0] : "A";
        var v = map[letter];
        sum += v;
        q.dims.forEach(function (d, di) { if (i >= d.from && i <= d.to) dimScores[di] += v; });
      });
      var t2 = q.totalTiers.find(function (t) { return sum >= t.min && sum <= t.max; }) || q.totalTiers[0];
      return { key: t2.key, score: sum, dims: dimScores };
    }
    // letters / moneyLeak：统计 ABCD 出现次数
    var counts = { A: 0, B: 0, C: 0, D: 0 };
    q.questions.forEach(function (item, i) {
      var a = session.answers[i];
      if (a != null) counts[item.o[a][0]]++;
    });
    if (q.mode === "moneyLeak") {
      var total2 = q.questions.length;
      if (counts.D / total2 > 0.6) return { key: "D" };
      var best = "A", bestN = -1;
      ["A", "B", "C"].forEach(function (L) { if (counts[L] > bestN) { bestN = counts[L]; best = L; } });
      return { key: best };
    }
    var win = "A", winN = -1;
    letters.forEach(function (L) { if (counts[L] > winN) { winN = counts[L]; win = L; } });
    return { key: win };
  }

  /* ---------- 结果页 ---------- */
  function radarSVG(q, dims) {
    var size = 300, cx = size / 2, cy = size / 2, R = 100;
    var n = q.dims.length;
    function pt(i, r) {
      var ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    }
    var rings = "";
    [0.33, 0.66, 1].forEach(function (f) {
      var pts = [];
      for (var i = 0; i < n; i++) pts.push(pt(i, R * f).join(","));
      rings += '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#334155" stroke-width="1"/>';
    });
    var axes = "", labels = "";
    q.dims.forEach(function (d, i) {
      var p = pt(i, R);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#334155"/>';
      var lp = pt(i, R + 30);
      labels += '<text x="' + lp[0] + '" y="' + lp[1] + '" fill="#94A3B8" font-size="11" text-anchor="middle">' +
        d.name.replace("指数", "") + "</text>";
    });
    var vpts = [];
    dims.forEach(function (v, i) { vpts.push(pt(i, R * Math.max(v / 49, 0.06)).join(",")); });
    var poly = '<polygon points="' + vpts.join(" ") + '" fill="rgba(16,185,129,.25)" stroke="#10B981" stroke-width="2"/>';
    return '<svg class="radar-svg" viewBox="0 0 ' + size + " " + size + '">' + rings + axes + poly + labels + "</svg>";
  }

  function renderResult(id) {
    var q = Q[id];
    if (!q) return go("/");
    var saved = getResult(id);
    if (!saved) return go("/quiz/" + id);
    var r = q.results[saved.key];
    if (!r) return go("/quiz/" + id);
    var color = r.color || "#10B981";
    var nick = saved.nick ? '<div class="result-owner">🎖 <b>' + esc(saved.nick) + "</b> 的专属测评报告</div>" : "";

    var scoreBlock = "";
    if (q.mode === "score") {
      scoreBlock = '<div class="score-big">' + saved.score + '<small> / ' + q.maxScore + " 分</small></div>";
    } else if (q.mode === "midlife") {
      scoreBlock = '<div class="score-big">' + saved.score + '<small> / 196 分</small></div>';
    }

    var radarBlock = "";
    if (q.mode === "midlife" && saved.dims) {
      var dimHTML = q.dims.map(function (d, i) {
        var v = saved.dims[i];
        var lv = v < d.levels[0][0] ? 0 : (v <= d.levels[1][0] ? 1 : 2);
        var cls = lv === 0 ? "lv-red" : (lv === 1 ? "lv-yellow" : "lv-green");
        var barColor = lv === 0 ? "#EF4444" : (lv === 1 ? "#EAB308" : "#10B981");
        return '<div class="dim-item"><div class="dim-head"><span>' + esc(d.name) + '</span><span>' + v + ' / 49</span></div>' +
          '<div class="dim-bar"><i style="width:' + Math.round(v / 49 * 100) + "%;background:" + barColor + '"></i></div>' +
          '<div class="dim-level ' + cls + '">' + esc(d.levels[lv][1]) + '</div>' +
          '<div class="dim-desc">' + esc(d.levels[lv][2]) + "</div></div>";
      }).join("");
      radarBlock = '<div class="report"><div class="radar-wrap"><h3>📉 您的生存雷达图（Survival Radar）</h3>' +
        radarSVG(q, saved.dims) + '<div class="dim-list">' + dimHTML + "</div></div></div>";
    }

    var sections = (r.sections || []).map(function (s) {
      var warn = /预警|风险|禁忌|⚠/.test(s[0]);
      return '<div class="report-section' + (warn ? " warn" : "") + '"><h3>' + esc(s[0]) + "</h3><p>" + esc(s[1]) + "</p></div>";
    }).join("");

    // 购买用户只能看到本套问卷，不再推荐其他测评

    app.innerHTML =
      '<div class="result-card" style="border-color:' + color + '">' + nick +
      '<div class="result-badge">' + q.emoji + "</div>" +
      '<div class="result-name" style="color:' + color + '">' + esc(r.name) + "</div>" +
      (r.en ? '<div class="result-en">' + esc(r.en) + "</div>" : "") +
      (r.profile ? '<div class="result-profile">' + esc(r.profile) + "</div>" : "") +
      (r.job ? '<div class="result-profile">💼 ' + esc(r.job) + "</div>" : "") +
      scoreBlock +
      (r.verdict ? '<div class="result-verdict" style="color:' + color + '">' + esc(r.verdict) + "</div>" : "") +
      "</div>" +

      radarBlock +
      '<div class="report">' + sections + "</div>" +

      '<div class="result-actions">' +
      '<button class="btn-primary" id="copyBtn">📋 复制我的报告（发给朋友 / 发朋友圈）</button>' +
      '<button class="btn-ghost" id="retryBtn">🔄 再测一次</button>' +
      "</div>" +

      '<div class="disclaimer">本报告基于 ' + esc(q.model || "心理学模型") + " 生成，仅供自我探索与娱乐参考，不构成医疗、职业或投资建议。<br>" +
      '喜欢我们的测评？欢迎光临 <a href="' + STORE_URL + '" target="_blank" rel="noopener">小红书店铺</a> 支持我们 💚</div>';

    document.getElementById("retryBtn").addEventListener("click", function () {
      session = { answers: [], idx: 0, nick: saved.nick || "", encouraged: false, quizId: id };
      go("/q/" + id);
    });
    document.getElementById("copyBtn").addEventListener("click", function () {
      var lines = ["【" + q.title + "】测评结果", (saved.nick ? saved.nick + " 的专属报告" : "我的专属报告"),
        "", "结果：" + r.name + (r.en ? "（" + r.en + "）" : "")];
      if (saved.score != null) lines.push("得分：" + saved.score + (q.maxScore ? " / " + q.maxScore : " / 196"));
      if (r.verdict) lines.push(r.verdict);
      (r.sections || []).forEach(function (s) { lines.push("", "■ " + s[0], s[1]); });
      lines.push("", "—— 来自「心灵解忧杂货铺」心理实验室");
      var text = lines.join("\n");
      function toast() {
        var t = document.createElement("div");
        t.className = "toast"; t.textContent = "✅ 报告已复制，快去分享吧";
        document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(toast, function () { fallbackCopy(text); toast(); });
      } else { fallbackCopy(text); toast(); }
    });
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }

  /* ---------- 路由 ---------- */
  function route() {
    var parts = state();
    var page = parts[0] || "";
    if (page === "quiz" && parts[1]) renderDetail(parts[1]);
    else if (page === "q" && parts[1]) {
      if (session.quizId !== parts[1]) {
        session = { answers: [], idx: 0, nick: session.nick || "", encouraged: false, quizId: parts[1] };
      }
      renderQuestion(parts[1]);
    }
    else if (page === "result" && parts[1]) renderResult(parts[1]);
    else renderHome("all");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  if (!location.hash) location.hash = "/";
  route();
})();
