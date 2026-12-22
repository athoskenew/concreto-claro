/* Figura interativa do Concreto Claro — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 132') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var pf = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + '%'; };

  function drawConcreto(r) {
    var s = R(0, 42, 480, 56, 'fs', 14);
    if (!r || !r.volTotal) {
      s += R(6, 48, 84, 44, 'f1', 10) + R(96, 48, 152, 44, 'f2', 8) + R(254, 48, 220, 44, 'fg', 10);
      s += X(48, 32, 'Cimento', '', 'middle') + X(172, 32, 'Areia', '', 'middle') + X(364, 32, 'Brita', '', 'middle');
      return fig(s, '480 132');
    }
    var cimVol = r.sacosExatos * 0.036;
    var sum = cimVol + r.areiaM3 + r.britaM3;
    var pC = (cimVol / sum) * 100, pA = (r.areiaM3 / sum) * 100, pB = (r.britaM3 / sum) * 100;
    var W = 468, cur = 6;
    var wC = (pC / 100) * W, wA = (pA / 100) * W, wB = W - wC - wA;
    s += R(cur, 48, Math.max(4, wC - 2), 44, 'f1', 10);
    s += X(cur + wC / 2, 30, 'Cim. ' + pf(pC), 'd', 'middle');
    cur += wC;
    s += R(cur, 48, Math.max(4, wA - 2), 44, 'f2', 8);
    s += X(cur + wA / 2, 30, 'Areia ' + pf(pA), '', 'middle');
    cur += wA;
    s += R(cur, 48, Math.max(4, wB), 44, 'fl', 10);
    s += X(cur + wB / 2, 30, 'Brita ' + pf(pB), '', 'middle');
    s += X(240, 120, 'Volume com folga: ' + r.volTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m³ (' + r.sacosCompra + ' sacos de 50 kg)', '', 'middle');
    fig(s, '480 132');
  }

  function drawArgamassa(r) {
    var s = R(0, 44, 480, 52, 'fs', 14);
    if (!r || !r.volTotal) {
      s += R(6, 50, 110, 40, 'f1', 10) + R(122, 50, 352, 40, 'f2', 10);
      s += X(61, 32, 'Cimento/Cal', '', 'middle') + X(298, 32, 'Areia', '', 'middle');
      return fig(s, '480 132');
    }
    var ligVol = (r.sacosExatos * 0.036) + (r.calExatos * 0.028);
    var sum = ligVol + r.areiaM3;
    var pL = (ligVol / sum) * 100, pA = (r.areiaM3 / sum) * 100;
    var W = 468, wL = (pL / 100) * W, wA = W - wL;
    s += R(6, 50, Math.max(4, wL - 2), 40, 'f1', 10);
    s += X(6 + wL / 2, 32, (r.calCompra > 0 ? 'Cim.+Cal ' : 'Cimento ') + pf(pL), 'd', 'middle');
    s += R(6 + wL, 50, Math.max(4, wA), 40, 'f2', 10);
    s += X(6 + wL + wA / 2, 32, 'Areia ' + pf(pA), '', 'middle');
    s += X(240, 118, 'Volume com folga: ' + r.volTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m³ · ' + r.sacosCompra + ' sacos cimento', '', 'middle');
    fig(s, '480 132');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'argamassa') drawArgamassa(d.r);
    else drawConcreto(d.r);
  });
})();
