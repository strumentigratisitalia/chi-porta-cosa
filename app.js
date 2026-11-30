(function () {
  'use strict';
  var D = window.CPC, C = D.C, OCC = D.OCC;
  var $ = function (id) { return document.getElementById(id); };
  var eur = function (n) { var t = Math.round(n * 100) / 100; return t.toLocaleString('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: t % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var BASE = location.origin + location.pathname;
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- Stato dell'editor ----------
  // voci: [{id, on, qty (null = calcolata), who (-1 = nessuno)}]; cu: [{n, q, who}]
  var S = { o: 'capodanno', t: '', d: '', a: 8, b: 0, ap: 'normale', ppl: [], voci: [], cu: [] };

  function caricaMenu(occ) {
    S.o = occ;
    S.voci = OCC[occ].it.map(function (id) { return { id: id, on: true, qty: null, who: -1 }; });
  }

  function qtyDi(v) { return v.qty != null ? v.qty : D.quanto(v.id, S.a, S.b, S.ap, S.o); }

  // ---------- Occasioni ----------
  function disegnaOccasioni() {
    $('occasioni').innerHTML = Object.keys(OCC).map(function (k) {
      return '<label class="occ"><input type="radio" name="occ" value="' + k + '"' + (k === S.o ? ' checked' : '') + '><span>' + esc(OCC[k].n) + '</span></label>';
    }).join('');
  }

  // ---------- Partecipanti ----------
  function disegnaNomi() {
    $('nomi').innerHTML = S.ppl.map(function (n, i) {
      return '<li><span class="nome-mano">' + esc(n) + '</span><button type="button" class="x" data-rm="' + i + '" aria-label="Togli ' + esc(n) + '">×</button></li>';
    }).join('');
  }

  function aggiungiNome() {
    var inp = $('nuovo-nome'), n = inp.value.trim().replace(/\s+/g, ' ');
    if (!n) { inp.focus(); return; }
    if (S.ppl.some(function (p) { return p.toLowerCase() === n.toLowerCase(); })) { errore(n + ' è già nella lista.'); return; }
    if (S.ppl.length >= 30) { errore('Massimo 30 nomi.'); return; }
    S.ppl.push(n); inp.value = ''; inp.focus(); errore('');
    disegnaNomi(); disegnaMenu();
  }

  function togliNome(i) {
    S.ppl.splice(i, 1);
    S.voci.concat(S.cu).forEach(function (v) { if (v.who === i) v.who = -1; else if (v.who > i) v.who--; });
    disegnaNomi(); disegnaMenu();
  }

  // ---------- Menù ----------
  function selectChi(val, attr) {
    var o = '<option value="-1">Nessuno per ora</option>';
    S.ppl.forEach(function (n, i) { o += '<option value="' + i + '"' + (i === val ? ' selected' : '') + '>' + esc(n) + '</option>'; });
    return '<select ' + attr + '>' + o + '</select>';
  }

  function disegnaMenu() {
    var cats = {}, ordine = [];
    S.voci.forEach(function (v, i) {
      var c = C[v.id].cat;
      if (!cats[c]) { cats[c] = []; ordine.push(c); }
      cats[c].push(i);
    });
    var h = '';
    ordine.forEach(function (c) {
      h += '<div class="cat"><h3 class="cat-t">' + esc(c) + '</h3><ul class="voci">';
      cats[c].forEach(function (i) {
        var v = S.voci[i], it = C[v.id], q = qtyDi(v), lid = 'v' + i;
        var step = it.u === 'g' ? 50 : 1;
        h += '<li class="voce' + (v.on ? '' : ' off') + '">' +
          '<label class="voce-n"><input type="checkbox" data-on="' + i + '"' + (v.on ? ' checked' : '') + '><span>' + esc(it.n) + '</span></label>' +
          '<span class="voce-q"><label class="vh" for="' + lid + '">Quantità di ' + esc(it.n) + '</label><input id="' + lid + '" type="number" min="0" step="' + step + '" value="' + q + '" data-q="' + i + '"' + (v.on ? '' : ' disabled') + '><span class="u">' + esc(unita(v.id)) + '</span></span>' +
          '<span class="voce-e">' + (v.on ? eur(D.costo(v.id, q)) : '') + '</span>' +
          '<span class="voce-chi"><label class="vh" for="w' + i + '">Chi porta ' + esc(it.n) + '</label>' + selectChi(v.who, 'id="w' + i + '" data-who="' + i + '"' + (v.on && S.ppl.length ? '' : ' disabled')) + '</span>' +
          '</li>';
      });
      h += '</ul></div>';
    });
    if (S.cu.length) {
      h += '<div class="cat"><h3 class="cat-t">Aggiunte vostre</h3><ul class="voci">';
      S.cu.forEach(function (v, i) {
        h += '<li class="voce"><span class="voce-n"><button type="button" class="x" data-rmcu="' + i + '" aria-label="Togli ' + esc(v.n) + '">×</button><span>' + esc(v.n) + '</span></span>' +
          '<span class="voce-q"><span class="u">' + esc(v.q) + '</span></span><span class="voce-e"></span>' +
          '<span class="voce-chi"><label class="vh" for="c' + i + '">Chi porta ' + esc(v.n) + '</label>' + selectChi(v.who, 'id="c' + i + '" data-whocu="' + i + '"' + (S.ppl.length ? '' : ' disabled')) + '</span></li>';
      });
      h += '</ul></div>';
    }
    $('menu').innerHTML = h;
    disegnaCatalogo();
    disegnaTotale();
  }

  function unita(id) {
    var u = C[id].u, n = C[id].nota;
    var s = { g: 'g', bt: 'bottiglie', pz: 'pezzi', teglia: 'teglie', sacco: 'sacchi' }[u];
    return n ? s + ', ' + n : s;
  }

  function disegnaCatalogo() {
    var usati = {};
    S.voci.forEach(function (v) { usati[v.id] = 1; });
    var o = '<option value="">Scegli…</option>';
    Object.keys(C).filter(function (k) { return !usati[k]; })
      .sort(function (x, y) { return C[x].n.localeCompare(C[y].n, 'it'); })
      .forEach(function (k) { o += '<option value="' + k + '">' + esc(C[k].n) + '</option>'; });
    $('catalogo').innerHTML = o;
  }

  function spesePer() {
    var tot = 0, per = S.ppl.map(function () { return 0; });
    S.voci.forEach(function (v) {
      if (!v.on) return;
      var e = D.costo(v.id, qtyDi(v));
      tot += e;
      if (v.who >= 0) per[v.who] += e;
    });
    return { tot: tot, per: per };
  }

  function disegnaTotale() {
    var s = spesePer(), n = S.a + S.b;
    var t = 'Spesa stimata ' + eur(s.tot) + (n ? ', circa ' + eur(s.tot / S.a) + ' a adulto' : '') + '.';
    if (S.ppl.length) {
      var lib = S.voci.filter(function (v) { return v.on && v.who < 0; }).length + S.cu.filter(function (v) { return v.who < 0; }).length;
      t += lib ? ' ' + lib + (lib === 1 ? ' cosa ancora senza nessuno.' : ' cose ancora senza nessuno.') : ' Tutto assegnato.';
    }
    $('totale').textContent = t;
  }

  // Divisione: dal piatto più caro in giù, ognuno va a chi finora spende meno.
  function dividi() {
    if (S.ppl.length < 2) { errore('Aggiungi almeno due nomi per dividere.'); $('nuovo-nome').focus(); return; }
    errore('');
    var tot = S.ppl.map(function () { return 0; }), cnt = S.ppl.map(function () { return 0; });
    var minimo = function () {
      var best = 0;
      for (var i = 1; i < tot.length; i++) {
        if (tot[i] < tot[best] - 0.01 || (Math.abs(tot[i] - tot[best]) <= 0.01 && cnt[i] < cnt[best])) best = i;
      }
      return best;
    };
    S.voci.filter(function (v) { return v.on; })
      .map(function (v) { return { v: v, e: D.costo(v.id, qtyDi(v)) }; })
      .sort(function (x, y) { return y.e - x.e; })
      .forEach(function (x) { var i = minimo(); x.v.who = i; tot[i] += x.e; cnt[i]++; });
    S.cu.forEach(function (v) {
      var best = 0;
      for (var i = 1; i < cnt.length; i++) if (cnt[i] < cnt[best]) best = i;
      v.who = best; cnt[best]++;
    });
    disegnaMenu();
    var lista = S.ppl.map(function (n, i) { return n + ' ' + eur(tot[i]); }).join(', ');
    $('totale').textContent += ' Divisione: ' + lista + '.';
  }

  function errore(m) { $('errore').textContent = m; }

  // ---------- Dal form allo stato condiviso ----------
  function congela() {
    return {
      v: 1, t: S.t, o: S.o, d: S.d, a: S.a, b: S.b, ap: S.ap, ppl: S.ppl.slice(),
      it: S.voci.filter(function (v) { return v.on; }).map(function (v) { return [v.id, v.who, qtyDi(v)]; }),
      cu: S.cu.map(function (v) { return [v.n, v.q, v.who]; })
    };
  }

  function scongela(P) {
    S.t = P.t || ''; S.o = OCC[P.o] ? P.o : 'amici'; S.d = P.d || ''; S.a = +P.a || 1; S.b = +P.b || 0;
    S.ap = D.APPETITO[P.ap] ? P.ap : 'normale';
    S.ppl = (P.ppl || []).map(String);
    S.voci = P.it.filter(function (x) { return C[x[0]]; }).map(function (x) {
      var calc = D.quanto(x[0], S.a, S.b, S.ap, S.o);
      return { id: x[0], on: true, qty: +x[2] === calc ? null : +x[2], who: x[1] };
    });
    S.cu = (P.cu || []).map(function (x) { return { n: String(x[0]), q: String(x[1] || ''), who: x[2] }; });
  }

  function riempiForm() {
    disegnaOccasioni();
    $('titolo').value = S.t; $('data').value = S.d; $('adulti').value = S.a; $('bambini').value = S.b;
    document.querySelectorAll('input[name=ap]').forEach(function (r) { r.checked = r.value === S.ap; });
    disegnaNomi(); disegnaMenu();
  }

  function dataBella(d) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return '';
    var x = new Date(d + 'T12:00:00');
    return x.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  // ---------- Vista della lista condivisa ----------
  var P = null, HASH = '';

  function titoloDi(P) { return P.t || (OCC[P.o] ? OCC[P.o].n : 'La cena'); }

  function righePer(P, chi) {
    var r = [];
    P.it.forEach(function (x) { if (x[1] === chi && C[x[0]]) r.push({ n: C[x[0]].n, q: D.formatta(x[0], x[2]), e: D.costo(x[0], x[2]), am: D.amazon(x[0]) }); });
    (P.cu || []).forEach(function (x) { if (x[2] === chi) r.push({ n: x[0], q: x[1], e: 0, am: null }); });
    return r;
  }

  function mostraPiano() {
    var meta = [OCC[P.o] ? OCC[P.o].breve : '', dataBella(P.d), P.a + (P.a === 1 ? ' adulto' : ' adulti') + (P.b ? ' e ' + P.b + (P.b === 1 ? ' bambino' : ' bambini') : '')].filter(Boolean);
    $('piano-meta').textContent = meta.join(', ');
    $('piano-titolo').textContent = titoloDi(P);
    document.title = titoloDi(P) + ': chi porta cosa';

    var io = LS.get('cpc-io:' + HASH.slice(0, 40));
    io = io === null ? -1 : +io;
    $('chisei-chips').innerHTML = P.ppl.map(function (n, i) {
      return '<button type="button" class="chip" data-io="' + i + '" aria-pressed="' + (i === io) + '">' + esc(n) + '</button>';
    }).join('');
    $('chisei').hidden = !P.ppl.length;

    var h = '';
    P.ppl.forEach(function (n, i) {
      var r = righePer(P, i), tot = r.reduce(function (s, x) { return s + x.e; }, 0);
      h += '<article class="card-posto' + (i === io ? ' io' : '') + '" id="posto-' + i + '" style="--r:' + ((i * 7) % 5 - 2) * 0.6 + 'deg">' +
        '<h3 class="nome">' + esc(n) + '</h3>' +
        (r.length ? '<ul>' + r.map(riga).join('') + '</ul><p class="stima">Spesa stimata ' + eur(tot) + '</p>' : '<p class="vuoto">Niente da portare: tocca a lui o a lei la prossima volta.</p>') +
        '</article>';
    });
    $('segnaposti').innerHTML = h;

    var lib = righePer(P, -1);
    $('liberi').innerHTML = lib.length ? '<section class="liberi"><h2 class="h-small">Ancora senza nessuno</h2><ul>' + lib.map(riga).join('') + '</ul><p class="aiuto">Chi vuole prenderle lo scrive nel gruppo, poi chi ha creato la lista la aggiorna con Modifica.</p></section>' : '';

    $('piano-wa').href = 'https://wa.me/?text=' + encodeURIComponent(testoWhatsApp(P));
    disegnaConti();
  }

  function riga(x) {
    return '<li><span class="r-n">' + esc(x.n) + '</span> <span class="r-q">' + esc(x.q) + '</span>' +
      (x.am ? ' <a class="amz" href="' + esc(x.am) + '" rel="sponsored nofollow noopener" target="_blank">su Amazon</a>' : '') + '</li>';
  }

  function testoWhatsApp(P) {
    var t = titoloDi(P) + (P.d ? ' (' + dataBella(P.d) + ')' : '') + '\nChi porta cosa:\n';
    P.ppl.forEach(function (n, i) {
      var r = righePer(P, i);
      if (r.length) t += '\n' + n + ': ' + r.map(function (x) { return x.n.toLowerCase() + ' ' + x.q; }).join(', ');
    });
    var lib = righePer(P, -1);
    if (lib.length) t += '\n\nAncora da prendere: ' + lib.map(function (x) { return x.n.toLowerCase(); }).join(', ');
    return t + '\n\nLista completa: ' + BASE + '#p=' + HASH;
  }

  // ---------- Conti ----------
  function disegnaConti() {
    var saved = {};
    try { saved = JSON.parse(LS.get('cpc-conti:' + HASH.slice(0, 40)) || '{}'); } catch (e) {}
    $('conti-input').innerHTML = P.ppl.map(function (n, i) {
      return '<label class="campo"><span>' + esc(n) + '</span><span class="euro"><input type="text" inputmode="decimal" data-speso="' + i + '" value="' + esc(saved[i] || '') + '" placeholder="0"><span aria-hidden="true">€</span></span></label>';
    }).join('');
    calcolaConti();
  }

  function calcolaConti() {
    var vals = [], salva = {};
    document.querySelectorAll('[data-speso]').forEach(function (inp) {
      var v = parseFloat(inp.value.replace(/\./g, '').replace(',', '.')) || 0;
      vals[+inp.dataset.speso] = Math.max(0, v);
      if (inp.value) salva[inp.dataset.speso] = inp.value;
    });
    LS.set('cpc-conti:' + HASH.slice(0, 40), JSON.stringify(salva));
    var n = vals.length, tot = vals.reduce(function (s, v) { return s + v; }, 0);
    if (!n || tot <= 0) { $('conti-esito').innerHTML = ''; return; }
    var quota = tot / n;
    var cred = [], deb = [];
    vals.forEach(function (v, i) {
      var s = Math.round((v - quota) * 100);
      if (s > 0) cred.push([i, s]); else if (s < 0) deb.push([i, -s]);
    });
    cred.sort(function (a, b) { return b[1] - a[1]; }); deb.sort(function (a, b) { return b[1] - a[1]; });
    var mov = [];
    while (cred.length && deb.length) {
      var c = cred[0], d = deb[0], m = Math.min(c[1], d[1]);
      if (m > 0) mov.push([d[0], c[0], m / 100]);
      c[1] -= m; d[1] -= m;
      if (c[1] <= 0) cred.shift();
      if (d[1] <= 0) deb.shift();
    }
    var h = '<p class="quota">Totale ' + eur(tot) + ', quota a testa <strong>' + eur(quota) + '</strong>.</p>';
    h += mov.length ? '<ul class="movimenti">' + mov.map(function (m) {
      return '<li><span class="nome-mano">' + esc(P.ppl[m[0]]) + '</span> dà <strong>' + eur(m[2]) + '</strong> a <span class="nome-mano">' + esc(P.ppl[m[1]]) + '</span></li>';
    }).join('') + '</ul>' : '<p>Siete già pari.</p>';
    $('conti-esito').innerHTML = h;
  }

  // ---------- Link ----------
  function apriPiano(hash, P0) {
    HASH = hash; P = P0;
    $('sito').hidden = true; $('piano').hidden = false;
    mostraPiano();
    window.scrollTo(0, 0);
    $('piano-titolo').focus();
  }

  function leggiHash() {
    var m = location.hash.match(/^#p=([A-Za-z0-9_-]+)$/);
    if (!m) return;
    Codec.decode(m[1]).then(function (P0) {
      if (P0) apriPiano(m[1], P0);
      else { errore('Questo link non è completo. Chiedi a chi l\'ha creato di rimandarlo.'); }
    });
  }

  function copia(testo, toastId) {
    var ok = function () { $(toastId).textContent = 'Link copiato.'; setTimeout(function () { $(toastId).textContent = ''; }, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(testo).then(ok, function () { prompt('Copia il link:', testo); });
    else prompt('Copia il link:', testo);
  }

  // ---------- Eventi ----------
  function leggiNumeri() {
    S.a = Math.min(60, Math.max(1, parseInt($('adulti').value, 10) || 1));
    S.b = Math.min(40, Math.max(0, parseInt($('bambini').value, 10) || 0));
  }

  function init() {
    caricaMenu(S.o);
    riempiForm();

    $('occasioni').addEventListener('change', function (e) {
      if (e.target.name !== 'occ') return;
      var cu = S.cu; caricaMenu(e.target.value); S.cu = cu; disegnaMenu();
    });
    $('titolo').addEventListener('input', function () { S.t = this.value.trim(); });
    $('data').addEventListener('change', function () { S.d = this.value; });
    ['adulti', 'bambini'].forEach(function (id) {
      $(id).addEventListener('change', function () { leggiNumeri(); $('adulti').value = S.a; $('bambini').value = S.b; disegnaMenu(); });
    });
    document.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = $(b.dataset.step); inp.value = (parseInt(inp.value, 10) || 0) + +b.dataset.d;
        leggiNumeri(); $('adulti').value = S.a; $('bambini').value = S.b; disegnaMenu();
      });
    });
    document.querySelectorAll('input[name=ap]').forEach(function (r) {
      r.addEventListener('change', function () { S.ap = r.value; disegnaMenu(); });
    });

    $('aggiungi-nome').addEventListener('click', aggiungiNome);
    $('nuovo-nome').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); aggiungiNome(); } });
    $('nomi').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) togliNome(+b.dataset.rm); });

    var menu = $('menu');
    menu.addEventListener('change', function (e) {
      var t = e.target, d = t.dataset;
      if (d.on != null) { S.voci[+d.on].on = t.checked; disegnaMenu(); var x = document.querySelector('[data-on="' + d.on + '"]'); if (x) x.focus(); }
      else if (d.q != null) { var v = Math.max(0, +t.value || 0); S.voci[+d.q].qty = v; disegnaMenu(); var y = $('v' + d.q); if (y) y.focus(); }
      else if (d.who != null) { S.voci[+d.who].who = +t.value; disegnaTotale(); }
      else if (d.whocu != null) { S.cu[+d.whocu].who = +t.value; disegnaTotale(); }
    });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rmcu]');
      if (b) { S.cu.splice(+b.dataset.rmcu, 1); disegnaMenu(); }
    });
    $('catalogo').addEventListener('change', function () {
      if (!this.value) return;
      S.voci.push({ id: this.value, on: true, qty: null, who: -1 });
      disegnaMenu();
      $('catalogo').focus();
    });
    var addVoce = function () {
      var n = $('voce-nome').value.trim();
      if (!n) { $('voce-nome').focus(); return; }
      if (S.cu.length >= 20) { errore('Massimo 20 aggiunte.'); return; }
      S.cu.push({ n: n, q: $('voce-q').value.trim(), who: -1 });
      $('voce-nome').value = ''; $('voce-q').value = ''; $('voce-nome').focus();
      disegnaMenu();
    };
    $('aggiungi-voce').addEventListener('click', addVoce);
    ['voce-nome', 'voce-q'].forEach(function (id) { $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addVoce(); } }); });
    $('dividi').addEventListener('click', dividi);

    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!S.voci.some(function (v) { return v.on; }) && !S.cu.length) { errore('Il menù è vuoto: aggiungi almeno una cosa.'); return; }
      if (S.ppl.length && !S.voci.some(function (v) { return v.on && v.who >= 0; }) && !S.cu.some(function (v) { return v.who >= 0; })) dividi();
      errore('');
      var P0 = congela();
      Codec.encode(P0).then(function (h) {
        history.pushState(null, '', '#p=' + h);
        apriPiano(h, P0);
      });
    });

    // Vista lista
    $('chisei-chips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-io]'); if (!b) return;
      LS.set('cpc-io:' + HASH.slice(0, 40), b.dataset.io);
      mostraPiano();
      var card = $('posto-' + b.dataset.io);
      if (card) card.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      var nb = document.querySelector('[data-io="' + b.dataset.io + '"]'); if (nb) nb.focus();
    });
    $('piano-copia').addEventListener('click', function () { copia(BASE + '#p=' + HASH, 'piano-toast'); });
    $('piano-modifica').addEventListener('click', function () {
      scongela(P); riempiForm();
      history.pushState(null, '', BASE + '#crea');
      $('piano').hidden = true; $('sito').hidden = false;
      $('crea').scrollIntoView(); $('crea-titolo').setAttribute('tabindex', '-1'); $('crea-titolo').focus();
    });
    $('piano-nuova').addEventListener('click', function (e) {
      e.preventDefault();
      history.pushState(null, '', BASE + '#crea');
      $('piano').hidden = true; $('sito').hidden = false;
      $('crea').scrollIntoView();
    });
    $('conti-input').addEventListener('input', calcolaConti);

    window.addEventListener('popstate', function () {
      if (/^#p=/.test(location.hash)) leggiHash();
      else { $('piano').hidden = true; $('sito').hidden = false; }
    });
    $('piano-titolo').setAttribute('tabindex', '-1');
    leggiHash();
  }

  init();
})();
