"use strict";
// Separate scalar checker and companion-CNF diagnostics; does not call gauss.
function verify(charts,results,corpus){
 let out={controls:0,chartChecks:0,cnf:[]};
 for(const a of results.controls){
   // In alternating coordinates Q=x^T I y, R=x^T P y.
   // Sum_{x,y}(-1)^{x^T M y}=2^(2m-rank M).
   // I and P rank m; I+P rank m-1 for a single cyclic permutation.
   let m=a.n/2,expected=a.bad?0n:((1n<<BigInt(2*m))-2n*(1n<<BigInt(m))+(1n<<BigInt(m+1)))/4n;
   if(String(expected)!==a.count||a.characterCalls!==4||String((1n<<BigInt(m))-1n)!==a.affineCoverFloor)throw Error("control replay");
   out.controls++
 }
 // Independent local rank by ordinary byte-matrix elimination.
 for(const t of charts){
   let sum=0,k=0,rowsChecked=0;
   for(let f of t.f){
     let d=f.v.length,mons=[0,...Array.from({length:d},(_,j)=>1<<j)];
     for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)mons.push((1<<i)|(1<<j));
     let A=f.rows.map(x=>mons.map(m=>Number((x&m)===m))),r=0;
     for(let j=0;j<mons.length;j++){
       let i=A.findIndex((a,i)=>i>=r&&a[j]);if(i<0)continue;
       [A[i],A[r]]=[A[r],A[i]];
       for(let h=r+1;h<A.length;h++)if(A[h][j])for(let l=j;l<mons.length;l++)A[h][l]^=A[r][l];
       r++
     }
     let nullity=mons.length-r;sum+=nullity;k+=Number(nullity>0);rowsChecked+=f.rows.length
   }
   let a=results.native.find(x=>x.id===t.id);if(a.localEquations!==sum||a.factorsWithEquations!==k)throw Error("native nullity");
   out.chartChecks++;out.cnf.push({id:t.id,localRowsChecked:rowsChecked,nullity:sum});
 }
 for(let a of out.cnf){
   let instance=corpus.instances.find(x=>x.id===a.id),clauses=instance.dimacs.trim().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1)),n=instance.nvars,nodes=0,scans=0,units=0;
   const A=clauses.map(c=>({allTrue:c.filter(l=>l>0).length,allFalse:c.filter(l=>l<0).length,positive:c.filter(l=>l>0),negative:c.filter(l=>l<0).map(l=>-l)}));
   // T/F exact rail provenance; signed squared truth on each clause's own extremal assignment.
   let extremal=0;
   for(let j=0;j<clauses.length;j++){
     let c=clauses[j],row=A[j],T=new Set(row.positive),F=new Set(row.negative);
     if(c.some(l=>T.has(Math.abs(l))&&F.has(Math.abs(l))))continue;
     for(let invert of [false,true]){
       let truth=c.map(l=>((l>0)===(invert?F.has(Math.abs(l)):T.has(Math.abs(l))))?(l>0?1:-1):0);
       if(truth.reduce((s,x)=>s+x*x,0)!==(invert?0:c.length))throw Error("rail");extremal++
     }
   }
   function solve(v){
     nodes++;if(nodes>100000)return null;
     for(;;){let change=false,all=true;
       for(let c of clauses){scans++;let u=0,last=0,sat=false;for(let l of c){let b=v[Math.abs(l)];if(b===0){u++;last=l}else if((b===1)===(l>0)){sat=true;break}}
         if(sat)continue;all=false;if(!u)return false;if(u===1){v[Math.abs(last)]=last>0?1:-1;units++;change=true}
       }if(all)return true;if(!change)break
     }
     let score=Array(n+1).fill(0);for(let c of clauses){scans++;if(c.some(l=>v[Math.abs(l)]&&((v[Math.abs(l)]===1)===(l>0))))continue;for(let l of c)if(!v[Math.abs(l)])score[Math.abs(l)]++}
     let x=1;for(let i=2;i<=n;i++)if(score[i]>score[x])x=i;if(!score[x])throw Error("branch");
     for(let b of [1,-1]){let w=v.slice();w[x]=b;let r=solve(w);if(r!==false)return r}return false
   }
   let r=solve(Array(n+1).fill(0));Object.assign(a,{n,clauses:clauses.length,extremalRowsChecked:extremal,allTrueSatisfied:A.filter(x=>x.allTrue).length,allFalseSatisfied:A.filter(x=>x.allFalse).length,companionStatus:r===null?"UNKNOWN":r?"SAT":"UNSAT",nodes,scans,units});
 }
 return out
}
if(typeof module!=="undefined"&&require.main===module){const fs=require("fs");console.log(JSON.stringify(verify(...process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,"utf8")))),null,2))}
