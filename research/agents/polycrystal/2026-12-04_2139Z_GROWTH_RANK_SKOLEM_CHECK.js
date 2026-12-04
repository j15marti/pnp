// RSE-1 independent checker. Node.js, no dependencies.
const assert=(ok)=>{if(!ok)throw Error('mismatch')};
let count=0,valid=0,forward=0,probes=0,hostile=0;
function run(F,W,A,K){const L=K+1,g=A*L;let holes=Array.from({length:g},(_,j)=>j%L===0||F[Math.floor(j/L)*K+j%L-1]);const H=(i)=>holes[i%g];
const R=(i,h)=>W[2*(i%g)+h];
const fault=(i,h)=>R(i,h)<1||R(i,h)>L||((h===1||!H(i))&&R(i,h)<=Math.min(R(i+1,0),R(i+1,1)));
const ok=Array.from({length:2*g},(_,j)=>!fault(j>>1,j%2)).every(Boolean);
for(let a=0;a<A;a++){
 // Independent endpoint-potential bisection; no early return on an out-of-range rank
 // except when the queried rank itself supplies a range fault.
 const start=a*L;let used=0;
 const read=(j,h)=>{used++;let v=R(start+j,h);if(v<1||v>L)throw [start+j,h];return v;};
 const min=(j)=>{let x=read(j,0),y=read(j,1);return [Math.min(x,y),+(y<x)]};
 let ans;
 try{let l=1,r=L;let [x,h]=min(l);let [y]=min(r);
 if(read(0,1)<=x)ans=['fault',start,1];
 else {assert(x+l<y+r);while(r-l>1){let m=(l+r)>>1;let [z,b]=min(m);if(z+m>x+l){r=m;y=z}else{l=m;x=z;h=b}}
 assert(x<=y);ans=H(start+l)?['witness',l-1]:['fault',start+l,h];}
 }catch(e){if(!Array.isArray(e))throw e;ans=['fault',...e];}
 if(ans[0]==='witness')assert(F[a*K+ans[1]]);else assert(fault(ans[1],ans[2]));
 if(ok){assert(ans[0]==='witness');valid++}else if(ans[0]==='fault')hostile++;
 assert(used<=5+2*Math.ceil(Math.log2(K)));probes+=used;count++;
}}
for(let f=0;f<4;f++){let F=[!!(f&1),!!(f&2)];for(let i=0;i<729;i++){let w=i;let W=Array.from({length:6},()=>{let r=1+w%3;w=Math.floor(w/3);return r});run(F,W,1,2)}}
// independent construction: materialize only selected holes, compute distances by reverse sweep
let seed=214004;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;}
for(let t=0;t<2000;t++){let A=1+rand(4),K=2**(1+rand(5)),L=K+1,g=A*L;
 let F=Array.from({length:A*K},()=>rand(7)<3),chosen=Array.from({length:A},()=>rand(K));
 let H=Array.from({length:g},(_,j)=>j%L===0||j%L===chosen[Math.floor(j/L)]+1);
 let d=new Array(g),last=0;for(let j=g-1;j>=0;j--){if(H[j])last=0;else last++;d[j]=last;}
 let W=d.flatMap((z,i)=>[z+1,d[(i+1)%g]+2]);
 let sat=true;for(let i=0;i<g;i++)for(let h=0;h<2;h++)if((h===1||!(i%L===0||F[Math.floor(i/L)*K+i%L-1]))&&W[2*i+h]<=Math.min(W[2*((i+1)%g)],W[2*((i+1)%g)+1]))sat=false;
 assert(sat===chosen.every((b,a)=>F[a*K+b]));forward++;
 if(t%2===0)for(let j=0;j<5;j++)W[rand(W.length)]=rand(L+2);
 run(F,W,A,K);
}
const result={count,valid,forward,probes,hostile};
console.log(JSON.stringify(result));
