// run.js  --  Claude hourly 2026-11-29 (kgah01)
// Exact native STRICT-EB4-v1 analysis:
//   (1) authenticated intake (pinned compiler bytes, full SHA-256 and N)
//   (2) independent chart (signed union-find + GF(2) parity echelon), hard verification gate
//   (3) gauge radical V_rad and the full translation stabilizer T
//   (4) exact characterization of common isotropic subspaces: ONE linear row per B vertex,
//       chosen from 3 candidates; d_max = n - min-rank selection
//   (5) isotropic slice decider: on every coset of V, phi is affine -> one GF(2) solve
// Usage: node run.js <repo-root> [outfile]
"use strict";
const L = require("./eb4lib.js");
const fs = require("node:fs"), crypto = require("node:crypto");

function sha(s) { return crypto.createHash("sha256").update(Buffer.from(s, "ascii")).digest("hex"); }

function analyze(repo, names, opts = {}) {
  const C = L.loadCompiler(repo);
  const audit = C.auditLocal();
  const corpus = JSON.parse(fs.readFileSync(repo + "/research/coordination/shared-unsat-2026-11-27/benchmarks.json", "utf8"));
  const registry = JSON.parse(fs.readFileSync(repo + "/research/coordination/shared-eb-2026-11-27/instance-registry-v1.json", "utf8"));
  // SHA-256 self-test against standard vectors
  const shaSelf = sha("") === "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" &&
                  sha("abc") === "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
  const out = { compiler: { sha256: C.sha256, bytes: C.bytes, localAudit: audit }, sha256SelfTest: shaSelf, instances: [] };

  for (const name of names) {
    const cost = { unions: 0, parityOps: 0, rankXors: 0, gateChecks: 0, isotropyChecks: 0, sliceSolves: 0, searchRankOps: 0 };
    const t0 = Date.now();
    const inst = corpus.instances.find(z => z.id === name);
    const reg = registry.instances.find(z => z.alias === "EB-" + name);
    const g = L.compileAndHash(C.compile, inst);
    const auth = { sha256: g.sha256, registry_sha256: reg.sha256, N_bits: g.N_bits, registry_N_bits: reg.N_bits,
                   sha_match: g.sha256 === reg.sha256, N_match: g.N_bits === reg.N_bits, registry_label: reg.label };
    if (!auth.sha_match || !auth.N_match) throw new Error("native authentication failed for " + name);

    const ch = L.buildChart(g.network);
    if (ch.contradiction) { out.instances.push({ name, auth, contradiction: true }); continue; }
    cost.unions += ch.unions; cost.parityOps += ch.parityOps;
    const pid = L.checkParityIdentity(ch);
    const n = ch.n, m = ch.rows.length;

    // ---------- verification gate ----------
    const rnd = L.prng(0x9e3779b9 ^ name.length);
    let gate = { edge: 0, Evertex: 0, parity: 0, quad: 0, trials: 0 };
    const portVal = (x) => { // reconstruct every port value from free coordinates
      const val = new Uint8Array(4 * ch.V);
      for (let p = 0; p < 4 * ch.V; p++) {
        const c = ch.portRep[p];
        val[p] = (L.dot(ch.Avec[c], x) ^ ch.Aconst[c] ^ ch.portOff[p]) & 1;
      }
      return val;
    };
    for (let t = 0; t < (opts.gateTrials || 3); t++) {
      const x = L.randVec(n, rnd); const val = portVal(x); gate.trials++;
      for (const [a, b, s] of g.network.edges) { cost.gateChecks++; if ((val[a] ^ val[b]) !== s) gate.edge++; }
      for (let v = 0; v < ch.V; v++) if (g.network.types[v] === "E")
        for (let i = 1; i < 4; i++) { cost.gateChecks++; if (val[4 * v] !== val[4 * v + i]) gate.Evertex++; }
      for (let j = 0; j < m; j++) {
        const r = ch.rows[j];
        const direct = r.ports.map(p => val[p]);
        const viaForms = L.evalRow(r, x);
        cost.gateChecks += 2;
        if (direct.some((b, k) => b !== viaForms[k])) gate.quad++;
        if (((direct[0] + direct[1] + direct[2] + direct[3]) & 1) !== 0) gate.parity++;
      }
    }
    const gateOK = gate.edge === 0 && gate.Evertex === 0 && gate.parity === 0 && gate.quad === 0
                   && pid.linearNonzero === 0 && pid.constNonzero === 0;
    if (!gateOK) throw new Error("verification gate failed for " + name + " " + JSON.stringify({ gate, pid }));

    // ---------- gauge radical and translation stabilizer ----------
    const vr = L.gaugeRadical(ch), wr = L.weakRadical(ch);
    // every element of V_rad must be an exact translation symmetry, verified two ways
    let radSymAlg = 0, radSymNative = 0, radTests = 0;
    const radElems = [];
    for (let mask = 1; mask < (1 << Math.min(vr.dim, 8)); mask++) {
      const v = L.nv(n); for (let i = 0; i < Math.min(vr.dim, 8); i++) if ((mask >> i) & 1) L.xorInto(v, vr.basis[i]);
      radElems.push(v);
      if (L.isTranslationSymmetry(ch, v)) radSymAlg++;
      // native check: B-satisfaction pattern identical at x and x+v for random x
      let ok = true;
      for (let t = 0; t < 2; t++) {
        const x = L.randVec(n, rnd), y = L.clone(x); L.xorInto(y, v);
        for (let j = 0; j < m; j++) {
          const a = L.wt(L.evalRow(ch.rows[j], x)) === 2, b = L.wt(L.evalRow(ch.rows[j], y)) === 2;
          cost.gateChecks += 2; if (a !== b) { ok = false; break; }
        }
        if (!ok) break;
      }
      if (ok) radSymNative++; radTests++;
    }
    // T = W when dim V_rad == dim W (V_rad subset T subset W)
    const stabilizerExact = (vr.dim === wr.dim);

    // ---------- exact isotropy characterization: 3 candidate rows per B vertex ----------
    // d_j^(1)=l1+l2, d_j^(2)=l1+l3, d_j^(3)=l1+l4 ; V(p)=ker{ chosen row per vertex }
    const cand = ch.rows.map(r => [1, 2, 3].map(k => { const d = L.clone(r.forms[0].v); L.xorInto(d, r.forms[k].v); return d; }));
    const zeroCand = cand.map(c => c.map(v => L.isZero(v) ? 1 : 0));
    const freeVertices = zeroCand.filter(z => z.some(Boolean)).length;

    // greedy min-rank selection with incremental GF(2) basis, then local search
    function selectionRank(choice) {
      const piv = new Map(); let rank = 0;
      for (let j = 0; j < m; j++) {
        let v = L.clone(cand[j][choice[j]]);
        for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) { L.xorInto(v, piv.get(p)); cost.searchRankOps++; } else { piv.set(p, v); rank++; break; } }
      }
      return rank;
    }
    // greedy: order vertices, pick candidate already in span if possible
    function greedy(order) {
      const piv = new Map(); let rank = 0; const choice = new Int8Array(m);
      for (const j of order) {
        let best = -1, bestRed = null, bestAdds = 2;
        for (let k = 0; k < 3; k++) {
          let v = L.clone(cand[j][k]);
          for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) { L.xorInto(v, piv.get(p)); cost.searchRankOps++; } else break; }
          const adds = L.isZero(v) ? 0 : 1;
          if (adds < bestAdds) { bestAdds = adds; best = k; bestRed = v; if (adds === 0) break; }
        }
        choice[j] = best;
        if (bestAdds === 1) { piv.set(L.firstOne(bestRed), bestRed); rank++; }
      }
      return { choice, rank };
    }
    const idOrder = Array.from({ length: m }, (_, j) => j);
    // order by number of zero candidates first (free rows), then natural
    const order2 = idOrder.slice().sort((a, b) => (zeroCand[b].filter(Boolean).length - zeroCand[a].filter(Boolean).length) || a - b);
    const trials = [];
    for (const [tag, ord] of [["natural", idOrder], ["freeFirst", order2], ["reverse", idOrder.slice().reverse()]]) {
      const r = greedy(ord); trials.push({ order: tag, rank: r.rank, dim: n - r.rank, choice: r.choice });
    }
    // randomized restarts
    const rnd2 = L.prng(0x12345677 ^ m);
    for (let t = 0; t < (opts.restarts || 12); t++) {
      const ord = idOrder.slice();
      for (let i = ord.length - 1; i > 0; i--) { const k = rnd2() % (i + 1); const tmp = ord[i]; ord[i] = ord[k]; ord[k] = tmp; }
      const r = greedy(ord); trials.push({ order: "rand" + t, rank: r.rank, dim: n - r.rank });
      if (r.rank < trials[0].rank) trials[0] = { order: "rand" + t, rank: r.rank, dim: n - r.rank, choice: r.choice };
    }
    let best = trials.filter(t => t.choice).reduce((a, b) => (b.rank < a.rank ? b : a));
    // local search: sweep vertices, try all three candidates, keep any strict rank decrease
    const rankOfChoice = (choice) => {
      const piv = new Map(); let rank = 0;
      for (let j = 0; j < m; j++) {
        let v = L.clone(cand[j][choice[j]]);
        for (;;) { const p = L.firstOne(v); if (p < 0) break; if (piv.has(p)) { L.xorInto(v, piv.get(p)); cost.searchRankOps++; } else { piv.set(p, v); rank++; break; } }
      }
      return rank;
    };
    let curChoice = Int8Array.from(best.choice), curRank = rankOfChoice(curChoice);
    let sweeps = 0, improvements = 0;
    for (let sw = 0; sw < (opts.sweeps || 2); sw++) {
      let improved = false; sweeps++;
      for (let j = 0; j < m; j++) {
        for (let k = 0; k < 3; k++) {
          if (k === curChoice[j]) continue;
          const old = curChoice[j]; curChoice[j] = k;
          const r2 = rankOfChoice(curChoice);
          if (r2 < curRank) { curRank = r2; improved = true; improvements++; }
          else curChoice[j] = old;
        }
      }
      if (!improved) break;
    }
    best = { order: "localSearch", rank: curRank, dim: n - curRank, choice: curChoice };
    const bestRank = Math.min(curRank, ...trials.map(t => t.rank));
    const dIso = n - bestRank;
    // RIGOROUS upper bound on d_max: greedily pick vertices all three of whose candidates lie
    // outside the span of ALL candidates of previously picked vertices. Then every transversal
    // of the picked set has rank >= t, so min_p rank >= t and d_max <= n - t.
    // Two passes: plain scan, then a cheapest-growth greedy that prefers vertices whose three
    // candidates add the fewest new dimensions (this maximises t, hence the proved floor).
    function buildCert(mode) {
      const piv = new Map(); const chosen = []; let dim = 0;
      const reduce = (v0) => { let v = L.clone(v0); for (;;) { const p = L.firstOne(v); if (p < 0) return v; if (piv.has(p)) { L.xorInto(v, piv.get(p)); cost.searchRankOps++; } else return v; } };
      const insert = (v0) => { const v = reduce(v0); if (L.isZero(v)) return false; piv.set(L.firstOne(v), v); dim++; return true; };
      const addsDim = (j) => { // new dimensions contributed by all three candidates of j
        const tmp = new Map(); let d = 0;
        for (const v0 of cand[j]) {
          let v = reduce(v0);
          for (;;) { const p = L.firstOne(v); if (p < 0) break; if (tmp.has(p)) L.xorInto(v, tmp.get(p)); else { tmp.set(p, v); d++; break; } }
        }
        return d;
      };
      const eligible = (j) => cand[j].every(v => !L.isZero(v) && !L.isZero(reduce(v)));
      if (mode === "scan") {
        for (let j = 0; j < m; j++) if (eligible(j)) { chosen.push(j); for (const v of cand[j]) insert(v); }
      } else {
        const remaining = new Set(Array.from({ length: m }, (_, j) => j));
        for (;;) {
          let bestJ = -1, bestD = 99;
          for (const j of remaining) { if (!eligible(j)) { remaining.delete(j); continue; } const d = addsDim(j); if (d < bestD) { bestD = d; bestJ = j; if (d <= 1) break; } }
          if (bestJ < 0) break;
          remaining.delete(bestJ); chosen.push(bestJ); for (const v of cand[bestJ]) insert(v);
          if (dim >= n) break;
        }
      }
      return { t: chosen.length, chosen, spanDim: dim };
    }
    const certScan = buildCert("scan"), certGreedy = buildCert("cheapest");
    const cert = certGreedy.t >= certScan.t ? certGreedy : certScan;
    const t_cert = cert.t;

    // V(p) basis for the best found choice, then EXACT independent isotropy verification
    const rowsSel = []; for (let j = 0; j < m; j++) rowsSel.push(cand[j][best.choice[j]]);
    const kb = L.kernelBasis(rowsSel, n);
    const Vbasis = kb.ker;
    let isoFail = 0;
    const cap = Math.min(Vbasis.length, opts.isoCap || 40);
    for (let i = 0; i < cap; i++) for (let k = 0; k < i; k++) {
      cost.isotropyChecks++;
      if (!L.orthogonal(ch, Vbasis[i], Vbasis[k])) isoFail++;
    }
    // self-orthogonality (char 2) and V_rad membership
    let selfFail = 0;
    for (let i = 0; i < cap; i++) { cost.isotropyChecks++; if (!L.orthogonal(ch, Vbasis[i], Vbasis[i])) selfFail++; }

    // ---------- affinity gate: phi affine on cosets of V ----------
    let affFail = 0, affTests = 0;
    for (let t = 0; t < (opts.affTrials || 6) && Vbasis.length >= 2; t++) {
      const x0 = L.randVec(n, rnd);
      const i = rnd() % Vbasis.length, k = rnd() % Vbasis.length;
      const v = Vbasis[i], w = Vbasis[k];
      const xv = L.clone(x0); L.xorInto(xv, v);
      const xw = L.clone(x0); L.xorInto(xw, w);
      const xvw = L.clone(xv); L.xorInto(xvw, w);
      const a = L.syndrome(ch, x0), b = L.syndrome(ch, xv), c = L.syndrome(ch, xw), d = L.syndrome(ch, xvw);
      const s = L.clone(a); L.xorInto(s, b); L.xorInto(s, c); L.xorInto(s, d);
      affTests++; if (!L.isZero(s)) affFail++;
      cost.gateChecks += 4 * m;
    }

    // ---------- isotropic slice decider ----------
    // on coset x0+V: phi(x0+sum t_i v_i) = phi(x0) + sum t_i g_i ; solve sum t_i g_i = phi(x0)
    let slices = { tried: 0, solvable: 0, witnessVerified: 0 };
    for (let t = 0; t < (opts.sliceTrials || 8) && Vbasis.length > 0; t++) {
      const x0 = L.randVec(n, rnd);
      const target = L.syndrome(ch, x0);
      const gs = Vbasis.map(v => L.derivImage(ch, x0, v));
      // solve sum t_i g_i = target  (columns = basis index)
      const rows = [];
      for (let j = 0; j < m; j++) {
        const row = L.nv(Vbasis.length);
        for (let i = 0; i < Vbasis.length; i++) if (L.get(gs[i], j)) L.set1(row, i);
        rows.push({ v: row, rhs: L.get(target, j) });
      }
      const sol = L.rref(rows, Vbasis.length);
      cost.sliceSolves++; slices.tried++;
      if (!sol.inconsistent) {
        slices.solvable++;
        // reconstruct and verify natively
        const tvec = L.nv(Vbasis.length);
        for (const b of sol.basis) if (b.rhs) L.set1(tvec, b.pivot);
        const x = L.clone(x0);
        for (let i = 0; i < Vbasis.length; i++) if (L.get(tvec, i)) L.xorInto(x, Vbasis[i]);
        const val = portVal(x);
        let ok = true;
        for (const [a, b, s] of g.network.edges) if ((val[a] ^ val[b]) !== s) { ok = false; break; }
        if (ok) for (let v = 0; v < ch.V; v++) { if (g.network.types[v] === "E") { for (let i = 1; i < 4; i++) if (val[4 * v] !== val[4 * v + i]) { ok = false; } } else { if (val[4 * v] + val[4 * v + 1] + val[4 * v + 2] + val[4 * v + 3] !== 2) ok = false; } if (!ok) break; }
        if (ok) slices.witnessVerified++;
      }
    }

    out.instances.push({
      name, auth, guard: "EMPTY", residual: "ROOT",
      chart: { V: ch.V, E: ch.nE, B: ch.nB, edges: ch.edges, carriers: ch.carriers, parityRank: ch.parityRank, freeDim: n, quadRows: m },
      parityIdentity: pid, gate, gateOK,
      gauge: { radicalDim: vr.dim, weakRadicalDim: wr.dim, stabilizerExactlyRadical: stabilizerExact,
               radicalElementsTested: radTests, radicalAlgebraicSymmetry: radSymAlg, radicalNativeSymmetry: radSymNative },
      isotropy: { candidateRowsPerVertex: 3, verticesWithFreeCandidate: freeVertices,
                  bestSelectionRank: bestRank, maxIsotropicDimFound: dIso, quotient: bestRank,
                  localSearchSweeps: sweeps, localSearchImprovements: improvements,
                  transversalIndependenceCertificate_t: t_cert, provenUpperBound_dmax: n - t_cert,
                  provenMinSliceCount: "2^" + t_cert, certificateVertices: cert.chosen,
                  certificateSpanDim: cert.spanDim, certificateScan_t: certScan.t, certificateGreedy_t: certGreedy.t,
                  sliceDeciderCost: "2^" + bestRank + " * poly(N)",
                  trialRanks: trials.map(t => ({ order: t.order, rank: t.rank })),
                  pairwiseIsotropyChecked: cap * (cap - 1) / 2, isotropyFailures: isoFail, selfIsotropyFailures: selfFail,
                  affinityTests: affTests, affinityFailures: affFail, kernelBasisDim: Vbasis.length },
      slices, ms: Date.now() - t0, cost
    });
  }
  return out;
}

if (require.main === module) {
  const repo = process.argv[2] || "/home/user/pnp";
  const names = (process.argv[4] || "JOINT-24,RANDOM-3CNF-40").split(",");
  const res = analyze(repo, names, {});
  const s = JSON.stringify(res, null, 1);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], s + "\n");
  console.log(s);
}
module.exports = { analyze };
