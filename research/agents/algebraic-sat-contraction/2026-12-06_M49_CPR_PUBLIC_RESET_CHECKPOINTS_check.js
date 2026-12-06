function check(){
 const gcd=(a,b)=>b===0n?(a<0n?-a:a):gcd(b,a%b);
 const f=(a,b=1n)=>{a=BigInt(a);b=BigInt(b);if(!b)throw Error("zero denom");if(b<0n){a=-a;b=-b}let g=gcd(a,b);return [a/g,b/g]};
 const add=(a,b)=>f(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), neg=a=>f(-a[0],a[1]),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>f(a[0]*b[0],a[1]*b[1]), div=(a,b)=>f(a[0]*b[1],a[1]*b[0]);
 const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1], min=(a,b)=>cmp(a,b)<=0?a:b,max=(a,b)=>cmp(a,b)>=0?a:b;
 const Z=f(0), O=f(1), mix=(a,b,p)=>add(mul(a,p),mul(b,sub(O,p)));
 function row(M){let d0=sub(M[0][0],M[1][0]), d1=sub(M[0][1],M[1][1]), ps=[Z,O];if(cmp(d0,d1)!==0n){let p=div(sub(M[1][1],M[1][0]),sub(d0,d1));if(cmp(p,Z)>=0&&cmp(p,O)<=0)ps.push(p)}let best=null;for(let p of ps){let v=min(mix(M[0][0],M[1][0],p),mix(M[0][1],M[1][1],p));if(!best||cmp(v,best.v)>0)best={v,p}}return best}
 function both(M){let a=row(M), b=row([[neg(M[0][0]),neg(M[1][0])],[neg(M[0][1]),neg(M[1][1])]]);if(cmp(a.v,neg(b.v))!==0n)throw Error("minimax");return {v:a.v,p:a.p,q:b.p}}
 let mats=[];for(let j=0;j<81;j++){let k=j, a=[];for(let i=0;i<4;i++){a.push(f(k%3,2));k=Math.floor(k/3)}mats.push([a.slice(0,2),a.slice(2)])}
 let grid=0, reset=0, perturb=0;
 for(let M of mats){let B=both(M);for(let k of [1,2,4,8,16]){let v=null,w=null;for(let j=0;j<=k;j++){let p=f(j,k);let l=min(mix(M[0][0],M[1][0],p),mix(M[0][1],M[1][1],p)),u=max(mix(M[0][0],M[0][1],p),mix(M[1][0],M[1][1],p));v=v===null?l:max(v,l);w=w===null?u:min(w,u)}if(cmp(v,sub(B.v,f(1,k)))<0||cmp(w,add(B.v,f(1,k)))>0)throw Error("grid");grid+=2}}
 let seed=12345;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let z=0;z<512;z++){
 let C=Array.from({length:4},()=>mats[rand(81)]), B=C.map(both), P=[[B[0].v,B[1].v],[B[2].v,B[3].v]], root=both(P);
 for(let side=0;side<2;side++)for(let first=0;first<2;first++)for(let plan=0;plan<16;plan++){
 let v=Z;
 for(let j=0;j<2;j++){let index=side===0?2*j+first:2*first+j,opp=(plan>>index)&1;
 let payoff=side===0?mix(C[index][0][opp],C[index][1][opp],B[index].p):mix(C[index][opp][0],C[index][opp][1],B[index].q);
 let pr=side===0?root.p:root.q;v=add(v,mul(j===0?pr:sub(O,pr),payoff))}
 if(side===0?cmp(v,root.v)<0:cmp(v,root.v)>0)throw Error("reset");reset++;
 }
 let delta=f(1,16), Q=P.map(r=>r.map(x=>max(Z,min(O,add(x,rand(2)?delta:neg(delta))))));let diff=sub(both(Q).v,root.v);if(cmp(diff,delta)>0||cmp(diff,neg(delta))<0)throw Error("perturb");perturb++;
 }
 return {grid,reset,perturb,hiddenSecretValue:"3/4 (uniform secret; best guess against any distribution)",revealedSecretValue:"0"};
}
console.log(check());
