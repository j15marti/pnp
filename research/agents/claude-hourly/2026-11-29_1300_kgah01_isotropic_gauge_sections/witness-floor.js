// witness-floor.js -- closes RLB-029 open arrow (1) on SATISFIABLE native instances:
// if x0 is a native satisfying assignment and V is totally isotropic for all quadratic rows,
// then phi(x0 + V) = Lambda(V) is a SUBSPACE contained in the syndrome image I, so by
// RLB-029 Theorem 3(c) the span/character-sum terminal needs Mmin >= 2^{dim Lambda(V)} sums.
// Every element of the subspace is exhibited WITH its preimage and checked against the raw network.
"use strict";
const L = require("./eb4lib.js"); const fs = require("node:fs");
const mk = (nv, cls) => ({ nvars: nv, dimacs: "p cnf " + nv + " " + cls.length + "\n" + cls.map(c => c.join(" ") + " 0").join("\n") + "\n" });
function randCNF(nv, nc, seed) {
  const rnd = L.prng(seed), cls = [], a = Array.from({ length: nv }, () => rnd() & 1);
  while (cls.length < nc) {
    const vs = []; while (vs.length < 3) { const v = 1 + (rnd() % nv); if (!vs.includes(v)) vs.push(v); }
    let c = vs.map(v => ((rnd() & 1) ? v : -v));
    if (!c.some(l => (a[Math.abs(l) - 1] === 1) === (l > 0))) { const i = rnd() % 3; c[i] = a[Math.abs(c[i]) - 1] === 1 ? Math.abs(c[i]) : -Math.abs(c[i]); }
    cls.push(c);
  }
  return mk(nv, cls);
}
function run(repo) {
  const C = L.loadCompiler(repo), out = { cases: [] };
  const cases = [["SAT-1cl", mk(3, [[1, 2, 3]])], ["SAT-2cl", mk(3, [[1, 2, 3], [-1, 2, 3]])],
                 ["SAT-3v3c", mk(3, [[1, 2, 3], [-1, -2, 3], [1, -2, -3]])]];
  for (let k = 0; k < 5; k++) cases.push(["planted-4v" + (5 + k) + "c", randCNF(4, 5 + k, 1000 + k)]);
  for (let k = 0; k < 3; k++) cases.push(["planted-5v" + (7 + k) + "c", randCNF(5, 7 + k, 3000 + k)]);
  for (const [name, inst] of cases) {
    const g = L.compileAndHash(C.compile, inst), ch = L.buildChart(g.network);
    const n = ch.n, m = ch.rows.length;
    if (ch.contradiction || n > 18) { out.cases.push({ name, skipped: true }); continue; }
    // exhaustive witness search
    let x0 = null;
    for (let a = 0; a < (1 << n) && !x0; a++) {
      const x = L.nv(n); for (let i = 0; i < n; i++) if ((a >> i) & 1) L.set1(x, i);
      let ok = true; for (let j = 0; j < m; j++) if (L.wt(L.evalRow(ch.rows[j], x)) !== 2) { ok = false; break; }
      if (ok) x0 = x;
    }
    if (!x0) { out.cases.push({ name, satisfiable: false }); continue; }
    // native verification of the witness on the RAW network
    const val = new Uint8Array(4 * ch.V);
    for (let p = 0; p < 4 * ch.V; p++) { const c = ch.portRep[p]; val[p] = (L.dot(ch.Avec[c], x0) ^ ch.Aconst[c] ^ ch.portOff[p]) & 1; }
    let nativeOK = g.network.edges.every(([a, b, s]) => (val[a] ^ val[b]) === s);
    for (let v = 0; v < ch.V && nativeOK; v++) {
      if (g.network.types[v] === "E") { for (let i = 1; i < 4; i++) if (val[4 * v] !== val[4 * v + i]) nativeOK = false; }
      else if (val[4 * v] + val[4 * v + 1] + val[4 * v + 2] + val[4 * v + 3] !== 2) nativeOK = false;
    }
    // best isotropic V by randomized greedy over the 3 candidates per vertex
    const cand = ch.rows.map(r => [1, 2, 3].map(t => { const d = L.clone(r.forms[0].v); L.xorInto(d, r.forms[t].v); return d; }));
    const rnd = L.prng(0x5151 ^ n); let bestKer = [];
    for (let trial = 0; trial < 40; trial++) {
      const ord = Array.from({ length: m }, (_, j) => j);
      if (trial) for (let i = m - 1; i > 0; i--) { const k = rnd() % (i + 1); [ord[i], ord[k]] = [ord[k], ord[i]]; }
      const piv = new Map(); const choice = new Int8Array(m);
      for (const j of ord) {
        let pick = 0, isNew = true;
        for (let t = 0; t < 3; t++) { let v = L.clone(cand[j][t]); for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) L.xorInto(v, piv.get(p)); else break; } if (L.isZero(v)) { pick = t; isNew = false; break; } }
        choice[j] = pick;
        if (isNew) { let v = L.clone(cand[j][pick]); for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) L.xorInto(v, piv.get(p)); else { piv.set(p, v); break; } } }
      }
      const sel = []; for (let j = 0; j < m; j++) sel.push(cand[j][choice[j]]);
      const ker = L.kernelBasis(sel, n).ker;
      if (ker.length > bestKer.length) bestKer = ker;
    }
    // Lambda(v) = derivative image at the witness; rank gives the certified subspace dimension
    const gs = bestKer.map(v => L.derivImage(ch, x0, v));
    const rk = L.rankOf(gs, m);
    // exhibit EVERY element of Lambda(V) with a preimage and check phi(preimage) matches
    let exhibited = 0, mismatches = 0;
    const seen = new Set();
    for (let a = 0; a < (1 << bestKer.length); a++) {
      const v = L.nv(n), pred = L.nv(m);
      for (let i = 0; i < bestKer.length; i++) if ((a >> i) & 1) { L.xorInto(v, bestKer[i]); L.xorInto(pred, gs[i]); }
      const x = L.clone(x0); L.xorInto(x, v);
      const s = L.syndrome(ch, x);
      exhibited++; if (!L.eq(s, pred)) mismatches++;
      seen.add(Array.from(s).join(","));
    }
    out.cases.push({ name, freeDim: n, quadRows: m, satisfiable: true, witnessNativeVerified: nativeOK,
      isotropicDim: bestKer.length, certifiedSubspaceDimInImage: rk.rank,
      distinctImagePointsExhibited: seen.size, preimagesChecked: exhibited, syndromeMismatches: mismatches,
      provedSpanFloor: "Mmin >= 2^" + rk.rank });
  }
  out.allOK = out.cases.every(c => c.skipped || (c.witnessNativeVerified && c.syndromeMismatches === 0));
  return out;
}
if (require.main === module) {
  const r = run(process.argv[2] || "/home/user/pnp");
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(r, null, 1) + "\n");
  console.log(JSON.stringify(r, null, 1));
}
module.exports = { run };
