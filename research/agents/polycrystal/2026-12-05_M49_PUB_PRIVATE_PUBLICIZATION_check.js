"use strict";
// M49-PUB independent exact checker. Node.js, no dependencies.
function checker(){
 const check=(x)=>{if(!x)throw Error("counterexample")};
 const pub=(a,ord)=>ord===0?Math.max(Math.min(a[0],a[1]),Math.min(a[2],a[3])):Math.min(Math.max(a[0],a[2]),Math.max(a[1],a[3]));
 // Exact 2x2 maxmin in rational arithmetic: candidates p=0,1, intersection.
 function game(a,t){
   const d=a[0]-a[2],e=a[1]-a[3];let best=[Math.max(Math.min(a[0],a[1]),Math.min(a[2],a[3])),t];
   if(d!==e){let num=a[3]-a[2],den=d-e;if(den<0){num=-num;den=-den}if(0<=num&&num<=den){let v=Math.min(a[2]*den+d*num,a[3]*den+e*num),w=t*den;if(v*best[1]>best[0]*w)best=[v,w]}}
   return best;
 }
 let games=0, inequalities=0, exact=0;
 for(let t=1;t<=4;t++)for(let m=0;m<16**t;m++){
   let a=[0,0,0,0],s=[0,0];
   for(let j=0;j<t;j++){let b=Array.from({length:4},(_,i)=>(m>>(4*j+i))&1);for(let i=0;i<4;i++)a[i]+=b[i];for(let i=0;i<2;i++)s[i]+=pub(b,i)}
   let [v,w]=game(a,t);games++;
   for(let k of s){check((t-k)*w<=2*t*(w-v));check(k*w<=2*t*v);inequalities+=2;if(v===0||v===w){check(k*w===t*v);exact++}}
 }
 let seed=490213;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 let checks=0,trees=0;
 function tree(n,d){if(!d||rand(7)===0)return ["C",rand(2)];let a=tree(n,d-1),b=tree(n,d-1),k=rand(3);return k===0?["Y",a,b]:k===1?["N",a,b]:["Q",rand(n),a,b]}
 function formula(t){let [k,a,b,c]=t;if(k==="C")return t;if(k==="Y"||k==="N")return [k==="Y"?"OR":"AND",formula(a),formula(b)];return ["OR",["AND",["L",a,0],formula(b)],["AND",["L",a,1],formula(c)]]}
 function evalTree(t,x){let [k,a,b,c]=t;if(k==="C")return a;if(k==="L")return +(((x>>a)&1)===b);if(k==="Q")return evalTree(((x>>a)&1)?c:b,x);return k==="Y"||k==="OR"?evalTree(a,x)|evalTree(b,x):evalTree(a,x)&evalTree(b,x)}
 function size(t){return t[0]==="C"||t[0]==="L"?1:1+size(t[1])+size(t[2])}
 for(let i=0;i<300;i++){let n=2+i%6,d=1+i%8,t=tree(n,d),f=formula(t);check(size(f)<=6*2**d-5);trees++;for(let x=0;x<2**n;x++){check(evalTree(t,x)===evalTree(f,x));checks++}}
 return {simultaneous_games:games,union_bound_inequalities:inequalities,perfect_publicization:exact,formula_trees:trees,formula_evaluations:checks};
}
console.log(JSON.stringify(checker(),null,2));
