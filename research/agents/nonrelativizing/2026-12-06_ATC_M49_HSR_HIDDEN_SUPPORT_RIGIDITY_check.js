'use strict';
const check = function(){
"use strict";
let cases={univariate:0,sharp:0,tensor:0,range:0,randomEval:0},seed=20261206;
function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function assert(x,msg){if(!x)throw Error(msg)}
function mod(x,p){return ((x%p)+p)%p}
function pow(x,n,p){let a=1;while(n-- >0)a=mod(a*x,p);return a}
function inv(x,p){assert(mod(x,p)!==0,"zero inverse");return pow(x,p-2,p)}
function rank(M,p,ncols){let A=M.map(r=>r.slice()),r=0;for(let j=0;j<ncols && r<A.length;j++){let k=r;while(k<A.length&&!mod(A[k][j],p))k++;if(k===A.length)continue;[A[k],A[r]]=[A[r],A[k]];const z=inv(A[r][j],p);for(let l=j;l<ncols;l++)A[r][l]=mod(A[r][l]*z,p);for(let i=r+1;i<A.length;i++){let c=A[i][j];if(c)for(let l=j;l<ncols;l++)A[i][l]=mod(A[i][l]-c*A[r][l],p)}r++}return r}
function subsets(xs){return Array.from({length:2**xs.length},(_,b)=>xs.filter((_,i)=>(b>>i)&1))}
function ev(x,D,p){return Array.from({length:D+1},(_,j)=>pow(x,j,p))}
function evt(x,D,p){return ev(x[0],D,p).flatMap(a=>ev(x[1],D,p).map(b=>mod(a*b,p)))}
function moment(H,w,fn,p,n){let L=Array(n).fill(0);H.forEach((x,i)=>fn(x).forEach((v,j)=>L[j]=mod(L[j]+w[i]*v,p)));return L}
function spans(S,L,fn,p){let A=S.map(fn);return rank(A,p,L.length)===rank(A.concat([L]),p,L.length)}
for(const p of [3,5,7]){
 const xs=Array.from({length:p},(_,i)=>i),ss=subsets(xs);
 for(const H of ss){let m=H.length;if(m<1||2*m-2>=p)continue;
 const ww=[H.map(()=>1),H.map((_,i)=>1+i%(p-1))];
 for(const w of ww)for(let D=2*m-2;D<p;D++){
 const fn=x=>ev(x,D,p),L=moment(H,w,fn,p,D+1);
 let min=p+1;
 for(const S of ss){const ok=spans(S,L,fn,p);if(ok){min=Math.min(min,S.length);assert(S.length>=m,"univariate min");if(S.length+m<=D+1)assert(H.every(x=>S.includes(x)),"univariate rigidity")}cases.univariate++}
 assert(min===m,"attainment");
 }}
}
for(const p of [5,7,11,13])for(let m=1;2*m-2<=p-2;m++)for(let D=2*m-2;D<=p-2;D++){
 const U=Array.from({length:D+2},(_,i)=>i),H=U.slice(0,m),S=U.slice(m);
 const weights=U.map(x=>inv(U.reduce((a,y)=>y===x?a:mod(a*(x-y),p),1),p));
 const fn=x=>ev(x,D,p),L=moment(H,weights.slice(0,m),fn,p,D+1);
 assert(spans(S,L,fn,p),"sharp witness");
 let Q=moment(S,weights.slice(m).map(x=>mod(-x,p)),fn,p,D+1);
 assert(L.every((v,i)=>v===Q[i]),"barycentric relation");
 assert(S.length===D+2-m,"threshold");
 cases.sharp++;
}
for(const p of [3,5]){
 const xs=Array.from({length:p},(_,i)=>i),points=xs.flatMap(x=>xs.map(y=>[x,y]));
 const grids=subsets(xs).filter(a=>a.length===2);
 for(const A of grids)for(const B of grids){
 const H=A.flatMap(x=>B.map(y=>[x,y])),Hkey=new Set(H.map(x=>x.join(","))),m=4;
 for(const D of [2,3,4]){
 const fn=x=>evt(x,D,p),L=moment(H,H.map(()=>1),fn,p,(D+1)**2);
 assert(spans(H,L,fn,p),"grid attainment");
 let banks=p===3?subsets(points):Array.from({length:24},()=>points.filter(()=>rng(4)===0));
 if(p===5)banks=banks.concat([H,points]);
 for(const S of banks){if(!spans(S,L,fn,p)){cases.tensor++;continue;}
 assert(S.length>=m,"tensor min");
 let k=S.filter(x=>Hkey.has(x.join(","))).length;
 if(D>=3&&S.length===m)assert(k===m,"tensor rigidity");
 if(D>=4)assert(k>=2*m-S.length,"tensor stability");
 cases.tensor++;
 }
 }
 }
}
for(let n=0;n<=4;n++){
 const N=2**n;
 for(let mask=0;mask<2**N;mask++){const S=new Set([0]);let k=0;for(let a=0;a<N;a++)if((mask>>>a)&1){k++;S.add(a+1)}assert(S.size===k+1,"range adapter");cases.range++}
}
for(let m=1;m<=8;m++){const p=31,D=2*m-1;for(let j=0;j<100;j++){
 const c=Array.from({length:D+1},()=>rng(p));if(c.every(x=>!x))c[0]=1;
 const zeros=Array.from({length:p},(_,i)=>i).filter(x=>ev(x,D,p).reduce((a,v,i)=>mod(a+v*c[i],p),0)===0).length;
 assert(zeros<=D,"root bound");cases.randomEval++;
}}
return cases;
};
console.log(JSON.stringify(check(),null,2));
