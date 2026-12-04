console.log(JSON.stringify((function main(){
const assert=(b,m)=>{if(!b)throw Error(m||"assert")}, norm=c=>[...new Set(c)].sort((a,b)=>a-b), eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b)), taut=c=>c.some(l=>c.includes(-l)), val=(l,A)=>l>0?A.get(l):!A.get(-l);
function run(v,edges,charge,mode){
const rows=Array.from({length:v},()=>[]);edges.forEach(([a,b],i)=>{rows[a].push(i+1);rows[b].push(i+1)});let nv=edges.length;const F=[],K=[],P=[],add=(c,t,a,b,p)=>{P.push({c:norm(c),t,a,b,p});return P.length-1}, fresh=()=>++nv;
for(let i=0;i<v;i++){assert(rows[i].length===3);for(let a=0;a<8;a++){let b=0;let c=rows[i].map((x,k)=>{let q=(a>>k)&1;b^=q;return q?-x:x});if(b!==charge[i])F.push(c)}}
const u=fresh(), gs=F.map(()=>fresh()), gates=[];for(let i=0;i<F.length;i++){K.push([-gs[i],...F[i]]);for(const l of F[i])K.push([gs[i],-l])}
let out=u;for(const g of gs){const z=fresh(), k=K.length;K.push([-z,out],[-z,g],[z,-out,-g]);gates.push({z,a:out,b:g,k});out=z}K.push([out]);const inputMax=nv;K.forEach(c=>add(c,"input"));
const res=(i,j,p)=>{assert(P[i].c.includes(p)&&P[j].c.includes(-p),"pivot");return add([...P[i].c.filter(x=>x!==p),...P[j].c.filter(x=>x!==-p)],"res",i,j,p)};
const weak=(i,c)=>{assert(P[i].c.every(l=>c.includes(l)));return eq(P[i].c,c)?i:add(c,"weak",i)};
const ids=[];let unit=K.length-1;for(let i=gates.length-1;i>=0;i--){const g=gates[i];ids[i]=res(unit,g.k+1,g.z);unit=res(unit,g.k,g.z)}const fi=F.map((_,i)=>res(ids[i],4*i,gs[i]));
let maxLocal=0;function entail(prem,T){T=norm(T);assert(!taut(T));const vars=[...new Set([...T,...prem.flatMap(i=>P[i].c)].map(Math.abs))].sort((a,b)=>a-b),A=new Map();for(const l of T)A.set(Math.abs(l),l<0);const free=vars.filter(v=>!A.has(v));maxLocal=Math.max(maxLocal,vars.length);assert(vars.length<=10,"local bound");function rec(k,ex){if(k===free.length){const i=prem.find(i=>P[i].c.every(l=>!val(l,A)));assert(i!==undefined,"not entailed");return weak(i,[...T,...ex])}const x=free[k];A.set(x,false);const i=rec(k+1,[...ex,x]);A.set(x,true);const j=rec(k+1,[...ex,-x]);A.delete(x);return res(i,j,x)}return rec(0,[])}
let ext=0;function AND(a,b){const z=fresh();ext++;return {z,ids:[add([-z,a],"def",z,a,b),add([-z,b],"def",z,a,b),add([z,-a,-b],"def",z,a,b)]}}
function xc(z,a,b){const C=[];for(let A=0;A<2;A++)for(let B=0;B<2;B++)C.push(norm([A?-a:a,B?-b:b,(A^B)?z:-z]));return C.filter(c=>!taut(c))}
const relation=(prem,z,a,b)=>xc(z,a,b).map(c=>entail(prem,c));
function XOR(a,b){const t=AND(a,-b),s=AND(-a,b),r=AND(-t.z,-s.z),z=-r.z;return {z,ids:relation([...t.ids,...s.ids,...r.ids],z,a,b)}}
const zero=AND(1,-1), z=zero.z, zu=entail(zero.ids,[-z]);
let bit=0, prev=zu, steps=0;
if(mode==="tree"){
let M=1;while(M<edges.length)M*=2;const tr=Array(2*M).fill(null);const zz={z,ids:relation([zu],z,z,z)};for(let j=1;j<2*M;j++)tr[j]=zz;
function toggle(x){let j=M+x-1,old=tr[j],now={z:old.z===z?x:z,ids:[]};tr[j]=now;let delta=relation([zu],now.z,old.z,x);
while(j>1){const par=j>>1,sib=tr[j^1],op=tr[par],a=tr[par*2],b=tr[par*2+1];const np=a.z===z&&b.z===z?zz:XOR(a.z,b.z);delta=relation([...delta,...op.ids,...np.ids],np.z,op.z,x);tr[par]=np;j=par;steps++}return delta}
for(let i=0;i<v;i++){const ds=rows[i].flatMap(toggle);bit^=charge[i];prev=entail([prev,...fi.slice(4*i,4*i+4),...ds],[bit?tr[1].z:-tr[1].z])}
assert(bit===1&&tr[1].z===z);res(prev,zu,z);
}else{
const seq=rows.flat(), p=[z], chain=[];for(const x of seq){const r=XOR(p.at(-1),x);p.push(r.z);chain.push(r.ids)}
for(let i=0;i<v;i++){bit^=charge[i];prev=entail([prev,...fi.slice(4*i,4*i+4),...chain.slice(3*i,3*i+3).flat()],[bit?p[3*i+3]:-p[3*i+3]])}const odd=prev;
for(let i=1;i<seq.length;i++){let j=i;while(j>0&&seq[j-1]>seq[j]){const a=seq[j-1],b=seq[j],t=XOR(p[j-1],b);const rhs=relation([...chain[j-1],...chain[j],...t.ids],p[j+1],t.z,a);p[j]=t.z;chain[j-1]=t.ids;chain[j]=rhs;seq[j-1]=b;seq[j]=a;steps++;j--}}
prev=zu;for(let i=0;i<seq.length;i+=2){assert(seq[i]===seq[i+1]);prev=entail([prev,...chain[i],...chain[i+1]],[-p[i+2]])}res(odd,prev,p.at(-1))}
let max=inputMax,pending=null;for(let i=0;i<P.length;i++){const r=P[i];if(r.t==="input"){assert(i<K.length&&eq(r.c,K[i]));continue}
if(r.t==="def"){const [z,a,b]=[r.a,r.b,r.p];if(!pending){assert(z===max+1&&Math.abs(a)<=max&&Math.abs(b)<=max);max=z;pending={z,a,b,k:0}}assert(z===pending.z&&a===pending.a&&b===pending.b&&eq(r.c,[[-z,a],[-z,b],[z,-a,-b]][pending.k]));if(++pending.k===3)pending=null;continue}
assert(!pending&&r.a<i);if(r.t==="weak")assert(P[r.a].c.every(l=>r.c.includes(l)));else{assert(r.t==="res"&&r.b<i);let a=P[r.a].c,b=P[r.b].c;assert(a.includes(r.p)&&b.includes(-r.p)&&eq(r.c,[...a.filter(x=>x!==r.p),...b.filter(x=>x!==-r.p)]))}}
assert(!pending&&P.at(-1).c.length===0);return {v,mode,steps,ext,records:P.length,maxLocal}}
const results=[];for(const k of [2,3,4,6,10,16,32]){let E=[];if(k===2){for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)E.push([i,j])}else for(let i=0;i<k;i++)E.push([i,(i+1)%k],[i+k,(i+1)%k+k],[i,i+k]);const q=Array(2*k).fill(0);q[0]=1;results.push(run(2*k,E,q,"tree"),run(2*k,E,q,"swap"))}return results;
})(),null,2));
