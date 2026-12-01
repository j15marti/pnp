'use strict';
function audit(controls){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pc=x=>{let k=0;while(x){x&=x-1n;k++}return k};
 const hi=x=>x.toString(2).length-1;
 function reduce(v,B){let m=0n;for(const [p,e] of B){if((v>>BigInt(p))&1n){v^=e[0];m^=e[1]}}return [v,m]}
 function elim(cols){let B=new Map(),K=[];for(let i=0;i<cols.length;i++){let [v,m]=reduce(cols[i],B);m^=1n<<BigInt(i);if(v){B.set(hi(v),[v,m]);B=new Map([...B].sort((a,b)=>b[0]-a[0]))}else K.push(m)}return {B,K}}
 function xor(cols,m){let v=0n;for(let i=0;i<cols.length;i++)if((m>>BigInt(i))&1n)v^=cols[i];return v}
 function words(K){let w=[0n];for(const k of K)w=w.concat(w.map(x=>x^k));return w}
 function opt(v,E){let [r,m]=reduce(v,E.B);if(r)return [Infinity,0n];assert(E.K.length<=15,"nullity cap");let best=Infinity,z=0n;for(const k of words(E.K)){let x=m^k,c=pc(x);if(c<best){best=c;z=x}}return [best,z]}
 const syn=mask=>{let s=0;for(let i=0;i<3;i++)if(mask&(1<<i))s^=[3,6,12][i];return s};
 const maps=[];for(let a=1;a<8;a++)for(let b=1;b<8;b++)if(a!==b)for(let c=1;c<8;c++)if(![a,b,a^b].includes(c)){maps.push(Array.from({length:8},(_,i)=>((i&1)?a:0)^((i&2)?b:0)^((i&4)?c:0)))}
 function classification(g){let graphic=false,cofacial=null;for(const m of maps){let [a,b,c,d,e,f]=[1,2,4,7,3,6].map(i=>g[m[i]]),h=g[m[5]];if(h!==Math.min(a+c,b+d,e+f))continue;graphic=true;if(e+f>=Math.max(a+c,b+d)){cofacial={m,a,b,c,d,e,f,h};break}}return {graphic,cofacial}}
 function wheel(g,C){const {m,a,b,c,d,e,f,h}=C;
 // All lengths doubled. Opposite paths have lengths 2e and 2f.
 const p1=a+d-f,p2=Math.max(0,2*a-p1,2*b-2*e+p1),p3=2*e-p1,p4=2*f-p2;
 assert([p1,p2,p3,p4].every(x=>x>=0),"negative spokes");assert(p1+p2>=2*a&&p2+p3>=2*b&&p3+p4>=2*c&&p4+p1>=2*d,"spoke constraints");
 const edges=[[0,1,2*a],[1,2,2*b],[2,3,2*c],[3,0,2*d],[0,4,p1],[1,4,p2],[2,4,p3],[3,4,p4]];
 const best=Array(32).fill(Infinity);for(let x=0;x<256;x++){let s=0,w=0;for(let i=0;i<8;i++)if(x&(1<<i)){let [u,v,c]=edges[i];s^=(1<<u)^(1<<v);w+=c}best[s]=Math.min(best[s],w)}
 for(let i=0;i<8;i++)assert(best[syn(i)]===2*g[m[i]],"wheel mismatch");
 return {mapping:m,weights2:edges};
 }
 let abstract={subadditive:0,graphic:0,strict:0,wheelMasks:0,strictExample:null};
 for(let t=0;t<4**7;t++){let g=[0];for(let j=0;j<7;j++)g.push((t>>(2*j))&3);if(!g.every((x,i)=>g.every((y,j)=>g[i^j]<=x+y)))continue;abstract.subadditive++;let C=classification(g);assert(C.graphic===Boolean(C.cofacial),"order existence");if(C.graphic){abstract.graphic++;wheel(g,C.cofacial);abstract.wheelMasks+=256}else {abstract.strict++;if(g.slice(1).every(x=>x>0)&&!abstract.strictExample)abstract.strictExample=g}}
 function ref(clauses){let n=clauses.length,V=Array(n).fill(0n),full=(1n<<BigInt(n))-1n;for(let j=0;j<n;j++)for(const i of clauses[j])V[i]|=1n<<BigInt(j);let nodes=0,count=0;function go(covered){nodes++;if(covered===full){count++;return}let best=null;for(let j=0;j<n;j++)if(!(covered&(1n<<BigInt(j)))){let a=clauses[j].filter(i=>!(V[i]&covered));if(!best||a.length<best.length)best=a;if(!best.length)return}for(const i of best)go(covered|V[i])}go(0n);return {nodes,count,V,full}}
 let native=[];
 for(const o of controls){let {n,clauses}=o,{nodes,count,V,full}=ref(clauses);assert(V.every(v=>pc(v)===3)&&clauses.every(c=>new Set(c).size===3),"native cubic");let E=elim(V),[min,w]=opt(full,E);assert(xor(V,w)===full&&pc(w)===min,"global lift");assert((min===n/3)===(count>0),"reference decision");
 let r={n,N:o.N,sourceSHA:o.sha??null,nullity:E.K.length,min,covers:count,referenceNodes:nodes,probes:0,rank3:0,graphic:0,strict:0,wheelMasks:0,strictExample:null,graphicExample:null};
 for(let a=0;a<n;a++)for(let b=a+2;b<=n;b++){if(b-a>n/2||n-b+a<2)continue;r.probes++;let ids=Array.from({length:n},(_,i)=>i),L=ids.slice(a,b),R=ids.filter(i=>i<a||i>=b),l=L.map(i=>V[i]),rr=R.map(i=>V[i]),EL=elim(l),ER=elim(rr),rt=rr.concat(full),D=elim(rt.map(v=>reduce(v,EL.B)[0])),S=elim(D.K.map(k=>xor(rt,k)));if(S.B.size!==3)continue;r.rank3++;let basis=[...S.B.values()].map(e=>e[0]),ss=words(basis),g=ss.map(v=>opt(v,EL)[0]),best=Infinity;assert(g.every(Number.isFinite),"left interface");let win;
 for(let i=0;i<8;i++){let [c,x]=opt(full^ss[i],ER);if(g[i]+c<best){best=g[i]+c;win=[i,x]}}
 assert(best===min,"decomposition optimum");let [i,x]=win,[cl,y]=opt(ss[i],EL);assert((xor(l,y)^xor(rr,x))===full,"lift syndrome"); // parenthesize below in saved version
 assert(pc(x)+pc(y)===min,"lift weight");
 let C=classification(g);let rec={interval:[a,b],basis:basis.map(String),g};if(C.graphic){r.graphic++;r.wheelMasks+=256;let G=wheel(g,C.cofacial);if(!r.graphicExample)r.graphicExample={...rec,...G}}else{r.strict++;if(!r.strictExample)r.strictExample=rec}
 }native.push(r)
 }
 return {abstract,native}
}
if(require.main===module){console.log(JSON.stringify(audit(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));}
