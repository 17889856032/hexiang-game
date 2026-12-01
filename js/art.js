/* =========================================================
   珠事香宜 · 手绘感 SVG 图形库
   ========================================================= */
(function (global) {
  'use strict';

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var ink = '#4a3a2c';

  /* ---------- 香材图谱 ---------- */
  function herb(h, opts) {
    opts = opts || {};
    var seed = hash(h.id || h.name || 'x');
    var R = rng(seed);
    var c = h.color || '#9c7b52';
    var a = h.accent || '#e0cba4';
    var art = h.art || 'leaf';
    var id = 'hg' + seed.toString(36);
    var out = [];
    var body = '';

    function rr(x, y, w, hh, r) {
      return 'M' + x + ' ' + (y + r) + 'q0 -' + r + ' ' + r + ' -' + r + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r +
        'v' + (hh - 2 * r) + 'q0 ' + r + ' -' + r + ' ' + r + 'h-' + (w - 2 * r) + 'q-' + r + ' 0 -' + r + ' -' + r + 'z';
    }

    if (art === 'shell') {
      // 圆果壳 + 龟裂
      for (var s = 0; s < 3; s++) {
        var cx = 60 + (R() - 0.5) * 34, cy = 66 + (R() - 0.5) * 26, r = 18 + R() * 9;
        body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + id + 'g)" stroke="' + ink + '" stroke-width="0.9" opacity="' + (0.75 + R() * 0.25) + '"/>';
        for (var k = 0; k < 7; k++) {
          var ang = R() * 6.28, len = r * (0.35 + R() * 0.5);
          var x2 = cx + Math.cos(ang) * len, y2 = cy + Math.sin(ang) * len;
          body += '<path d="M' + (cx + Math.cos(ang) * r * 0.15).toFixed(1) + ' ' + (cy + Math.sin(ang) * r * 0.15).toFixed(1) +
            'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="' + ink + '" stroke-width="0.45" opacity="0.4" fill="none"/>';
        }
        body += '<circle cx="' + (cx - r * 0.3) + '" cy="' + (cy - r * 0.35) + '" r="' + (r * 0.22) + '" fill="' + a + '" opacity="0.35"/>';
      }
    } else if (art === 'peel') {
      // 卷起的果皮
      for (var p = 0; p < 3; p++) {
        var ox = 58 + (R() - 0.5) * 30, oy = 64 + (R() - 0.5) * 22, sc = 0.8 + R() * 0.4;
        body += '<g transform="translate(' + ox + ' ' + oy + ') scale(' + sc + ') rotate(' + ((R() - 0.5) * 60).toFixed(0) + ')">' +
          '<path d="M-16 6q-4 -16 8 -22t22 4 4 20-14 10-20-12z" fill="' + c + '" stroke="' + ink + '" stroke-width="0.9"/>' +
          '<path d="M-12 4q-2 -11 7 -15t16 3 3 14-11 7-15-9z" fill="' + a + '" opacity="0.55"/>' +
          '<path d="M-8 -12q10 -2 16 8" stroke="' + ink + '" stroke-width="0.4" fill="none" opacity="0.45"/>' +
          '<circle cx="1" cy="-2" r="0.9" fill="' + ink + '" opacity="0.5"/><circle cx="7" cy="4" r="0.8" fill="' + ink + '" opacity="0.45"/>' +
          '</g>';
      }
    } else if (art === 'wood' || art === 'resinwood') {
      var n = art === 'wood' ? 4 : 3;
      for (var w = 0; w < n; w++) {
        var wx = 34 + w * 14 + (R() - 0.5) * 6, wy = 42 + (R() - 0.5) * 14, wh = 44 + R() * 14, ww = 10 + R() * 4;
        body += '<g transform="translate(' + wx.toFixed(1) + ' ' + wy.toFixed(1) + ') rotate(' + (-18 + w * 9 + (R() - 0.5) * 6).toFixed(0) + ')">' +
          '<path d="' + rr(0, 0, ww, wh, 2) + '" fill="' + (art === 'resinwood' ? '#3f2d21' : c) + '" stroke="' + ink + '" stroke-width="0.85"/>' +
          '<path d="M' + (ww * 0.35) + ' 3v' + (wh - 6) + 'M' + (ww * 0.65) + ' 5v' + (wh - 10) + '" stroke="' + (art === 'resinwood' ? '#8a6a44' : a) + '" stroke-width="1.1" opacity="0.6"/>';
        if (art === 'resinwood') {
          body += '<path d="M' + (ww * 0.5) + ' 8q4 8 -1 14t2 12" stroke="#a8865c" stroke-width="0.9" fill="none" opacity="0.6"/>';
        }
        body += '</g>';
      }
    } else if (art === 'grass' || art === 'fiber') {
      var stems = art === 'grass' ? 9 : 16;
      for (var g = 0; g < stems; g++) {
        var bx = 60 + (R() - 0.5) * 20, tipx = 60 + (R() - 0.5) * 80, tipy = 22 + R() * 30;
        body += '<path d="M' + bx.toFixed(1) + ' 104Q' + ((bx + tipx) / 2 + (R() - 0.5) * 10).toFixed(1) + ' ' + (60 + R() * 15).toFixed(1) + ' ' + tipx.toFixed(1) + ' ' + tipy.toFixed(1) + '" stroke="' + c + '" stroke-width="' + (art === 'grass' ? 1.6 : 0.7) + '" fill="none" opacity="' + (0.5 + R() * 0.5) + '"/>';
        if (art === 'grass' && R() > 0.4) {
          body += '<path d="M' + (bx + (tipx - bx) * 0.4).toFixed(1) + ' ' + (80 - R() * 10).toFixed(1) + 'q-8 -7 -14 -5" stroke="' + c + '" stroke-width="1.2" fill="none" opacity="0.55"/>';
        }
      }
    } else if (art === 'leaf') {
      for (var l = 0; l < 5; l++) {
        var lx = 60 + (R() - 0.5) * 36, ly = 58 + (R() - 0.5) * 20, rot = (R() - 0.5) * 100, sz = 0.75 + R() * 0.45;
        body += '<g transform="translate(' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ') rotate(' + rot.toFixed(0) + ') scale(' + sz.toFixed(2) + ')">' +
          '<path d="M0 18C-16 4 -14 -16 0 -24 14 -16 16 4 0 18Z" fill="' + c + '" stroke="' + ink + '" stroke-width="1" opacity="0.92"/>' +
          '<path d="M0 16V-21" stroke="' + a + '" stroke-width="1" opacity="0.8"/>' +
          '<path d="M0 2l-9 -7M0 -5l9 -7M0 -12l-7 -6M0 8l8 -6" stroke="' + a + '" stroke-width="0.7" opacity="0.7"/>' +
          '<path d="M-2 -20q-4 2 -5 6" stroke="' + ink + '" stroke-width="0.6" fill="none" opacity="0.5"/>' +
          '</g>';
      }
    } else if (art === 'flower') {
      if ((h.id || '').indexOf('lavender') >= 0) {
        for (var f = 0; f < 4; f++) {
          var fx = 46 + f * 14 + (R() - 0.5) * 8;
          body += '<g transform="translate(' + fx + ' 86)">' +
            '<path d="M0 0q-3 -30 2 -52" stroke="#6b7a5c" stroke-width="1.5" fill="none"/>';
          for (var b = 0; b < 9; b++) {
            var by = -14 - b * 4.6;
            body += '<ellipse cx="' + ((b % 2 ? -3 : 3) + (R() - 0.5) * 2) + '" cy="' + by.toFixed(1) + '" rx="3.2" ry="4.2" fill="' + c + '" opacity="' + (0.6 + b * 0.04) + '" transform="rotate(' + (b * 12) + ')"/>';
          }
          body += '</g>';
        }
      } else {
        for (var cl = 0; cl < 5; cl++) {
          var cx2 = 42 + cl * 9 + (R() - 0.5) * 8, cy2 = 72 + (R() - 0.5) * 22;
          body += '<g transform="translate(' + cx2.toFixed(1) + ' ' + cy2.toFixed(1) + ') rotate(' + ((R() - 0.5) * 90).toFixed(0) + ')">' +
            '<path d="M0 22q2 -12 0 -26" stroke="#7a6650" stroke-width="1.2" fill="none"/>' +
            '<path d="M0 -26q-7 -5 -7 -12 0 -6 7 -6t7 6q0 7 -7 12z" fill="' + c + '" stroke="' + ink + '" stroke-width="0.8"/>' +
            '<circle cx="0" cy="-11" r="2.2" fill="' + a + '" opacity="0.75"/>' +
            '<path d="M-4 22l4 3 4 -3" stroke="#6b7a5c" stroke-width="1" fill="none"/>' +
            '</g>';
        }
      }
    } else if (art === 'root') {
      for (var rt = 0; rt < 6; rt++) {
        var rx = 40 + R() * 40, ry = 40 + R() * 40;
        body += '<path d="M' + rx.toFixed(1) + ' ' + ry.toFixed(1) + 'c' + (R() * 20 - 10).toFixed(0) + ' ' + (10 + R() * 14).toFixed(0) + ' ' + (R() * 24 - 12).toFixed(0) + ' ' + (18 + R() * 20).toFixed(0) + ' ' + (R() * 18 - 9).toFixed(0) + ' ' + (26 + R() * 16).toFixed(0) + '" stroke="' + c + '" stroke-width="' + (2 + R() * 2).toFixed(1) + '" fill="none" stroke-linecap="round" opacity="0.9"/>';
        for (var tn = 0; tn < 3; tn++) {
          body += '<path d="M' + (rx + R() * 10).toFixed(1) + ' ' + (ry + 12 + R() * 16).toFixed(1) + 'q' + (R() * 14 - 7).toFixed(0) + ' 8 ' + (R() * 12 - 6).toFixed(0) + ' 18" stroke="' + c + '" stroke-width="0.9" fill="none" opacity="0.6"/>';
        }
      }
      body += '<ellipse cx="62" cy="58" rx="21" ry="14" fill="' + a + '" opacity="0.32"/>';
    } else if (art === 'crystal') {
      for (var cr = 0; cr < 7; cr++) {
        var px = 42 + R() * 38, py = 44 + R() * 34, sc2 = 5 + R() * 9;
        body += '<path d="M' + px + ' ' + (py - sc2 * 2) + 'l' + sc2 + ' ' + sc2 + 'l-' + (sc2 * 0.4) + ' ' + (sc2 * 1.6) + 'l-' + (sc2 * 1.2) + ' 0l-' + (sc2 * 0.4) + ' -' + (sc2 * 1.6) + 'z" fill="' + a + '" stroke="' + ink + '" stroke-width="0.7" opacity="0.55"/>';
        body += '<path d="M' + px + ' ' + (py - sc2 * 2) + 'v' + (sc2 * 2.6) + '" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>';
      }
    } else if (art === 'resin') {
      for (var rs = 0; rs < 4; rs++) {
        var qx = 48 + R() * 26, qy = 54 + R() * 24;
        body += '<path d="M' + qx + ' ' + (qy - 14) + 'q14 -4 16 10t-12 18-18-4 2-18z" fill="' + c + '" stroke="' + ink + '" stroke-width="0.9" opacity="0.95"/>';
        body += '<path d="M' + (qx - 8) + ' ' + (qy - 6) + 'q10 -5 16 2" stroke="' + a + '" stroke-width="1.6" fill="none" opacity="0.5"/>';
        body += '<circle cx="' + (qx + 4) + '" cy="' + (qy + 6) + '" r="1.3" fill="' + a + '" opacity="0.65"/>';
      }
    } else if (art === 'seed') {
      for (var sd = 0; sd < 4; sd++) {
        var sx = 44 + sd * 11 + (R() - 0.5) * 6, sy = 56 + (R() - 0.5) * 20;
        body += '<g transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ') rotate(' + ((R() - 0.5) * 40).toFixed(0) + ')">' +
          '<path d="M0 -17q13 8 10 20t-10 12-10-12 10-20z" fill="' + c + '" stroke="' + ink + '" stroke-width="0.9"/>' +
          '<path d="M0 -15v28M-7 -4q7 3 7 3" stroke="' + a + '" stroke-width="0.8" fill="none" opacity="0.75"/>' +
          '</g>';
      }
    } else if (art === 'needle') {
      for (var nd = 0; nd < 22; nd++) {
        var nx = 46 + R() * 28, ny = 40 + R() * 34;
        body += '<path d="M' + (nx + 10).toFixed(1) + ' ' + (ny + 48).toFixed(1) + 'L' + nx.toFixed(1) + ' ' + ny.toFixed(1) + '" stroke="' + c + '" stroke-width="1" opacity="' + (0.5 + R() * 0.5) + '"/>';
      }
      body += '<path d="M70 96q-6 -30 -14 -48" stroke="#5c6b4e" stroke-width="1.6" fill="none"/>';
    } else if (art === 'bark') {
      for (var bk = 0; bk < 3; bk++) {
        var kx = 44 + bk * 12, ky = 48 + R() * 8;
        body += '<path d="M' + kx + ' ' + ky + 'q6 -10 14 0t-2 44q-8 6 -14 -4z" fill="' + c + '" stroke="' + ink + '" stroke-width="0.9"/>';
        body += '<path d="M' + (kx + 5) + ' ' + (ky + 4) + 'v36" stroke="' + a + '" stroke-width="0.9" opacity="0.6"/>';
      }
    }

    out.push('<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="herb-art" aria-hidden="true">');
    out.push('<defs><radialGradient id="' + id + 'g" cx="35%" cy="30%"><stop offset="0" stop-color="' + a + '"/><stop offset="0.55" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, -25) + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efe0"/><stop offset="1" stop-color="#e6d7bf"/></linearGradient></defs>');
    if (opts.plate !== false) {
      out.push('<ellipse cx="60" cy="94" rx="38" ry="9" fill="' + ink + '" opacity="0.08"/>');
      out.push('<circle cx="60" cy="61" r="45" fill="url(#' + id + 'b)" stroke="#cbb99a" stroke-width="1"/>');
      out.push('<circle cx="60" cy="61" r="38" fill="none" stroke="#d8c9b0" stroke-width="0.7"/>');
    }
    out.push(body);
    out.push('</svg>');
    return out.join('');
  }

  function shade(hex, pct) {
    var n = parseInt(hex.replace('#', ''), 16);
    var r = (n >> 16) + Math.round(255 * pct / 100);
    var g = ((n >> 8) & 255) + Math.round(255 * pct / 100);
    var b = (n & 255) + Math.round(255 * pct / 100);
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }

  function mixHex(a, b, t) {
    var na = parseInt(a.replace('#', ''), 16), nb = parseInt(b.replace('#', ''), 16);
    var r = Math.round(((na >> 16) & 255) * (1 - t) + ((nb >> 16) & 255) * t);
    var g = Math.round(((na >> 8) & 255) * (1 - t) + ((nb >> 8) & 255) * t);
    var bl = Math.round((na & 255) * (1 - t) + (nb & 255) * t);
    return '#' + ((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0');
  }

  /* ---------- 香珠 ---------- */
  function bead(color, size) {
    size = size || 40;
    var c = color || '#6b4a33';
    var id = 'bd' + hash(c + size).toString(36);
    return '<svg viewBox="0 0 40 40" width="' + size + '" height="' + size + '" aria-hidden="true" class="bead-svg">' +
      '<defs><radialGradient id="' + id + '" cx="33%" cy="28%" r="75%">' +
      '<stop offset="0" stop-color="' + shade(c, 45) + '"/><stop offset="0.5" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, -30) + '"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="18" fill="url(#' + id + ')"/>' +
      '<ellipse cx="14" cy="13" rx="5.5" ry="3.6" fill="#fff" opacity="0.4" transform="rotate(-25 14 13)"/>' +
      '<circle cx="20" cy="20" r="18" fill="none" stroke="#2e2a26" stroke-opacity="0.18"/>' +
      '<circle cx="20" cy="20" r="3.2" fill="#2e2a26" opacity="0.55"/>' +
      '</svg>';
  }

  /* ---------- 远山 ---------- */
  function mountains(opacity) {
    var o = opacity == null ? 0.5 : opacity;
    return '<svg viewBox="0 0 400 180" preserveAspectRatio="none" class="mtn-svg" aria-hidden="true">' +
      '<path d="M0 150Q40 108 78 126T150 110Q188 88 220 112T292 104Q336 84 400 128V180H0Z" fill="#6e8b7c" opacity="' + (o * 0.28).toFixed(2) + '"/>' +
      '<path d="M0 162Q52 128 96 140T176 126Q214 110 250 132T330 124Q370 112 400 146V180H0Z" fill="#6e8b7c" opacity="' + (o * 0.5).toFixed(2) + '"/>' +
      '<path d="M0 172Q50 150 104 160T196 148Q240 140 278 154T360 150Q382 146 400 162V180H0Z" fill="#4f6457" opacity="' + (o * 0.45).toFixed(2) + '"/>' +
      '</svg>';
  }

  /* ---------- 香炉 ---------- */
  function burner() {
    return '<svg viewBox="0 0 120 100" class="burner-svg" aria-hidden="true">' +
      '<ellipse cx="60" cy="88" rx="34" ry="6" fill="#2e2a26" opacity="0.14"/>' +
      '<path d="M28 58q-4 18 12 24h40q16 -6 12 -24z" fill="#7d8f80" stroke="#4a5a50" stroke-width="1.3"/>' +
      '<path d="M24 56h72" stroke="#4a5a50" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M40 84v6M80 84v6M44 90h32" stroke="#4a5a50" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M42 58q-3 -12 6 -18h24q9 6 6 18z" fill="#8fa294" stroke="#4a5a50" stroke-width="1.2"/>' +
      '<path d="M54 40q-2 -8 4 -12M66 40q2 -8 -4 -12" stroke="#4a5a50" stroke-width="1" fill="none" opacity="0.7"/>' +
      '<circle cx="60" cy="24" r="3" fill="#c9a96a" stroke="#8a6a3e" stroke-width="0.8"/>' +
      '</svg>';
  }

  /* ---------- 白鹤意象（月下鹤字） ---------- */
  function crane(cls) {
    return '<svg viewBox="0 0 240 160" class="crane-svg ' + (cls || '') + '" aria-hidden="true">' +
      '<circle cx="120" cy="78" r="58" fill="none" stroke="currentColor" stroke-width="1" opacity=".38"/>' +
      '<circle cx="120" cy="78" r="52" fill="currentColor" opacity=".05"/>' +
      '<text x="120" y="112" text-anchor="middle" font-family="KaiTi,STKaiti,STSong,serif" font-size="88" fill="currentColor" opacity=".9" letter-spacing="4">鹤</text>' +
      '</svg>';
  }

  /* ---------- 小图标 ---------- */
  var ICONS = {
    furnace: 'M5 19h14M6 19v-5a6 6 0 0 1 12 0v5M9 8c0-2 1-3 3-3s3 1 3 3M12 2v2',
    herb: 'M12 21c0-7 3-11 8-13-8-1-13 4-13 11M12 21C12 14 9 10 4 8c8-1 13 4 13 11',
    mortar: 'M5 10h14M7 10v4a5 5 0 0 0 10 0v-4M12 4v6M9 21h6',
    sieve: 'M4 8h16M6 8l2 8h8l2-8M9 12h6M12 4v4',
    mold: 'M5 6h14v12H5zM8 9h8v6H8z',
    needle: 'M18 3L8 13M8 13l-2 5 5-2M6 18l-2 2',
    rack: 'M4 4v16M20 4v16M4 8h16M4 14h16M9 4v4M15 4v4',
    codex: 'M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
    diary: 'M6 3h12v18H6zM9 7h6M9 11h6M9 15h4',
    guest: 'M4 20c0-4 3.5-6 8-6s8 2 8 6M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
    door: 'M5 21V4h14v17M9 21V7h6v14M12 13v2',
    seal: 'M6 4h12v16H6zM9 8h6M9 12h6M12 16h.01',
    bowl: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 1-3 2-3M14 7c0-2 1-3 2-3',
    fire: 'M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3-1-4 1-8z',
    check: 'M5 12l5 5L20 7',
    close: 'M6 6l12 12M18 6L6 18',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    sound: 'M4 9v6h4l5 4V5L8 9H4zM17 8a5 5 0 0 1 0 8',
    mute: 'M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
    lock: 'M6 10h12v10H6zM9 10V7a3 3 0 0 1 6 0v3',
    star: 'M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z',
    coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9h6v6H9z',
    sun: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
    rain: 'M7 16a4 4 0 0 1 .6-8 5 5 0 0 1 9.2 0A4 4 0 0 1 17 16H7zM9 19l-1 2M13 19l-1 2M17 19l-1 2',
    wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8',
    cloud: 'M7 17a4 4 0 0 1 0-8 5 5 0 0 1 9 0 4 4 0 0 1 1 8H7z',
    moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z',
    spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18'
  };

  function icon(name, size, cls) {
    var d = ICONS[name] || ICONS.info;
    return '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) + '" class="ico ' + (cls || '') + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  global.ZXArt = { herb: herb, bead: bead, mountains: mountains, burner: burner, crane: crane, icon: icon, shade: shade, mixHex: mixHex, ICONS: ICONS };
})(typeof window !== 'undefined' ? window : globalThis);
