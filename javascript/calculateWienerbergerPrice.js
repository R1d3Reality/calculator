// Calcul de prix Wienerberger — données : wienerbergerPrices.js
(function () {
  var search = document.getElementById('price-search');
  var select = document.getElementById('price-brick');
  var surface = document.getElementById('price-surface');
  var pieces = document.getElementById('price-pieces');
  var joint = document.getElementById('price-joint');
  var note = document.getElementById('price-note');
  var result = document.getElementById('price-result');
  if (!select || typeof WIENERBERGER_PRICES === 'undefined') return;

  var eur = new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' });
  var num = new Intl.NumberFormat('fr-BE');

  function norm(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function label(r) {
    return r[1] + ' — ' + (r[2] ? r[2] + ' ' : '') + r[3] + ' (art. ' + r[4] + ')';
  }

  function buildOptions() {
    var q = norm(search.value.trim());
    var current = select.value;
    select.innerHTML = '';
    var group = null, groupName = null, first = null;
    WIENERBERGER_PRICES.forEach(function (r, i) {
      var text = r[0] + ' ' + label(r);
      if (q && norm(text).indexOf(q) === -1) return;
      if (r[0] !== groupName) {
        group = document.createElement('optgroup');
        group.label = r[0];
        select.appendChild(group);
        groupName = r[0];
      }
      var opt = document.createElement('option');
      opt.value = i;
      opt.textContent = label(r);
      group.appendChild(opt);
      if (first === null) first = i;
    });
    if (current !== '' && select.querySelector('option[value="' + current + '"]')) {
      select.value = current;
    } else if (first !== null) {
      select.value = first;
    }
  }

  function val(el) {
    var v = parseFloat(String(el.value).replace(',', '.'));
    return isNaN(v) || v < 0 ? 0 : v;
  }

  function calculate() {
    var r = WIENERBERGER_PRICES[Number(select.value)];
    if (!r) { result.innerHTML = 'Aucune brique trouvée.'; note.textContent = ''; return; }
    var coef = r[0] === 'Wasserstrich Special' ? 1.10 : 0.85 * 1.10;
    var pcs12 = r[6], pcs5 = r[7], pal = r[8];
    var jointMm = joint.value === '5' ? 5 : 12;
    var pcsPerM2 = jointMm === 5 ? pcs5 : pcs12;
    var notes = [];
    if (pcsPerM2 === null) {
      pcsPerM2 = pcs5;
      notes.push('Format Iluzo : joint mince uniquement, calcul avec ' + String(pcs5).replace('.', ',') + ' pc/m².');
    }
    note.textContent = notes.join(' ');

    var needed = val(pieces) > 0 ? Math.ceil(val(pieces)) : Math.ceil(val(surface) * pcsPerM2);
    var pallets = needed > 0 ? Math.ceil(needed / pal) : 0;
    var pcsInPallets = pallets * pal;

    var sell1000 = r[5] * coef;
    var sellM2 = sell1000 / 1000 * pcsPerM2;
    var sellTotal = pcsInPallets / 1000 * sell1000;

    result.innerHTML =
      '<p><strong>' + r[0] + ' ' + label(r) + '</strong></p>' +
      '<p>Prix : <strong>' + (sell1000 / 1000).toFixed(3).replace('.', ',') + ' € / pc</strong> — ' +
      eur.format(sellM2) + ' / m² (joint ' + jointMm + ' mm)</p>' +
      '<p>Quantité nécessaire : ' + num.format(needed) + ' pc → ' + num.format(pallets) +
      ' palette(s) = ' + num.format(pcsInPallets) + ' pc (' + num.format(pal) + ' pc/palette)</p>' +
      '<p>Total : <strong>' + eur.format(sellTotal) + ' HTVA</strong></p>' +
      '<p class="price-source">HTVA, hors transport — liste de prix Wienerberger 18/05/2026.</p>';
  }

  search.addEventListener('input', function () { buildOptions(); calculate(); });
  [select, joint].forEach(function (el) { el.addEventListener('change', calculate); });
  [surface, pieces].forEach(function (el) { el.addEventListener('input', calculate); });

  buildOptions();
  calculate();
})();
