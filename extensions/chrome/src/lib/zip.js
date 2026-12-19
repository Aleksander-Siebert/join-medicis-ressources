// Écriture d'un ZIP sans dépendance : CRC-32, compression « deflate »
// native du navigateur (CompressionStream), repli en stockage simple.

const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(octets) {
  let c = 0xffffffff;
  for (let i = 0; i < octets.length; i += 1) c = TABLE[(c ^ octets[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function deflate(octets) {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const flux = new Blob([octets]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(flux).arrayBuffer());
  } catch {
    return null;
  }
}

// Date fixe (1er janvier 2026, 00:00) : deux constructions du même commit
// donnent le même ZIP, octet pour octet.
const DATE_DOS = ((2026 - 1980) << 9) | (1 << 5) | 1;
const HEURE_DOS = 0;

/**
 * @param {{chemin: string, octets: Uint8Array}[]} fichiers
 * @returns {Promise<Uint8Array>}
 */
export async function creerZip(fichiers) {
  const enc = new TextEncoder();
  const morceaux = [];
  const centrale = [];
  let decalage = 0;

  for (const { chemin, octets } of fichiers) {
    const nom = enc.encode(chemin);
    const crc = crc32(octets);
    const compresse = await deflate(octets);
    const utiliser = compresse && compresse.length < octets.length;
    const donnees = utiliser ? compresse : octets;
    const methode = utiliser ? 8 : 0;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // noms en UTF-8
    local.setUint16(8, methode, true);
    local.setUint16(10, HEURE_DOS, true);
    local.setUint16(12, DATE_DOS, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, donnees.length, true);
    local.setUint32(22, octets.length, true);
    local.setUint16(26, nom.length, true);
    local.setUint16(28, 0, true);
    morceaux.push(new Uint8Array(local.buffer), nom, donnees);

    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 0x031e, true); // créé sous Unix, version 3.0
    cd.setUint16(6, 20, true);
    cd.setUint16(8, 0x0800, true);
    cd.setUint16(10, methode, true);
    cd.setUint16(12, HEURE_DOS, true);
    cd.setUint16(14, DATE_DOS, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, donnees.length, true);
    cd.setUint32(24, octets.length, true);
    cd.setUint16(28, nom.length, true);
    cd.setUint32(38, (0o100644 << 16) >>> 0, true); // fichier ordinaire, rw-r--r--
    cd.setUint32(42, decalage, true);
    centrale.push(new Uint8Array(cd.buffer), nom);

    decalage += 30 + nom.length + donnees.length;
  }

  const tailleCentrale = centrale.reduce((s, m) => s + m.length, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, fichiers.length, true);
  fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, tailleCentrale, true);
  fin.setUint32(16, decalage, true);

  const parties = [...morceaux, ...centrale, new Uint8Array(fin.buffer)];
  const total = parties.reduce((s, m) => s + m.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parties) { out.set(p, pos); pos += p.length; }
  return out;
}

/** Empreinte SHA-256 en hexadécimal. */
export async function sha256(octets) {
  const h = await crypto.subtle.digest("SHA-256", octets);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
