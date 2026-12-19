// Accord en nombre, à la française : 0 et 1 au singulier.
export function nombre(n, singulier, pluriel = `${singulier}s`) {
  return `${n} ${n <= 1 ? singulier : pluriel}`;
}
