// DKD Lab site script. Everything here is an enhancement: pages work without it.
(function () {
  "use strict";

  // Mobile menu
  var button = document.querySelector(".menu-button");
  var nav = document.getElementById("site-nav");
  if (button && nav) {
    button.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });
  }

  // Mark deadlines as closed once the day has ended in Macau (UTC+8)
  document.querySelectorAll("time[data-deadline]").forEach(function (el) {
    var end = new Date(el.getAttribute("datetime") + "T23:59:59+08:00");
    if (Date.now() > end.getTime()) {
      var note = document.createElement("span");
      note.className = "closed";
      note.textContent = "Closed";
      el.after(note);
    }
  });

  // Home page matrix: one set of values, drawn in a shuffled or a sorted
  // row and column order. The values are generated here for illustration.
  var canvas = document.getElementById("matrix");
  if (!canvas) return;
  var toggle = document.getElementById("matrix-toggle");
  var ctx = canvas.getContext("2d");
  var N = 26;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  var seed = 11;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function shuffled() {
    var a = [];
    for (var i = 0; i < N; i++) a.push(i);
    for (var j = N - 1; j > 0; j--) {
      var k = Math.floor(rand() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }
  var sorted = shuffled().sort(function (a, b) { return a - b; });

  // Three overlapping groups along the diagonal, plus noise
  var groups = [[0, 9], [7, 18], [16, 25]];
  var fills = [];
  for (var r = 0; r < N; r++) {
    fills.push([]);
    for (var c = 0; c < N; c++) {
      var v = 0.04 + rand() * 0.16;
      groups.forEach(function (g) {
        if (r >= g[0] && r <= g[1] && c >= g[0] && c <= g[1]) v += 0.3 + rand() * 0.16;
      });
      v += 0.35 * Math.exp(-Math.pow(r - c, 2) / 6);
      fills[r].push(shade(Math.min(1, v)));
    }
  }
  function shade(v) {
    var stops = [[237, 243, 249], [109, 163, 220], [26, 79, 139], [11, 36, 68]];
    var x = v * (stops.length - 1);
    var i = Math.min(stops.length - 2, Math.floor(x));
    var f = x - i;
    return "rgb(" + stops[i].map(function (s, k) {
      return Math.round(s + (stops[i + 1][k] - s) * f);
    }).join(",") + ")";
  }

  var rows = shuffled();
  var cols = shuffled();
  var isSorted = false;
  var frame = 0;

  function draw() {
    var size = canvas.width;
    var step = size / N;
    var cell = step * 0.9;
    ctx.clearRect(0, 0, size, size);
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        ctx.fillStyle = fills[r][c];
        ctx.fillRect(cols[c] * step, rows[r] * step, cell, cell);
      }
    }
  }
  function resize() {
    var size = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    if (size && size !== canvas.width) {
      canvas.width = canvas.height = size;
    }
    draw();
  }
  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function moveTo(nextRows, nextCols) {
    cancelAnimationFrame(frame);
    var fromRows = rows.slice();
    var fromCols = cols.slice();
    var start = performance.now();
    var part = 1100; // rows first, then columns
    function mix(from, to, k) {
      return from.map(function (a, i) { return a + (to[i] - a) * k; });
    }
    function tick(now) {
      var t = still.matches ? Infinity : now - start;
      rows = mix(fromRows, nextRows, ease(t / part));
      cols = mix(fromCols, nextCols, ease((t - part * 0.7) / part));
      draw();
      if (t < part * 1.7) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function setSorted(next) {
    isSorted = next;
    toggle.textContent = next ? "Shuffle" : "Reorder";
    moveTo(next ? sorted : shuffled(), next ? sorted : shuffled());
  }

  var touched = false;
  toggle.addEventListener("click", function () {
    touched = true;
    setSorted(!isSorted);
  });
  window.addEventListener("resize", resize);
  resize();
  setTimeout(function () { if (!touched) setSorted(true); }, still.matches ? 0 : 700);
})();
