// Independently implemented finite local tests; not a general complexity proof.
function check(){
 const A=[[1,2,0,1],[-1,0,2,1],[-1,1,2,0],[-1,3,4,5],[1,4,3,5],[1,5,3,4],[1,4,2,5],[1,5,2,4],[-1,0,3,1],[-1,1,3,0]];
 const ok=(F,w)=>F.every(([d,a,b,c])=>d*(w[a]-w[b])>0||d*(w[a]-w[c])>0);
 function* tuples(x,k,p=[]){if(!k){yield p;return;}for(let i=1;i<=x;i++)yield*tuples(x,k-1,[...p,i]);}
 const assert=(v)=>{if(!v)throw Error("failed");};
 let anchor=0,ac={},local=0,localcontexts=0,rails=0,projection=0,q4=0;
 for(let x=2;x<=4;x++){let vs=[];for(const w of tuples(x,6)){anchor++;if(ok(A,w))vs.push(w);}ac[x]=vs.length;assert(x===2?vs.length===0:x===3?vs.length===1&&String(vs[0])==="1,1,2,2,3,3":vs.some(w=>String(w)==="1,1,2,2,4,4"));}
 // Separate literal-truth rails for A,B,C. In A use its complement; B,C use their own true-high rails.
 const F=[...A,[1,2,6,7],[-1,3,6,7],[1,2,8,9],[-1,3,8,9],[1,2,10,11],[-1,3,10,11],[1,12,0,2],[-1,3,12,7],[1,4,12,7],[-1,13,4,3],[1,2,13,8],[-1,0,13,8],[-1,14,4,3],[1,2,14,10],[-1,0,14,10],[1,12,13,14]];
 for(let x=3;x<=5;x++)for(let v=0;v<8;v++){let t=[0,1,2].map(i=>!!(v&(1<<i))),p=[1,1,2,2,x,x];for(let b of t)p.push(b?x:1,b?1:x);let yes=false;for(const z of tuples(x,3)){local++;yes=ok(F,[...p,...z])||yes;}assert(yes===(x>=4||v!==0));localcontexts++;
 let w=[...p,x>=4?3:t[0]?3:2,t[1]?1:2,t[2]?1:2];if(x===3){for(let i=0;i<F.length-1;i++){assert(ok([F[i]],w));projection++;}assert(ok([F[F.length-1]],w)===(v!==0));projection++;}
 else {assert(ok(F,w));q4++;}
 }
 for(let x=3;x<=5;x++)for(let q=1;q<=x;q++){const R=[...A,[1,2,6,7],[-1,3,6,7],[1,2,8,6],[-1,0,8,6]];let z=[];for(const p of tuples(x,2)){rails++;if(ok(R,[1,1,2,2,x,x,...p,q]))z.push(p);}assert(x===3?z.length===1&&String(z[0])===(q===1?"3,1":"1,3"):z.some(p=>String(p)===(q===1?`${x},1`:`1,${x}`)));}
 return {anchorAssignments:anchor,anchorModels:ac,localAssignments:local,localContexts:localcontexts,railAssignments:rails,canonicalClauseChecks:projection,largerDomainWitnesses:q4};
}
console.log(JSON.stringify(check()));
