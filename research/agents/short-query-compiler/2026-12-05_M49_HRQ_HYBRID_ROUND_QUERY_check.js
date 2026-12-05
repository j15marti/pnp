// M49-HRQ checker: finite GF(2) semantics, not asymptotic benchmarking.
const assert=x=>{if(!x)throw Error("assertion failed")};
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const parity=x=>pop(x)&1;
const bit=(a,i,m)=>i===0?1:i===m?0:(a>>(i-1))&1;
const vOf=(a,m)=>{let v=0;for(let i=0;i<m;i++)if(bit(a,i,m)&&!bit(a,i+1,m))v|=1<<i;return v};
let exhaustive=0, upper=0, adversary=0, product=0;
for(let m=1;m<=6;m++){
 const A=Array.from({length:1<<(m-1)},(_,i)=>i), V=A.map(a=>vOf(a,m)), masks=Array.from({length:(1<<m)-1},(_,i)=>i+1);
 const memo=new Map();
 function can(vals,r){
  vals=[...new Set(vals)].sort((a,b)=>a-b);const key=r+":"+vals.join(",");
  if(memo.has(key))return memo.get(key);
  if(masks.some(w=>vals.every(v=>parity(w&v)))){memo.set(key,true);return true}
  if(!r){memo.set(key,false);return false}
  for(const w of masks){const x=vals.filter(v=>!parity(w&v)),y=vals.filter(v=>parity(w&v));if(x.length&&y.length&&can(x,r-1)&&can(y,r-1)){memo.set(key,true);return true}}
  memo.set(key,false);return false;
 }
 for(let q=0;q<m;q++)for(let r=0;r<=Math.ceil(m/2);r++){
  let ok=false;
  for(let s=0;s<(1<<(m-1));s++)if(pop(s)<=q){
   const buckets=new Map();for(const a of A){const k=a&s;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(V[a])}
   if([...buckets.values()].every(v=>can(v,r))){ok=true;break}
  }
  assert(ok===(m<=2*(r+1)*(q+1)));exhaustive++;
 }
}
for(let m=1;m<=11;m++)for(let q1=0;q1<=4;q1++)for(let q2=0;q2<=4;q2++)for(let a=0;a<(1<<(m-1));a++){
 let l=0,u=m;
 for(const q of [q1,q2]){
  const k=Math.min(q+1,u-l),pts=Array.from({length:k+1},(_,i)=>l+Math.floor(i*(u-l)/k));
  let found=false;for(let i=0;i<k;i++)if(bit(a,pts[i],m)&&!bit(a,pts[i+1],m)){l=pts[i];u=pts[i+1];found=true;break}assert(found)
 }
 assert(u-l<=Math.ceil(m/((q1+1)*(q2+1))));
 const v=vOf(a,m),ps=[];for(let i=l;i<u;i+=2)ps.push((1<<i)|(i+1<u?1<<(i+1):0));
 let j=0;while(j+1<ps.length&&!parity(v&ps[j]))j++;
 assert(parity(v&ps[j]));assert(j<=Math.ceil(Math.ceil(m/((q1+1)*(q2+1)))/2)-1);upper++;
}
let seed=42;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
for(let rep=0;rep<5000;rep++){
 const m=3+rnd(13),q1=rnd(4),q2=rnd(3),r=rnd(5);
 if(m<=2*(r+1)*(q1+1)*(q2+1))continue;
 let l=0,u=m;
 for(const q of [q1,q2]){
  const pts=[l,u];for(let j=0;j<q;j++)pts.push(l+1+rnd(u-l-1));
  pts.sort((a,b)=>a-b);let a=l,b=l;for(let j=1;j<pts.length;j++)if(pts[j]-pts[j-1]>b-a){a=pts[j-1];b=pts[j]}l=a;u=b;
 }
 const h=[];for(let j=l;j<u;j+=2)h.push(j);assert(h.length>r+1);
 const masks=Array.from({length:r+1},()=>rnd(1<<m));
 let witness=0;for(let s=1;s<(1<<h.length);s++){let v=0;for(let j=0;j<h.length;j++)if((s>>j)&1)v|=1<<h[j];if(masks.every(w=>!parity(w&v))){witness=v;break}}
 assert(witness);let realize=false;for(let a=0;a<(1<<(m-1));a++)if(vOf(a,m)===witness && Array.from({length:m+1},(_,i)=>i).every(i=>i>l&&i<u || bit(a,i,m)===(i<=l?1:0))){realize=true;break}
 assert(realize);adversary++;
}
const memo=new Map();
function capacity(D,R,Q){
 if(!R)return 1;const key=[D,R,Q].join(":");if(memo.has(key))return memo.get(key);
 let best=0;function alloc(j,left,prod,used){if(j===D){best=Math.max(best,prod*capacity(D,R-1,Q-used));return}for(let q=0;q<=left;q++)alloc(j+1,left-q,prod*(q+1),used+q)}
 alloc(0,Q,1,0);memo.set(key,best);return best;
}
for(let D=1;D<=4;D++)for(let R=1;R<=4;R++)for(let Q=0;Q<=14;Q++){
 const b=D*R,k=Math.floor(Q/b),t=Q%b,exact=(k+1)**(b-t)*(k+2)**t;
 assert(capacity(D,R,Q)===exact);assert(exact<=(1+Q/b)**b+1e-7);product++;
}
console.log(JSON.stringify({exhaustive,upper,adversary,product}));