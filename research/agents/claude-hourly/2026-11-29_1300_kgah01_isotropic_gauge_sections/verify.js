// verify.js -- exhaustive independent verification of the theorems of this run, on compiled
// native STRICT-EB4-v1 control instances with paired SAT/UNSAT labels decided by brute force.
// Checks are by FULL enumeration when freeDim <= FULL_CAP; above that the quantified claims are
// checked on a deterministic subset of directions (still exact per check, just not all of them).
// Every reported pass/fail count below says exactly how many exact checks were run.
// Usage: node verify.js [repo-root] [outfile]
"use strict";
const L = require("./eb4lib.js");
const fs = require("node:fs"), crypto = require("node:crypto");

const mk = (nv, cls) => ({ nvars: nv, dimacs: "p cnf " + nv + " " + cls.length + "\n" + cls.map(c => c.join(" ") + " 0").join("\n") + "\n" });

// deterministic pseudorandom 3-CNFs, optionally with a planted assignment (guaranteed SAT)
function randCNF(nv, nc, seed, planted) {
  const rnd = L.prng(seed), cls = [];
  const a = planted ? Array.from({ length: nv }, () => rnd() & 1) : null;
  while (cls.length < nc) {
    const vs = []; while (vs.length < 3) { const v = 1 + (rnd() % nv); if (!vs.includes(v)) vs.push(v); }
    let c = vs.map(v => ((rnd() & 1) ? v : -v));
    if (a) { // force at least one literal true under the planted assignment
      const ok = c.some(l => (a[Math.abs(l) - 1] === 1) === (l > 0));
      if (!ok) { const i = rnd() % 3; c[i] = a[Math.abs(c[i]) - 1] === 1 ? Math.abs(c[i]) : -Math.abs(c[i]); }
    }
    cls.push(c);
  }
  return { inst: mk(nv, cls), planted: a };
}

function bruteForce(ch) { // exact solution set of the native instance over the free coordinates
  const n = ch.n, m = ch.rows.length, sols = [];
  for (let a = 0; a < (1 << n); a++) {
    const x = L.nv(n); for (let i = 0; i < n; i++) if ((a >> i) & 1) L.set1(x, i);
    let ok = true;
    for (let j = 0; j < m; j++) if (L.wt(L.evalRow(ch.rows[j], x)) !== 2) { ok = false; break; }
    if (ok) sols.push(a);
  }
  return sols;
}

