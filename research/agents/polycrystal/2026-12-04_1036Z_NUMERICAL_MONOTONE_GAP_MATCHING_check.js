// NMG-1 exact finite controls. Run with node; no dependencies.
function run(){
const assert=(x)=>{if(!x)throw Error("assertion");};
let guard=0,rail=0,lists=0,graphs=0,hall=0,witness=0,reach=0;
function U(a,b,c){return a>b||a>c}
function D(a,b,c){return a<b||a<c}
for(let X=5;X<=11;X++)for(let p=4;p<X;p++)for(let h=p+1;h<=X;h++)for(let l=1;l<=2;l++){
 let best=3;
 for(let b=1;b<=X;b++)for(let r=1;r<=X;r++)best=Math.min(best,Number(!D(b,p,h))+Number(!U(2,l,r))+Number(!D(p,b,r)));
 assert(best===Number(l===2&&h===p+1));guard++;
}
for(let l=1;l<=6;l++)for(let m=1;m<=6;m++)for(let h=1;h<=6;h++)for(let j=1;j<=6;j++){
 const a=1,p=2,b=3,c=4;
 const ok=[l,m].every(v=>D(v,b,a))&&[h,j].every(v=>U(v,a,b)&&D(v,c,a))&&U(p,l,m)&&D(a,l,m)&&U(b,h,j)&&D(p,h,j)&&D(l,h,a)&&D(m,j,a);
 assert(ok===((l===1&&m===2&&h===2&&j===3)||(l===2&&m===1&&h===3&&j===2)));rail++;
}
function pop(x){let c=0;for(;x;x&=x-1)c++;return c}
function evalC(c,A){return c.some(x=>A[Math.abs(x)]===Number(x>0))}
function listCNF(es,fresh,add){
 let s=es.slice(1).map(fresh); let n=es.length;
 if(n===1){add([es[0]]);return}
 add([-es[0],s[0]]);
 for(let i=1;i<n-1;i++){add([-es[i],s[i]]);add([-s[i-1],s[i]]);add([-es[i],-s[i-1]])}
 add([-es[n-1],-s[n-2]]);
 if(n<=3)add(es);else{
  let z=fresh();add([es[0],es[1],z]);
  for(let i=2;i<n-2;i++){let next=fresh();add([-z,es[i],next]);z=next}
  add([-z,es[n-2],es[n-1]]);
 }
}
for(let q=2;q<=6;q++){
 let nv=q,cs=[];listCNF(Array.from({length:q},(_,i)=>i+1),()=>++nv,c=>cs.push(c));
 for(let mask=0;mask<(1<<q);mask++){let ok=false;for(let a=0;a<(1<<(nv-q));a++){let A=[0,...Array.from({length:nv},(_,i)=>i<q?(mask>>i)&1:(a>>(i-q))&1)];if(cs.every(c=>evalC(c,A))){ok=true;break}}
 assert(ok===(pop(mask)===1));lists++}
}
function permutations(a){if(!a.length)return [[]];return a.flatMap((v,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[v,...p]))}
function maxMatch(q,g){
 let match=Array(q).fill(-1),size=0;
 function aug(i,seen){for(let j=0;j<q;j++)if((g&(1<<(i*q+j)))&&!seen[j]){seen[j]=true;if(match[j]<0||aug(match[j],seen)){match[j]=i;return true}}return false}
 for(let i=0;i<q;i++)if(aug(i,Array(q).fill(false)))size++;
 return size;
}
function compile(q){
 let nv=q*q,raw=[];let fresh=()=>++nv,add=c=>raw.push(c);
 for(let i=0;i<q;i++)listCNF(Array.from({length:q},(_,j)=>1+i*q+j),fresh,add);
 for(let j=0;j<q;j++)listCNF(Array.from({length:q},(_,i)=>1+i*q+j),fresh,add);
 let cs=[];for(let c of raw){if(c.length===3)cs.push(c);else if(c.length===2){let z=fresh();cs.push([...c,z],[...c,-z])}else{let z=fresh(),w=fresh();for(let a of [-1,1])for(let b of [-1,1])cs.push([...c,a*z,b*w])}}
 assert(cs.every(c=>new Set(c.map(Math.abs)).size===3));return {nv,raw,cs};
}
function checkWitness(q,g,perm,compiled){
 const {nv,raw,cs}=compiled;let A=Array(nv+1).fill(0);
 for(let i=0;i<q;i++)A[1+i*q+perm[i]]=1;
 // q<=3 has only prefix auxiliaries; greedily fill from first true entry.
 let cursor=q*q;for(let mode=0;mode<2;mode++)for(let i=0;i<q;i++){let p=0;for(let j=0;j<q-1;j++){p|=A[1+(mode?j*q+i:i*q+j)];A[++cursor]=p}}
 assert(raw.every(c=>evalC(c,A)));assert(cs.every(c=>evalC(c,A)));
 function L(l){return 1+(l>0?A[l]:1-A[-l])}function H(l){return 2+(l>0?A[l]:1-A[-l])}
 assert(cs.every(([a,b,c])=>D(L(-a),H(b),H(c))));
 let anchors=[1,2,3,4];for(let e=0;e<q*q;e++)anchors.push(anchors.at(-1)+1+((g>>e)&1));
 let cost=0;
 for(let e=0;e<q*q;e++){let p=anchors[3+e],h=anchors[4+e],l=L(e+1),b=h-1,r=l===1?p+1:1;
 assert(D(b,p,h)&&U(2,l,r));cost+=Number(!D(p,b,r));}
 return cost;
}
for(let q=2;q<=4;q++){
 const ps=permutations(Array.from({length:q},(_,i)=>i)),compiled=compile(q);
 for(let g=0;g<(1<<(q*q));g++){
  let min=q+1,best;
  for(let p of ps){let miss=p.reduce((a,j,i)=>a+Number(!(g&(1<<(i*q+j)))),0);if(miss<min){min=miss;best=p}}
  let nu=maxMatch(q,g);assert(min===q-nu);graphs++;
  let d=0;for(let s=0;s<(1<<q);s++){let neigh=0;for(let i=0;i<q;i++)if(s&(1<<i))neigh|=(g>>(i*q))&((1<<q)-1);d=Math.max(d,pop(s)-pop(neigh))}
  assert(d===min);hall++;
  if(q<=3){assert(checkWitness(q,g,best,compiled)===min);witness++}
 }
}
let seed=47;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(let trial=0;trial<200;trial++){
 let n=4,C=Array.from({length:12},()=>[rand(2*n),rand(2*n),rand(4)]);
 for(let g=0;g<8;g++){
  const active=C.filter(c=>c[2]===3||!(g&(1<<c[2])));
  let R=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j));
  for(let [a,b] of active){R[a^1][b]=true;R[b^1][a]=true}
  for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)for(let j=0;j<2*n;j++)R[i][j]||=R[i][k]&&R[k][j];
  let ok=!Array.from({length:n},(_,i)=>R[2*i][2*i+1]&&R[2*i+1][2*i]).some(Boolean);
  let brute=false;for(let x=0;x<(1<<n);x++){let tr=l=>((x>>(l>>1))&1)===(l&1);if(active.every(([a,b])=>tr(a)||tr(b)))brute=true}
  assert(ok===brute);reach++;
 }
}
return {guard,rail,lists,graphs,hall,witness,reach};
}
console.log(JSON.stringify(run()));
