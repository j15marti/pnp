"use strict";
function check(){
let state=0x5a91c3e7;
const rnd=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;};
const assert=(b,m)=>{if(!b)throw Error(m);};
function q(x,j){const a=x>>>(6*j);return ((a&1)*((a>>>1)&1))^(((a>>>2)&1)*((a>>>3)&1))^(((a>>>4)&1)*((a>>>5)&1));}
function f(x,r){let z=1;for(let j=0;j<r;j++)z&=q(x,j);return z;}
function source(x,y,r){let z=1;for(let j=0;j<r;j++)z^=((y>>>j)&1)&(1^q(x,j));return z;}
function anf(a,n){let b=Uint8Array.from(a);for(let i=0;i<n;i++)for(let x=0;x<b.length;x++)if(x&(1<<i))b[x]^=b[x^(1<<i)];let s=0,d=0;for(let x=0;x<b.length;x++)if(b[x]){s++;let w=0;for(let u=x;u;u&=u-1)w++;d=Math.max(d,w);}return [s,d];}
function fourier(a){let b=Int32Array.from(a);for(let h=1;h<b.length;h*=2)for(let i=0;i<b.length;i+=2*h)for(let j=i;j<i+h;j++){let x=b[j],y=b[j+h];b[j]=x+y;b[j+h]=x-y;}return b.reduce((s,v)=>s+(v!==0),0);}
function bits(a){let v=0n;for(let i=a.length-1;i>=0;i--)v=(v<<1n)|BigInt(a[i]);return v;}
function rankTranslations(a,n){let masks=[];const full=(1n<<BigInt(a.length))-1n;for(let i=0;i<n;i++){let m=0n;for(let x=0;x<a.length;x++)if(!(x&(1<<i)))m|=1n<<BigInt(x);masks.push(m);}let piv=new Map(),queue=[];function add(v){while(v){let p=v.toString(2).length-1;if(piv.has(p))v^=piv.get(p);else{piv.set(p,v);queue.push(v);return;}}}add(bits(a));for(let i=0;i<queue.length;i++){let v=queue[i];for(let j=0;j<n;j++){let m=masks[j],h=BigInt(1<<j);let tr=((v&m)<<h)|((v&(full^m))>>h);add(v^tr);}}return piv.size;}
let projections=0,sourceValues=0,cases=0,rankChecks=0,degreeChecks=0,spectralChecks=0;
const results=[];
for(let r=1;r<=2;r++){
 const n=6*r,L=1<<n;
 let base=Uint8Array.from({length:L},(_,x)=>f(x,r));
 for(let x=0;x<L;x++){let all=1;for(let y=0;y<(1<<r);y++){all&=source(x,y,r);sourceValues++;}assert(all===base[x],"projection");projections++;}
 const transforms=[];
 for(let shift=0;shift<(r===1?L:1);shift++)transforms.push({shift,ops:[]});
 for(let z=0;z<(r===1?32:16);z++){let ops=[];for(let t=0;t<4*n;t++){let i=rnd(n),j=rnd(n-1);if(j>=i)j++;ops.push([i,j]);}transforms.push({shift:rnd(L),ops});}
 let min=Infinity,max=0;
 for(const {shift,ops} of transforms){
  let a=Uint8Array.from({length:L},(_,x)=>{for(const [i,j] of ops)x^=((x>>>i)&1)<<j;return base[x^shift];});
  let [s,d]=anf(a,n),rank=rankTranslations(a,n),fs=fourier(a);
  assert(d===2*r,"degree");degreeChecks++;
  assert(rank===8**r && rank<=s*2**d,"translation rank/lower bound");rankChecks++;
  assert(fs===L,"Fourier support");spectralChecks++;
  min=Math.min(min,s);max=Math.max(max,s);cases++;
 }
 assert(anf(base,n)[0]===3**r,"base ANF");
 results.push({r,transforms:transforms.length,minANF:min,maxANF:max,translationRank:8**r,lowerBound:2**r,Fourier:1<<n});
}
for(let fmask=0;fmask<256;fmask++){const a=Uint8Array.from({length:8},(_,x)=>(fmask>>>x)&1);const [s,d]=anf(a,3);assert(rankTranslations(a,3)<=s*2**d,"general dimension inequality");rankChecks++;}
return {projections,sourceValues,cases,rankChecks,degreeChecks,spectralChecks,results,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));