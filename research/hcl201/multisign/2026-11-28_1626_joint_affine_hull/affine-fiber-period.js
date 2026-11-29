function affineFiberQuotient(A,n){
 let work=0;const bits=m=>{let a=[];while(m){let b=m&-m;a.push(b);m^=b}return a},par=m=>bits(m).length%2;
 const word=(B,k)=>B.reduce((s,b,j)=>s|((k>>j)&1?b:0n),0n);
 function reduce(rows){let E=new Map();for(let [m,s] of rows){while(m){work++;let b=m&-m;if(!E.has(b)){E.set(b,[m,s]);break}let [a,t]=E.get(b);m^=a;s^=t}if(!m&&s)return null}return E}
 function hull(q){if(!q.rows.length)return [[0n,1]];let B=bits(q.m),out=[];for(let i=1;i<2**B.length;i++){let m=word(B,i),s=par(m&q.rows[0]);if(q.rows.every(x=>{work++;return par(m&x)===s}))out.push([m,s])}return out}
 const q=A.map(x=>({...x,rows:[...x.rows]})),old=q.reduce((s,x)=>s+x.rows.length,0);
 let E=null,free=[],basis=[],x0=0n,round=0,trace=[];
 for(;;){
 E=reduce(q.flatMap(hull));if(!E)return {terminal:"UNSAT-affine",round,work,trace};
 free=Array.from({length:n},(_,i)=>1n<<BigInt(i)).filter(b=>!E.has(b));const piv=[...E.keys()].sort((a,b)=>a>b?-1:1);
 function lift(x,inhom){for(const b of piv){const [m,s]=E.get(b);work++;if(par(m&x)!==(inhom?s:0))x|=b}return x}
 x0=lift(0n,true);basis=free.map(b=>lift(b,false));
 let changed=false;
 for(const f of q){const image=new Map();for(const k of basis){let x=k&f.m;while(x){work++;let b=x&-x;if(!image.has(b)){image.set(b,x);break}x^=image.get(b)}}function inImage(x){while(x){work++;let b=x&-x;if(!image.has(b))return false;x^=image.get(b)}return true}
 let rows=f.rows.filter(x=>inImage(x^(x0&f.m)));if(!rows.length)return {terminal:"UNSAT-empty-fiber",round,work,trace};if(rows.length<f.rows.length){changed=true;f.rows=rows}}
 trace.push({rank:E.size,remaining:free.length,rows:q.reduce((s,x)=>s+x.rows.length,0)});round++;if(!changed)break;
 }
 // Exact image coordinates and period annihilator. Every local row has an image-coordinate word.
 const global=[],effHist={},planes=[],oneLines=new Set();let localPeriod=0,projectionChecks=0;
 for(const f of q){
 const image=new Map(),source=[];function coord(x,insert=false){let c=0n;while(x){work++;let b=x&-x,p=image.get(b);if(!p){if(!insert)return null;let z=1n<<BigInt(source.length);source.push(x);image.set(b,[x,z]);return c^z}x^=p[0];c^=p[1]}return c}
 // inserted vector is the reduced remainder, so its coordinate is c xor the newly introduced coordinate.
 let L=basis.map(k=>coord(k&f.m,true)),k=source.length;
 let R=f.rows.map(x=>coord(x^(x0&f.m)));if(R.some(x=>x===null))throw Error("fiber map");let set=new Set(R);
 let P=R.map(x=>x^R[0]).filter(h=>R.every(x=>{work++;return set.has(x^h)}));let pd=Math.log2(P.length);if(!Number.isInteger(pd))throw Error("period group");localPeriod+=pd;
 let chars=[];for(let m=1;m<2**k;m++){let a=BigInt(m);if(P.every(h=>{work++;return !par(a&h)}))chars.push([a,0])}let B=[...reduce(chars).values()].map(x=>x[0]);
 if(B.length!==k-pd)throw Error("annihilator dimension");
 const pulled=B.map(a=>L.reduce((s,c,i)=>s|(par(a&c)?1n<<BigInt(i):0n),0n));if(reduce(pulled.map(x=>[x,0])).size!==B.length)throw Error("pullback rank");
 global.push(...pulled.map(x=>[x,0]));effHist[B.length]=(effHist[B.length]||0)+1;
 if(B.length===1)oneLines.add(pulled[0]);if(B.length===2)planes.push([pulled[0],pulled[1],pulled[0]^pulled[1]]);
 const proj=x=>B.reduce((s,b,i)=>s|(par(b&x)?1n<<BigInt(i):0n),0n),Q=new Set(R.map(proj));
 // independent exact quotient test on every local image word, including exclusions.
 for(let j=0;j<2**k;j++){projectionChecks++;let a=BigInt(j);if(set.has(a)!==Q.has(proj(a)))throw Error("bad quotient")}
 }
 const rank=reduce(global).size,common=free.length-rank;
 // Rank <=2 coordinate criterion including mandatory singleton lines; only runs when all factor ranks <=2.
 let coordinate=null;if(Object.keys(effHist).every(x=>Number(x)<=2)){
 let unique=[...new Map(planes.map(p=>[p.map(String).sort().join(","),p])).values()],freq=new Map();
 for(const p of unique)for(const v of p)freq.set(v,(freq.get(v)||0)+1);let forced=new Set(oneLines),extra=0,bad=false;for(const p of unique){let s=p.filter(x=>freq.get(x)>1||oneLines.has(x));s.forEach(x=>forced.add(x));if(s.length>2)bad=true;extra+=2-s.length}
 coordinate={required:forced.size+extra,rank,admitted:!bad&&forced.size+extra===rank}}
 return {terminal:"LIVE",round,rank:E.size,free:free.length,globalEffectiveRank:rank,commonFiberPeriod:common,localPeriodSum:localPeriod,effHist,coordinate,work,projectionChecks,rowsDeletedByFiber:old-q.reduce((s,x)=>s+x.rows.length,0),trace}
}
function checkChart(o){
 const {g,pm,roots,gb,pin,hist,base}=o,n=pm.length;
 const adj=Array.from({length:n},()=>[]);let visits=0;function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(const [a,b,s] of g.edges)edge(a,b,s);
 g.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)edge(v*4,v*4+j,0)});
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);for(let a=0;a<n;a++){if(root[a]>=0)continue;root[a]=a;let Q=[a];for(let i=0;i<Q.length;i++){let u=Q[i];for(const [v,s] of adj[u]){visits++;let t=sign[u]^s;if(root[v]<0){root[v]=a;sign[v]=t;Q.push(v)}else if(root[v]!==a||sign[v]!==t)throw Error("BFS contradiction")}}}
 for(let i=0;i<n;i++)if(root[i]!==pm[i][0]||sign[i]!==pm[i][1])throw Error("root mismatch");
 const idx=new Map(roots.map((x,i)=>[x,1n<<BigInt(i)]));function equal(a,b){return a.length===b.length&&a.every(x=>b.includes(x))}function fuse(A){const m=new Map();for(const a of A){let k=a.m.toString();if(!m.has(k))m.set(k,{m:a.m,rows:[...a.rows]});else m.get(k).rows=m.get(k).rows.filter(x=>a.rows.includes(x))}return [...m.values()]}
 let A=[];g.types.forEach((t,v)=>{if(t!=="B")return;let rows=[],m=0n;for(let j=0;j<4;j++)m|=idx.get(root[v*4+j]);for(let w=0;w<16;w++){if([0,1,2,3].reduce((s,j)=>s+((w>>j)&1),0)!==2)continue;let x=0n,seen=0n,ok=true;for(let j=0;j<4;j++){let p=v*4+j,b=idx.get(root[p]),bval=((w>>j)&1)^sign[p];if(seen&b){if(Boolean(x&b)!==Boolean(bval))ok=false}else {seen|=b;if(bval)x|=b}}visits++;if(ok&&(!(m&gb)||(x&gb)===pin))rows.push(x&~gb)}A.push({m:m&~gb,rows:[...new Set(rows)]})});A=fuse(A);
 for(const q of hist){let bucket=A.filter(a=>a.m&q.b),rest=A.filter(a=>!(a.m&q.b)),m=0n,S=[0n];if(bucket.length<1||bucket.length>2)throw Error("bad bucket");for(const a of bucket){let out=new Set();for(const x of S)for(const y of a.rows){visits++;if((x&(m&a.m))===(y&(m&a.m)))out.add(x|y)}m|=a.m;S=[...out]}if(m!==q.m||!equal(S,q.rows))throw Error("join mismatch");rest.push({m:m^q.b,rows:[...new Set(S.map(x=>x&~q.b))]});A=fuse(rest)}
 if(A.length!==base.length||!A.every(a=>base.some(b=>a.m===b.m&&equal(a.rows,b.rows))))throw Error("chart mismatch");return {visits,steps:hist.length,originalPortChecks:n}
}

