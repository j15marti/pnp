function check(){
 let seed=72415, rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}, counts={bins:0,transitions:0,rank:0,guard:0,telescope:0};
 function perm(a){for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function ok(b){if(!b)throw Error("assertion failure")}
 for(const [k,r,H] of [[1,1,64],[2,1,2048],[1,2,8192],[2,2,256],[3,3,2048]]){
  const B=8*k*r*r;ok(H%B===0 || H>=B); // handle unequal bins below
  for(let rep=0;rep<8;rep++){
   let seq=Array.from({length:k},()=>perm(Array.from({length:r*H},(_,i)=>i%H)));
   let signatures=Array.from({length:H},()=>Array.from({length:k},()=>[]));
   for(let j=0;j<k;j++)seq[j].forEach((v,i)=>signatures[v][j].push(Math.floor(i*B/(r*H))));
   let map=new Map();for(let v=0;v<H;v++){let s=JSON.stringify(signatures[v]);if(!map.has(s))map.set(s,[]);map.get(s).push(v)}
   let heavy=[...map.values()].filter(a=>a.length>=H/(4*B**(k*r)));ok(heavy.reduce((a,b)=>a+b.length,0)>=3*H/4);let A=heavy[0];
   let D=heavy.find(a=>signatures[A[0]].every((s,j)=>s.every(x=>!signatures[a[0]][j].includes(x))));ok(!!D);counts.bins++;
   let a=new Set(A),d=new Set(D);for(let q of seq){let t=q.filter(v=>a.has(v)||d.has(v)).map(v=>a.has(v)?0:1);let c=t.slice(1).filter((v,i)=>v!==t[i]).length;ok(c<=2*r-1);counts.transitions++}
  }
 }
 function rank(m){let a=m.slice(),r=0;for(let c=0;c<8;c++){let i=a.findIndex((v,j)=>j>=r&&((v>>c)&1));if(i<0)continue;[a[i],a[r]]=[a[r],a[i]];for(let j=0;j<a.length;j++)if(j!==r&&((a[j]>>c)&1))a[j]^=a[r];r++}return r}
 // sum of rank-one separated terms, across Boolean truth tables
 for(let rep=0;rep<2000;rep++){let t=1+rnd(8),mat=Array(8).fill(0);for(let j=0;j<t;j++){let x=rnd(256),y=rnd(256);for(let i=0;i<8;i++)if((x>>i)&1)mat[i]^=y}ok(rank(mat)<=t);counts.rank++}
 for(let u=0;u<2;u++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){let z=u*(1-a);ok(Boolean((!u||a||z)&&(!z||b||c))===Boolean(!u||a||b||c));counts.guard++}
 for(let n=1;n<=12;n++)for(let f=0;f<2**n;f++){let prod=1,sum=0;for(let i=0;i<n;i++){let bit=(f>>i)&1;sum+=prod*bit;prod*=1-bit}ok(sum===1-prod);counts.telescope++}
 return counts;
}
console.log(JSON.stringify(check()));
