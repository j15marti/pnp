// X01-64 independent finite checker; run node check.js
const A=(n)=>Array.from({length:2**n},(_,i)=>Array.from({length:n},(_,j)=>(i>>j)&1));
const S=(l,p,q,r)=>[[l[0],-p,q],[l[1],-q,r],[l[2],p,-r],[p,q,r],[-p,-q,-r]];
const sat=(F,w)=>F.every(c=>c.some(l=>w[Math.abs(l)-1]===+(l>0)));
const assert=(x)=>{if(!x)throw Error("check failed")};
const F=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)];
const W=A(8).filter(w=>sat(F,w));assert(W.length===24&&W.every(w=>w[0]===1));
let min=Array(8).fill(Infinity),cells=0;
for(const mask of A(7)){let D=new Map();for(const w of W){const key=w.slice(1).filter((_,i)=>mask[i]).join("");D.set(key,(D.get(key)||0)+1)}let r=mask.reduce((a,b)=>a+b,0);for(const d of D.values()){min[r]=Math.min(min[r],d);cells++}}
assert(min.join(",")==="24,6,2,1,1,1,1,1");
assert(W.filter(w=>w[2]===0&&w[3]===0&&w[7]===0).length===1);
// Each word lies in a 3D affine cube: fix y, two choices in single-true block, four in all-true block.
let cubeChecks=0;for(const w of W){const a=w[1]?6:3,b=w[1]?3:6; // single-true block starts at 0-based a-1
const low=W.filter(u=>u[1]===w[1]).map(u=>u.slice(a-1,a+2));const L=[...new Set(low.map(u=>u.join("")))];assert(L.length===2);
const h=w.slice(b-1,b+2);let i=0,j=1;if(h[i]===h[j])j=2;if(h[i]===h[j]){i=1;j=2}assert(h[i]!==h[j]);
for(const l of L)for(const u of A(3).filter(u=>u[i]!==u[j])){let v=w.slice();v.splice(a-1,3,...l.split("").map(Number));v.splice(b-1,3,...u);assert(sat(F,v));cubeChecks++}}
for(const w of A(4)){let ext=0;for(let t=0;t<2;t++){let v=[...w,t];const G=[[1,2,-5],[-1,5,4],[-2,5,4],[5,3,4]];if(G.every(c=>new Set(c.map(l=>v[Math.abs(l)-1]^+(l<0))).size===2))ext++}assert(ext===+w.slice(0,3).some(x=>x!==w[3]))}
console.log(JSON.stringify({localWords:256,guardCells:cells,min,cubeChecks,gateCases:16}));
