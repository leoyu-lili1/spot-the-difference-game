// 灯塔小镇找不同 · 主循环与输入：鼠标点、键盘、按钮、计时。
// Main loop and input: mouse clicks, keyboard, on-canvas buttons, timer.
(function () {
  var G = window.LighthouseGame;
  var R = window.LighthouseRender;
  var A = window.LighthouseAudio;
  var canvas = document.getElementById('game');
  var g = canvas.getContext('2d');
  var lastNow = performance.now();

  function loop(now) {
    var dt = Math.min(100, now - lastNow);
    lastNow = now;
    if (!window.__freezeTimer) G.tick(now, dt);
    R.render(g, now);
    requestAnimationFrame(loop);
  }

  // CSS 尺寸换算到 1280x720 逻辑坐标
  function toLogical(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * R.CW,
      y: (ev.clientY - rect.top) / rect.height * R.CH
    };
  }

  function hitButton(x, y) {
    var btns = R.buttonsFor(G.game.screen);
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
    }
    return null;
  }

  function panelHit(x, y) {
    // 返回 {panel: 0 左 / 1 右, x, y} 面板内坐标，否则 null
    var panels = [R.PANEL, R.PANEL2];
    for (var i = 0; i < panels.length; i++) {
      var p = panels[i];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        return { panel: i, x: x - p.x, y: y - p.y };
      }
    }
    return null;
  }

  function doButton(id) {
    var game = G.game;
    A.unlock();
    if (id === 'start' || id === 'again') { A.tap(); G.startGame(); }
    else if (id === 'next') { A.tap(); G.nextLevel(); }
    else if (id === 'retry') { A.tap(); G.startLevel(game.level.level); }
    else if (id === 'resume') { A.tap(); G.togglePause(); }
    else if (id === 'hint') { G.useHint(performance.now()); }
    else if (id === 'pause') { A.tap(); G.togglePause(); }
    else if (id === 'mute') {
      game.muted = A.toggleMute();
    } else if (id === 'replay') { A.tap(); G.startLevel(game.level.level); }
  }

  function doClick(x, y) {
    var game = G.game;
    A.unlock();
    var btn = hitButton(x, y);
    if (btn) { doButton(btn); return; }
    if (game.screen !== 'playing') return;
    var hit = panelHit(x, y);
    if (!hit) return;
    var scene = G.SCENES[game.level.level];
    var best = -1, bestD = 1e9;
    for (var i = 0; i < scene.diffs.length; i++) {
      if (game.level.found[i]) continue;
      var d = scene.diffs[i];
      var dist = Math.hypot(hit.x - d.x, hit.y - d.y);
      if (dist < d.r + 14 && dist < bestD) { best = i; bestD = dist; }
    }
    if (best >= 0) G.markFound(best);
    else G.wrongClick(hit.x, hit.y, hit.panel);
  }

  canvas.addEventListener('click', function (ev) {
    var p = toLogical(ev);
    doClick(p.x, p.y);
  });

  window.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    var game = G.game;
    if (k === ' ' || k === 'enter') {
      if (game.screen === 'title') { A.unlock(); G.startGame(); }
      else if (game.screen === 'clear') { G.nextLevel(); }
      else if (game.screen === 'victory' || game.screen === 'timeout') { G.startGame(); }
      ev.preventDefault();
    } else if (k === 'h') {
      if (game.screen === 'playing') G.useHint(performance.now());
    } else if (k === 'p' || k === 'escape') {
      if (game.screen === 'playing' || game.screen === 'paused') G.togglePause();
    } else if (k === 'm') {
      game.muted = A.toggleMute();
    } else if (k === 'r') {
      if (game.screen === 'playing' || game.screen === 'paused' || game.screen === 'timeout') {
        G.startLevel(game.level.level);
      }
    }
  });

  window.LighthouseShots.apply();
  requestAnimationFrame(loop);
})();
