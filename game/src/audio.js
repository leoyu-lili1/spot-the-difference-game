// 灯塔小镇找不同 · 全部音效都由 WebAudio 合成，没有任何音频文件。
// Lighthouse Town spot-the-difference: every sound is synthesized.
(function () {
  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, startAt, dur, type, vol, slideTo) {
    var ac = ensureCtx();
    if (!ac || muted) return;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime + startAt);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + startAt + dur);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(vol || 0.18, ac.currentTime + startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + dur + 0.05);
  }

  // 找到不同：清脆的双音叮咚
  function chime() { tone(880, 0, 0.22, 'sine', 0.2); tone(1318.5, 0.09, 0.35, 'sine', 0.18); }
  // 点错：低沉的嗡鸣
  function buzz() { tone(160, 0, 0.18, 'sawtooth', 0.07, 110); }
  // 提示：轻柔的上行闪音
  function hintTone() { tone(1046.5, 0, 0.15, 'triangle', 0.12); tone(1568, 0.08, 0.2, 'triangle', 0.1); }
  // 过关：四音上行琶音
  function fanfare() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.11, 0.3, 'triangle', 0.16);
  }
  // 通关：更长的胜利旋律
  function victory() {
    var notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.12, 0.32, 'triangle', 0.16);
  }
  // 普通点击
  function tap() { tone(660, 0, 0.07, 'sine', 0.08); }

  window.LighthouseAudio = {
    chime: chime, buzz: buzz, hintTone: hintTone,
    fanfare: fanfare, victory: victory, tap: tap,
    unlock: ensureCtx,
    isMuted: function () { return muted; },
    toggleMute: function () { muted = !muted; return muted; }
  };
})();
