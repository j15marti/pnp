"use strict";
function check(){
 let tests=0,pruning=0,mixing=0,sweeps=0;const ok=(v)=>{tests++;if(!v)throw Error("assertion "+tests)};
 let seed=49;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function trans(m,l){
  const Q=m*m, mod=x=>((x%m)+m)%m, idx=(x,y)=>mod(x)*m+mod(y), P=Array.from({length:Q},()=>Array(Q).fill(0));
  for(let x=0;x<m;x++)for(let y=0;y<m;y++){let i=idx(x,y);P[i][i]+=8;for(let s of [-1,1])for(let b of [0,1]){P[i][idx(x+s*(2*y+b),y)]++;P[i][idx(x,y+s*(2*x+b))]++}}
  let M=Array.from({length:Q},(_,i)=>Array.from({length:Q},(_,j)=>+(i===j)));
  for(let t=0;t<l;t++)M=M.map(row=>Array.from({length:Q},(_,j)=>row.reduce((v,z,k)=>v+z*P[k][j],0)));
  for(let i=0;i<Q;i++){ok(M[i].reduce((a,b)=>a+b,0)===16**l);for(let j=0;j<Q;j++)ok(M[i][j]===M[j][i])}return M;
 }
 for(let m=1;m<=5;m++)for(let l=1;l<=3;l++){
  let M=trans(m,l),Q=m*m,eta=(19/20)**l;
  const n=Q<=9?3**Q:2500;
  for(let k=0;k<n;k++){let z=k,U=[],V=[];for(let i=0;i<Q;i++){let d=Q<=9?z%3:rand(3);z=Math.floor(z/3);if(d===1)U.push(i);if(d===2)V.push(i)}
   let E=U.reduce((s,i)=>s+V.reduce((t,j)=>t+M[i][j],0),0)/16**l,x=Math.sqrt(U.length*V.length);
   ok(Math.abs(E-x*x/Q)<=eta*x+1e-10);ok(x<=eta*Q+Math.sqrt(Q*E)+1e-10);mixing++;
  }
 }
 const all=Array.from({length:81},(_,k)=>Array.from({length:4},(_,i)=>Math.floor(k/3**i)%3));
 for(const actual of all)for(const pred of all){let S=new Set(actual),eta=actual.filter((y,i)=>y!==pred[i]).length/4,p=[0,1,2].map(y=>pred.filter(x=>x===y).length/4);
  for(let k=0;k<27;k++){let est=p.map((x,i)=>x*[.5,1,2][Math.floor(k/3**i)%3]);for(let theta of [.125,.25,.5,1]){let G=pred.map(y=>est[y]>=theta?y:2);ok(G.filter((y,i)=>y!==pred[i]).length/4<=2*theta*3+1e-10);ok(new Set(G).size<=S.size+2*eta/theta+1+1e-10);pruning++;}}
 }
 // q=1, A=2, T=4; simple explicit contiguous indexing of valid occurrences.
 for(let run=0;run<100;run++){
  let T=4,A=2,U=8,valid=Array.from({length:U},()=>rand(7)<4),addr=Array.from({length:T},()=>rand(3)),coords=[0,1,2].map(j=>Array.from({length:U},(_,i)=>i).filter(i=>valid[i]&&addr[i>>1]===j));
  let l=2,eta=(19/20)**l, mats=coords.map(v=>trans(Math.max(1,Math.ceil(Math.sqrt(v.length))),l));
  for(let mask=0;mask<512;mask++){let omitted=i=>!(mask>>i&1),miss=allowed=>allowed.every(omitted)?1:0, e=0;
   for(let u=0;u<U;u++)e+=miss([valid[u]?U:u])/(4*U);
   for(let t=0;t<T;t++)for(let a=0;a<A;a++)for(let b=0;b<A;b++){let u=t*A+a,v=t*A+b;e+=miss(a!==b&&valid[u]&&valid[v]?[u,v]:[U])/(4*T*A*A)}
   let sumE=0,sumX=0;
   for(let u=0;u<U;u++){if(!valid[u]){e+=miss([U])/(4*U);continue}let j=addr[u>>1],vs=coords[j],M=mats[j],i=vs.indexOf(u);
    for(let k=0;k<M.length;k++){let v=vs[k],edge=v!==undefined&&((u^v)&1)!==0;e+=M[i][k]*miss(edge?[u,v]:[U])/(16**l*4*U)}
   }
   e+=miss([U])/4;
   let I=+omitted(U)+valid.filter((v,i)=>!v&&omitted(i)).length, D=0,keep=[];
   for(let t=0;t<T;t++){let u=t*2,v=u+1;let xs=[u,v].filter(i=>valid[i]&&omitted(i));if(xs.length===2)D++;if(xs.length)keep.push(xs[0])}
   for(let j=0;j<3;j++){let vs=coords[j],M=mats[j],z=vs.filter(u=>omitted(u)&&!(u&1)),o=vs.filter(u=>omitted(u)&&(u&1));sumX+=Math.sqrt(z.length*o.length);sumE+=z.reduce((s,u)=>s+o.reduce((t,v)=>t+M[vs.indexOf(u)][vs.indexOf(v)],0),0)/16**l}
   ok(I<=4*(U+1)*e+1e-9);ok(D<=2*T*A*A*e+1e-9);ok(sumE<=2*U*e+1e-9);ok(sumX<=5*eta*U+Math.sqrt(10*U*U*e)+1e-9);
   let bits=[0,1,2].map(j=>{let z=keep.filter(i=>addr[i>>1]===j&&!(i&1)).length,o=keep.filter(i=>addr[i>>1]===j&&(i&1)).length;return o>=z?1:0});
   let accepted=Array.from({length:T},(_,t)=>valid[2*t+bits[addr[t]]]).filter(Boolean).length;
   let size=mask.toString(2).split("1").length-1;ok(accepted>=U+1-size-I-D-4*sumX-1e-9);sweeps++;
  }
 }
 for(let q=1;q<=20;q++){let A=2**q,d=(8192*q*A)**-2,eta=1/(8192*q*A),loss=(4*(A+1)+2*A*A)*d+20*eta*q*A+18*q*A*Math.sqrt(d);ok(loss+1/32<1/16);ok(1/64+1/256+1/128<1/32)}
 return {tests,pruning,mixing,sweeps};
}
console.log(JSON.stringify(check()));
