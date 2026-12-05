// M49-ORC finite controls. Run: node M49_ORC_check.js
let checks=0, cases=0;
function ok(x){++checks;if(!x)throw Error("check "+checks);}
function pop(x){let c=0;while(x){x&=x-1;c++;}return c;}
function test(n,F){
 ++cases;const V=1<<n, M=1<<(2*n), literalMask=(v,a)=>1<<(2*v+a);
 const cm=F.map(c=>c.reduce((m,l)=>m|1<<l,0));
 const sat=(a,c)=>c.some(l=>((a>>(l>>1))&1)==(l&1));
 const cover=m=>Array.from({length:n},(_,v)=>v).every(v=>m&(3<<(2*v)))&&cm.every(c=>m&c);
 let k=2*n, winners=[];
 for(let m=0;m<M;m++)if(cover(m)){let c=pop(m);if(c<k){k=c;winners=[];}if(c===k)winners.push(m);}
 let d=n, maxsat=0;
 for(let a=0;a<V;a++){maxsat=Math.max(maxsat,F.filter(c=>sat(a,c)).length);for(let S=0;S<V;S++){
  let v=pop(S);if(v>=d)continue;
  if(F.every(c=>c.some(l=>S&(1<<(l>>1)))||sat(a,c)))d=v;
 }}
 ok(k===n+d);ok((k===n)===(maxsat===F.length));ok(k<=2*n);
 for(const m of winners){
  let B=Array.from({length:n},(_,v)=>2*v+((m&literalMask(v,0))?0:1));
  for(const c of F)B.push(c.find(l=>m&(1<<l)));
  ok(B.every(l=>Number.isInteger(l)));ok(new Set(B).size===k);
  let a=B.slice(0,n).reduce((v,l,i)=>v|((l&1)<<i),0);
  let D=0;for(let v=0;v<n;v++)if((m&(3<<(2*v)))===(3<<(2*v)))D|=1<<v;
  ok(pop(D)===k-n);ok(F.every(c=>sat(a,c)||c.some(l=>D&(1<<(l>>1)))));
  ok((k===n)===F.every((c,i)=>B[n+i]===B[B[n+i]>>1]) || k>n);
  if(k===n)ok(F.every(c=>sat(a,c)));
 }
 const trivial=Array.from({length:n},(_,v)=>2*v).concat(F.map(c=>c[0]));
 ok(new Set(trivial).size<=2*k);
}
const cls=[];for(let m=1;m<16;m++)if(pop(m)<=3)cls.push(Array.from({length:4},(_,i)=>i).filter(i=>m&(1<<i)));
test(2,[]);for(const a of cls){test(2,[a]);for(const b of cls){test(2,[a,b]);for(const c of cls)test(2,[a,b,c]);}}
let seed=20261205;function rnd(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m;}
for(let t=0;t<800;t++){let n=3+rnd(3), F=Array.from({length:1+rnd(9)},()=>Array.from({length:1+rnd(3)},()=>rnd(2*n)));test(n,F);}
console.log(JSON.stringify({cases,checks,failures:0}));
