// Reproduce: node 2026-12-04_015530Z_regional_threshold_horn_check.js
console.log(JSON.stringify((function check(){
let seed=0x93f2812a;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},assert=(a,msg)=>{if(!a)throw Error(msg)},prod=(n,x,fn)=>{let a=Array(n).fill(1);function rec(i){if(i===n)return !!fn(a);for(let v=1;v<=x;v++){a[i]=v;if(rec(i+1))return true}return false}return rec(0)},sat=(c,a)=>c[0]===1?(a[c[1]]>a[c[2]]||a[c[1]]>a[c[3]]):(a[c[1]]<a[c[2]]||a[c[1]]<a[c[3]]);
let stats={anchorCases:0,complementCases:0,gadgetInteriorCases:0,gadgetBoundaryCases:0,thresholdTruthCases:0,randomFixtures:0,admitted:0,rejected:0,unsatAdmitted:0,satAdmitted:0,bruteRenamingComparisons:0,regionalJoins:0,localClosureCalls:0,sharedFacts:0,fullSourceChecks:0};
const anchor=[[1,1,0,2],[-1,1,0,2],[1,2,1,0]];
prod(3,3,a=>{assert(anchor.every(c=>sat(c,a))===(a[0]===1&&a[1]===2&&a[2]===3),"anchor");stats.anchorCases++;return false});
prod(2,3,([a,b])=>{let z=[1,2,3,a,b];assert([[1,1,3,4],[-1,1,3,4]].every(c=>sat(c,z))===((a===1&&b===3)||(a===3&&b===1)),"complement");stats.complementCases++;return false});
const gadget=[[1,6,0,1],[-1,7,2,1],[-1,8,2,1],[-1,0,7,3],[-1,0,8,4],[1,2,6,5],[1,6,7,8]];
for(let x of [1,3])for(let y of [1,3])for(let z of [1,3]){let ok=false;prod(3,3,([a,b,c])=>{stats.gadgetInteriorCases++;if(gadget.every(t=>sat(t,[1,2,3,x,y,4-z,a,b,c])))ok=true;return false});assert(ok===(x===3||y===3||z===3),"OR3 gadget");stats.gadgetBoundaryCases++}
function threshold(n,x,C,pins={}){
const bit=(v,k,s)=>{if(v in pins)return s?(pins[v]>=k):(pins[v]<k);if(k<=1)return !!s;if(k>x)return !s;return (s?1:-1)*(1+v*(x-1)+k-2)};
let out=[];const add=a=>{if(a.includes(true))return;let b=[...new Set(a.filter(v=>v!==false))];if(b.some(v=>b.includes(-v)))return;out.push(b)};
for(let v=0;v<n;v++)for(let k=2;k<x;k++)add([bit(v,k+1,0),bit(v,k,1)]);
for(const [d,a,b,c] of C)for(let k=1;k<=x;k++)add(d===1?[bit(a,k+1,1),bit(b,k,0),bit(c,k,0)]:[bit(a,k,0),bit(b,k+1,1),bit(c,k+1,1)]);
return out}
for(let x=1;x<=5;x++)for(let d of [1,-1]){let c=[d,0,1,2],f=threshold(3,x,[c]);prod(3,x,a=>{let truth=Array.from({length:3*(x-1)},(_,i)=>a[Math.floor(i/(x-1))]>=2+i%(x-1));assert(f.every(cl=>cl.some(l=>truth[Math.abs(l)-1]===(l>0)))===sat(c,a),"threshold");stats.thresholdTruthCases++;return false})}
function pairs(C,pins){let res=[];for(const [d,a,b,c] of C){let lit=[[a,d===1],[b,d===-1],[c,d===-1]].filter(([v])=>!(v in pins));for(let i=0;i<lit.length;i++)for(let j=i+1;j<lit.length;j++)res.push([lit[i],lit[j]])}return res}
function rename(n,ps){let g=Array.from({length:2*n},()=>[]),r=g.map(()=>[]);const edge=(a,b)=>{g[a].push(b);r[b].push(a)};for(let [[a,s],[b,t]] of ps){a=2*a+Number(s);b=2*b+Number(t);edge(a^1,b);edge(b^1,a)}let seen=Array(2*n).fill(false),order=[];function dfs(v){if(seen[v])return;seen[v]=true;for(let w of g[v])dfs(w);order.push(v)}for(let v=0;v<2*n;v++)dfs(v);let comp=Array(2*n).fill(-1),k=0;function rev(v){if(comp[v]>=0)return;comp[v]=k;for(let w of r[v])rev(w)}for(let v of order.reverse())if(comp[v]<0){rev(v);k++}let flips=[];for(let i=0;i<n;i++){if(comp[2*i]===comp[2*i+1])return null;flips.push(comp[2*i+1]>comp[2*i])}assert(ps.every(p=>p.some(([v,s])=>flips[v]===s)),"2SAT polarity witness");return flips}
function hornRules(F,flip,x){return F.map(cl=>{let lits=cl.map(l=>flip[Math.floor((Math.abs(l)-1)/(x-1))]?-l:l),pos=lits.filter(l=>l>0);assert(pos.length<=1,"Horn");return [lits.filter(l=>l<0).map(l=>-l),pos[0]??0]})}
function join(regions){let counts=new Map();for(let region of regions){let seen=new Set();for(let [body,h] of region){for(let v of body)seen.add(v);if(h)seen.add(h)}for(let v of seen)counts.set(v,(counts.get(v)||0)+1)}let shared=new Set([...counts].filter(([v,c])=>c>1).map(([v])=>v)),input=new Set();function local(region){stats.localClosureCalls++;let facts=new Set(input),changed=true;while(changed){changed=false;for(let [body,h] of region)if(body.every(v=>facts.has(v))){if(!h)return null;if(!facts.has(h)){facts.add(h);changed=true}}}return facts}while(true){let results=regions.map(local);if(results.some(r=>r===null))return null;let changed=false;for(let facts of results)for(let v of facts)if(shared.has(v)&&!input.has(v)){input.add(v);stats.sharedFacts++;changed=true}if(!changed){let all=new Set(input);for(let facts of results)for(let v of facts)all.add(v);return all}}}
for(let f=0;f<900;f++){let n=3+rnd(4),x=3+rnd(2),m=1+rnd(9),C=[];for(let j=0;j<m;j++){let a=rnd(n),b=rnd(n),c=rnd(n);while(b===a)b=rnd(n);while(c===a||c===b)c=rnd(n);C.push([rnd(2)?1:-1,a,b,c])}let pins={};for(let v=0;v<n;v++)if(rnd(5)===0)pins[v]=1+rnd(x);
let ps=pairs(C,pins),flip=rename(n,ps),bruteFlip=prod(n,2,a=>ps.every(p=>p.some(([v,s])=>(a[v]===2)===s)));stats.randomFixtures++;stats.bruteRenamingComparisons++;assert(!!flip===bruteFlip,"renaming recognition");
if(!flip){stats.rejected++;continue}stats.admitted++;
let brute=prod(n,x,a=>Object.entries(pins).every(([v,k])=>a[v]===k)&&C.every(c=>sat(c,a)));
let F=threshold(n,x,C,pins),R=hornRules(F,flip,x),regions=[[],[],[]];for(let rule of R)regions[rnd(3)].push(rule);let a=join(regions),b=join([R]);stats.regionalJoins+=2;assert(!!a===brute&&!!b===brute,"regional Horn decision");
if(!a){stats.unsatAdmitted++;continue}stats.satAdmitted++;
let z=Array.from({length:n},(_,v)=>v in pins?pins[v]:1+Array.from({length:x-1},(_,i)=>a.has(1+v*(x-1)+i)!==flip[v]).filter(Boolean).length);
assert(C.every(c=>sat(c,z)),"numeric witness");stats.fullSourceChecks++}
return stats})(),null,2));
