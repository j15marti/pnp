// eb4lib.js -- independent STRICT-EB4-v1 chart, gauge radical and isotropic-section analysis.
// Dependency-free Node. Reads ONLY the pinned compiler bytes, corpus and registry.
// Claude hourly 2026-11-29 (session kgah01).
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

// ---------- pinned compiler, loaded as bytes and executed in-process ----------
function loadCompiler(repo) {
  const p = path.join(repo, "research/coordination/shared-eb-2026-11-27/compile.js");
  const buf = fs.readFileSync(p);
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  const src = buf.toString("utf8");
  const mod = { exports: {} };
  const logs = [];
  const fakeProcess = { argv: ["node", "compile.js", "--audit"] };
  const fakeConsole = { log: (s) => logs.push(s) };
  new Function("require", "module", "exports", "process", "console",
    src + "\n;module.exports={compile,auditLocal};")(require, mod, mod.exports, fakeProcess, fakeConsole);
  return { compile: mod.exports.compile, auditLocal: mod.exports.auditLocal,
           sha256: sha, bytes: buf.length, auditLog: logs.join("") };
}

function compileAndHash(compile, instance) {
  const G = compile(instance);
  const s = JSON.stringify(G.network) + "\n";
  return { network: G.network, source_map: G.source_map,
           sha256: crypto.createHash("sha256").update(Buffer.from(s, "ascii")).digest("hex"),
           N_bits: s.length * 8 };
}

