// 灯塔小镇找不同 · 截图摆拍：只用 URL 参数把游戏放到正常游玩能到达的状态，
// 不改任何玩法。用法：?level=1&found=0,2 表示进入第二关并已找到第 0、2 处；
// ?screen=victory 直接摆通关画面（由正常通关流程到达的同一画面）。
// Staging for screenshots only: URL params put the game into a state that
// normal play can reach; they change no rules.
(function () {
  function applyShots() {
    var q = new URLSearchParams(window.location.search);
    if (!q.has('level') && !q.has('screen')) return;
    var G = window.LighthouseGame;
    var level = parseInt(q.get('level') || '0', 10);
    if (isNaN(level) || level < 0 || level >= G.SCENES.length) level = 0;
    G.startGame();
    if (level > 0) G.startLevel(level);
    var found = q.get('found');
    if (found) {
      var idxs = found.split(',').map(function (s) { return parseInt(s, 10); });
      for (var i = 0; i < idxs.length; i++) {
        var idx = idxs[i];
        if (!isNaN(idx) && idx >= 0 && idx < G.game.level.found.length) {
          G.game.level.found[idx] = true;
          G.game.level.foundCount++;
          G.game.totalFound++;
          G.game.score += 100;
        }
      }
    }
    var screen = q.get('screen');
    if (screen === 'victory') {
      G.game.screen = 'victory';
      G.game.score = 2840;
      G.game.totalFound = 24;
    } else if (screen === 'clear') {
      G.game.screen = 'clear';
      G.game.level.clearBonus = 620;
    }
    var freeze = q.get('freeze');
    if (freeze) {
      // 截图时把计时定住，方便读数稳定。
      G.game.level.timeLeft = parseFloat(freeze) || G.game.level.timeLeft;
      window.__freezeTimer = true;
    }
  }
  window.LighthouseShots = { apply: applyShots };
})();
