// node bench.js /path/to/pinned/benchmarks.json
// Source pin e315349cd6c1fe3fa696504859f28312f6aab69a, research/coordination/shared-unsat-2026-11-27/benchmarks.json
const data=JSON.parse(require("fs").readFileSync(process.argv[2],"utf8"));
function parse(s){return s.trim().split(/\n/).filter(l=>l[0]!=="p"&&l[0]!=="c").map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))}
function closure(cs){let known=new Set(),changed=true;while(changed){changed=false;for(const c of cs){for(const l of c){if(c.every(x=>x===l||known.has(-x))&&!known.has(l)){known.add(l);changed=true}}}}return {known:known.size,conflict:[...known].some(l=>known.has(-l))||cs.some(c=>c.every(l=>known.has(-l)))}}
function solve(cs){let nodes=0;function rec(f){nodes++;for(;;){if(f.some(c=>c.length===0))return false;if(f.length===0)return true;const c=f.find(c=>c.length===1);if(!c)break;const l=c[0];f=f.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}let counts=new Map();for(const c of f)for(const l of c)counts.set(Math.abs(l),(counts.get(Math.abs(l))||0)+1);let l=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return [l,-l].some(k=>rec(f.filter(c=>!c.includes(k)).map(c=>c.filter(x=>x!==-k))))}return {sat:rec(cs),nodes}}
function fnv(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,"0")}
const result=[];for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const v=data.instances.find(x=>x.id===id),cs=parse(v.dimacs);if(v.dimacs.length*8!==v.encoded_bits_ascii||fnv(v.dimacs)!==v.checksum_fnv1a32)throw Error("auth");result.push({id,N:v.encoded_bits_ascii,fnv:fnv(v.dimacs),closure:closure(cs),dpll:solve(cs)})}
for(const n of [4,6,8,10,12,24,48,96]){const cs=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;cs.push([a,b,c],[-a,-b],[-a,-c],[-b,-c])}const x=solve(cs);if(x.sat!==(n%3===0))throw Error("cyclic");result.push({n,closure:closure(cs),dpll:x})}
console.log(JSON.stringify(result,null,2));
