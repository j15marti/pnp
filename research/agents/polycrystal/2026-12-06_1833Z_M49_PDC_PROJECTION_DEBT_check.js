// M49-PDC independent integer-weighted exact DP, node 2026-12-06_1833Z_M49_PDC_PROJECTION_DEBT_check.js
console.log(JSON.stringify((function check(){
 const P=16282,Q=59367;
 const par=x=>{let a=0;while(x){a^=1;x&=x-1;}return a;};
 const valid=(x,y)=>((((P>>x)&1)*(y&1))^(((Q>>x)&1)*(y>>1)))===1;
 const assert=(p)=>{if(!p)throw Error("assertion failed");};
 function model(n,good,out,penalty){
  const memo=new Map(), all=Array.from({length:2**n},(_,i)=>i);
  function solve(S){
   const key=S.join(",");if(memo.has(key))return memo.get(key);
   let err=Math.min(...out.map(y=>S.filter(x=>!good(x,y)).length));
   let best=err===0?0:penalty===null?Infinity:penalty*err;
   for(let m=1;m<2**n;m++){let A=[],B=[];for(let x of S)(par(m&x)?B:A).push(x);if(A.length&&B.length)best=Math.min(best,S.length+solve(A)+solve(B));}
   memo.set(key,best);return best;
  }
  return {solve,all,memo};
 }
 const exact=model(4,valid,[0,1,2,3],null), penal=model(4,valid,[0,1,2,3],6);
 assert(exact.solve(exact.all)===24);assert(penal.solve(penal.all)===24);
 let hyp=0;for(let m=1;m<16;m++){for(let bit=0;bit<2;bit++){let S=exact.all.filter(x=>par(m&x)===bit);assert(exact.solve(S)>=0);hyp++;}}
 let saddle=0;
 for(let x=0;x<16;x++){
   const v=y=>valid(x,((y>>1)&1)|((y&1)<<1));
   const R=(a,b)=>v(a)&&(!v(b)||a<b||(a===b&&Boolean(a&1)));
   assert([0,1,2,3].some(a=>[0,1,2,3].every(b=>R(a,b)))===Boolean(Q>>x&1));saddle++;
 }
 const local=x=>(x&1)*((x>>1)&1), single=model(2,(x,y)=>local(x)===y,[0,1],null);
 const joint=model(4,(x,y)=>y===(local(x)|(local(x>>2)<<1)),[0,1,2,3],null);
 const scalar=model(4,(x,y)=>y===(local(x)^local(x>>2)),[0,1],null);
 assert(joint.solve(joint.all)===48);assert(scalar.solve(scalar.all)===44);
 let transitions=0, multi=0;
 const project=(S,j)=>[...new Set(S.map(x=>(x>>(2*j))&3))].sort((a,b)=>a-b);
 const debt=S=>Math.log2(project(S,0).length)+Math.log2(project(S,1).length)-Math.log2(S.length);
 const phi=S=>[0,1].reduce((a,j)=>{const p=project(S,j);return a+single.solve(p)/p.length;},0)-debt(S);
 for(let key of exact.memo.keys()){let S=key.split(",").map(Number);
  for(let m=1;m<16;m++){let A=S.filter(x=>!par(m&x)),B=S.filter(x=>par(m&x));if(!A.length||!B.length)continue;
   assert(phi(S)-(phi(A)+phi(B))/2<=1);
   multi+=Number([0,1].every(j=>project(A,j).length<project(S,j).length));transitions++;
  }
 }
 return {local_exact:"3/2",local_penalty6:"3/2",local_flats:exact.memo.size,hyperplanes:hyp,saddle_checks:saddle,projection_transitions:transitions,multi_projection_shrinks:multi,joint_AND_exact:"3",scalar_XOR_AND_exact:"11/4"};
})(),null,2));
