// X01-70 independent finite checks, 2026-11-30 Pacific
function check(){
const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
const results=[];
for(const b of [4,6]){
const E=[];for(let u=0;u<b;u++)for(let v=u+1;v<b;v++)if(b===4||(u<3&&v>=3))E.push([u,v]);
const t=b+E.length, full=(1<<t)-1, words=[];
for(let x=0;x<(1<<b);x++){let w=x;E.forEach(([u,v],i)=>{w|=(((x>>u)^(x>>v))&1)<<(b+i)});words.push(w)}
let cuts=0, minSplit=t,minCross=b,maxRect=0;
for(let mask=0;mask<=full;mask++){
const c=pop(mask);if(3*c<t||3*c>2*t)continue;
const split=E.map(([u,v],i)=>[u,v,b+i]).filter(a=>{const z=a.reduce((s,j)=>s+((mask>>j)&1),0);return z===1||z===2});
const L=new Set(words.map(w=>w&mask)), R=new Set(words.map(w=>w&(full^mask)));
const cross=Math.log2(L.size*R.size)-b;
let used=0,j=0;for(const [u,v] of split){const m=(1<<u)|(1<<v);if(!(used&m)){used|=m;j++}}
if(cross<j||j*5<split.length)throw Error("rectangle floor");
minSplit=Math.min(minSplit,split.length);minCross=Math.min(minCross,cross);maxRect=Math.max(maxRect,2**(b-cross));cuts++;
}
results.push({b,cuts,minSplit,minCross,maxRect})
}
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const F=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)];
const tr=(l,w)=>Boolean((w>>(Math.abs(l)-1))&1)===(l>0);
const model=[];for(let w=0;w<256;w++)if(F.every(c=>c.some(l=>tr(l,w))))model.push(w);
if(model.length!==24||model.some(w=>!(w&1)))throw Error("packet");
const T=[[[1,1],[-2,1],[-6,1]],[[2,1],[-3,1],[-5,0]],[[3,1],[-1,1],[-4,0]],[[4,0],[-6,0],[-1,0]],[[5,0],[-4,0],[-3,1]],[[6,0],[-5,0],[-2,0]],[[1,1],[2,1],[3,1]],[[4,1],[5,1],[6,1]]];
let R=Array.from({length:64},(_,a)=>Array.from({length:64},(_,b)=>T.every(c=>c.some(([l,p])=>tr(l,p?b:a)))));
const loops=R.flatMap((r,i)=>r[i]?[i]:[]);for(let k=0;k<64;k++)for(let i=0;i<64;i++)if(R[i][k])for(let j=0;j<64;j++)R[i][j]||=R[k][j];
if(loops.length!==4||R.some((r,i)=>r.some((v,j)=>i!==j&&v&&R[j][i])))throw Error("ring");
return {results,packet_count:model.length,ring_loops:loops};
}
console.log(JSON.stringify(check(),null,2));
