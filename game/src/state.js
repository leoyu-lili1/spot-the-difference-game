// 灯塔小镇找不同 · 游戏状态机：标题 / 进行 / 过关 / 通关 / 超时 / 暂停。
// State machine for Lighthouse Town: title, playing, level-clear, victory,
// time-up and paused. One level's clock only runs while playing.
(function () {
  var SCENES = window.LighthouseScenes;
  var WRONG_PENALTY = 5;      // 点错一次扣 5 秒
  var FIND_POINTS = 100;      // 找到一处 +100 分
  var HINTS_PER_LEVEL = 3;    // 每关 3 个提示

  function freshLevelState(levelIdx) {
    var found = [];
    for (var i = 0; i < SCENES[levelIdx].diffs.length; i++) found.push(false);
    return {
      level: levelIdx,
      found: found,
      foundCount: 0,
      timeLeft: SCENES[levelIdx].seconds,
      hintsLeft: HINTS_PER_LEVEL,
      hintSpot: -1,        // 正在脉冲提示的 difference 下标，-1 为无
      hintUntil: 0,        // 提示脉冲结束的时间戳（ms）
      wrongStreak: 0,
      wrongFlash: null,    // {x, y, panel, until} 点错的红叉
      shakeUntil: 0,
      clearBonus: 0
    };
  }

  var game = {
    screen: 'title',        // title | playing | clear | victory | timeout | paused
    level: freshLevelState(0),
    score: 0,
    totalFound: 0,
    pausedFrom: null,       // 暂停前是哪个画面（playing）
    muted: false,
    message: '',
    messageUntil: 0,
    startStamp: 0,          // 本关开始的 performance.now
    elapsedMs: 0
  };

  function startGame() {
    game.score = 0;
    game.totalFound = 0;
    game.level = freshLevelState(0);
    game.screen = 'playing';
    game.startStamp = performance.now();
    game.elapsedMs = 0;
    game.message = '';
  }

  function startLevel(idx) {
    game.level = freshLevelState(idx);
    game.screen = 'playing';
    game.startStamp = performance.now();
    game.elapsedMs = 0;
    game.message = '';
  }

  function remaining() {
    var scene = SCENES[game.level.level];
    return scene.diffs.length - game.level.foundCount;
  }

  function markFound(idx) {
    var lv = game.level;
    if (lv.found[idx]) return false;
    lv.found[idx] = true;
    lv.foundCount++;
    game.totalFound++;
    game.score += FIND_POINTS;
    lv.wrongStreak = 0;
    window.LighthouseAudio.chime();
    if (lv.foundCount === SCENES[lv.level].diffs.length) {
      var bonus = Math.ceil(lv.timeLeft) * 5;
      lv.clearBonus = bonus;
      game.score += bonus;
      if (lv.level === SCENES.length - 1) {
        game.screen = 'victory';
        window.LighthouseAudio.victory();
      } else {
        game.screen = 'clear';
        window.LighthouseAudio.fanfare();
      }
    }
    return true;
  }

  function wrongClick(panelX, panelY, panel) {
    var lv = game.level;
    lv.timeLeft = Math.max(0, lv.timeLeft - WRONG_PENALTY);
    lv.wrongStreak++;
    lv.wrongFlash = { x: panelX, y: panelY, panel: panel, until: performance.now() + 700 };
    lv.shakeUntil = performance.now() + 250;
    game.message = '点错了，扣 5 秒！';
    game.messageUntil = performance.now() + 1200;
    window.LighthouseAudio.buzz();
    if (lv.timeLeft <= 0) game.screen = 'timeout';
  }

  function useHint(now) {
    var lv = game.level;
    if (lv.hintsLeft <= 0 || game.screen !== 'playing') return false;
    var unfound = [];
    for (var i = 0; i < lv.found.length; i++) if (!lv.found[i]) unfound.push(i);
    if (unfound.length === 0) return false;
    // 提示最靠左上方还没找到的那一处：稳定、可复现。
    unfound.sort(function (a, b) {
      var da = SCENES[lv.level].diffs[a], db = SCENES[lv.level].diffs[b];
      return (da.y - db.y) || (da.x - db.x);
    });
    lv.hintsLeft--;
    lv.hintSpot = unfound[0];
    lv.hintUntil = now + 2000;
    window.LighthouseAudio.hintTone();
    return true;
  }

  function tick(now, dtMs) {
    if (game.screen !== 'playing') return;
    var lv = game.level;
    lv.timeLeft -= dtMs / 1000;
    if (lv.hintSpot >= 0 && now > lv.hintUntil) lv.hintSpot = -1;
    if (lv.timeLeft <= 0) {
      lv.timeLeft = 0;
      game.screen = 'timeout';
    }
  }

  function togglePause() {
    if (game.screen === 'playing') {
      game.pausedFrom = 'playing';
      game.screen = 'paused';
    } else if (game.screen === 'paused') {
      game.screen = game.pausedFrom || 'playing';
    }
  }

  function nextLevel() { startLevel(game.level.level + 1); }

  window.LighthouseGame = {
    game: game, SCENES: SCENES, HINTS_PER_LEVEL: HINTS_PER_LEVEL,
    startGame: startGame, startLevel: startLevel, remaining: remaining,
    markFound: markFound, wrongClick: wrongClick, useHint: useHint,
    tick: tick, togglePause: togglePause, nextLevel: nextLevel
  };
})();
