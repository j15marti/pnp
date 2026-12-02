// Run with Node.js. Deterministic finite checker; theorem is analytical.
console.log(JSON.stringify((function checker(){
let seed=0x5eeda123;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function f(x,m,d){let v=0,mask=(1<<d)-1;for(let i=0;i<m;i++)v^=Number(((x>>>(d*i))&mask)===mask);return v;}
function span(points,n){
 let a=points[0],basis=[],piv=Array(n).fill(0);
 for(let x of points){let v=x^a;for(let j=n-1;j>=0;j--)if(v>>j&1){if(piv[j])v^=piv[j];else{piv[j]=v;basis.push(v);break;}}}
 let cube=[a];for(let v of basis)cube=cube.concat(cube.map(x=>x^v));
 let S=new Set(points);
 if(cube.length!==points.length||S.size!==cube.length||cube.some(x=>!S.has(x)))throw Error("not affine");
 return {basis,cube};
}
function degree(values){let a=values.slice(),d=0;for(let b=1;b<a.length;b*=2)for(let i=0;i<a.length;i++)if(i&b)a[i]^=a[i^b];for(let i=0;i<a.length;i++)if(a[i]){let w=0,j=i;while(j){w++;j&=j-1;}d=Math.max(d,w);}return d;}
let adapters=0,cells=0,degreeChecks=0,optimalEvaluations=0;
function check(m,d,gates){
 const n=m*d,M=1<<n;
 let parts=[Array.from({length:M},(_,i)=>i)], state=Array.from({length:M},(_,i)=>i);
 for(let i=0;i<gates.length;i++){
   let [a,b,ca,cb]=gates[i],next=[];
   for(let P of parts){let L=[],R=[];for(let x of P)((parity(a&state[x])^ca)?R:L).push(x);if(L.length)next.push(L);if(R.length)next.push(R);}
   for(let x=0;x<M;x++)state[x]|=((parity(a&state[x])^ca)&(parity(b&state[x])^cb))<<(n+i);
   parts=next;
 }
 if(parts.length>2**gates.length)throw Error("cell count");
 for(let P of parts){let {basis,cube}=span(P,n);if(basis.length<n-gates.length)throw Error("codimension");
   for(let j=0;j<gates.length;j++)if(degree(cube.map(x=>state[x]>>(n+j)&1))>1)throw Error("non-affine adapter output");
   if(degree(cube.map(x=>f(x,m,d)))<d&&basis.length>(d-1)*m)throw Error("degree drop");
   degreeChecks++;cells++;
 }
 adapters++;
}
for(let m=1;m<=2;m++){
 let n=3*m,M=1<<n;
 for(let a=0;a<2*M;a++)for(let b=0;b<2*M;b++)check(m,3,[[a%M,b%M,a>=M?1:0,b>=M?1:0]]);
}
for(let i=0;i<400;i++){let d=3+rand(2),m=1+rand(3),n=d*m,r=rand(m+2),g=[];for(let j=0;j<r;j++)g.push([rand(1<<(n+j)),rand(1<<(n+j)),rand(2),rand(2)]);check(m,d,g);}
for(let d=3;d<=4;d++)for(let m=1;m<=Math.floor(12/d);m++)for(let r=0;r<=m;r++)for(let x=0;x<(1<<(d*m));x++){
 let output=0,tag=0;
 for(let i=0;i<m;i++){let bits=(x>>>(d*i))&((1<<d)-1);if(i<r){let g=Number((bits&3)===3);output^=g*Number((bits>>>2)===((1<<(d-2))-1));}else{let a=bits&1;tag|=a<<(i-r);output^=a*Number((bits>>>1)===((1<<(d-1))-1));}}
 if(output!==f(x,m,d)||tag>=2**(m-r))throw Error("optimal construction");
 optimalEvaluations++;
}
return {adapters,cells,degreeChecks,optimalEvaluations,discrepancies:0};
})()));
