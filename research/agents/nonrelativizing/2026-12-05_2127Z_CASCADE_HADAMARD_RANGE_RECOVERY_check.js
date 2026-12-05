"use strict";
function check(){
let counts={cover:0,ball:0,majority:0,midpoint:0,adaptive:0};const ok=(x,k)=>{if(!x)throw Error(k);counts[k]++}; const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};const parity=x=>pop(x)&1;
let clauses=[[0],[1],[2],[3],[0,2],[0,3],[1,2],[1,3]];
let fs=Array.from({length:256},(_,m)=>clauses.filter((_,i)=>m>>i&1));
let sat=f=>[0,1,2,3].some(x=>f.every(c=>c.some(l=>(x>>(l>>1)&1)==(l&1))));
let vals=fs.map(sat);
for(let i=0;i<256;i+=3)for(let j=0;j<256;j+=5){if(vals[i]===vals[j])continue;let f=[fs[i],fs[j]];
for(let b=0;b<2;b++){let best=Infinity;for(let mask=0;mask<64;mask++){if(!(mask>>(4+b)&1))continue;if(!(mask&3)||!(mask&12))continue;if(f.every((cs,t)=>cs.every(c=>(mask>>(4+1-t)&1)||c.some(l=>mask>>l&1))))best=Math.min(best,pop(mask));}ok(best===3+([vals[i],vals[j]][b]?0:1),"cover");}}
for(let n=1;n<=4;n++){let M=1<<n,lim=1<<M;for(let y=0;y<M;y++){let c=0;for(let u=0;u<M;u++)c|=parity(u&y)<<u;
for(let e=0;e<lim;e++){let j=pop(e);if(j>M/4)continue;let w=c^e;ok(pop(w^c)===j,"ball");if(j>=M/4)continue;for(let i=0;i<n;i++){let bad=0;for(let u=0;u<M;u++)bad+=((w>>u&1)^(w>>(u^(1<<i))&1))!== (y>>i&1)?1:0;ok(bad<=2*j&&bad<M/2,"majority");}}
if(n>=2){let c2=0;for(let u=0;u<M;u++)c2|=parity(u&(y^1))<<u;let d=c^c2,mask=0;for(let u=0;u<M&&pop(mask)<M/4;u++)if(d>>u&1)mask|=1<<u;let w=c^mask;ok(pop(w^c)===M/4&&pop(w^c2)===M/4,"midpoint");}}}
let state=123456789;function rand(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}
for(let n=2;n<=9;n++)for(let trial=0;trial<400;trial++){let M=1<<n,j=1+rand()%(M/4),y=rand()%M,y2=y^(1+rand()%(M-1)),seen=new Map(),a=0,b=0,h=0;for(let q=0;q<2*j;q++){let u=(rand()+h)%M;let reply;if(seen.has(u))reply=seen.get(u);else{let v=parity(y&u),w=parity(y2&u);reply=v;if(v!==w&&b>=a)reply=w;seen.set(u,reply);a+=reply!==v;b+=reply!==w;}h=(h*3+reply+u)%M;ok(a<=j&&b<=j,"adaptive");}}
return counts}
console.log(JSON.stringify(check()));
