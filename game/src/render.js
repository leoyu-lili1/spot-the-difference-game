// 灯塔小镇找不同 · 全部画面都画在一块 1280x720 的 canvas 上。
// Renderer: everything (HUD, both panels, markers, overlays) on one canvas.
(function () {
  var G = window.LighthouseGame;
  var SCENES = G.SCENES;
  var CW = 1280, CH = 720;
  var PANEL = { x: 24, y: 84, w: 600, h: 516 };
  var PANEL2 = { x: 656, y: 84, w: 600, h: 516 };

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  // 每帧返回当前画面的可点按钮，供 main.js 做点击命中。
  function buttonsFor(screen) {
    var list = [];
    if (screen === 'title') {
      list.push({ id: 'start', x: 490, y: 540, w: 300, h: 64 });
    } else if (screen === 'playing') {
      list.push({ id: 'hint', x: 24, y: 636, w: 200, h: 52 });
      list.push({ id: 'pause', x: 236, y: 636, w: 110, h: 52 });
      list.push({ id: 'mute', x: 358, y: 636, w: 110, h: 52 });
      list.push({ id: 'replay', x: 480, y: 636, w: 110, h: 52 });
    } else if (screen === 'paused') {
      list.push({ id: 'resume', x: 490, y: 420, w: 300, h: 64 });
    } else if (screen === 'clear') {
      list.push({ id: 'next', x: 490, y: 520, w: 300, h: 64 });
    } else if (screen === 'victory') {
      list.push({ id: 'again', x: 490, y: 540, w: 300, h: 64 });
    } else if (screen === 'timeout') {
      list.push({ id: 'retry', x: 490, y: 520, w: 300, h: 64 });
    }
    return list;
  }

  function drawButton(g, b, label, enabled) {
    g.fillStyle = enabled === false ? '#5a6478' : '#f2a541';
    roundRect(g, b.x, b.y, b.w, b.h, 12); g.fill();
    g.fillStyle = '#2b2118';
    g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function drawPanel(g, panel, levelIdx, variant, now) {
    var game = G.game, lv = game.level;
    g.save();
    g.beginPath(); g.rect(panel.x, panel.y, panel.w, panel.h); g.clip();
    var shakeX = 0, shakeY = 0;
    if (now < lv.shakeUntil) {
      shakeX = Math.sin(now / 28) * 4;
      shakeY = Math.cos(now / 31) * 3;
    }
    g.translate(panel.x + shakeX, panel.y + shakeY);
    SCENES[levelIdx].draw(g, variant);
    // 已找到的标记：金色圆环 + 星星，两边同位置各一个
    for (var i = 0; i < lv.found.length; i++) {
      if (!lv.found[i]) continue;
      var d = SCENES[levelIdx].diffs[i];
      g.strokeStyle = '#ffd94d'; g.lineWidth = 4;
      g.beginPath(); g.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#b3402f'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(d.x, d.y, d.r + 9, 0, Math.PI * 2); g.stroke();
      drawStar(g, d.x, d.y, 9, '#ffd94d');
    }
    // 提示脉冲：虚线圆环在未找到的那一处呼吸
    if (lv.hintSpot >= 0 && now < lv.hintUntil) {
      var hd = SCENES[levelIdx].diffs[lv.hintSpot];
      var pulse = 1 + 0.18 * Math.sin(now / 160);
      g.strokeStyle = 'rgba(255,217,77,0.95)'; g.lineWidth = 4;
      g.setLineDash([10, 7]);
      g.beginPath(); g.arc(hd.x, hd.y, (hd.r + 10) * pulse, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }
    // 点错的红叉：只画在被点的那一侧面板上
    if (lv.wrongFlash && now < lv.wrongFlash.until && lv.wrongFlash.panel === variant) {
      var wf = lv.wrongFlash;
      g.strokeStyle = '#e63946'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(wf.x - 12, wf.y - 12); g.lineTo(wf.x + 12, wf.y + 12);
      g.moveTo(wf.x + 12, wf.y - 12); g.lineTo(wf.x - 12, wf.y + 12);
      g.stroke();
    }
    g.restore();
    // 面板边框与角标
    g.strokeStyle = '#f2d8a0'; g.lineWidth = 4;
    g.strokeRect(panel.x, panel.y, panel.w, panel.h);
    g.fillStyle = 'rgba(20,27,61,0.85)';
    roundRect(g, panel.x + 10, panel.y + 10, 76, 34, 8); g.fill();
    g.fillStyle = '#fff7e0'; g.font = 'bold 20px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(variant === 0 ? '左图' : '右图', panel.x + 48, panel.y + 28);
  }

  function drawStar(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var an = -Math.PI / 2 + i * Math.PI / 5;
      var px = x + Math.cos(an) * rad, py = y + Math.sin(an) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }

  function drawHud(g, now) {
    var game = G.game, lv = game.level;
    var scene = SCENES[lv.level];
    g.fillStyle = '#232c52'; g.fillRect(0, 0, CW, 72);
    g.fillStyle = '#f7c948'; g.font = 'bold 26px sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('灯塔小镇找不同', 24, 37);
    g.fillStyle = '#cdd7ff'; g.font = '20px sans-serif';
    g.fillText(scene.name + ' · ' + scene.title, 300, 37);
    // 还剩几处：最大最显眼的计数
    var left = G.remaining();
    g.fillStyle = left <= 2 ? '#ff8a7a' : '#fff7e0';
    g.font = 'bold 30px sans-serif'; g.textAlign = 'center';
    g.fillText('还剩 ' + left + ' 个', 640, 37);
    g.fillStyle = lv.timeLeft <= 30 ? '#ff8a7a' : '#fff7e0';
    g.font = 'bold 26px sans-serif';
    g.fillText('⏱ ' + fmtTime(lv.timeLeft), 880, 37);
    g.fillStyle = '#f7c948';
    g.fillText('得分 ' + game.score, 1060, 37);
    // 底部操作条（只在进行中显示；过关/通关/超时画面由覆盖层接管）
    g.fillStyle = '#232c52'; g.fillRect(0, 616, CW, 104);
    if (game.screen === 'playing') {
      var btns = buttonsFor('playing');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        var label = b.id === 'hint' ? '提示 H（剩 ' + lv.hintsLeft + '）'
          : b.id === 'pause' ? '暂停 P' : b.id === 'mute' ? (game.muted ? '音量 M ✕' : '音量 M')
          : '重玩 R';
        drawButton(g, b, label, b.id === 'hint' ? lv.hintsLeft > 0 : true);
      }
    }
    g.fillStyle = '#cdd7ff'; g.font = '19px sans-serif'; g.textAlign = 'left';
    g.fillText('点出左右两图不一样的地方 · H 提示 · P 暂停 · M 静音 · R 重玩', 620, 662);
    if (game.message && now < game.messageUntil) {
      g.fillStyle = '#ff8a7a'; g.font = 'bold 22px sans-serif';
      g.fillText(game.message, 620, 626);
    }
    void now;
  }

  function overlay(g, title, lines, btn, btnLabel) {
    g.fillStyle = 'rgba(16,20,44,0.72)'; g.fillRect(0, 0, CW, CH);
    g.fillStyle = '#fff7e0';
    roundRect(g, 340, 150, 600, 420, 20); g.fill();
    g.fillStyle = '#232c52'; g.font = 'bold 40px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(title, 640, 215);
    g.font = '22px sans-serif'; g.fillStyle = '#3a4668';
    for (var i = 0; i < lines.length; i++) g.fillText(lines[i], 640, 285 + i * 40);
    if (btn) drawButton(g, btn, btnLabel, true);
  }

  function render(g, now) {
    var game = G.game;
    g.clearRect(0, 0, CW, CH);
    g.fillStyle = '#1c2440'; g.fillRect(0, 0, CW, CH);
    if (game.screen === 'title') {
      // 标题画面也露出第一关的双图，方便截图一眼看懂玩法
      drawPanel(g, PANEL, 0, 0, now);
      drawPanel(g, PANEL2, 0, 1, now);
      drawHud(g, now);
      overlay(g, '灯塔小镇找不同', [
        '左右两张图看起来一样，其实藏着不同。',
        '点出不一样的地方：每关 7–9 处，找全过关。',
        '点错扣 5 秒，时间用完要重来；H 是提示。',
        '三关全通，灯塔的光就亮起来了。'
      ], { x: 490, y: 540, w: 300, h: 64 }, '开始游戏');
      return;
    }
    drawPanel(g, PANEL, game.level.level, 0, now);
    drawPanel(g, PANEL2, game.level.level, 1, now);
    drawHud(g, now);
    if (game.screen === 'clear') {
      var scene = SCENES[game.level.level];
      overlay(g, scene.name + '完成！', [
        '找全了 ' + scene.diffs.length + ' 处不同。',
        '时间奖励 +' + game.level.clearBonus + ' 分',
        '总分：' + game.score
      ], { x: 490, y: 520, w: 300, h: 64 }, '下一关 →');
    } else if (game.screen === 'victory') {
      overlay(g, '通关！灯塔亮起来了', [
        '三关全通，共找到 ' + game.totalFound + ' 处不同。',
        '总分：' + game.score,
        '谢谢你帮灯塔小镇找回了所有不同。'
      ], { x: 490, y: 540, w: 300, h: 64 }, '再玩一次');
    } else if (game.screen === 'timeout') {
      overlay(g, '时间到！', [
        '这一关没能找全，还差 ' + G.remaining() + ' 处。',
        '别急，再试一次，位置都记住了。'
      ], { x: 490, y: 520, w: 300, h: 64 }, '重玩本关');
    } else if (game.screen === 'paused') {
      overlay(g, '已暂停', ['点继续回到游戏，计时也跟着停。'], null, '');
      drawButton(g, { x: 490, y: 420, w: 300, h: 64 }, '继续游戏', true);
    }
  }

  window.LighthouseRender = {
    render: render, buttonsFor: buttonsFor,
    PANEL: PANEL, PANEL2: PANEL2, CW: CW, CH: CH
  };
})();
