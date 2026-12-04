"use strict";
const result=(function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const U=(a,b,c)=>a>b||a>c, D=(a,b,c)=>a<b||a<c;
 const anchor=(l,m,h)=>U(m,l,h)&&D(m,l,h)&&U(h,l,m);
 const opp=(m,T,F)=>U(m,T,F)&&D(m,T,F);
 const low=(l,m,h,T,F,L)=>D(L,h,m)&&D(L,T,m)&&D(l,L,F);
 const high=(l,m,h,T,F,H)=>U(H,l,m)&&U(h,H,F)&&U(H,m,T);
 const dom=x=>Array.from({length:x},(_,i)=>i+1);
 let anchorChecks=0,railChecks=0,localChecks=0,formulas=0,assignments=0,escapeChecks=0;
 for(let x=1;x<=4;x++)for(const l of dom(x))for(const m of dom(x))for(const h of dom(x)){
  anchorChecks++;assert(anchor(l,m,h)===(l<m&&m<h),"anchor");
 }
 for(const t of [0,1]){
  const T=1+2*t,F=3-2*t;assert(opp(2,T,F),"opposite");
  for(const v of dom(3)){railChecks+=2;assert(low(1,2,3,T,F,v)===(v===1+t),"lower");assert(high(1,2,3,T,F,v)===(v===2+t),"upper")}
  assert(low(1,2,4,T,F,1+t)&&high(1,2,4,T,F,3),"height4 rail");
 }
 for(let x=1;x<=3;x++)for(const T of dom(x))for(const F of dom(x)){
  railChecks++; if(x===3)assert(opp(2,T,F)===((T===1&&F===3)||(T===3&&F===1)),"opposite exhaustive");
 }
 for(let mask=0;mask<8;mask++){
  let a=mask&1,b=mask>>1&1,c=mask>>2&1, valid=0,best=1;
  for(const L of dom(3))for(const H of dom(3))for(const J of dom(3)){
   localChecks++;if(low(1,2,3,1+2*(1-a),3-2*(1-a),L)&&high(1,2,3,1+2*b,3-2*b,H)&&high(1,2,3,1+2*c,3-2*c,J)){
    valid++;best=Math.min(best,+!D(L,H,J))
   }
  }assert(valid===1&&best===+(mask===0),"OR cost");
 }
 function compile(n,clauses){
  let v=3+2*n, hard=[[1,1,0,2],[0,1,0,2],[1,2,0,1]],soft=[];
  for(let i=0;i<n;i++){hard.push([1,1,3+2*i,4+2*i],[0,1,3+2*i,4+2*i])}
  const ports=lit=>{let i=Math.abs(lit)-1,T=3+2*i,F=T+1;return lit>0?[T,F]:[F,T]};
  const rails=[];
  for(const C of clauses){let [a,b,c]=C;let L=v++,H=v++,J=v++;let [T,F]=ports(-a);
   hard.push([0,L,2,1],[0,L,T,1],[0,0,L,F]);
   for(const [lit,V] of [[b,H],[c,J]]){let [T,F]=ports(lit);hard.push([1,V,0,1],[1,2,V,F],[1,V,1,T])}
   soft.push([0,L,H,J]);rails.push([L,H,J,a,b,c]);
  }
  for(const r of [...hard,...soft])assert(new Set(r.slice(1)).size===3,"proper");
  assert(v===3+2*n+3*clauses.length&&hard.length+soft.length===3+2*n+10*clauses.length,"counts");
  return {v,hard,soft,rails};
 }
 const value=(lit,mask)=>(((mask>>(Math.abs(lit)-1))&1)^(lit<0?1:0));
 const satClause=(r,w)=>r[0]?U(w[r[1]],w[r[2]],w[r[3]]):D(w[r[1]],w[r[2]],w[r[3]]);
 function witness(obj,n,mask,x){
  const w=Array(obj.v).fill(0);w[0]=1;w[1]=2;w[2]=x;
  for(let i=0;i<n;i++){let b=mask>>i&1;w[3+2*i]=1+2*b;w[4+2*i]=3-2*b}
  for(const [L,H,J,a,b,c] of obj.rails){w[L]=2-value(a,mask);w[H]=x===4?3:2+value(b,mask);w[J]=x===4?3:2+value(c,mask)}
  assert(w.every(v=>v>=1&&v<=x),"domain");assert(obj.hard.every(r=>satClause(r,w)),"hard witness");
  return obj.soft.reduce((a,r)=>a+ +!satClause(r,w),0)
 }
 for(let table=0;table<256;table++){
  let F=[];for(let z=0;z<8;z++)if(!(table>>z&1))F.push(Array.from({length:3},(_,i)=>z>>i&1?-(i+1):i+1));
  const obj=compile(3,F);let best=F.length;
  for(let z=0;z<8;z++){let c=F.filter(C=>!C.some(l=>value(l,z))).length;let e=witness(obj,3,z,3);assignments++;assert(c===e,"weighted clause count");best=Math.min(best,e)}
  assert((best===0)===(table!==0),"height3 feasibility");
  assert(witness(obj,3,0,4)===0,"height4 escape");escapeChecks++;formulas++;
 }
 for(const F of [[[1,1,1]],[[-1,-1,-1]],[[1,2,2],[-1,-2,-2]],[[1,1,1],[-1,-1,-1]]]){
  let obj=compile(2,F);for(let z=0;z<4;z++){assignments++;assert(witness(obj,2,z,3)===F.filter(C=>!C.some(l=>value(l,z))).length,"repeat")}
  assert(witness(obj,2,0,4)===0,"repeat escape");escapeChecks++;formulas++;
 }
 return {anchorChecks,railChecks,localChecks,formulas,assignments,escapeChecks,discrepancies:0};
})();
console.log(JSON.stringify(result));
