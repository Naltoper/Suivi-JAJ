/**
 * Génère une version autonome de l'application (un seul fichier HTML, sans serveur) :
 * le backend fictif de preview/server.js tourne directement dans le navigateur
 * à la place de google.script.run.
 *
 * Usage : node preview/build-standalone.js [fichier_de_sortie.html]
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = process.argv[2] || path.join(__dirname, 'standalone.html');
const index = fs.readFileSync(path.join(root, 'Index.html'), 'utf8');
const server = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');

// Partie « données + handlers » du serveur de prévisualisation
const start = server.indexOf('function hashPassword');
const end = server.indexOf('const server = http.createServer');
if (start < 0 || end < 0) throw new Error('Structure de preview/server.js inattendue.');
const backend = server.slice(start, end);

const shim = `
<script>
/* ===== Mode démonstration autonome : backend fictif exécuté dans le navigateur ===== */
(function () {
  // sessionStorage peut être interdit dans une page intégrée (iframe) : repli en mémoire
  try { window.sessionStorage.getItem('x'); } catch (e) {
    const mem = {};
    try {
      Object.defineProperty(window, 'sessionStorage', { configurable: true, value: {
        getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }
      }});
    } catch (e2) {}
  }

  // SHA-256 synchrone (pour reproduire le hachage des mots de passe du serveur fictif)
  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    const bytes = new TextEncoder().encode(ascii);
    const K = [], H = [];
    let isComposite = {}, primeCounter = 0;
    for (let c = 2; primeCounter < 64; c++) {
      if (!isComposite[c]) {
        for (let i = 0; i < 313; i += c) isComposite[i] = c;
        if (primeCounter < 8) H[primeCounter] = (Math.pow(c, .5) * 4294967296) | 0;
        K[primeCounter++] = (Math.pow(c, 1 / 3) * 4294967296) | 0;
      }
    }
    const l = bytes.length * 8;
    const words = [];
    const msg = Array.from(bytes); msg.push(0x80);
    while (msg.length % 64 !== 56) msg.push(0);
    for (let i = 7; i >= 0; i--) msg.push(i >= 4 ? 0 : (l >>> (i * 8)) & 0xff);
    for (let i = 0; i < msg.length; i += 4) words.push((msg[i] << 24) | (msg[i + 1] << 16) | (msg[i + 2] << 8) | msg[i + 3]);
    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16), oldH = H.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = H[0], e = H[4];
        const t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + K[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
        H.unshift((t1 + t2) | 0); H[4] = (H[4] + t1) | 0; H.length = 8;
      }
      for (let i = 0; i < 8; i++) H[i] = (H[i] + oldH[i]) | 0;
    }
    return H.map(h => ('00000000' + (h >>> 0).toString(16)).slice(-8)).join('');
  }
  function randHex(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); }
  const nodeCrypto = {
    createHash: () => { let s = ''; const h = { update(x) { s += x; return h; }, digest() { return sha256(s); } }; return h; },
    randomUUID: () => (window.crypto.randomUUID ? window.crypto.randomUUID() : randHex(16)),
    randomBytes: n => ({ toString: () => randHex(n) })
  };

  const handlers = (function (crypto) {
${backend}
    return handlers;
  })(nodeCrypto);

  // Remplace google.script.run (même interface que dans Apps Script)
  function runner(success, failure) {
    return new Proxy({}, {
      get(_, name) {
        if (name === 'withSuccessHandler') return fn => runner(fn, failure);
        if (name === 'withFailureHandler') return fn => runner(success, fn);
        return (...args) => setTimeout(() => {
          try {
            if (!handlers[name]) throw new Error('Fonction inconnue: ' + name);
            const res = handlers[name](...JSON.parse(JSON.stringify(args)));
            success && success(JSON.parse(JSON.stringify(res === undefined ? null : res)));
          } catch (err) { failure && failure(err); }
        }, 120);
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
</script>
`;

const marker = '  <script>';
const at = index.indexOf(marker);
if (at < 0) throw new Error('Balise <script> principale introuvable dans Index.html.');
fs.writeFileSync(out, index.slice(0, at) + shim + index.slice(at));
console.log('Version autonome générée : ' + out);
