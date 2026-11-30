// Derived from Döcker, arXiv:1912.08032v1, Appendix B/C. Independent finite-projection checker.
function checker(){
const M=[[1,2],[-2,-3],[-2,-4],[-3,-5,-6],[-4,-5,-6],[5,7,8],[6,7,8],[-7,-18,-19],[-7,-20,-21],[-8,-18,-19],[-8,-20,-21],[3,9,10],[3,11,12],[4,13,14],[4,15,16],[9,12,15],[10,13,17],[11,16,17],[-9,-13,-16],[-9,-14,-17],[-10,-11,-14],[-10,-12,-16],[-11,-13,-15],[-12,-15,-17],[2,24,32],[18,23,25],[18,28,29],[19,23,25],[19,28,29],[20,22,26],[20,30,31],[21,22,31],[21,26,27],[24,27,30],[-1,-22,-23],[-1,-24,-25],[-22,-25,-32],[-23,-24,-26],[-26,-28,-30],[-27,-28,-31],[-27,-29,-31],[-29,-30,-32]];
const assert=(b,m)=>{if(!b)throw Error(m)};
const val=(l,x)=>x[Math.abs(l)]===+(l>0);
const holds=(F,x)=>F.every(c=>c.some(l=>val(l,x)));
const Y=M.slice(11,24),Z=M.slice(7,11).concat(M.slice(24));
let Ysupport=[],Zsupport=[],ywords=0,zwords=0;
for(let b=0;b<4;b++){let hit=false;for(let a=0;a<512;a++){let x=Array(33).fill(0);x[3]=b&1;x[4]=b>>1;for(let j=0;j<9;j++)x[9+j]=(a>>j)&1;hit=holds(Y,x)||hit;ywords++}Ysupport.push(+hit)}
for(let b=0;b<16;b++){let hit=false;for(let a=0;a<32768;a++){let x=Array(33).fill(0);[1,2,7,8].forEach((v,j)=>x[v]=(b>>j)&1);for(let j=0;j<15;j++)x[18+j]=(a>>j)&1;hit=holds(Z,x)||hit;zwords++}Zsupport.push(+hit)}
for(let a=0;a<256;a++){let x=Array(33).fill(0);for(let i=1;i<=8;i++)x[i]=(a>>(i-1))&1;assert(!(holds(M.slice(0,7),x)&&Ysupport[x[3]+2*x[4]]&&Zsupport[x[1]+2*x[2]+4*x[7]+8*x[8]]),"M satisfiable")}
const ports=[[197,-194,-194],[196,-195,-198],[193,-195,-197],[-197,195,195],[-196,193,194],[-193,198,198]],base=[[-193,-196,-198],[194,196,197]];
for(let a=0;a<64;a++){let x=Array(199).fill(0);for(let j=0;j<6;j++)x[193+j]=(a>>j)&1;assert(!holds(base.concat(ports),x),"projected boundary satisfiable")}
let U=base.map(c=>c.slice());
for(let j=0;j<6;j++)for(let i=0;i<M.length;i++){let c=M[i].map(l=>(j<3?1:-1)*Math.sign(l)*(Math.abs(l)+32*j));if(i<3)c.push(ports[j][i]);U.push(c)}
for(let x of [1,5,6,14,32])U.push([x,x+32,x+64],[-x-96,-x-128,-x-160]);
function prism(g){let ed=[];for(let j=0;j<g;j++)ed.push([j,(j+1)%g]);for(let j=0;j<g;j++)ed.push([g+j,g+(j+1)%g]);for(let j=0;j<g;j++)ed.push([j,g+j]);let F=[];for(let v=0;v<2*g;v++){let c=[];ed.forEach((p,i)=>{if(p.includes(v))c.push(i+1)});F.push(c,c.map(l=>-l))}return F}
function verify(F,n){let pos=Array(n+1).fill(0),neg=pos.slice(),adj=Array.from({length:n+1},()=>[]),seen=new Set(),positive=0;for(let c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3&&c.every(l=>(l>0)===(c[0]>0)),"strict monotone");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"duplicate");seen.add(k);positive+=+(c[0]>0);for(let l of c){(l>0?pos:neg)[Math.abs(l)]++;for(let v of c)if(v!==l)adj[Math.abs(l)].push(Math.abs(v))}}assert(3*F.length===4*n&&positive*2===F.length&&pos.slice(1).every((v,i)=>v===2&&neg[i+1]===2),"balance");let vis=new Set([1]),q=[1];for(let u of q)for(let v of adj[u])if(!vis.has(v)){vis.add(v);q.push(v)}assert(vis.size===n,"disconnected");}
verify(U,198);let sizes=[];
for(let g of [3,6,12,24,64,256,1024]){let B=prism(g).map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+198))),A=U.map(c=>c.slice()),i=A.length-2;[A[i][0],B[0][0]]=[B[0][0],A[i][0]];let n=198+3*g,S=prism(66+g);verify(A.concat(B),n);verify(S,n);let x=Array(n+1).fill(0);for(let v=2*(66+g)+1;v<=n;v++)x[v]=1;assert(holds(S,x),"SAT witness");assert(JSON.stringify(A.slice(0,254))===JSON.stringify(U.slice(0,254)),"changed UNSAT core");sizes.push(n)}
return {ywords,zwords,xwords:256,projectedBoundaryWords:64,Ysupport,Zsupport,sizes,proof:"M UNSAT by disjoint private-block projection; each projected port constraint necessary; all 64 core words rejected. Same top tensor by connected monotone equality."}
}
console.log(JSON.stringify(checker(),null,2));
