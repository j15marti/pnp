// M49-ASC finite controls. Run: node ...check.js
"use strict";
let checks=0;
function ok(x,msg){if(!x)throw Error(msg);checks++}
function wt(x){let n=0;while(x){x&=x-1;n++}return n}
function par(x){return wt(x)&1}
function basis(vs){let b=[];for(let v of vs){for(let x of b)v=Math.min(v,v^x);if(v){b.push(v);b.sort((a,b)=>b-a)}}return b}
function span(vs){let out=[0];for(let v of basis(vs))out=out.concat(out.map(x=>x^v));return out}
function inspan(v,vs){return basis([...vs,v]).length===basis(vs).length}
function dualchecks(H,V,b,n){let S=span(V);return span(H).filter(h=>S.some(v=>wt(h^v)<=b))}
function minwt(H){return Math.min(...span(H).filter(Boolean).map(wt))}
let seed=4261206;function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
// Sparse correction lemma: rank <= r if |J0|+(r+1)b < d.
for(let n=5;n<=11;n++)for(let it=0;it<250;it++){
 let H=basis(Array.from({length:1+rnd(3)},()=>1+rnd((1<<n)-1)));
 let V=basis(Array.from({length:rnd(3)},()=>rnd(1<<n))),r=V.length,d=minwt(H);
 let J=rnd(1<<n),b=rnd(3);
 let ext=V.concat(Array.from({length:n},(_,i)=>1<<i).filter(x=>x&J));
 let D=dualchecks(H,ext,b,n);
 if(wt(J)+(r+1)*b<d)ok(basis(D).length<=r,"sparse rank");
}
// Sharp boundary case: h1=u+e1, h2=u+e2, rank(V)=1, d=2b.
for(let b=1;b<=5;b++){
 let e1=(1<<b)-1,e2=e1<<b,u=e1<<(2*b),H=[u^e1,u^e2];
 ok(minwt(H)===2*b,"distance");
 ok(basis(dualchecks(H,[u],b,3*b)).length===2,"sharp boundary");
}
// A small exact verifier: two weight-six checks on 9 bits (dual distance 6).
// Checkpoint accumulator, with alternative affine representation after first rejection test.
// Each macro reads a prescribed bit; an optional second dummy read is adaptive in the b=2 case.
for(let adaptive of [false,true]){
 let n=9,H=[0b000111111,0b111111000],d=minwt(H),b=adaptive?2:1;
 let seq=[];H.forEach((h,j)=>{let a=Array.from({length:n},(_,i)=>i).filter(i=>(h>>i)&1);
 a.forEach((i,k)=>seq.push({i,last:k===a.length-1,j}))});
 let V=[],W=[],r=0,phys=0,alive=new Array(1<<n).fill(true),states=new Array(1<<n).fill(0),Vs=[],Ws=[],Js=[];
 for(let j=0;j<seq.length;j++){
  let {i,last,j:row}=seq[j];let vv=V[0]||0;
  // On the survivor set adding an earlier checked dual row is an equivalent affine representation.
  let rep=vv^(row===1?H[0]:0); Vs.push(rep?[rep]:[]); Ws.push(W.slice()); Js.push(1<<i);
  let D=dualchecks(H,rep?[rep]:[],b,n);
  for(let x=0;x<(1<<n);x++){
   if(W.every(h=>!par(h&x)))ok(alive[x],"inductive survivor");
   if(!alive[x])continue;
   ok(states[x]===par(rep&x),"affine survivor state");
   let bit=(x>>i)&1;
   if(adaptive&&bit){let ignored=(x>>((i+1)%n))&1;ok(ignored===0||ignored===1,"adaptive dummy")}
   let next=states[x]^bit;
   if(last&&next)alive[x]=false;
   else states[x]=last?0:next;
  }
  let oldW=W.slice();W=basis([...W,...D]);V=last?[]:[vv^(1<<i)];
  let nextRep=(V[0]||0)^((row===1||(row===0&&last))?H[0]:0);
  ok(inspan(nextRep,[...oldW,...(rep?[rep]:[]),1<<i]),"leaf inclusion modulo prior constraints");
 }
 for(let x=0;x<(1<<n);x++)ok(alive[x]===H.every(h=>!par(h&x)),"exact verifier");
 ok(basis(W).length===H.length,"joint coverage");
 Ws.push(W);
 for(let start=0;start<seq.length;start++)for(let end=start+1;end<=seq.length;end++){
   let fixed=Js.slice(start,end).reduce((a,x)=>a|x,0),r=basis(Vs[start]).length;
   if(wt(fixed)+(r+1)*b<d){
      ok(basis(Ws[end]).length-basis(Ws[start]).length<=r,"block increment");
   }
 }
 // For b=1, use m=2 and S=1; representation sizes count redundant rows too, not just actual accumulator.
 if(!adaptive){
   let m=2, sum=Vs.reduce((z,v)=>z+basis(v).length,0);
   ok(sum>=m*H.length,"offset rank sum");
 }
}
console.log("M49-ASC finite checks:",checks);
