// Reproduce authenticated native intake and export exact projected factors/CNF.
// Usage: node native_prepare.js [sources-directory] [output-directory]
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sourceDir = process.argv[2] || path.join(__dirname, 'sources');
const outputDir = process.argv[3] || path.join(__dirname, 'native_output');
fs.mkdirSync(outputDir, {recursive: true});
const compiler = fs.readFileSync(path.join(sourceDir, 'compile.js'), 'utf8');
const compile = new Function(compiler.slice(compiler.indexOf('function compile'), compiler.indexOf('function auditLocal')) + '\nreturn compile;')();
const old = fs.readFileSync(path.join(sourceDir, 'native_baseline.js'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(sourceDir, 'benchmarks.json')));
const registry = JSON.parse(fs.readFileSync(path.join(sourceDir, 'instance-registry-v1.json')));
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const ids = ['JOINT-24', 'RANDOM-3CNF-40'];
let next = 0;
const exportsInfo = [];
function projected(chart, factors, eliminations) {
  const id = ids[next++];
  const entry = registry.instances.find(x => x.alias === 'EB-' + id);
  const variables = [...new Set(factors.flatMap(f => f.vs))].sort((a,b) => a-b);
  const index = new Map(variables.map((v,i) => [v,i+1]));
  const clauses = [];
  let truthChecks = 0;
  for (const factor of factors) {
    const allowed = new Set(factor.rows);
    const local = [];
    for (let word=0; word<2**factor.vs.length; word++) {
      if (!allowed.has(word)) {
        const clause = factor.vs.map((v,j) => ((word>>j)&1) ? -index.get(v) : index.get(v));
        clauses.push(clause);
        local.push(clause);
      }
    }
    // Every forbidden-word clause blocks exactly its own local assignment.
    for (let word=0; word<2**factor.vs.length; word++) {
      const encoded = local.every(c => c.some(l => {
        const v = variables[Math.abs(l)-1];
        return Boolean((word >> factor.vs.indexOf(v)) & 1) === (l > 0);
      }));
      truthChecks++;
      if (encoded !== allowed.has(word)) throw Error('factor-to-CNF equivalence');
    }
  }
  const dimacs = 'p cnf ' + variables.length + ' ' + clauses.length + '\n' + clauses.map(c => c.join(' ') + ' 0\n').join('');
  const stem = path.join(outputDir, 'EB-' + id);
  const payload = {id:'EB-'+id, original_sha256:entry.sha256, N_bits:entry.N_bits,
    guard:'EMPTY', residual:'ROOT_THEN_EXACT_BUCKET_SCOPE_7', source_only:true,
    carrier_count:chart.n, variables, factors, eliminations, ports:chart.ports,
    factor_cnf_equivalence_checks:truthChecks, cnf_sha256:sha(dimacs)};
  fs.writeFileSync(stem + '.json', JSON.stringify(payload));
  fs.writeFileSync(stem + '.cnf', dimacs);
  exportsInfo.push({id:payload.id, original_sha256:entry.sha256,N_bits:entry.N_bits,
    variables:variables.length, clauses:clauses.length, factors:factors.length,
    factor_cnf_equivalence_checks:truthChecks,cnf_sha256:sha(dimacs)});
}
let code = old.slice(old.indexOf('function run'), old.indexOf('console.log(JSON.stringify(run'));
const needle = 'const vars=[...new Set(F.flatMap(f=>f.vs))];';
if (code.split(needle).length !== 2) throw Error('pinned hook changed');
code = code.replace(needle, 'projected(chart,F,elims);' + needle);
const run = new Function('projected', code + '\nreturn run;')(projected);
const start = performance.now();
const baseline = run(compile, data, registry, sha);
const report = {source:'Pinned native baseline 395b3b40f61fd5d86cd5b4a0a2937d4594c4ab4d',
  baseline_elapsed_seconds:(performance.now()-start)/1000, exports:exportsInfo,baseline};
fs.writeFileSync(path.join(outputDir,'native_intake_results.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({exports:exportsInfo,baseline:baseline.map(({tree,...r})=>r)},null,2));
