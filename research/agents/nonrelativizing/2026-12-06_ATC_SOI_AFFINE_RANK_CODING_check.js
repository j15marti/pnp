// RLB-ATC-SOI-ARC: finite checks, no asymptotic claim.
'use strict';
let seed=123456789; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function parity(x){let y=0;while(x){y^=1;x&=x-1}return y}
function reduce(x,B){for(let j=B.length-1;j>=1;j--)if((x&(1<<j))&&B[j])x^=B[j];return x}
function add(x,B){x=reduce(x,B);if(x<=1)return false;B[31-Math.clz32(x)]=x;return true}
function rank(fs,B){let C=Array(B.length).fill(0),r=0;for(let f of fs){f=reduce(f,B)&~1;if(add(f,C))r++}return r}
function trace(m,gates,out,z){
 let fs=[0,1,...Array.from({length:m},(_,i)=>1<<(i+1))], B=Array(m+1).fill(0), code='';
 let input=1|(z<<1), vals=fs.map(f=>parity(f&input));
 for(let [op,a,b] of gates){
  let u=fs[a],v=fs[b],f;
  if(op===0)f=u^v;
  else{
   let q=reduce(u,B),bit=parity(q&input);
   if(q>1){code+=bit; if(!add(q^bit,B))throw Error('rank');}
   f=bit?v:0;
  }
  fs.push(f); vals.push(op===0?vals[a]^vals[b]:vals[a]&vals[b]);
  assert(parity(f&input)===vals.at(-1));
 }
 let X=out[0].map(i=>fs[i]),Y=out[1].map(i=>fs[i]);
 let str=A=>A.map(f=>parity(f&input)).join('');
 return {code,x:str(X),y:str(Y),rx:rank(X,B),rxy:rank([...X,...Y],B)}
}
function assert(b){if(!b)throw Error('assertion failed')}
let checks={circuits:0,seeds:0,leaves:0,fibers:0,dyadic:0,quadratic:0};
function intervalCode(lo,hi,den){
 for(let l=0;l<=32;l++){let scale=2**l, j=Math.ceil(lo*scale/den);if((j+1)*den<=hi*scale)return [j,l]}
 throw Error('no interval')
}
function decode(hist,j,l){let den=Object.values(hist).reduce((a,b)=>a+b,0),lo=0;for(let key of Object.keys(hist).sort()){let hi=lo+hist[key];if((2*j+1)*den>=2**(l+1)*lo&&(2*j+1)*den<2**(l+1)*hi)return key;lo=hi}throw Error('bad interval')}
for(let m=1;m<=7;m++)for(let trial=0;trial<100;trial++){
 let gates=[],n=m+2;
 for(let i=0;i<14;i++,n++)gates.push([rnd(2),rnd(n),rnd(n)]);
 let out=[Array.from({length:4},()=>rnd(n)),Array.from({length:4},()=>rnd(n))],groups=new Map(),allX={},allXY={};
 for(let z=0;z<2**m;z++){let o=trace(m,gates,out,z);if(!groups.has(o.code))groups.set(o.code,[]);groups.get(o.code).push(o);allX[o.x]=(allX[o.x]||0)+1;(allXY[o.x]??={})[o.y]=(allXY[o.x][o.y]||0)+1;checks.seeds++}
 for(let [code,rows] of groups){let {rx,rxy}=rows[0];assert(rows.length===2**(m-code.length));let xs=new Map();for(let o of rows){assert(o.rx===rx&&o.rxy===rxy);if(!xs.has(o.x))xs.set(o.x,new Map());let ys=xs.get(o.x);ys.set(o.y,(ys.get(o.y)||0)+1)}assert(xs.size===2**rx);for(let ys of xs.values()){assert(ys.size===2**(rxy-rx));for(let count of ys.values())assert(count===2**(m-code.length-rxy));checks.fibers++}assert(2*code.length+rxy<=m+code.length);checks.leaves++}
 for(let hist of [allX,...Object.values(allXY)]){let den=Object.values(hist).reduce((a,b)=>a+b,0),lo=0;for(let k of Object.keys(hist).sort()){let hi=lo+hist[k],[j,l]=intervalCode(lo,hi,den);assert(decode(hist,j,l)===k);assert(l<=Math.ceil(Math.log2(den/hist[k]))+1);lo=hi;checks.dyadic++}}
 checks.circuits++
}
for(let h=1;h<=6;h++){let m=2*h,gates=[];for(let i=0;i<h;i++)gates.push([1,2+i,2+h+i]);let q=m+2;for(let i=1;i<h;i++){gates.push([0,q,m+2+i]);q=m+2+gates.length-1}let out=[Array.from({length:h},(_,i)=>2+i),[...Array.from({length:h},(_,i)=>2+h+i),q]];for(let z=0;z<2**m;z++){let o=trace(m,gates,out,z);assert(o.code===o.x);assert(o.code.length===h&&o.rx===0&&o.rxy===h);checks.quadratic++}}
console.log(checks);
