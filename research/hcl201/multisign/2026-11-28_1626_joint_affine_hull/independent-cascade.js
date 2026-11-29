function independentCascade(chart,ports,admission){
 const n=ports.length,B=chart.map(([m,R])=>({scope:Array.from({length:n},(_,i)=>i).filter(i=>BigInt("0x"+m)&(1n<<BigInt(i))),rows:R.map(z=>Array.from({length:n},(_,i)=>Number((BigInt("0x"+z)>>BigInt(i))&1n)))}));let work=0;
 if(admission){let [u,v,w]=admission,i=ports.indexOf(u),j=ports.indexOf(v);if(i<0||j<0)throw Error("map");let hit=false;for(const f of B)if(f.scope.includes(i)&&f.scope.includes(j)){hit=true;f.rows=f.rows.filter(x=>x[i]+2*x[j]!==w)}if(!hit){const rows=[];for(let k=0;k<4;k++)if(k!==w){let x=Array(n).fill(0);x[i]=k&1;x[j]=k>>1;rows.push(x)}B.push({scope:[i,j],rows})}}
 // independent ordered compatibility sweep, no hashing
 for(;;){let changed=false;for(const a of B)for(const b of B){if(a===b)continue;const C=a.scope.filter(x=>b.scope.includes(x));if(!C.length)continue;let R=a.rows.filter(x=>b.rows.some(y=>C.every(i=>{work++;return x[i]===y[i]})));if(!R.length)return {status:"UNSAT-semijoin",work};if(R.length<a.rows.length){a.rows=R;changed=true}}if(!changed)break}
 function rref(rows,cols){let A=rows.map(x=>[...x]),i=0,piv=[];for(const j of cols){let k=A.findIndex((x,k)=>k>=i&&x[j]);if(k<0)continue;[A[i],A[k]]=[A[k],A[i]];for(let t=0;t<A.length;t++)if(t!==i&&A[t][j]){for(let l=0;l<A[t].length;l++){work++;A[t][l]^=A[i][l]}}piv.push(j);i++}return {A,rank:i,piv}}
 const trace=[],all=Array.from({length:n},(_,i)=>i);
 for(;;){
  let eq=[];for(const q of B){const k=q.scope.length,base=q.rows[0],D=q.rows.slice(1).map(x=>q.scope.map(j=>x[j]^base[j])),rr=rref(D,Array.from({length:k},(_,i)=>i));for(let j=0;j<k;j++){if(rr.piv.includes(j))continue;let v=Array(k).fill(0);v[j]=1;rr.piv.forEach((p,i)=>v[p]=rr.A[i][j]);let a=Array(n+1).fill(0);q.scope.forEach((p,i)=>a[p]=v[i]);a[n]=q.scope.reduce((s,p,i)=>s^(v[i]&base[p]),0);eq.push(a)}}
  const R=rref(eq,all);if(R.A.some(x=>x[n]&&x.slice(0,n).every(v=>!v)))return {status:"UNSAT-affine",trace,work};
  let changed=false;
  for(const q of B){let out=all.filter(i=>!q.scope.includes(i)),J=rref(R.A.slice(0,R.rank),out).A.filter(x=>out.every(i=>!x[i]));let rows=q.rows.filter(x=>J.every(a=>{let z=0;for(const j of q.scope){work++;z^=a[j]&x[j]}return z===a[n]}));if(!rows.length)return {status:"UNSAT-fiber",trace,work};if(rows.length<q.rows.length){changed=true;q.rows=rows}}
  trace.push({rank:R.rank,remaining:n-R.rank,rows:B.reduce((s,q)=>s+q.rows.length,0)});if(!changed)return {status:"LIVE",trace,work}
 }
}
module.exports={independentCascade};