// ---------- GF(2) bit vectors ----------
const W = 32;
const words = (n) => (n + W - 1) >>> 5 || 1;
const nv = (n) => new Uint32Array(words(n));
const get = (a, i) => (a[i >>> 5] >>> (i & 31)) & 1;
const set1 = (a, i) => { a[i >>> 5] |= (1 << (i & 31)); };
const flip = (a, i) => { a[i >>> 5] ^= (1 << (i & 31)); };
function xorInto(a, b) { for (let i = 0; i < a.length; i++) a[i] ^= b[i]; }
function isZero(a) { for (let i = 0; i < a.length; i++) if (a[i]) return false; return true; }
function eq(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
function clone(a) { return Uint32Array.from(a); }
function firstOne(a) {
  for (let i = 0; i < a.length; i++) if (a[i]) { let w = a[i]; let j = 0; while (!((w >>> j) & 1)) j++; return (i << 5) + j; }
  return -1;
}
function dot(a, b) { let x = 0; for (let i = 0; i < a.length; i++) x ^= a[i] & b[i]; let p = 0; while (x) { p ^= x & 1; x >>>= 1; } return p; }

// Row-reduce a list of {v, rhs}; returns {pivots:Map(col->rowIdx), rows:[{v,rhs}], rank}
function rref(rows, ncols) {
  const basis = [];            // reduced rows, each with a unique pivot
  const pivotOf = new Map();   // col -> index in basis
  let ops = 0;
  for (const r of rows) {
    let v = clone(r.v), rhs = r.rhs | 0;
    for (;;) {
      const p = firstOne(v);
      if (p < 0) break;
      if (pivotOf.has(p)) { const b = basis[pivotOf.get(p)]; xorInto(v, b.v); rhs ^= b.rhs; ops++; }
      else { pivotOf.set(p, basis.length); basis.push({ v, rhs, pivot: p }); break; }
    }
    if (firstOne(v) < 0 && rhs === 1) return { inconsistent: true, ops };
  }
  // fully reduce: eliminate every pivot column from every other basis row
  for (let i = 0; i < basis.length; i++) {
    const pi = basis[i].pivot;
    for (let k = 0; k < basis.length; k++) {
      if (k === i) continue;
      if (get(basis[k].v, pi)) { xorInto(basis[k].v, basis[i].v); basis[k].rhs ^= basis[i].rhs; ops++; }
    }
  }
  pivotOf.clear();
  for (let i = 0; i < basis.length; i++) pivotOf.set(basis[i].pivot, i);
  return { basis, pivotOf, rank: basis.length, ops, inconsistent: false };
}

// rank of a set of plain vectors
function rankOf(vecs, ncols) {
  const piv = new Map(); const basis = []; let ops = 0;
  for (const r0 of vecs) {
    let v = clone(r0);
    for (;;) {
      const p = firstOne(v);
      if (p < 0) break;
      if (piv.has(p)) { xorInto(v, basis[piv.get(p)]); ops++; }
      else { piv.set(p, basis.length); basis.push(v); break; }
    }
  }
  return { rank: basis.length, basis, piv, ops };
}

// kernel basis of the matrix whose rows are `rows` (plain vectors over ncols)
function kernelBasis(rows, ncols) {
  const red = rref(rows.map(v => ({ v, rhs: 0 })), ncols);
  const pivCols = new Set([...red.pivotOf.keys()]);
  const free = [];
  for (let c = 0; c < ncols; c++) if (!pivCols.has(c)) free.push(c);
  const ker = [];
  for (const f of free) {
    const v = nv(ncols); set1(v, f);
    for (const b of red.basis) if (get(b.v, f)) set1(v, b.pivot);
    ker.push(v);
  }
  return { ker, ops: red.ops };
}

// ---------- signed union-find over ports ----------
function signedUF(nports) {
  const parent = new Int32Array(nports), off = new Uint8Array(nports), rk = new Int32Array(nports);
  for (let i = 0; i < nports; i++) parent[i] = i;
  let unions = 0;
  function find(x) { // iterative with path compression, accumulating offset
    let r = x, o = 0;
    while (parent[r] !== r) { o ^= off[r]; r = parent[r]; }
    let cur = x, co = 0;
    while (parent[cur] !== cur) { const nx = parent[cur], no = co ^ off[cur]; parent[cur] = r; off[cur] = o ^ co; co = no; cur = nx; }
    return [r, o];
  }
  function union(a, b, s) { // x_a xor x_b = s
    const [ra, oa] = find(a), [rb, ob] = find(b);
    const need = s ^ oa ^ ob;
    if (ra === rb) return need === 0 ? "ok" : "contradiction";
    unions++;
    if (rk[ra] < rk[rb]) { parent[ra] = rb; off[ra] = need; }
    else { parent[rb] = ra; off[rb] = need; if (rk[ra] === rk[rb]) rk[ra]++; }
    return "merged";
  }
  return { find, union, get unions() { return unions; } };
}

// ---------- chart ----------
function buildChart(network) {
  const { types, edges } = network;
  const V = types.length, nports = 4 * V;
  const uf = signedUF(nports);
  let contradiction = false;
  for (let v = 0; v < V; v++) if (types[v] === "E") for (let i = 1; i < 4; i++) if (uf.union(4 * v, 4 * v + i, 0) === "contradiction") contradiction = true;
  for (const [a, b, s] of edges) if (uf.union(a, b, s) === "contradiction") contradiction = true;
  if (contradiction) return { contradiction: true };

  // carriers
  const repIndex = new Map();
  const portRep = new Int32Array(nports), portOff = new Uint8Array(nports);
  for (let p = 0; p < nports; p++) {
    const [r, o] = uf.find(p);
    if (!repIndex.has(r)) repIndex.set(r, repIndex.size);
    portRep[p] = repIndex.get(r); portOff[p] = o;
  }
  const nc = repIndex.size;

  // B vertices and parity rows
  const Bs = [];
  const parityRows = [];
  for (let v = 0; v < V; v++) if (types[v] === "B") {
    const ps = [0, 1, 2, 3].map(i => 4 * v + i);
    const row = nv(nc); let rhs = 0;
    for (const p of ps) { flip(row, portRep[p]); rhs ^= portOff[p]; }
    Bs.push({ vertex: v, ports: ps });
    parityRows.push({ v: row, rhs });
  }
  const red = rref(parityRows, nc);
  if (red.inconsistent) return { contradiction: true, parityInconsistent: true, carriers: nc, nB: Bs.length };

  // free carriers
  const pivCols = new Set([...red.pivotOf.keys()]);
  const freeCols = []; for (let c = 0; c < nc; c++) if (!pivCols.has(c)) freeCols.push(c);
  const n = freeCols.length;
  const freeIdx = new Map(freeCols.map((c, i) => [c, i]));

  // affine form of every carrier in the free coordinates: carrier = sum_{i} A[c][i] x_i + b[c]
  const Avec = new Array(nc), Aconst = new Uint8Array(nc);
  for (const c of freeCols) { const v = nv(n); set1(v, freeIdx.get(c)); Avec[c] = v; Aconst[c] = 0; }
  for (const b of red.basis) {
    const c = b.pivot; const v = nv(n);
    // pivot col = rhs + sum over other cols in row (fully reduced => others are free cols)
    for (let j = 0; j < nc; j++) if (j !== c && get(b.v, j)) {
      if (!freeIdx.has(j)) throw new Error("reduced row has non-free non-pivot column");
      set1(v, freeIdx.get(j));
    }
    Avec[c] = v; Aconst[c] = b.rhs;
  }
  // rows: four affine port forms per B vertex
  const rows = Bs.map(B => {
    const forms = B.ports.map(p => {
      const v = clone(Avec[portRep[p]]);
      return { v, c: (Aconst[portRep[p]] ^ portOff[p]) & 1 };
    });
    return { vertex: B.vertex, ports: B.ports, forms };
  });
  return {
    contradiction: false, V, nE: types.filter(t => t === "E").length, nB: Bs.length,
    carriers: nc, parityRank: red.rank, n, rows, portRep, portOff, Avec, Aconst,
    freeCols, unions: uf.unions, parityOps: red.ops, edges: edges.length
  };
}

// linear part of e1 per row must vanish identically (parity already imposed)
function checkParityIdentity(chart) {
  let bad = 0, badConst = 0;
  for (const r of chart.rows) {
    const s = nv(chart.n); let cc = 0;
    for (const f of r.forms) { xorInto(s, f.v); cc ^= f.c; }
    if (!isZero(s)) bad++;
    if (cc !== 0) badConst++;
  }
  return { linearNonzero: bad, constNonzero: badConst };
}

// evaluate: x is Uint32Array over free coords -> port 4-tuple of a row
function evalRow(row, x) {
  return row.forms.map(f => dot(f.v, x) ^ f.c);
}
const e2of = (b) => { let s = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) s ^= b[i] & b[j]; return s; };
const wt = (b) => b[0] + b[1] + b[2] + b[3];

