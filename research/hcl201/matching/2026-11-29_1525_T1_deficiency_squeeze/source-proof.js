function solve(F,n,cap=10000000){
 let scans=0,nodes=0,unit=0;function search(A){nodes++;let trace=[];for(;;){let changed=false,score=new Int32Array(n+1);for(let i=0;i<F.length;i++){let c=F[i],sat=false,U=[];for(let l of c){if(++scans>cap)throw Error("cap");let v=A[Math.abs(l)];if(v===0)U.push(l);else if(v===Math.sign(l)){sat=true;break}}if(sat)continue;if(!U.length)return {trace,conflict:i+1};if(U.length===1){let l=U[0];A[Math.abs(l)]=Math.sign(l);trace.push([i+1,l]);unit++;changed=true}else for(let l of U)score[Math.abs(l)]++}
 if(changed)continue;let v=0;for(let i=1;i<=n;i++)if(score[i]>score[v])v=i;if(!v)return {trace,sat:Array.from(A)};let B=A.slice();B[v]=1;let p=search(B);if(p.sat)return p;B=A.slice();B[v]=-1;let q=search(B);if(q.sat)return q;return {trace,branch:v,positive:p,negative:q};}}
 try{return {proof:search(new Int8Array(n+1)),scans,nodes,unit}}catch(e){if(e.message!=="cap")throw e;return {unknown:true,scans,nodes,unit}}
}

function replay(F,n,proof){let scans=0,nodes=0,units=0;function go(p,A){nodes++;for(let [id,l] of p.trace){let c=F[id-1],free=[];for(let t of c){scans++;let x=A[Math.abs(t)];if(x===Math.sign(t))throw Error("already satisfied");if(!x)free.push(t)}if(free.length!==1||free[0]!==l)throw Error("not unit");A[Math.abs(l)]=Math.sign(l);units++}
 if(p.conflict){for(let l of F[p.conflict-1]){scans++;if(A[Math.abs(l)]!==-Math.sign(l))throw Error("not conflict")}return}
 if(p.sat)throw Error("not UNSAT");let v=p.branch;if(A[v]||!v)throw Error("branch");let B=A.slice();B[v]=1;go(p.positive,B);B=A.slice();B[v]=-1;go(p.negative,B)}
 go(proof,new Int8Array(n+1));return {nodes,scans,units,valid:true}}
module.exports={solve,replay};
