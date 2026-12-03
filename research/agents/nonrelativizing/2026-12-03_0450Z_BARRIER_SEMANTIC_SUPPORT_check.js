// Semantic support checks; run with node 2026-12-03_0450Z_BARRIER_SEMANTIC_SUPPORT_check.js
function check(){
 const out={relations:0,supports:0,reductionCases:0,reductionSupportTests:0,hellyCases:0,parityCases:0};
 const ok=(c)=>{if(!c)throw Error("test failure "+JSON.stringify(out))};
 function valid(A,S){const map=new Map();for(let x=0;x<A.length;x++){let key=x&S;map.set(key,(map.get(key)??3)&A[x]);}return [...map.values()].every(v=>v!==0)}
 function pair(A,S){for(let x=0;x<A.length;x++)for(let y=0;y<A.length;y++)if((x&S)===(y&S)&&!(A[x]&A[y]))return false;return true}
 function brute(A,S){const keys=[...new Set(A.map((_,x)=>x&S))];for(let f=0;f<(1<<keys.length);f++){if(A.every((v,x)=>v&(1<<((f>>keys.indexOf(x&S))&1))))return true;}return false;}
 for(const [m,base] of [[2,4],[3,3]]){
  const D=1<<m;for(let t=0;t<base**D;t++){let q=t,A=[];for(let x=0;x<D;x++){A.push(q%base+(base===3?1:0));q=Math.floor(q/base);}out.relations++;for(let S=0;S<D;S++){ok(valid(A,S)===pair(A,S));ok(valid(A,S)===brute(A,S));out.supports++;}}
 }
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 let seed=1234567;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 function reduction(n,yb,zb,phi){let D=1<<(2*n+yb),A=[];const rm=(1<<(2*n))-1,Y=1<<yb,Z=1<<zb;
  const truth=(a,y,z)=>phi[(a*Y+y)*Z+z];
  for(let u=0;u<D;u++){let rail=u&rm,y=u>>(2*n);
   let pairPattern=false,onehot=true,a=0;
   for(let i=0;i<n;i++){const x=(rail>>(2*i))&3;if(rail===(3<<(2*i)))pairPattern=true;if(x!==1&&x!==2)onehot=false;if(x===1)a|=1<<i;}
   let witness=false;for(let z=0;z<Z;z++)witness ||= !!truth(a,y,z);
   A.push(rail===0?2:pairPattern?1:onehot&&!witness?1:3);
  }
  let qbf=false;for(let a=0;a<(1<<n);a++){let yes=true;for(let y=0;y<Y;y++){let w=false;for(let z=0;z<Z;z++)w ||= !!truth(a,y,z);yes&&=w;}qbf ||=yes;}
  let has=false;for(let S=0;S<D;S++)if(pop(S)<=n){let v=valid(A,S); if(v){ok(pop(S)===n);for(let i=0;i<n;i++)ok(pop((S>>(2*i))&3)===1)}has ||=v;out.reductionSupportTests++;}
  ok(A.every(v=>v!==0));ok(has===qbf);out.reductionCases++;
 }
 for(const [n,y,z,all] of [[1,1,1,true],[2,1,0,true],[2,1,1,false],[3,1,1,false]]){let L=1<<(n+y+z);let count=all?1<<L:128;for(let t=0;t<count;t++){let phi=Array.from({length:L},(_,i)=>all?(t>>i)&1:(rnd()>>>31));reduction(n,y,z,phi);}}
 for(let b=1;b<=8;b++){const q=1<<b; const sets=Array.from({length:q},(_,i)=>new Set(Array.from({length:q},(_,j)=>j).filter(j=>j!==i)));ok(!Array.from({length:q},(_,j)=>j).some(j=>sets.every(s=>s.has(j))));for(let i=0;i<q;i++)ok(sets.every((s,j)=>i===j||s.has(i)));out.hellyCases++;}
 for(let m=1;m<=8;m++){const A=Array.from({length:1<<m},(_,x)=>1<<(pop(x)%2));const free=A.map(()=>3);for(let S=0;S<A.length;S++){ok(valid(free,S));ok(valid(A,S)===(S===A.length-1));out.parityCases++;}}
 return out;
}
console.log(JSON.stringify(check(),null,2));