// u_j(v) = (l_{j,1}(v),...,l_{j,4}(v))
function uOf(row, v) { return row.forms.map(f => dot(f.v, v)); }

// B_j(v,v') = <u_j(v),u_j(v')>  (Lemma: valid when sum_k l_{j,k} == 0)
function orthogonal(chart, v, w) {
  for (const r of chart.rows) {
    const a = uOf(r, v), b = uOf(r, w);
    let s = 0; for (let k = 0; k < 4; k++) s ^= a[k] & b[k];
    if (s) return false;
  }
  return true;
}

// gauge radical V_rad = { v : u_j(v) in {0000,1111} for all j }
function gaugeRadical(chart) {
  const rowsM = [];
  for (const r of chart.rows) for (let k = 0; k < 3; k++) {
    const d = clone(r.forms[k].v); xorInto(d, r.forms[k + 1].v);
    if (!isZero(d)) rowsM.push(d);
  }
  const { ker, ops } = kernelBasis(rowsM, chart.n);
  return { basis: ker, dim: ker.length, constraintRows: rowsM.length, ops };
}

// W = { v : u_j(v) in L_j for all j }, L_j = { u : sum_{k in u} l_{j,k} == 0 }
// returns kernel basis of the pulled-back linear conditions
function weakRadical(chart) {
  const rowsM = [];
  for (const r of chart.rows) {
    // L_j as a subgroup of F2^4: find a complement basis of linear functionals cutting it out
    const Ls = [];
    for (let u = 0; u < 16; u++) {
      const s = nv(chart.n);
      for (let k = 0; k < 4; k++) if ((u >> k) & 1) xorInto(s, r.forms[k].v);
      if (isZero(s)) Ls.push(u);
    }
    // functionals a in F2^4 with a . u = 0 for all u in L_j
    for (let a = 1; a < 16; a++) {
      let okA = true;
      for (const u of Ls) { let p = 0; for (let k = 0; k < 4; k++) p ^= ((a >> k) & 1) & ((u >> k) & 1); if (p) { okA = false; break; } }
      if (okA) { // condition: sum_{k in a} l_{j,k}(v) = 0
        const d = nv(chart.n);
        for (let k = 0; k < 4; k++) if ((a >> k) & 1) xorInto(d, r.forms[k].v);
        if (!isZero(d)) rowsM.push(d);
      }
    }
  }
  const { ker, ops } = kernelBasis(rowsM, chart.n);
  return { basis: ker, dim: ker.length, constraintRows: rowsM.length, ops };
}

// exact test: is translation by v a symmetry of the whole constraint set? (D_v q_j == 0 identically for all j)
function isTranslationSymmetry(chart, v) {
  for (const r of chart.rows) {
    const u = uOf(r, v);
    const s = nv(chart.n); let cc = 0;
    for (let k = 0; k < 4; k++) if (u[k]) { xorInto(s, r.forms[k].v); cc ^= r.forms[k].c; }
    if (!isZero(s)) return false;
    if ((cc ^ e2of(u)) !== 0) return false;
  }
  return true;
}

// derivative image g(v) at base point x0, as a bit vector over the nB rows
function derivImage(chart, x0, v) {
  const g = nv(chart.rows.length);
  for (let j = 0; j < chart.rows.length; j++) {
    const r = chart.rows[j];
    const b = evalRow(r, x0), u = uOf(r, v);
    let s = 0; for (let k = 0; k < 4; k++) s ^= b[k] & u[k];
    if ((s ^ e2of(u)) & 1) set1(g, j);
  }
  return g;
}

// syndrome phi(x) in F2^{nB}:  q_j = e2(b_j)+1
function syndrome(chart, x) {
  const s = nv(chart.rows.length);
  for (let j = 0; j < chart.rows.length; j++) if ((e2of(evalRow(chart.rows[j], x)) ^ 1) & 1) set1(s, j);
  return s;
}

function prng(seed) { let s = seed >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }; }
function randVec(n, rnd) { const v = nv(n); for (let i = 0; i < n; i++) if (rnd() & 1) set1(v, i); return v; }

module.exports = { loadCompiler, compileAndHash, buildChart, checkParityIdentity, evalRow, e2of, wt,
  uOf, orthogonal, gaugeRadical, weakRadical, isTranslationSymmetry, derivImage, syndrome,
  nv, get, set1, flip, xorInto, isZero, eq, clone, firstOne, dot, rref, rankOf, kernelBasis, prng, randVec, words, signedUF };
