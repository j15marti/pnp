// ABI-M49-OFP finite exact control; run with node.
function check(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pc=x=>{let z=0;while(x){x&=x-1;z++}return z};
 const mod=(x,p)=>(x%p+p)%p;
 function rank(a,p){a=a.map(r=>r.slice());let i=0;for(let j=0;j<(a[0]?.length??0)&&i<a.length;j++){let k=i;while(k<a.length&&!a[k][j])k++;if(k===a.length)continue;[a[k],a[i]]=[a[i],a[k]];let inv=1;while(mod(inv*a[i][j],p)!==1)inv++;a[i]=a[i].map(x=>mod(x*inv,p));for(let k2=i+1;k2<a.length;k2++){let f=a[k2][j];if(f)a[k2]=a[k2].map((x,c)=>mod(x-f*a[i][c],p))}i++}return i}
 const xs=d=>Array.from({length:2**d},(_,i)=>i);
 const volume=(d,k)=>xs(d).filter(x=>pc(x)<=k).length;
 function forms(d,p){return Array.from({length:p**d},(_,i)=>{let c=Array.from({length:d},(_,j)=>Math.floor(i/p**j)%p);return xs(d).map(x=>mod(c.reduce((v,y,j)=>v+y*((x>>j)&1),0),p))})}
 function opt(S,a,F,p,memo){let key=S.join(",")+":"+a;if(memo.has(key))return memo.get(key);if(S.every(x=>(pc(x&a)&1)===(pc(S[0]&a)&1))){memo.set(key,0);return 0}let best=Infinity;for(const f of F){let b=Array.from({length:p},()=>[]);for(const x of S)b[f[x]].push(x);b=b.filter(z=>z.length);if(b.length===1)continue;let c=1+Math.max(...b.map(z=>opt(z,a,F,p,memo)));best=Math.min(best,c)}memo.set(key,best);return best}
 let seed=193231;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 let fibers=0,depthChecks=0,rankChecks=0,sketchChecks=0,degreeChecks=0,controls=0;
 for(let p of [3,5])for(let d of [1,2,3,4]){
  let X=xs(d),F=forms(d,p),memo=new Map();let sets=d<=3?Array.from({length:2**X.length-1},(_,i)=>i+1):Array.from({length:80},()=>1+rnd(2**X.length-1));sets.push(2**X.length-1);
  for(let mask of sets){let S=X.filter(x=>mask>>x&1);let H=X.map(a=>S.map(x=>pc(a&x)%2?p-1:1));assert(rank(H,p)===S.length,"Hadamard rank");rankChecks++;
   let t=Math.max(...X.map(a=>{depthChecks++;return opt(S,a,F,p,memo)}));let k=Math.min(d,(p-1)*t);let M=X.filter(u=>pc(u)<=k).map(u=>S.map(x=>(x&u)===u?1:0));
   assert(rank(M,p)===S.length,"degree span");assert(S.length<=volume(d,k),"volume");rankChecks++;fibers++;
   if(S.length===X.length){assert(t===Math.ceil(d/(p-1)),"no sketch tight");controls++}
  }
  for(let i=0;i<30;i++){let b=rnd(3),labels=X.map(()=>rnd(2**b));let S=Array.from({length:2**b},(_,j)=>X.filter(x=>labels[x]===j)).filter(z=>z.length);let t=Math.max(...S.map(z=>Math.max(...X.map(a=>opt(z,a,F,p,memo)))));assert(2**b*volume(d,Math.min(d,(p-1)*t))>=2**d,"sketch volume");sketchChecks++;
   for(let k=0;k<=t;k++){let easy=S.filter(z=>Math.max(...X.map(a=>opt(z,a,F,p,memo)))<=k).reduce((a,z)=>a+z.length,0);assert(easy<=2**b*volume(d,Math.min(d,(p-1)*k)),"easy set");sketchChecks++}
  }
  for(let j=0;j<60;j++){let t=rnd(3);function tree(depth){if(!depth)return ()=>rnd(1);let f=F[rnd(F.length)];if(depth===1){let out=Array.from({length:p},()=>rnd(2));return x=>out[f[x]]}let sub=Array.from({length:p},()=>tree(depth-1));return x=>sub[f[x]](x)}let g=t?tree(t):(()=>1);let vals=X.map(g);let c=vals.slice();for(let i=0;i<d;i++)for(let x of X)if(x>>i&1)c[x]=mod(c[x]-c[x^(1<<i)],p);assert(c.every((v,x)=>!v||pc(x)<=(p-1)*t),"tree polynomial degree");degreeChecks++}
 }
 return {fibers,depthChecks,rankChecks,sketchChecks,degreeChecks,controls,discrepancies:0};
}
console.log(JSON.stringify(check(), null, 2));