function experiment(o,admissions){
 const {base,roots,gb,pin,pm}=o;let bvars=[];let M=base.reduce((m,a)=>m|a.m,0n);while(M){let b=M&-M;bvars.push(b);M^=b}
 const n=bvars.length,idx=new Map(bvars.map((b,i)=>[b,1n<<BigInt(i)])),bits=x=>{let a=[];while(x){let b=x&-x;a.push(b);x^=b}return a},par=x=>bits(x).length%2;
 const compact=x=>bits(x).reduce((m,b)=>m|idx.get(b),0n);
 const F0=base.map(q=>({m:compact(q.m),rows:q.rows.map(compact)}));
 const port=p=>{let [r,s]=pm[p];let z=1n<<BigInt(roots.indexOf(r));if(!idx.has(z))throw Error("not in chart");return [idx.get(z),s]};
 const serialize=A=>A.map(q=>[q.m.toString(16),q.rows.map(x=>x.toString(16)).sort()]).sort((a,b)=>a[0].localeCompare(b[0]));
 function gauss(eq){const E=new Map();for(let [m,s] of eq){while(m){let b=m&-m;if(!E.has(b)){E.set(b,[m,s]);break}let [a,t]=E.get(b);m^=a;s^=t}if(!m&&s)return {no:true,E}}return {no:false,E}}
 function hull(q){if(!q.rows.length)return [[0n,1]];const B=bits(q.m),eq=[];for(let i=1;i<2**B.length;i++){let m=B.reduce((v,b,k)=>v|((i>>k)&1?b:0n),0n),s=par(m&q.rows[0]);if(q.rows.every(x=>par(m&x)===s))eq.push([m,s])}return eq}
 function gcd(A,guard=[]){let D=Array(n).fill(3),cost=0;for(const [b,v] of guard)D[bvars.length-1-bvars.length+Number(BigInt(b).toString(2).length)]=v?2:1; // overwritten by explicit mapping below
 D=Array(n).fill(3);for(const [b,v] of guard)D[b.toString(2).length-1]=v?2:1;
 for(;;){let changed=false;for(let j=A.length-1;j>=0;j--){let q=A[j],bs=bits(q.m),rows=q.rows.filter(x=>bs.every(b=>{cost++;return D[b.toString(2).length-1]&(x&b?2:1)}));if(!rows.length)return {no:true,cost};for(const b of bs){let s=0;for(const x of rows){cost++;s|=x&b?2:1}let i=b.toString(2).length-1,z=D[i]&s;if(!z)return {no:true,cost};if(z!==D[i]){D[i]=z;changed=true}}}if(!changed)return {no:false,cost,D}}}
 function closure(A){A=A.map(q=>({...q,rows:[...q.rows]}));let cost=0,removed=0;for(;;){let change=false;for(let i=A.length-1;i>=0;i--)for(let j=A.length-1;j>=0;j--){if(i===j)continue;let a=A[i],b=A[j],m=a.m&b.m;cost++;if(!m)continue;const allowed=new Set(b.rows.map(x=>x&m));cost+=a.rows.length+b.rows.length;let rows=a.rows.filter(x=>allowed.has(x&m));if(rows.length<a.rows.length){removed+=a.rows.length-rows.length;a.rows=rows;change=true}if(!rows.length)return {A,no:true,cost,removed}}if(!change)return {A,no:false,cost,removed}}}
 function spectral(A){let eq=[],periodEq=[],localAffine=0,localPeriodRanks=0,work=0;for(const q of A){if(!q.rows.length)return {no:true};const B=bits(q.m),R=new Set(q.rows),hullEq=hull(q);eq.push(...hullEq);let rank=gauss(hullEq).E.size;if(q.rows.length===2**(B.length-rank))localAffine++;const P=q.rows.map(x=>x^q.rows[0]).filter(h=>{for(const x of q.rows){work++;if(!R.has(x^h))return false}return true});let pd=Math.log2(P.length);if(!Number.isInteger(pd))throw Error("period");localPeriodRanks+=pd;for(let i=1;i<2**B.length;i++){let m=B.reduce((s,b,j)=>s|((i>>j)&1?b:0n),0n);if(P.every(h=>{work++;return !par(m&h)}))periodEq.push([m,0])}}
 const E=gauss(eq),K=gauss(periodEq);let remaining=n-E.E.size,terminal=E.no?"UNSAT":"UNKNOWN",tested=0,checks=0;
 if(!E.no&&remaining<=12){let fs=Array.from({length:n},(_,i)=>1n<<BigInt(i)).filter(b=>!E.E.has(b)),ps=[...E.E.keys()].sort((a,b)=>a>b?-1:1),sat=false;for(let i=0;i<2**fs.length;i++){let x=fs.reduce((m,b,j)=>m|((i>>j)&1?b:0n),0n);for(const b of ps){let [m,s]=E.E.get(b);if(par(m&x)!==s)x|=b}tested++;if(A.every(q=>{checks++;return q.rows.includes(x&q.m)})){sat=true;break}}terminal=sat?"SAT-CHART":"UNSAT"}
 return {no:E.no,rank:E.E.size,remaining,localAffine,localPeriodRanks,commonPeriodRank:n-K.E.size,periodChecks:work,terminal,tested,checks}}
 function replay(skip=-1){let A=F0.map(q=>({...q,rows:[...q.rows]})),stats=[],cost=0,accepted=0,rejected=0,root=closure(A);stats.push({prefix:0,closure:root.no?"NO":"LIVE",removed:root.removed,closureCost:root.cost,...(root.no?{}:{...spectral(root.A),fiber:affineFiberQuotient(root.A,n)})});
 for(let i=0;i<admissions.length;i++){if(i===skip)continue;let [p,q,w]=admissions[i],[a,s]=port(p),[b,t]=port(q),va=(w&1)^s,vb=((w>>1)&1)^t,pr=gcd(A,[[a,va],[b,vb]]);cost+=pr.cost;if(!pr.no){rejected++;continue}accepted++;let m=a|b,forbid=(va?a:0n)|(vb?b:0n),hit=false;for(const f of A){if((f.m&m)===m){f.rows=f.rows.filter(x=>(x&m)!==forbid);hit=true}}if(!hit)A.push({m,rows:[0n,a,b,m].filter(x=>x!==forbid)});let c=closure(A),s0=c.no?{}:{...spectral(c.A),fiber:affineFiberQuotient(c.A,n)};stats.push({prefix:i+1,closure:c.no?"NO":"LIVE",removed:c.removed,closureCost:c.cost,...s0});if(c.no||s0.terminal==="UNSAT")break}
 return {accepted,rejected,cost,stats}}
 return {chart:serialize(F0),ports:bvars.map(b=>roots[b.toString(2).length-1]),full:replay(),firstOmitted:admissions.length?replay(0):null,lastOmitted:admissions.length?replay(admissions.length-1):null}
}
module.exports={checkChart,experiment,affineFiberQuotient};
