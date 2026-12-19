// Lecture minimale d'un ZIP pour les tests : noms et tailles des entrées,
// lus dans le répertoire central (sans décompresser).

export function lireZip(octets) {
  const v = new DataView(octets.buffer, octets.byteOffset, octets.byteLength);
  let fin = octets.length - 22;
  while (fin >= 0 && v.getUint32(fin, true) !== 0x06054b50) fin -= 1;
  if (fin < 0) throw new Error("ZIP sans répertoire central");
  const nombre = v.getUint16(fin + 10, true);
  let p = v.getUint32(fin + 16, true);
  const entrees = [];
  for (let i = 0; i < nombre; i += 1) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error("entrée centrale illisible");
    const taille = v.getUint32(p + 24, true);
    const lNom = v.getUint16(p + 28, true);
    const lExtra = v.getUint16(p + 30, true);
    const lCommentaire = v.getUint16(p + 32, true);
    entrees.push({ nom: new TextDecoder().decode(octets.subarray(p + 46, p + 46 + lNom)), taille });
    p += 46 + lNom + lExtra + lCommentaire;
  }
  return entrees;
}