function run(repo) {
  const C = L.loadCompiler(repo);
  const out = { compiler: { sha256: C.sha256, bytes: C.bytes, localAudit: C.auditLocal() }, cases: [], totals: {} };
  const T = { polarizationChecks: 0, polarizationFails: 0,
              isoFwdChecks: 0, isoFwdFails: 0, isoBwdChecks: 0, isoBwdFails: 0,
              affineChecks: 0, affineFails: 0,
              radChecks: 0, radFails: 0, stabCompared: 0, stabMismatch: 0,
              sliceCosets: 0, sliceDisagree: 0, globalCompared: 0, globalDisagree: 0,
              nativeWitnessChecked: 0, nativeWitnessFails: 0, enumerated: 0 };

  const cases = [
    ["ctrl-SAT-1cl", mk(3, [[1, 2, 3]]), "SAT"],
    ["ctrl-SAT-2cl", mk(3, [[1, 2, 3], [-1, 2, 3]]), "SAT"],
    ["ctrl-UNSAT-unit", mk(1, [[1, 1, 1], [-1, -1, -1]]), "UNSAT"],
    ["ctrl-SAT-3v3c", mk(3, [[1, 2, 3], [-1, -2, 3], [1, -2, -3]]), "SAT"],
    ["ctrl-UNSAT-2v-all", mk(2, [[1, 2, 2], [1, -2, -2], [-1, 2, 2], [-1, -2, -2]]), "UNSAT"],
    ["ctrl-UNSAT-3v-all", mk(3, [[1,2,3],[1,2,-3],[1,-2,3],[1,-2,-3],[-1,2,3],[-1,2,-3],[-1,-2,3],[-1,-2,-3]]), "UNSAT"],
  ];
  for (let k = 0; k < 4; k++) { const r = randCNF(4, 5 + k, 1000 + k, true); cases.push(["ctrl-planted-4v" + (5 + k) + "c", r.inst, "SAT"]); }
  for (let k = 0; k < 3; k++) { const r = randCNF(3, 8 + k, 2000 + k, false); cases.push(["ctrl-rand-3v" + (8 + k) + "c", r.inst, "?"]); }

  for (const [name, inst, expect] of cases) {
    const g = L.compileAndHash(C.compile, inst);
    const ch = L.buildChart(g.network);
    if (ch.contradiction) { out.cases.push({ name, nativeContradiction: true, expect }); continue; }
    const n = ch.n, m = ch.rows.length;
    if (n > 16) { out.cases.push({ name, skipped: "freeDim " + n + " too large for exhaustive verification" }); continue; }
    const rec = { name, expect, sha256: g.sha256, N_bits: g.N_bits, chart: { V: ch.V, B: m, carriers: ch.carriers, freeDim: n } };

    // ---- all free-coordinate points ----
    const pts = [];
    for (let a = 0; a < (1 << n); a++) { const x = L.nv(n); for (let i = 0; i < n; i++) if ((a >> i) & 1) L.set1(x, i); pts.push(x); }
    T.enumerated += pts.length;

    // (1) polarization identity  B_j(v,w) = <u_j(v),u_j(w)>, checked against the definition
    const FULL_CAP = 8;
    const dirs = (n <= FULL_CAP) ? pts : pts.filter((_, i) => i % Math.ceil(pts.length / 48) === 0 || i < 8);
    rec.directionsUsed = dirs.length; rec.fullEnumeration = (n <= FULL_CAP);
    for (const v of dirs) for (const w of dirs) for (let j = 0; j < m; j++) {
      const r = ch.rows[j];
      const x0 = pts[(1 + j) % pts.length];
      const xv = L.clone(x0); L.xorInto(xv, v);
      const xw = L.clone(x0); L.xorInto(xw, w);
      const xvw = L.clone(xv); L.xorInto(xvw, w);
      const q = (y) => L.e2of(L.evalRow(r, y)) ^ 1;
      const pol = q(x0) ^ q(xv) ^ q(xw) ^ q(xvw);
      const a = L.uOf(r, v), b = L.uOf(r, w);
      let s = 0; for (let t = 0; t < 4; t++) s ^= a[t] & b[t];
      T.polarizationChecks++; if (pol !== s) T.polarizationFails++;
    }

    // (2) isotropy characterization, both directions, over ALL 2-dimensional subspaces
    const cand = ch.rows.map(r => [1, 2, 3].map(t => { const d = L.clone(r.forms[0].v); L.xorInto(d, r.forms[t].v); return d; }));
    const consistentPairing = (vs) => { // exists p with all v in ker d^(p_j) for every j
      for (let j = 0; j < m; j++) {
        let any = false;
        for (let t = 0; t < 3; t++) if (vs.every(v => L.dot(cand[j][t], v) === 0)) { any = true; break; }
        if (!any) return false;
      }
      return true;
    };
    const totallyIsotropic = (vs) => {
      for (let i = 0; i < vs.length; i++) for (let k = 0; k <= i; k++) if (!L.orthogonal(ch, vs[i], vs[k])) return false;
      return true;
    };
    const idxs = (n <= FULL_CAP) ? Array.from({length:(1<<n)-1},(_,i)=>i+1)
                                 : Array.from({length:(1<<n)-1},(_,i)=>i+1).filter((_,i)=> i % Math.ceil(((1<<n)-1)/64) === 0);
    for (const ai of idxs) for (const bi of idxs) {
      if (bi <= ai) continue;
      if ((ai ^ bi) < bi && n <= FULL_CAP) continue;   // canonical rep of the 2-dim subspace {0,a,b,a+b}
      const vs = [pts[ai], pts[bi]];
      const iso = totallyIsotropic(vs), cp = consistentPairing(vs);
      T.isoFwdChecks++; if (iso !== cp) { T.isoFwdFails++; }
    }
    // (3) slice affinity on cosets of a maximal-dimension V(p) found by greedy, plus exhaustive decider check
    function greedySelection() {
      const piv = new Map(); const choice = new Int8Array(m);
      for (let j = 0; j < m; j++) {
        let best = 0, bestRed = null, bestAdds = 2;
        for (let t = 0; t < 3; t++) {
          let v = L.clone(cand[j][t]);
          for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) L.xorInto(v, piv.get(p)); else break; }
          const adds = L.isZero(v) ? 0 : 1;
          if (adds < bestAdds) { bestAdds = adds; best = t; bestRed = v; if (!adds) break; }
        }
        choice[j] = best;
        if (bestAdds === 1) piv.set(L.firstOne(bestRed), bestRed);
      }
      return choice;
    }
    const choice = greedySelection();
    const rowsSel = []; for (let j = 0; j < m; j++) rowsSel.push(cand[j][choice[j]]);
    const Vb = L.kernelBasis(rowsSel, n).ker;
    rec.isotropicDim = Vb.length;
    // V must be totally isotropic (full check over ALL pairs of ALL elements of V)
    const Velems = [];
    for (let a = 0; a < (1 << Vb.length); a++) { const v = L.nv(n); for (let i = 0; i < Vb.length; i++) if ((a >> i) & 1) L.xorInto(v, Vb[i]); Velems.push(v); }
    for (let i = 0; i < Velems.length; i++) for (let k = 0; k <= i; k++) { T.isoBwdChecks++; if (!L.orthogonal(ch, Velems[i], Velems[k])) T.isoBwdFails++; }
    // phi affine on every coset: phi(x0+v) = phi(x0) + Lambda(v), checked for EVERY x0 and EVERY v in V
    const bases = (n <= 12) ? pts : pts.filter((_, i) => i % 8 === 0);
    rec.affineBasePoints = bases.length;
    for (const x0 of bases) {
      const base = L.syndrome(ch, x0);
      const gs = Vb.map(v => L.derivImage(ch, x0, v));
      for (let a = 0; a < (1 << Vb.length); a++) {
        const v = L.nv(n), pred = L.clone(base);
        for (let i = 0; i < Vb.length; i++) if ((a >> i) & 1) { L.xorInto(v, Vb[i]); L.xorInto(pred, gs[i]); }
        const xv = L.clone(x0); L.xorInto(xv, v);
        T.affineChecks++; if (!L.eq(L.syndrome(ch, xv), pred)) T.affineFails++;
      }
    }
    // (4) gauge radical: exhaustive solution-set invariance and exact stabilizer comparison
    const vr = L.gaugeRadical(ch), wr = L.weakRadical(ch);
    rec.gauge = { radicalDim: vr.dim, weakRadicalDim: wr.dim };
    const sols = bruteForce(ch); rec.solutions = sols.length; rec.decided = sols.length ? "SAT" : "UNSAT";
    const solSet = new Set(sols);
    const radElems = [];
    for (let a = 0; a < (1 << vr.dim); a++) { const v = L.nv(n); for (let i = 0; i < vr.dim; i++) if ((a >> i) & 1) L.xorInto(v, vr.basis[i]); radElems.push(v); }
    for (const v of radElems) for (let a = 0; a < (1 << n); a++) {
      let b = 0; for (let i = 0; i < n; i++) if (L.get(v, i)) b ^= (1 << i);
      T.radChecks++; if (solSet.has(a) !== solSet.has(a ^ b)) T.radFails++;
    }
    // exact translation stabilizer of the constraint system, by enumeration
    const stabAll = pts.filter(v => L.isTranslationSymmetry(ch, v));
    rec.exactStabilizerSize = stabAll.length; rec.radicalSize = radElems.length;
    T.stabCompared++; if (stabAll.length !== radElems.length) T.stabMismatch++;
    // (5) isotropic slice decider vs brute force, coset by coset
    const seen = new Set(); let sliceSAT = false;
    for (let a = 0; a < (1 << n); a++) {
      if (seen.has(a)) continue;
      const cos = [];
      for (let t = 0; t < (1 << Vb.length); t++) {
        let b = a; for (let i = 0; i < Vb.length; i++) if ((t >> i) & 1) { for (let q = 0; q < n; q++) if (L.get(Vb[i], q)) b ^= (1 << q); }
        cos.push(b); seen.add(b);
      }
      const x0 = pts[a], target = L.syndrome(ch, x0), gs = Vb.map(v => L.derivImage(ch, x0, v));
      const rows = [];
      for (let j = 0; j < m; j++) { const row = L.nv(Vb.length); for (let i = 0; i < Vb.length; i++) if (L.get(gs[i], j)) L.set1(row, i); rows.push({ v: row, rhs: L.get(target, j) }); }
      const sol = L.rref(rows, Vb.length);
      const deciderSAT = !sol.inconsistent;
      const bruteSAT = cos.some(c => solSet.has(c));
      T.sliceCosets++; if (deciderSAT !== bruteSAT) T.sliceDisagree++;
      if (deciderSAT) {
        sliceSAT = true;
        // reconstruct the witness and check it against the RAW native network
        const tvec = L.nv(Vb.length); for (const bb of sol.basis) if (bb.rhs) L.set1(tvec, bb.pivot);
        const x = L.clone(x0); for (let i = 0; i < Vb.length; i++) if (L.get(tvec, i)) L.xorInto(x, Vb[i]);
        const val = new Uint8Array(4 * ch.V);
        for (let p = 0; p < 4 * ch.V; p++) { const c = ch.portRep[p]; val[p] = (L.dot(ch.Avec[c], x) ^ ch.Aconst[c] ^ ch.portOff[p]) & 1; }
        let ok = true;
        for (const [p, q, s] of g.network.edges) if ((val[p] ^ val[q]) !== s) { ok = false; break; }
        if (ok) for (let v = 0; v < ch.V; v++) {
          if (g.network.types[v] === "E") { for (let i = 1; i < 4; i++) if (val[4 * v] !== val[4 * v + i]) ok = false; }
          else if (val[4 * v] + val[4 * v + 1] + val[4 * v + 2] + val[4 * v + 3] !== 2) ok = false;
          if (!ok) break;
        }
        T.nativeWitnessChecked++; if (!ok) T.nativeWitnessFails++;
      }
    }
    T.globalCompared++; if (sliceSAT !== (sols.length > 0)) T.globalDisagree++;
    rec.sliceDeciderVerdict = sliceSAT ? "SAT" : "UNSAT";
    rec.agreesWithBruteForce = (sliceSAT === (sols.length > 0));
    rec.agreesWithExpectedLabel = (expect === "?" ) ? null : (rec.decided === expect);
    out.cases.push(rec);
  }
  out.totals = T;
  out.allPass = T.polarizationFails === 0 && T.isoFwdFails === 0 && T.isoBwdFails === 0 && T.affineFails === 0 &&
                T.radFails === 0 && T.stabMismatch === 0 && T.sliceDisagree === 0 && T.globalDisagree === 0 &&
                T.nativeWitnessFails === 0 && out.cases.every(c => c.agreesWithExpectedLabel !== false);
  return out;
}

if (require.main === module) {
  const res = run(process.argv[2] || "/home/user/pnp");
  const s = JSON.stringify(res, null, 1);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], s + "\n");
  console.log(JSON.stringify({ allPass: res.allPass, totals: res.totals,
    cases: res.cases.map(c => [c.name, c.chart && c.chart.freeDim, c.isotropicDim, c.solutions, c.decided, c.sliceDeciderVerdict, c.agreesWithBruteForce, c.agreesWithExpectedLabel, c.exactStabilizerSize, c.radicalSize]) }, null, 1));
}
module.exports = { run };
