"use strict";
function check(){
 const assert=(b)=>{if(!b)throw Error("assertion failed")};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const hash=(x,rows,w=rows.length)=>rows.slice(0,w).reduce((v,r,i)=>v|(parity(x&r)<<i),0);
 let graphs=0,edgeChecks=0,mapChecks=0,decodeChecks=0,rankControls=0,heavyChecks=0,bankMax=0;
 const maps=Array.from({length:256},(_,i)=>[i&3,(i>>2)&3,(i>>4)&3,(i>>6)&3]);
 for(let g=1;g<512;g++){
  const E=[];for(let i=0;i<9;i++)if(g>>i&1)E.push([Math.floor(i/3),i%3]);
  const left=x=>E.filter(e=>e[0]===x),right=y=>E.filter(e=>e[1]===y);
  const widths=E.map(([x,y])=>[Math.ceil(Math.log2(left(x).length))+2,Math.ceil(Math.log2(right(y).length))+2]);
  const good=(e,m)=>{let [x,y]=E[e], [a,b]=widths[e];return left(x).every(([,z])=>z===y||hash(x^z,m,a)!==hash(x^y,m,a))&&right(y).every(([z])=>z===x||hash(z^y,m,b)!==hash(x^y,m,b))};
  const masks=maps.map(m=>E.reduce((s,e,i)=>s|(good(i,m)?1<<i:0),0));
  for(let i=0;i<E.length;i++){assert(masks.filter(s=>s>>i&1).length>=128);edgeChecks++;mapChecks+=maps.length}
  let remain=(1<<E.length)-1,bank=[];while(remain){let best=-1,score=-1;for(let j=0;j<maps.length;j++){let v=remain&masks[j],cnt=v.toString(2).replace(/0/g,"").length;if(cnt>score){score=cnt;best=j}}assert(score>0);bank.push(best);remain&=~masks[best]}
  assert(bank.length<=5);bankMax=Math.max(bankMax,bank.length);
  for(let i=0;i<E.length;i++){let [x,y]=E[i],[a,b]=widths[i],m=maps[bank.find(j=>good(i,maps[j]))];let c=hash(x^y,m);assert(left(x).filter(([,z])=>hash(x^z,m,a)===(c&((1<<a)-1))).length===1);assert(right(y).filter(([z])=>hash(z^y,m,b)===(c&((1<<b)-1))).length===1);decodeChecks+=2}
  // Fiber degree stratum counting: |{x: deg x >= 2^k}| <= |E|/2^k.
  for(let k=0;k<=2;k++){assert([0,1,2].filter(x=>left(x).length>=2**k).length*2**k<=E.length);heavyChecks++}
  graphs++;
 }
 for(let k=1;k<=5;k++){
  // Explicit tagged degree-two graph. Every nonzero d must be seen by a row.
  for(let r=0;r<=Math.min(k,2);r++){
   const m=1<<k;
   for(let b=0;b<m**r;b++){let z=b,rows=[];for(let i=0;i<r;i++){rows.push(z%m);z=Math.floor(z/m)}let good=true;for(let d=1;d<m;d++)if(hash(d,rows)===0){good=false;break}if(r<k)assert(!good);rankControls++}
  }
  for(let r=1;r<=k;r++){const rows=Array.from({length:k},(_,i)=>1<<i),bank=[];for(let i=0;i<k;i+=r)bank.push(rows.slice(i,i+r));assert(bank.length===Math.ceil(k/r));for(let d=1;d<1<<k;d++)assert(bank.some(m=>hash(d,m)!==0));rankControls++}
 }
 return {graphs,edgeChecks,mapChecks,decodeChecks,heavyChecks,rankControls,bankMax};
}
console.log(JSON.stringify(check()));
