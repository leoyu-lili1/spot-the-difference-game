// 灯塔小镇找不同 · 三个场景全部用代码画在 canvas 上，没有外部图片。
// 每关的 draw(g, variant) 画同一幅图：variant 0 是左图，1 是右图，
// 右图在 diffs 标出的位置上少画 / 改画一个小元素。
// Lighthouse Town: all three scenes are drawn in code; variant 1 hides/changes
// one small element at each difference spot.
(function () {
  var W = 600, H = 516;

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function sky(g, top, bottom) {
    var gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function cloud(g, x, y, s, color) {
    g.fillStyle = color || '#ffffff';
    circle(g, x, y, 16 * s); g.fill();
    circle(g, x + 18 * s, y + 4 * s, 12 * s); g.fill();
    circle(g, x - 18 * s, y + 5 * s, 11 * s); g.fill();
  }
  function gull(g, x, y, s) {
    g.strokeStyle = '#33415e'; g.lineWidth = 2.4 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 10 * s, y); g.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
    g.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 10 * s, y); g.stroke();
  }
  function lantern(g, x, y, r, color) {
    g.fillStyle = color;
    circle(g, x, y, r); g.fill();
    g.fillStyle = '#f7c948';
    g.fillRect(x - r * 0.28, y - r - 5, r * 0.56, 5);
    g.fillRect(x - r * 0.28, y + r, r * 0.56, 5);
    g.strokeStyle = 'rgba(120,40,20,0.55)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y - r + 3); g.lineTo(x, y + r - 3); g.stroke();
  }
  function cat(g, x, y, s, color) {
    g.fillStyle = color;
    circle(g, x, y, 11 * s); g.fill();                       // 头
    g.beginPath(); g.moveTo(x - 8 * s, y - 8 * s); g.lineTo(x - 5 * s, y - 17 * s); g.lineTo(x - 1 * s, y - 9 * s); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + 8 * s, y - 8 * s); g.lineTo(x + 5 * s, y - 17 * s); g.lineTo(x + 1 * s, y - 9 * s); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(x + 2 * s, y + 14 * s, 15 * s, 9 * s, 0, 0, Math.PI * 2); g.fill(); // 身
    g.strokeStyle = color; g.lineWidth = 4 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + 15 * s, y + 18 * s); g.quadraticCurveTo(x + 26 * s, y + 12 * s, x + 24 * s, y + 2 * s); g.stroke();
  }

  // ---------------- 第一关：白天小镇街景 · 7 处不同 ----------------
  function drawTown(g, v) {
    sky(g, '#8ecfec', '#e8f7ff');
    if (!v) { // 右图没有太阳
      g.fillStyle = '#ffd94d'; circle(g, 505, 62, 30); g.fill();
      g.strokeStyle = 'rgba(255,217,77,0.8)'; g.lineWidth = 4;
      for (var a = 0; a < 8; a++) {
        var an = a * Math.PI / 4;
        g.beginPath(); g.moveTo(505 + Math.cos(an) * 38, 62 + Math.sin(an) * 38);
        g.lineTo(505 + Math.cos(an) * 48, 62 + Math.sin(an) * 48); g.stroke();
      }
    }
    cloud(g, 120, 70, 1.1); cloud(g, 330, 48, 0.8); cloud(g, 430, 130, 0.7);
    g.fillStyle = '#9ecf8e'; // 远山
    g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(140, 210, 300, 292);
    g.quadraticCurveTo(450, 220, 600, 296); g.lineTo(600, 516); g.lineTo(0, 516); g.closePath(); g.fill();
    // 三栋房子
    house(g, 40, 260, 150, 150, '#ffe3b3', '#e2725b');
    house(g, 230, 230, 170, 180, '#cdeffd', '#4a7fb5');
    house(g, 430, 270, 140, 140, '#fff1c9', '#7ba05b');
    // 中间房子二楼窗户：左亮右暗
    g.fillStyle = v ? '#5b6b7c' : '#ffe98a';
    g.fillRect(300, 262, 26, 30); g.fillRect(336, 262, 26, 30);
    g.strokeStyle = '#7a5a3a'; g.lineWidth = 2;
    g.strokeRect(300, 262, 26, 30); g.strokeRect(336, 262, 26, 30);
    // 左房烟囱的烟：右图没有
    g.fillStyle = '#8a6d4b'; g.fillRect(66, 218, 16, 44);
    if (!v) {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      circle(g, 74, 200, 9); g.fill(); circle(g, 82, 182, 12); g.fill(); circle(g, 70, 164, 10); g.fill();
    }
    // 大树 + 苹果：右图少一个苹果
    g.fillStyle = '#7a4a21'; g.fillRect(78, 330, 16, 80);
    g.fillStyle = '#3f9e4d';
    circle(g, 86, 300, 46); g.fill(); circle(g, 52, 330, 30); g.fill(); circle(g, 122, 332, 30); g.fill();
    g.fillStyle = '#e94f37';
    circle(g, 66, 296, 7); g.fill(); circle(g, 108, 316, 7); g.fill();
    if (!v) { circle(g, 86, 268, 7); g.fill(); }
    // 商店招牌：左“茶”右“菜”
    g.fillStyle = '#b3402f'; rr(g, 96, 316, 64, 34, 6); g.fill();
    g.fillStyle = '#fff7e0'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(v ? '菜' : '茶', 128, 334);
    // 门口灯笼：右图没有
    if (!v) lantern(g, 452, 388, 15, '#d9382b');
    // 墙上的猫：左橘右灰
    cat(g, 528, 452, 1, v ? '#9aa5b1' : '#f08c2e');
    // 石板路
    g.fillStyle = '#cbb89a'; g.fillRect(0, 410, 600, 106);
    g.strokeStyle = 'rgba(122,90,58,0.5)'; g.lineWidth = 2;
    for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 436 + i * 16); g.lineTo(600, 436 + i * 16); g.stroke(); }
    for (var j = 0; j < 8; j++) { g.beginPath(); g.moveTo(70 + j * 72, 410); g.lineTo(70 + j * 72, 516); g.stroke(); }
  }
  function house(g, x, y, w, h, wall, roof) {
    g.fillStyle = wall; g.fillRect(x, y, w, h);
    g.fillStyle = roof;
    g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + w / 2, y - 52); g.lineTo(x + w + 10, y); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.fillRect(x + 18, y + 58, 26, 30); g.fillRect(x + w - 46, y + 58, 26, 30);
    g.strokeStyle = '#7a5a3a'; g.lineWidth = 2;
    g.strokeRect(x + 18, y + 58, 26, 30); g.strokeRect(x + w - 46, y + 58, 26, 30);
    g.fillStyle = '#6b4a2f'; g.fillRect(x + w / 2 - 16, y + h - 52, 32, 52);
    g.fillStyle = '#f7c948'; circle(g, x + w / 2 + 12, y + h - 26, 3); g.fill();
  }

  // ---------------- 第二关：夜市灯笼街 · 8 处不同 ----------------
  function drawNightMarket(g, v) {
    sky(g, '#141b3d', '#3a2b63');
    g.fillStyle = '#fff'; // 星星
    var stars = [[60, 60], [150, 40], [260, 70], [380, 36], [470, 80], [540, 40], [200, 100], [330, 110]];
    for (var s = 0; s < stars.length; s++) { circle(g, stars[s][0], stars[s][1], 2.2); g.fill(); }
    // 月亮：左满月右残月
    g.fillStyle = '#ffeec2'; circle(g, 512, 58, 26); g.fill();
    if (v) { g.fillStyle = '#2a3160'; circle(g, 522, 52, 22); g.fill(); }
    // 灯笼串
    g.strokeStyle = '#0e1330'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(300, 150, 600, 92); g.stroke();
    var lx = [70, 150, 230, 310, 390, 470, 545];
    for (var i = 0; i < lx.length; i++) {
      if (v && i === 2) continue; // 右图少一盏灯笼
      lantern(g, lx[i], 118 + (i % 2) * 8, 14, i % 2 ? '#f2a541' : '#d9382b');
    }
    // 彩旗
    g.strokeStyle = '#0e1330'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 170); g.quadraticCurveTo(300, 210, 600, 168); g.stroke();
    var flags = ['#e94f37', '#f7c948', '#3f9e4d', '#4a90d9', '#9b59b6'];
    for (var f = 0; f < 7; f++) {
      if (v && f === 3) continue; // 右图少一面旗
      g.fillStyle = flags[f % 5];
      var fx = 40 + f * 78;
      g.beginPath(); g.moveTo(fx, 176); g.lineTo(fx + 26, 176); g.lineTo(fx + 13, 204); g.closePath(); g.fill();
    }
    // 三个摊位
    stall(g, 50, 250, 150, '#e2725b', '糖');
    stall(g, 230, 240, 170, '#4a7fb5', '灯');
    stall(g, 430, 255, 130, '#7ba05b', '面');
    // 左摊招牌：左“糖”右“汤”
    g.fillStyle = '#fff7e0'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(v ? '汤' : '糖', 125, 292);
    // 糖葫芦：左 4 颗右 5 颗
    g.strokeStyle = '#7a4a21'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(330, 330); g.lineTo(330, 400); g.stroke();
    var berries = v ? 5 : 4;
    for (var b = 0; b < berries; b++) {
      g.fillStyle = '#e63946'; circle(g, 330, 342 + b * 13, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)'; circle(g, 327, 339 + b * 13, 2.5); g.fill();
    }
    // 中间摊上的灯笼：左红右绿
    lantern(g, 430, 320, 16, v ? '#3f9e4d' : '#d9382b');
    // 地面西瓜：左 1 个右 2 个
    g.fillStyle = '#2e7d32';
    g.beginPath(); g.ellipse(480, 452, 26, 16, 0, 0, Math.PI * 2); g.fill();
    if (v) { g.beginPath(); g.ellipse(528, 458, 22, 14, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = '#1b5e20'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(480, 452, 26, 16, 0, 0, Math.PI * 2); g.stroke();
    // 摊位下的猫：右图没有
    if (!v) cat(g, 90, 470, 0.9, '#f08c2e');
    // 石板路
    g.fillStyle = '#4a3f6b'; g.fillRect(0, 430, 600, 86);
    g.fillStyle = 'rgba(247,201,72,0.25)';
    for (var k = 0; k < 6; k++) { g.fillRect(40 + k * 96, 470, 44, 6); }
  }
  function stall(g, x, y, w, color, sign) {
    g.fillStyle = '#5b4632'; g.fillRect(x + 8, y + 90, w - 16, 90);
    g.fillStyle = color; // 条纹棚顶
    rr(g, x, y, w, 40, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 4; i++) g.fillRect(x + 10 + i * (w / 4), y, w / 8, 40);
    g.fillStyle = '#fff7e0'; rr(g, x + w / 2 - 26, y + 48, 52, 34, 6); g.fill();
    g.fillStyle = '#b3402f'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(sign, x + w / 2, y + 66);
    g.fillStyle = '#f7c948'; // 摊上货物
    for (var j = 0; j < 5; j++) { circle(g, x + 20 + j * 26, y + 118, 9); g.fill(); }
  }

  // ---------------- 第三关：海边灯塔黄昏 · 9 处不同 ----------------
  function drawLighthouse(g, v) {
    sky(g, '#ff9a5c', '#ffd9a0');
    g.fillStyle = '#ff7b54'; circle(g, 300, 430, 66); g.fill(); // 落日
    g.fillStyle = 'rgba(255,255,255,0.9)';
    cloud(g, 120, 80, 1.0, '#ffe3c2'); cloud(g, 420, 60, 0.8, '#ffe3c2');
    if (!v) cloud(g, 520, 130, 0.7, '#ffe3c2'); // 右图少一朵云
    gull(g, 150, 110, 1); gull(g, 210, 90, 0.9);
    if (!v) gull(g, 450, 120, 1); // 右图少一只海鸥
    // 大海
    g.fillStyle = '#2f6fb2'; g.fillRect(0, 300, 600, 216);
    g.fillStyle = '#4a90d9'; g.fillRect(0, 300, 600, 26);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.lineCap = 'round';
    for (var wv = 0; wv < 5; wv++) {
      g.beginPath(); g.moveTo(30 + wv * 40, 350 + wv * 22);
      g.quadraticCurveTo(90 + wv * 40, 340 + wv * 22, 150 + wv * 40, 350 + wv * 22); g.stroke();
    }
    if (!v) { // 右图少一道浪花
      g.beginPath(); g.moveTo(180, 452); g.quadraticCurveTo(240, 442, 300, 452); g.stroke();
    }
    // 沙滩
    g.fillStyle = '#f2d8a0'; g.fillRect(0, 440, 600, 76);
    // 灯塔
    g.fillStyle = '#f4f1e8'; g.fillRect(272, 150, 56, 160);
    g.fillStyle = '#d9382b'; g.fillRect(272, 190, 56, 26); g.fillRect(272, 250, 56, 26);
    g.fillStyle = '#33415e'; g.fillRect(266, 130, 68, 22);
    g.fillStyle = v ? '#5b6b7c' : '#ffe98a'; // 灯室：左亮右暗
    g.fillRect(278, 134, 44, 14);
    g.fillStyle = '#33415e';
    g.beginPath(); g.moveTo(266, 130); g.lineTo(300, 104); g.lineTo(334, 130); g.closePath(); g.fill();
    if (!v) { // 左图灯塔光束，右图没有
      g.fillStyle = 'rgba(255,240,170,0.55)';
      g.beginPath(); g.moveTo(334, 140); g.lineTo(560, 96); g.lineTo(560, 172); g.lineTo(334, 150); g.closePath(); g.fill();
    }
    // 近处帆船：右图帆少一条纹
    g.fillStyle = '#6b4a2f'; g.fillRect(128, 316, 6, 66);
    g.fillStyle = '#fff7e0';
    g.beginPath(); g.moveTo(134, 322); g.lineTo(134, 384); g.lineTo(196, 384); g.closePath(); g.fill();
    if (!v) { g.fillStyle = '#d9382b'; g.fillRect(134, 348, 44, 8); }
    g.fillStyle = '#8a5a2b';
    g.beginPath(); g.moveTo(104, 384); g.lineTo(212, 384); g.lineTo(196, 404); g.lineTo(120, 404); g.closePath(); g.fill();
    // 远处小船：右图没有
    if (!v) {
      g.fillStyle = '#5b4632';
      g.beginPath(); g.moveTo(500, 250); g.lineTo(544, 250); g.lineTo(534, 262); g.lineTo(510, 262); g.closePath(); g.fill();
      g.fillRect(520, 232, 4, 20);
      g.fillStyle = '#fff7e0';
      g.beginPath(); g.moveTo(524, 234); g.lineTo(524, 250); g.lineTo(544, 250); g.closePath(); g.fill();
    }
    // 岩石 + 小花：右图没有花
    g.fillStyle = '#7d7468';
    g.beginPath(); g.ellipse(540, 470, 52, 26, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(500, 482, 30, 18, 0, 0, Math.PI * 2); g.fill();
    if (!v) {
      g.fillStyle = '#e94f9e';
      for (var p = 0; p < 5; p++) {
        var pa = p * Math.PI * 2 / 5;
        circle(g, 540 + Math.cos(pa) * 7, 448 + Math.sin(pa) * 7, 4); g.fill();
      }
      g.fillStyle = '#f7c948'; circle(g, 540, 448, 3.5); g.fill();
    }
    // 沙滩伞：左红右蓝
    g.fillStyle = v ? '#4a90d9' : '#d9382b';
    g.beginPath(); g.moveTo(448, 420); g.quadraticCurveTo(480, 384, 512, 420); g.closePath(); g.fill();
    g.strokeStyle = '#6b4a2f'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(480, 420); g.lineTo(480, 452); g.stroke();
    // 沙滩球
    g.fillStyle = '#fff'; circle(g, 120, 480, 12); g.fill();
    g.fillStyle = '#e94f37'; g.beginPath(); g.arc(120, 480, 12, -0.6, 0.9); g.lineTo(120, 480); g.closePath(); g.fill();
  }

  window.LighthouseScenes = [
    {
      name: '第一关', title: '白天小镇街景', seconds: 180,
      diffs: [
        { x: 505, y: 62, r: 34, label: '太阳' },
        { x: 74, y: 182, r: 26, label: '烟囱的烟' },
        { x: 318, y: 277, r: 24, label: '二楼窗户' },
        { x: 528, y: 452, r: 26, label: '墙上的猫' },
        { x: 128, y: 333, r: 24, label: '招牌的字' },
        { x: 86, y: 268, r: 20, label: '树上的苹果' },
        { x: 452, y: 388, r: 22, label: '门口灯笼' }
      ],
      draw: drawTown
    },
    {
      name: '第二关', title: '夜市灯笼街', seconds: 150,
      diffs: [
        { x: 512, y: 58, r: 30, label: '月亮' },
        { x: 230, y: 122, r: 22, label: '灯笼串' },
        { x: 125, y: 292, r: 24, label: '摊位招牌' },
        { x: 330, y: 394, r: 20, label: '糖葫芦' },
        { x: 430, y: 320, r: 24, label: '摊上灯笼' },
        { x: 528, y: 458, r: 26, label: '地上的西瓜' },
        { x: 274, y: 190, r: 22, label: '彩旗' },
        { x: 90, y: 470, r: 24, label: '摊位下的猫' }
      ],
      draw: drawNightMarket
    },
    {
      name: '第三关', title: '海边灯塔黄昏', seconds: 120,
      diffs: [
        { x: 380, y: 134, r: 30, label: '灯塔光束' },
        { x: 158, y: 352, r: 24, label: '船帆条纹' },
        { x: 450, y: 120, r: 20, label: '海鸥' },
        { x: 520, y: 130, r: 26, label: '云朵' },
        { x: 480, y: 402, r: 26, label: '沙滩伞' },
        { x: 540, y: 448, r: 20, label: '岩石上的花' },
        { x: 300, y: 141, r: 18, label: '灯室' },
        { x: 240, y: 447, r: 24, label: '浪花' },
        { x: 522, y: 247, r: 22, label: '远处小船' }
      ],
      draw: drawLighthouse
    }
  ];
})();
