function verify(){
 let counts={scope_orientation:0,rank:0,phase:0,mse:0,baseline_bypass:0};
 function ok(v){if(!v)throw Error("assertion failed");}
 let seed=48921;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function pop(x){let r=0;while(x){x&=x-1;r++}return r}
 function rank(A,p){let a=A.map(r=>r.map(x=>((x%p)+p)%p)),r=0;for(let j=0;j<a[0].length&&r<a.length;j++){let k=r;while(k<a.length&&!a[k][j])k++;if(k===a.length)continue;[a[k],a[r]]=[a[r],a[k]];let z=1;while(z*a[r][j]%p!==1)z++;for(let k=r+1;k<a.length;k++){let f=a[k][j]*z%p;if(f)for(let l=j;l<a[0].length;l++)a[k][l]=(a[k][l]-f*a[r][l]+p*p)%p;}r++;}return r}
 for(let n of [5,7,9]){
  let edges=[],id=new Map();for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){id.set(i+","+j,edges.length);edges.push([i,j])}
  let edge=(i,j)=>id.get(Math.min(i,j)+","+Math.max(i,j));
  let owned=Array.from({length:n},(_,i)=>Array.from({length:(n-1)/2},(_,j)=>edge(i,(i+j+1)%n)));
  let d=edges.length, rounds=n===5?1<<d:500;
  for(let trial=0;trial<rounds;trial++){
   let S=Array.from({length:d},(_,j)=>n===5?((trial>>j)&1):rng(7)<3?1:0),size=S.reduce((a,b)=>a+b,0);
   if(size<d/3||size>2*d/3)continue;
   let pairs=owned.map(a=>{let i=rng(a.length),j=rng(a.length-1);if(j>=i)j++;return[a[i],a[j]]});
   let masks=n===5?1<<n:8;
   for(let k=0;k<masks;k++){
    let o=n===5?k:rng(1<<n),L=[],R=[];
    for(let i=0;i<n;i++){L.push(pairs[i][(o>>i)&1]);R.push(pairs[i][1-((o>>i)&1)])}
    ok(new Set([...L,...R]).size===2*n);
    let a=L.reduce((z,e)=>z+S[e],0),b=R.reduce((z,e)=>z+S[e],0);
    ok(Math.min(a,b)+Math.min(n-a,n-b)===n-Math.abs(a-b));counts.scope_orientation++;
    if(n<=7&&counts.rank<220&&rng(13)===0){
      let match=[];
      for(let col of [0,1]){let l=L.map((e,i)=>S[e]===col?i:-1).filter(i=>i>=0),r=R.map((e,i)=>S[e]===col?i:-1).filter(i=>i>=0);for(let t=0;t<Math.min(l.length,r.length);t++)match.push([l[t],r[t]])}
      let M=1<<n,A=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>match.every(([i,j])=>((x>>i)&1)===((y>>j)&1))?1:0));
      ok(rank(A,3)===(1<<(n-Math.abs(a-b))));counts.rank++;
    }
   }
  }
 }
 for(let n=1;n<=6;n++){
  let M=1<<n,H=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>pop(x&y)%2?-1:1));
  ok(rank(H,3)===M);counts.phase++;
  for(let t=0;t<60;t++){
   let R=rng(M),s=rng(n+1),c=rng(n-s+1),r=1<<(s+c),D=Array.from({length:M},()=>Array(M).fill(0));
   for(let k=0;k<R;k++){let a=Array.from({length:M},()=>rng(3)-1),b=Array.from({length:M},()=>rng(3)-1);for(let x=0;x<M;x++)for(let y=0;y<M;y++)D[x][y]+=a[x]*b[y]}
   let outputs=Array.from({length:r},()=>Array.from({length:M},()=>rng(3)-1));
   let E=Array.from({length:M},(_,x)=>outputs[x%r]);let loss=0;for(let x=0;x<M;x++)for(let y=0;y<M;y++)loss+=(H[x][y]-D[x][y]-E[x][y])**2;
   ok(loss>=M*Math.max(0,M-R-r));counts.mse++;
  }
  let A=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>x+M*y));
  ok(rank(A,3)<=2);for(let x=0;x<M;x++)for(let y=0;y<M;y++){let v=A[x][y];ok((pop((v%M)&Math.floor(v/M))%2?-1:1)===H[x][y]);counts.baseline_bypass++}
 }
 return counts;
}
console.log(JSON.stringify(verify()));
