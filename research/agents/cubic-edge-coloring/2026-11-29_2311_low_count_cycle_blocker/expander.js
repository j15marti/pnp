console.log(JSON.stringify((function experiment(){
 let seed=0x7a1b3c5d,steps=0,bareissUpdates=0,checks=0,attempts=0;
 function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function assert(b){if(!b)throw Error("check failed")}
 function graph(n){for(let a=0;a<10000;a++){attempts++;let x=perm(n),y=perm(n),D=x.map((u,i)=>[u,y[i]]);if(D.some((v,i)=>v[0]===i||v[1]===i||v[0]===v[1]||v.some(j=>D[j].includes(i))))continue;return D}throw Error("no graph")}
 function spectral(D){let n=D.length,A=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j of D[i])A[i][j]=A[j][i]=1;
 let M=(i,j)=>39*(i===j)-10*A[i][j],B=Array.from({length:n-1},(_,i)=>Array.from({length:n-1},(_,j)=>BigInt(M(i,j)-M(i,n-1)-M(n-1,j)+M(n-1,n-1))));
 let prev=1n;
 for(let k=0;k<n-1;k++){let p=B[k][k];if(p<=0n)return false;for(let i=k+1;i<n-1;i++)for(let j=k+1;j<n-1;j++){let v=B[i][j]*p-B[i][k]*B[k][j];assert(v%prev===0n);B[i][j]=v/prev;bareissUpdates++}prev=p}
 return true}
 function shortest(D,used){let n=D.length,best=null;
 for(let s=0;s<n;s++){if(used.has(s))continue;let q=[s],prev=Array(n).fill(-1);prev[s]=s;
 for(let k=0;k<q.length;k++){let u=q[k];for(let v of D[u]){steps++;if(v===s){let p=[u];while(p[p.length-1]!==s)p.push(prev[p[p.length-1]]);p.reverse();if(!best||p.length<best.length)best=p;}else if(!used.has(v)&&prev[v]<0){prev[v]=u;q.push(v)}}}}
 return best}
 let rows=[];
 for(let n of [12,24,48,96,192,384]){let D=graph(n),cert=n<=96?spectral(D):null,used=new Set(),cycles=[];
 while(true){let c=shortest(D,used);if(!c||used.size+c.length>2*n/3)break;cycles.push(c);c.forEach(x=>used.add(x))}
 let outside=Array.from({length:n},(_,i)=>i).filter(x=>!used.has(x)),protect=outside.slice(0,n/3),pSet=new Set(protect),rest=Array.from({length:n},(_,i)=>i).filter(x=>!pSet.has(x));
 let P=protect.map((u,i)=>[u,rest[2*i],rest[2*i+1]]),F=[...D.map((v,i)=>[-(i+1),v[0]+1,v[1]+1]),...P.map(t=>t.map(x=>-x-1))];
 let pos=Array(n).fill(0),neg=pos.slice();for(let C of F){assert(new Set(C.map(Math.abs)).size===3);for(let l of C)(l>0?pos:neg)[Math.abs(l)-1]++}assert(pos.every(x=>x===2)&&neg.every(x=>x===2));
 assert(cycles.every(c=>c.every((u,i)=>D[u].includes(c[(i+1)%c.length]))));assert(P.every(t=>t.some(x=>!used.has(x))));
 let samples=cycles.length<=12?2**cycles.length:512;for(let b=0;b<samples;b++){let a=Array(n).fill(0);for(let j=0;j<cycles.length;j++){let on=cycles.length<=12?((b>>j)&1):rnd(2);if(on)for(let u of cycles[j])a[u]=1}for(let C of F){assert(C.some(l=>a[Math.abs(l)-1]===Number(l>0)));checks+=3}}
 rows.push({n,lambda2Below3_9:cert,cycles:cycles.length,used:used.size,maxCycle:Math.max(0,...cycles.map(c=>c.length)),sampled:samples})
 }
 return {rows,attempts,steps,bareissUpdates,checks}
})(),null,2));
