/* Concreto Claro 2.0.0 — 100% client-side, sem persistência de entradas. */
(function () {
  'use strict';

  var TRACOS_CONCRETO = {
    '1:2:3':     { nome: '1:2:3 (estrutural — lajes, vigas, pilares)', cimento: 7.0, areia: 0.56, brita: 0.84, agua: 180 },
    '1:2.5:3.5': { nome: '1:2,5:3,5 (pisos e calçadas)',               cimento: 6.0, areia: 0.60, brita: 0.84, agua: 175 },
    '1:3:4':     { nome: '1:3:4 (contrapiso e enchimento)',            cimento: 5.0, areia: 0.60, brita: 0.80, agua: 170 }
  };

  var TRACOS_ARGAMASSA = {
    '1:3':   { nome: '1:3 (contrapiso e piso firme)',    cimento: 8.5, cal: 0.0, areia: 1.05 },
    '1:4':   { nome: '1:4 (chapisco e assentamento)',    cimento: 7.0, cal: 0.0, areia: 1.15 },
    '1:2:8': { nome: '1:2:8 (reboco com cal hidratada)', cimento: 4.0, cal: 6.5, areia: 1.10 }
  };

  var mode = 'concreto';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n, d) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d });
  };
  var num = function (id) {
    var el = $(id);
    if (!el) return NaN;
    var raw = String(el.value == null ? '' : el.value).trim().replace(',', '.');
    if (raw === '') return NaN;
    var v = Number(raw);
    return isFinite(v) ? v : NaN;
  };
  var setVal = function (id, val) {
    var el = $(id);
    if (el) el.value = String(val);
  };

  function calcConcreto() {
    var comp = num('c-comp');
    var larg = num('c-larg');
    var esp  = num('c-esp');
    var folga = num('c-folga');
    if (isNaN(folga) || folga < 0) folga = 0;
    var tracoKey = ($('c-traco') && $('c-traco').value) || '1:2:3';
    var traco = TRACOS_CONCRETO[tracoKey] || TRACOS_CONCRETO['1:2:3'];

    if (!(comp > 0 && larg > 0 && esp > 0)) {
      $('res-main').textContent = '—';
      $('res-sub').textContent = 'Preencha comprimento, largura e espessura para calcular os materiais.';
      $('res-grid').innerHTML = '';
      Kit.emitCalc({ mode: 'concreto', r: null });
      return;
    }

    var volLiq = comp * larg * (esp / 100);
    var volTotal = volLiq * (1 + folga / 100);
    var sacosExatos = volTotal * traco.cimento;
    var sacosCompra = Math.ceil(sacosExatos);
    var areiaM3 = volTotal * traco.areia;
    var areiaLatas = areiaM3 / 0.018;
    var britaM3 = volTotal * traco.brita;
    var britaLatas = britaM3 / 0.018;
    var aguaL = volTotal * traco.agua;

    $('res-main').textContent = sacosCompra + (sacosCompra === 1 ? ' saco de cimento' : ' sacos de cimento');
    $('res-sub').textContent = 'Volume líquido ' + fmt(volLiq, 2) + ' m³ · com folga (' + fmt(folga, 0) + '%): ' + fmt(volTotal, 2) + ' m³ · traço ' + tracoKey.replace('.', ',');
    $('res-grid').innerHTML =
      '<div class="res-tile"><span>Cimento (50 kg)</span><strong>' + sacosCompra + ' sacos (' + fmt(sacosExatos, 1) + ')</strong></div>' +
      '<div class="res-tile"><span>Areia média</span><strong>' + fmt(areiaM3, 2) + ' m³ (' + fmt(areiaLatas, 0) + ' latas 18 L)</strong></div>' +
      '<div class="res-tile"><span>Brita 1</span><strong>' + fmt(britaM3, 2) + ' m³ (' + fmt(britaLatas, 0) + ' latas 18 L)</strong></div>' +
      '<div class="res-tile"><span>Água estimada</span><strong>' + fmt(aguaL, 0) + ' litros</strong></div>';

    Kit.emitCalc({
      mode: 'concreto',
      r: { volLiq: volLiq, volTotal: volTotal, sacosExatos: sacosExatos, sacosCompra: sacosCompra, areiaM3: areiaM3, britaM3: britaM3, aguaL: aguaL }
    });
  }

  function calcArgamassa() {
    var area = num('a-area');
    var esp  = num('a-esp');
    var folga = num('a-folga');
    if (isNaN(folga) || folga < 0) folga = 0;
    var tracoKey = ($('a-traco') && $('a-traco').value) || '1:2:8';
    var traco = TRACOS_ARGAMASSA[tracoKey] || TRACOS_ARGAMASSA['1:2:8'];

    if (!(area > 0 && esp > 0)) {
      $('res-main').textContent = '—';
      $('res-sub').textContent = 'Preencha a área em m² e a espessura em cm para calcular a argamassa.';
      $('res-grid').innerHTML = '';
      Kit.emitCalc({ mode: 'argamassa', r: null });
      return;
    }

    var volLiq = area * (esp / 100);
    var volTotal = volLiq * (1 + folga / 100);
    var sacosExatos = volTotal * traco.cimento;
    var sacosCompra = Math.ceil(sacosExatos);
    var calExatos = volTotal * traco.cal;
    var calCompra = calExatos > 0 ? Math.ceil(calExatos) : 0;
    var areiaM3 = volTotal * traco.areia;
    var areiaLatas = areiaM3 / 0.018;

    $('res-main').textContent = sacosCompra + (sacosCompra === 1 ? ' saco de cimento' : ' sacos de cimento');
    $('res-sub').textContent = 'Volume com folga (' + fmt(folga, 0) + '%): ' + fmt(volTotal, 2) + ' m³ · traço ' + tracoKey;
    $('res-grid').innerHTML =
      '<div class="res-tile"><span>Cimento (50 kg)</span><strong>' + sacosCompra + ' sacos (' + fmt(sacosExatos, 1) + ')</strong></div>' +
      '<div class="res-tile"><span>Cal hidratada (20 kg)</span><strong>' + (calCompra > 0 ? calCompra + ' sacos (' + fmt(calExatos, 1) + ')' : 'Não usa neste traço') + '</strong></div>' +
      '<div class="res-tile"><span>Areia</span><strong>' + fmt(areiaM3, 2) + ' m³ (' + fmt(areiaLatas, 0) + ' latas 18 L)</strong></div>' +
      '<div class="res-tile"><span>Volume líquido</span><strong>' + fmt(volLiq, 2) + ' m³</strong></div>';

    Kit.emitCalc({
      mode: 'argamassa',
      r: { volLiq: volLiq, volTotal: volTotal, sacosExatos: sacosExatos, sacosCompra: sacosCompra, calExatos: calExatos, calCompra: calCompra, areiaM3: areiaM3 }
    });
  }

  function update() {
    if (mode === 'argamassa') calcArgamassa();
    else calcConcreto();
  }

  function setMode(m) {
    mode = m === 'argamassa' ? 'argamassa' : 'concreto';
    $('panel-concreto').hidden = mode !== 'concreto';
    $('panel-argamassa').hidden = mode !== 'argamassa';
    update();
  }

  function loadExample() {
    if (mode === 'argamassa') {
      setVal('a-area', '40');
      setVal('a-esp', '2');
      setVal('a-folga', '10');
      setVal('a-traco', '1:2:8');
    } else {
      setVal('c-comp', '4');
      setVal('c-larg', '5');
      setVal('c-esp', '10');
      setVal('c-folga', '10');
      setVal('c-traco', '1:2:3');
    }
    update();
  }

  function clearAll() {
    if (mode === 'argamassa') {
      setVal('a-area', ''); setVal('a-esp', ''); setVal('a-folga', '10');
    } else {
      setVal('c-comp', ''); setVal('c-larg', ''); setVal('c-esp', ''); setVal('c-folga', '10');
    }
    update();
  }

  function init() {
    var seg = $('modo');
    if (seg) {
      seg.addEventListener('change', function (e) { setMode((e.detail && e.detail.value) || seg.value); });
      seg.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || seg.value); });
    }
    ['c-comp', 'c-larg', 'c-esp', 'c-folga', 'c-traco', 'a-area', 'a-esp', 'a-folga', 'a-traco'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', update);
      el.addEventListener('change', update);
      el.addEventListener('ct-change', update);
    });
    if ($('btn-ex')) $('btn-ex').addEventListener('click', loadExample);
    if ($('btn-limpar')) $('btn-limpar').addEventListener('click', clearAll);

    var params = new URLSearchParams(location.search);
    if (params.get('modo') === 'argamassa') {
      if (seg) seg.value = 'argamassa';
      setMode('argamassa');
    } else {
      setMode('concreto');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
