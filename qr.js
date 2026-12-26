// Generador de códigos QR sin dependencias: modo byte, corrección M, versiones 1 a 10 (hasta 213 bytes).
// generarQR(texto) devuelve una matriz cuadrada de booleanos (true = módulo oscuro), sin margen.
function generarQR(texto) {
  const TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const BLOQUES = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ALINEACION = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  const bytes = [...new TextEncoder().encode(texto)];
  let v = 1;
  const capacidad = (n) => TOTAL[n - 1] - EC[n - 1] * BLOQUES[n - 1];
  const bitsLongitud = (n) => (n < 10 ? 8 : 16);
  while (v <= 10 && 4 + bitsLongitud(v) + bytes.length * 8 > capacidad(v) * 8) v++;
  if (v > 10) throw new RangeError("El texto es demasiado largo para el código QR");

  // Datos
  const bits = [];
  const poner = (valor, n) => { for (let i = n - 1; i >= 0; i--) bits.push((valor >>> i) & 1); };
  poner(4, 4);
  poner(bytes.length, bitsLongitud(v));
  bytes.forEach((b) => poner(b, 8));
  poner(0, Math.min(4, capacidad(v) * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const datos = [];
  for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let r = 0xec; datos.length < capacidad(v); r ^= 0xec ^ 0x11) datos.push(r);

  // Reed-Solomon sobre GF(256)
  const mul = (a, b) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((b >>> i) & 1) * a;
    }
    return z;
  };
  const nEc = EC[v - 1];
  const divisor = Array(nEc).fill(0);
  divisor[nEc - 1] = 1;
  for (let i = 0, raiz = 1; i < nEc; i++, raiz = mul(raiz, 2)) {
    for (let j = 0; j < nEc; j++) divisor[j] = mul(divisor[j], raiz) ^ (divisor[j + 1] || 0);
  }
  const resto = (bloque) => {
    const r = Array(nEc).fill(0);
    for (const b of bloque) {
      const f = b ^ r.shift();
      r.push(0);
      divisor.forEach((d, i) => { r[i] ^= mul(d, f); });
    }
    return r;
  };

  // Bloques entrelazados (los últimos pueden tener un byte de datos más)
  const nB = BLOQUES[v - 1];
  const corto = Math.floor(datos.length / nB);
  const nCortos = nB - (datos.length % nB);
  const bloques = [];
  for (let i = 0, k = 0; i < nB; i++) {
    const n = corto + (i >= nCortos ? 1 : 0);
    bloques.push(datos.slice(k, k + n));
    k += n;
  }
  const final = [];
  for (let i = 0; i <= corto; i++) bloques.forEach((b) => { if (i < b.length) final.push(b[i]); });
  const ecs = bloques.map(resto);
  for (let i = 0; i < nEc; i++) ecs.forEach((e) => final.push(e[i]));

  // Patrones fijos
  const T = 17 + 4 * v;
  const m = Array.from({ length: T }, () => Array(T).fill(false));
  const fijo = Array.from({ length: T }, () => Array(T).fill(false));
  const pon = (x, y, oscuro) => { m[y][x] = !!oscuro; fijo[y][x] = true; };
  for (let i = 0; i < T; i++) { pon(6, i, i % 2 === 0); pon(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [T - 4, 3], [3, T - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
      if (x >= 0 && x < T && y >= 0 && y < T) pon(x, y, d !== 2 && d !== 4);
    }
  }
  const al = ALINEACION[v - 1], ult = al.length - 1;
  al.forEach((cx, i) => al.forEach((cy, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === ult) || (i === ult && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pon(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const formato = (mascara) => {
    let r = mascara; // nivel M = 00
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = ((mascara << 10) | r) ^ 0x5412;
    const bit = (i) => (f >>> i) & 1;
    for (let i = 0; i <= 5; i++) pon(8, i, bit(i));
    pon(8, 7, bit(6)); pon(8, 8, bit(7)); pon(7, 8, bit(8));
    for (let i = 9; i < 15; i++) pon(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) pon(T - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) pon(8, T - 15 + i, bit(i));
    pon(8, T - 8, 1);
  };
  formato(0);
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const inf = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const a = T - 11 + (i % 3), b = Math.floor(i / 3);
      pon(a, b, (inf >>> i) & 1);
      pon(b, a, (inf >>> i) & 1);
    }
  }

  // Colocación en zigzag
  let k = 0;
  for (let der = T - 1; der >= 1; der -= 2) {
    if (der === 6) der = 5;
    for (let n = 0; n < T; n++) for (let j = 0; j < 2; j++) {
      const x = der - j, y = ((der + 1) & 2) === 0 ? T - 1 - n : n;
      if (!fijo[y][x] && k < final.length * 8) {
        m[y][x] = ((final[k >>> 3] >>> (7 - (k & 7))) & 1) === 1;
        k++;
      }
    }
  }

  // Máscara con menor penalización
  const MASCARAS = [
    (x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3),
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  const aplicar = (i) => {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (!fijo[y][x] && MASCARAS[i](x, y) === 0) m[y][x] = !m[y][x];
  };
  const penalizacion = () => {
    let p = 0, oscuros = 0;
    const lineas = [...m, ...m.map((_, x) => m.map((f) => f[x]))];
    for (const l of lineas) {
      const s = l.map((c) => (c ? "1" : "0")).join("");
      for (const g of s.match(/1{5,}|0{5,}/g) || []) p += g.length - 2;
      for (let i = 0; i + 11 <= T; i++) {
        const t = s.slice(i, i + 11);
        if (t === "10111010000" || t === "00001011101") p += 40;
      }
    }
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      if (m[y][x]) oscuros++;
      if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3;
    }
    return p + Math.floor(Math.abs((oscuros * 100) / (T * T) - 50) / 5) * 10;
  };
  let mejor = 0, minimo = Infinity;
  for (let i = 0; i < 8; i++) {
    aplicar(i); formato(i);
    const p = penalizacion();
    if (p < minimo) { minimo = p; mejor = i; }
    aplicar(i);
  }
  aplicar(mejor); formato(mejor);
  return m;
}
