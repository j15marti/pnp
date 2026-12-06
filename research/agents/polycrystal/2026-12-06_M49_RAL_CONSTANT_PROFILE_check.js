"use strict";
function localProfile(){
 const P=16282,Q=59367;const wt=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const subs=new Map([[1,[0]]]);let todo=[[0]];
 while(todo.length){let S=todo.pop();for(let v=0;v<16;v++)if(!S.includes(v)){let T=S.concat(S.map(x=>x^v)).sort((a,b)=>a-b),m=T.reduce((a,x)=>a|1<<x,0);if(!subs.has(m)){subs.set(m,T);todo.push(T)}}}
 let flats=new Set();for(let S of subs.values())for(let o=0;o<16;o++)flats.add(S.reduce((a,x)=>a|1<<(x^o),0));
 let tests=0,minSlack=Infinity,tight=0;
 for(let F of flats){let size=wt(F),r=4-Math.log2(size),z=wt(F&(~Q&65535));for(let H of [0,P,Q,P^Q]){let e=wt(F&(~H&65535));let slack=(r-1)*size+5*e-z;if(slack<0)throw Error("profile");minSlack=Math.min(minSlack,slack);if(slack===0)tight++;tests++}}
 return {linear_subspaces:subs.size,affine_flats:flats.size,constant_profile_checks:tests,minSlack,tight};
}
console.log(JSON.stringify(localProfile(), null, 2));
