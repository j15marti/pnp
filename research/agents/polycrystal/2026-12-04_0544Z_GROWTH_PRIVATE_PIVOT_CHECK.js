// Independent finite checker for exact odd-domain quotient; node this_file.js
function checkPrivate(){
 let state=0x13579bdf;const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const tuples=(x,n)=>Array.from({length:x**n},(_,i)=>Array.from({length:n},(_,j)=>1+Math.floor(i/x**j)%x));
 const pair=n=>{let a=rand(n),b=rand(n-1);if(b>=a)b++;return [a,b]};
 const bounds=(P,v)=>[Math.max(...P.U.map(([a,b])=>Math.min(v[a],v[b]))),Math.min(...P.D.map(([a,b])=>Math.max(v[a],v[b])))];
 const assert=v=>{if(!v)throw Error("mismatch")};
 let cases=0,comparisons=0,full=0,rounding=0,lifting=0;
 for(let z=0;z<180;z++){
  const n=3+rand(2),p=1+rand(2),P=Array.from({length:p},()=>({U:Array.from({length:1+rand(3)},()=>pair(n)),D:Array.from({length:1+rand(3)},()=>pair(n))}));cases++;
  for(let x=1;x<=6;x++){
   const k=Math.ceil(x/2);
   const N=tuples(x,n).filter(v=>P.every(Q=>{const [l,h]=bounds(Q,v);return l+2<=h}));
   const A=tuples(k,n).filter(v=>P.every(Q=>{const [l,h]=bounds(Q,v);return l<h}));
   assert(!!N.length===!!A.length);comparisons++;
   for(const v of N){const w=v.map(a=>Math.ceil(a/2));assert(P.every(Q=>{const[l,h]=bounds(Q,w);return l<h}));rounding++}
   for(const v of A){const w=v.map(a=>2*a-1);for(const Q of P){const[l,h]=bounds(Q,v),a=2*l;assert(a<=x&&Q.U.every(([b,c])=>a>w[b]||a>w[c])&&Q.D.every(([b,c])=>a<w[b]||a<w[c]));}lifting++}
   if(z<24&&x<=4){
    const yes=tuples(x,n+p).some(v=>P.every((Q,i)=>Q.U.every(([b,c])=>v[n+i]>v[b]||v[n+i]>v[c])&&Q.D.every(([b,c])=>v[n+i]<v[b]||v[n+i]<v[c])));
    assert(yes===!!N.length);full++;
   }
  }
 }
 return {cases,comparisons,full,rounding,lifting,seed:"0x13579bdf"}
}
console.log(JSON.stringify(checkPrivate()));
