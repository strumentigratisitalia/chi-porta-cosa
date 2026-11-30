// La lista sta tutta nel frammento "#p=" del link: non passa da nessun server.
// Prefisso "z" = JSON compresso (deflate-raw), "j" = JSON semplice (browser vecchi).
(function (global) {
  function toB64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64url(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    var s = atob(str);
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function pipe(bytes, stream) {
    var res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return res.arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  function encode(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === 'undefined') return Promise.resolve('j' + toB64url(bytes));
    return pipe(bytes, new CompressionStream('deflate-raw'))
      .then(function (z) { return 'z' + toB64url(z); })
      .catch(function () { return 'j' + toB64url(bytes); });
  }

  function decode(str) {
    try {
      str = (str || '').trim();
      var kind = str.charAt(0), body = fromB64url(str.slice(1));
      var p = kind === 'z'
        ? pipe(body, new DecompressionStream('deflate-raw'))
        : kind === 'j' ? Promise.resolve(body) : Promise.reject(new Error('formato'));
      return p.then(function (b) {
        var o = JSON.parse(new TextDecoder().decode(b));
        return o && o.v === 1 && Array.isArray(o.it) ? o : null;
      }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  global.Codec = { encode: encode, decode: decode };
})(typeof window !== 'undefined' ? window : globalThis);
