// Spielregeln wie Book of Ra Deluxe: 5 Walzen, 3 Reihen, 10 Linien, Buch = Joker + Scatter
// Symbole: 0=10 1=J 2=Q 3=K 4=A 5=Skarabäus 6=Statue 7=Pharao 8=Forscher 9=Buch
const SYM_N = 10, BOOK = 9;
const PAY = [ // Gewinn je Linie (x Linieneinsatz) für 2,3,4,5 gleiche
  [0, 5, 25, 100], [0, 5, 25, 100], [0, 5, 25, 100], [0, 5, 40, 150], [0, 5, 40, 150],
  [5, 30, 100, 750], [5, 30, 100, 750], [5, 40, 400, 2000], [10, 100, 1000, 5000], [0, 0, 0, 0]];
const BOOK_PAY = [0, 0, 0, 2, 20, 200]; // Buch-Scatter x Gesamteinsatz
const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [1, 2, 2, 2, 1], [1, 0, 0, 0, 1], [2, 2, 1, 0, 0], [0, 0, 1, 2, 2], [2, 1, 1, 1, 0]];
// Walzenbänder (Anzahl je Symbol pro Walze)
const STRIP_CNT = [0, 1, 2, 3, 4].map(() => [10, 10, 10, 9, 9, 5, 5, 4, 2, 2]);
function makeStrips(rnd) {
  return STRIP_CNT.map(cnt => { const a = []; cnt.forEach((n, s) => { for (let i = 0; i < n; i++) a.push(s); });
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
    for (let k = 0; k < 4; k++) for (let i = 0; i < a.length; i++) { const p = a[(i + a.length - 1) % a.length]; if (a[i] === BOOK && p === BOOK) { const j = Math.floor(rnd() * a.length);[a[i], a[j]] = [a[j], a[i]]; } }
    return a; });
}
function spinGrid(strips, rnd) { const stops = strips.map(s => Math.floor(rnd() * s.length)); return { stops, grid: strips.map((s, r) => [0, 1, 2].map(i => s[(stops[r] + i) % s.length])) }; } // grid[walze][reihe]
// Liniengewinne; Buch ersetzt alles
function evalLines(grid, lineBet, nl = 10) {
  const wins = [];
  LINES.slice(0, nl).forEach((ln, li) => {
    const syms = ln.map((row, r) => grid[r][row]);
    let best = null;
    // Nur Bücher (zählen als Scatter, nicht als Linie)
    for (let s = 0; s < 9; s++) {
      let n = 0; while (n < 5 && (syms[n] === s || syms[n] === BOOK)) n++;
      if (n >= 2 && PAY[s][n - 2] > 0 && syms.slice(0, n).some(x => x === s)) { const w = PAY[s][n - 2] * lineBet; if (!best || w > best.win) best = { line: li, sym: s, n, win: w }; }
    }
    if (best) wins.push(best);
  });
  return wins;
}
function countBooks(grid) { let n = 0; for (const c of grid) for (const s of c) if (s === BOOK) n++; return n; }
// Sich ausbreitendes Symbol (Freispiele): zählt Walzen, auf denen es vorkommt, egal wo
function evalExpand(grid, sym, lineBet, nl = 10) {
  const reels = grid.map(c => c.includes(sym)); const n = reels.filter(Boolean).length;
  const need = sym >= 5 ? 2 : 3; if (n < need) return null;
  return { reels, n, win: PAY[sym][n - 2] * lineBet * nl };
}
if (typeof module !== 'undefined') module.exports = { PAY, BOOK_PAY, LINES, makeStrips, spinGrid, evalLines, countBooks, evalExpand, BOOK, SYM_N };
