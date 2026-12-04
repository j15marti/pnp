// RSC-ONE regression: explicit finite configuration graphs, synchronous ranks vs orbit length.
function* maps(n,p=[]){if(p.length===n){yield p;return}for(let x=0;x<n;x++)yield* maps(n,[...p,x])}
function check(f,A,start,K,cycle){
 const T=2*K,C=f.length,G=2*(T+1)*C;
 const idx=(r,t,c)=>((1-r)*(T+1)+t)*C+c;
 const next=[],clauses=[];
 for(let r=1;r>=0;r--)for(let t=0;t<=T;t++)for(let c=0;c<C;c++){
  const w=A.has(c)?-1:t<T?idx(r,t+1,f[c]):r||cycle?idx(0,0,start):-1;
  const u=next.length;next.push(w);
  if(w>=0)for(let h=0;h<2;h++){if(u===w)throw Error("self");clauses.push([2*u+h,2*w,2*w+1])}
 }
 let ranks=Array(2*G).fill(1),fixed=false;
 for(let i=0;i<2*G;i++){
  const r=ranks.slice();
  for(const [a,b,c] of clauses)r[a]=Math.max(r[a],1+Math.min(ranks[b],ranks[c]));
  if(r.every((x,j)=>x===ranks[j])){fixed=true;break}ranks=r;
 }
 let ell=0,c=start;while(!A.has(c)&&ell<T){c=f[c];ell++}
 const expected=cycle&&!A.has(c)?null:T+2+ell;
 const got=fixed?Math.max(...ranks):null;
 if(expected!==got)throw Error(JSON.stringify({f,A:[...A],start,K,cycle,expected,got}));
 return clauses.length;
}
let count=0,checks=0;
for(const ff of maps(3))for(let m=0;m<8;m++)for(let a=0;a<3;a++)for(const cycle of [false,true]){
 const A=new Set([0,1,2].filter(i=>(m>>i)&1));checks+=check([...ff,3],A,a,3,cycle);count++;
}
if(typeof console!=="undefined")console.log({count,checks});
