// RAA20 / BRC20 minimal exact independent verifier (Node.js, no dependencies).
const pc=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const par=x=>pc(x)&1;
const comb=(n,k)=>{let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return z};
const check=x=>{if(!x)throw Error('failed assertion')};
let fibers=0,pairs=0,volume=0,ringDeals=0,ringGames=0,multiDeals=0,antichain=0;
for(let m=1;m<=3;m++){
 const n=1<<m;
 for(let f=1;f<(1<<n);f++){
  const F=Array.from({length:n},(_,x)=>x).filter(x=>f>>x&1);
  let freq=Array(m+1).fill(0);
  for(const x of F)for(let q=0;q<n;q++){
   let d=m;
   for(let I=0;I<n;I++)if(F.every(y=>((x^y)&I)||!par((x^y)&q)))d=Math.min(d,pc(I));
   freq[d]++;pairs++;
  }
  for(let d=0;d<=m;d++){check(freq.slice(0,d+1).reduce((a,b)=>a+b,0)<=comb(m,d)*(1<<d)*n);volume++;}
  fibers++;
 }
}
function ring(rows,u){for(let start=0;start<2;start++){let s=start;for(const row of rows){const [a,b]=row[s];s=par(a&u)^b}if(s===start)return true;}return false}
function bad(rows){let m=0,b=1;const out=[];for(const [a,c] of rows){out.push([a[0]^c[0],1^a[1]^c[1]]);m^=a[0];b^=a[1]}return [...out,[m,b]]}
function affine(eq,Q){let S=new Set([0]);for(let i=Q.length-1;i>=0;i--){let col=0;for(let j=0;j<eq.length;j++)col|=((eq[j][0]>>i)&1)<<j;if(Q[i])for(const v of [...S])S.add(v^col);else if(!S.has(col))return false;}let b=0;for(let j=0;j<eq.length;j++)b|=eq[j][1]<<j;return S.has(b)}
function qtruth(fn,Q,i=0,u=0){if(i===Q.length)return fn(u);const a=qtruth(fn,Q,i+1,u),b=qtruth(fn,Q,i+1,u|(1<<i));return Q[i]?a||b:a&&b}
let seed=20261201;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let z=0;z<1000;z++){const m=1+rnd(6),Q=Array.from({length:m},()=>rnd(2)),rows=Array.from({length:1+rnd(9)},()=>Array.from({length:2},()=>[rnd(1<<m),rnd(2)])),eq=bad(rows);
 for(let u=0;u<(1<<m);u++){check(ring(rows,u)!==eq.every(([a,b])=>par(a&u)===b));ringDeals++;}
 check(qtruth(u=>ring(rows,u),Q)===!affine(eq,Q.map(x=>1-x)));ringGames++;
}
for(let signs=0;signs<8;signs++){const rows=Array.from({length:3},(_,i)=>[[0,0],[1<<i,1^(signs>>i&1)]]).concat([[[0,1],[0,0]]]);for(let u=0;u<8;u++){check(ring(rows,u)===!!(u^signs));multiDeals++;}}
for(let m=1;m<=10;m++){const full=(1<<m)-1,layer=Array.from({length:full+1},(_,i)=>i).filter(x=>pc(x)===Math.floor(m/2));for(const x of layer)for(const y of layer){check(!(y&(full^x))===(x===y));antichain++;}}
console.log(JSON.stringify({fibers,pairs,volume,ringDeals,ringGames,multiDeals,antichain,failed:0}));
