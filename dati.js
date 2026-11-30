// Catalogo dei piatti e delle cose da portare.
// q = quantità per adulto, u = unità (g, pz, bt = bottiglie), k = fattore bambini,
// p = prezzo stimato per unità (euro al kg per "g", euro al pezzo/bottiglia per il resto),
// cat = categoria, f = quantità fissa (non dipende dalle persone),
// am = parola chiave per la ricerca Amazon (solo prodotti non deperibili),
// nota = spiegazione breve dell'unità.
(function (global) {
  var C = {
    affettati:   { n: 'Affettati misti', cat: 'Antipasti', q: 70, u: 'g', k: 0.5, p: 22 },
    formaggi:    { n: 'Formaggi', cat: 'Antipasti', q: 60, u: 'g', k: 0.5, p: 18 },
    tartine:     { n: 'Tartine e crostini', cat: 'Antipasti', q: 4, u: 'pz', k: 0.5, p: 0.6 },
    salmone:     { n: 'Salmone affumicato', cat: 'Antipasti', q: 40, u: 'g', k: 0.5, p: 35 },
    insmare:     { n: 'Insalata di mare', cat: 'Antipasti', q: 100, u: 'g', k: 0.5, p: 20 },
    pasta:       { n: 'Pasta', cat: 'Primi', q: 90, u: 'g', k: 0.5, p: 3, nota: 'secca' },
    pastamare:   { n: 'Pasta per gli spaghetti allo scoglio', cat: 'Primi', q: 90, u: 'g', k: 0.5, p: 3, nota: 'secca' },
    lasagne:     { n: 'Lasagne', cat: 'Primi', q: 0.17, u: 'teglia', k: 0.5, p: 22, nota: 'teglia da 6 porzioni' },
    tortellini:  { n: 'Tortellini in brodo', cat: 'Primi', q: 100, u: 'g', k: 0.5, p: 16 },
    vongole:     { n: 'Vongole e frutti di mare', cat: 'Primi', q: 150, u: 'g', k: 0.5, p: 14 },
    baccala:     { n: 'Baccalà', cat: 'Secondi', q: 150, u: 'g', k: 0.5, p: 20 },
    frittura:    { n: 'Frittura di pesce', cat: 'Secondi', q: 200, u: 'g', k: 0.5, p: 16 },
    gamberoni:   { n: 'Gamberoni', cat: 'Secondi', q: 120, u: 'g', k: 0.5, p: 25 },
    arrosto:     { n: 'Arrosto', cat: 'Secondi', q: 200, u: 'g', k: 0.5, p: 18 },
    cotechino:   { n: 'Cotechino', cat: 'Secondi', q: 0.25, u: 'pz', k: 0.5, p: 7, nota: 'da 500 g', am: 'cotechino precotto' },
    lenticchie:  { n: 'Lenticchie', cat: 'Secondi', q: 60, u: 'g', k: 0.5, p: 6, nota: 'secche', am: 'lenticchie castelluccio' },
    salsicce:    { n: 'Salsicce', cat: 'Secondi', q: 150, u: 'g', k: 0.5, p: 11 },
    costine:     { n: 'Costine di maiale', cat: 'Secondi', q: 250, u: 'g', k: 0.5, p: 10 },
    carbonella:  { n: 'Carbonella', cat: 'Per la tavola', q: 0.17, u: 'sacco', k: 0.5, p: 8, nota: 'sacco da 3 kg', am: 'carbonella barbecue' },
    patate:      { n: 'Patate al forno', cat: 'Contorni', q: 200, u: 'g', k: 0.5, p: 2 },
    verdure:     { n: 'Verdure grigliate', cat: 'Contorni', q: 150, u: 'g', k: 0.5, p: 4 },
    insalata:    { n: 'Insalata', cat: 'Contorni', q: 60, u: 'g', k: 0.5, p: 6 },
    pane:        { n: 'Pane', cat: 'Contorni', q: 80, u: 'g', k: 0.5, p: 4 },
    panettone:   { n: 'Panettone', cat: 'Dolci', q: 0.12, u: 'pz', k: 0.5, p: 12, nota: 'da 1 kg', am: 'panettone artigianale' },
    pandoro:     { n: 'Pandoro', cat: 'Dolci', q: 0.1, u: 'pz', k: 0.5, p: 10, nota: 'da 1 kg', am: 'pandoro' },
    torrone:     { n: 'Torrone', cat: 'Dolci', q: 30, u: 'g', k: 0.5, p: 25, am: 'torrone morbido' },
    fruttasecca: { n: 'Frutta secca', cat: 'Dolci', q: 40, u: 'g', k: 0.5, p: 18, am: 'frutta secca mista' },
    struffoli:   { n: 'Struffoli', cat: 'Dolci', q: 80, u: 'g', k: 0.5, p: 18 },
    dolce:       { n: 'Dolce o torta', cat: 'Dolci', q: 0.125, u: 'pz', k: 0.5, p: 20, nota: 'torta da 8 fette' },
    frutta:      { n: 'Frutta', cat: 'Dolci', q: 200, u: 'g', k: 0.5, p: 3 },
    acqua:       { n: 'Acqua', cat: 'Da bere', q: 0.6, u: 'bt', k: 1, p: 0.5, nota: 'da 1,5 L' },
    bibite:      { n: 'Bibite', cat: 'Da bere', q: 0.25, u: 'bt', k: 1.5, p: 1.8, nota: 'da 1,5 L' },
    vinorosso:   { n: 'Vino rosso', cat: 'Da bere', q: 0.3, u: 'bt', k: 0, p: 8, am: 'vino rosso' },
    vinobianco:  { n: 'Vino bianco', cat: 'Da bere', q: 0.25, u: 'bt', k: 0, p: 8, am: 'vino bianco' },
    spumante:    { n: 'Spumante', cat: 'Da bere', q: 0.3, u: 'bt', k: 0, p: 10, am: 'spumante brut' },
    birra:       { n: 'Birra', cat: 'Da bere', q: 1, u: 'pz', k: 0, p: 1.3, nota: 'bottiglie da 33 cl' },
    amaro:       { n: 'Amaro o limoncello', cat: 'Da bere', q: 0.05, u: 'bt', k: 0, p: 15, am: 'amaro' },
    piatti:      { n: 'Piatti', cat: 'Per la tavola', q: 3, u: 'pz', k: 1, p: 0.15, am: 'piatti compostabili' },
    bicchieri:   { n: 'Bicchieri', cat: 'Per la tavola', q: 3, u: 'pz', k: 1, p: 0.12, am: 'bicchieri compostabili' },
    tovaglioli:  { n: 'Tovaglioli', cat: 'Per la tavola', q: 3, u: 'pz', k: 1, p: 0.05, am: 'tovaglioli natalizi' },
    tovaglia:    { n: 'Tovaglia', cat: 'Per la tavola', q: 0.125, u: 'pz', k: 1, p: 6, nota: 'una ogni 8 posti', am: 'tovaglia natalizia' },
    cotillon:    { n: 'Kit cotillon', cat: 'Per la tavola', q: 0.1, u: 'pz', k: 1, p: 12, nota: 'kit da 10', am: 'kit cotillon capodanno' },
    tombola:     { n: 'Tombola o gioco da tavolo', cat: 'Per la tavola', f: 1, u: 'pz', k: 1, p: 15, am: 'tombola natalizia' },
    carte:       { n: 'Carte da gioco', cat: 'Per la tavola', f: 1, u: 'pz', k: 1, p: 6, am: 'carte napoletane' }
  };

  // Menù tipici per occasione. Lo spumante a Capodanno sale a mezza bottiglia a testa.
  var OCC = {
    vigilia: {
      n: 'Cena della Vigilia', breve: 'Vigilia',
      it: ['salmone', 'insmare', 'tartine', 'pastamare', 'vongole', 'baccala', 'frittura', 'insalata', 'pane', 'panettone', 'fruttasecca', 'struffoli', 'acqua', 'bibite', 'vinobianco', 'spumante', 'piatti', 'bicchieri', 'tovaglioli', 'tombola']
    },
    natale: {
      n: 'Pranzo di Natale', breve: 'Natale',
      it: ['affettati', 'formaggi', 'tartine', 'lasagne', 'tortellini', 'arrosto', 'patate', 'insalata', 'pane', 'panettone', 'pandoro', 'torrone', 'acqua', 'bibite', 'vinorosso', 'spumante', 'amaro', 'tovaglia', 'tovaglioli', 'carte']
    },
    capodanno: {
      n: 'Cenone di Capodanno', breve: 'Capodanno', over: { spumante: 0.5 },
      it: ['affettati', 'salmone', 'tartine', 'pasta', 'cotechino', 'lenticchie', 'gamberoni', 'insalata', 'pane', 'panettone', 'pandoro', 'fruttasecca', 'acqua', 'bibite', 'vinorosso', 'spumante', 'piatti', 'bicchieri', 'tovaglioli', 'cotillon', 'tombola']
    },
    amici: {
      n: 'Cena tra amici', breve: 'Cena tra amici',
      it: ['affettati', 'formaggi', 'tartine', 'pasta', 'arrosto', 'verdure', 'pane', 'dolce', 'acqua', 'bibite', 'vinorosso', 'birra', 'tovaglioli', 'carte']
    },
    grigliata: {
      n: 'Grigliata o Pasquetta', breve: 'Grigliata',
      it: ['affettati', 'formaggi', 'salsicce', 'costine', 'verdure', 'patate', 'pane', 'carbonella', 'frutta', 'dolce', 'acqua', 'bibite', 'vinorosso', 'birra', 'piatti', 'bicchieri', 'tovaglioli']
    }
  };

  var APPETITO = { leggero: 0.8, normale: 1, abbondante: 1.25 };

  // Quantità arrotondata: i grammi salgono ai 50 g, il resto all'intero (minimo 1).
  function quanto(id, adulti, bambini, ap, occ) {
    var c = C[id];
    if (!c) return 0;
    if (c.f) return c.f;
    var q = (OCC[occ] && OCC[occ].over && OCC[occ].over[id]) || c.q;
    var cibo = !(c.cat === 'Da bere' || c.cat === 'Per la tavola');
    var fatt = cibo ? (APPETITO[ap] || 1) : 1;
    var tot = q * fatt * (adulti + bambini * c.k);
    if (tot <= 0) return 0;
    if (c.u === 'g') return Math.max(50, Math.ceil(tot / 50) * 50);
    return Math.max(1, Math.ceil(tot - 0.05));
  }

  function costo(id, qty) {
    var c = C[id];
    if (!c || !qty) return 0;
    return c.u === 'g' ? qty / 1000 * c.p : qty * c.p;
  }

  function formatta(id, qty) {
    var c = C[id];
    if (!c) return String(qty);
    var s;
    if (c.u === 'g') s = qty >= 1000 ? (qty / 1000).toLocaleString('it-IT', { maximumFractionDigits: 2 }) + ' kg' : qty + ' g';
    else if (c.u === 'bt') s = qty + (qty === 1 ? ' bottiglia' : ' bottiglie');
    else if (c.u === 'teglia') s = qty + (qty === 1 ? ' teglia' : ' teglie');
    else if (c.u === 'sacco') s = qty + (qty === 1 ? ' sacco' : ' sacchi');
    else s = qty + (qty === 1 ? ' pezzo' : ' pezzi');
    if (c.nota) s += ' (' + c.nota + ')';
    return s;
  }

  function amazon(id) {
    var c = C[id];
    if (!c || !c.am) return null;
    return 'https://www.amazon.it/s?k=' + encodeURIComponent(c.am).replace(/%20/g, '+') + '&tag=strumentigrat-21';
  }

  global.CPC = { C: C, OCC: OCC, APPETITO: APPETITO, quanto: quanto, costo: costo, formatta: formatta, amazon: amazon };
})(typeof window !== 'undefined' ? window : globalThis);
