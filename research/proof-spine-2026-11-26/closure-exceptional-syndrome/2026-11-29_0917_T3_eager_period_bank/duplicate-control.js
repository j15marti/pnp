function check(){
 function closure(S,reverse=false){let B=[],checks=0,scans=0,steps=[];let p=x=>1n<<BigInt(x.toString(2).length-1);let red=x=>{for(let b of B)if(x&p(b))x^=b;return x};let ids=S.map((_,i)=>i);if(reverse)ids.reverse();
 while(true){let found=false;for(let i of ids){let A=new Set(S[i].map(red));let a=A.values().next().value;for(let x of A){let d=x^a;if(!d)continue;scans++;let ok=true;for(let y of A){checks++;if(!A.has(y^d)){ok=false;break}}if(ok){B.push(d);steps.push([i,d.toString(16)]);found=true;break}}if(found)break}if(!found)break}
 return {B,steps,red,checks,scans};}
 let rows=[];for(let m of [4,8,16,32,64,128]){let e=i=>1n<<BigInt(i),A=[];for(let i=m;i>=1;i--)A.push([0n,e(i),e(i-1)]);let S=[...A,...A,[0n,e(0)],[0n,e(m+1),e(m+2)]],f=closure(S),g=closure(S,true);
 if(f.B.length!==m+1||g.B.length!==m+1||f.B.some(g.red))throw Error("bank");
 let c=0,explicit=null;if(m<=16){let R=new Set([0n]);for(let a of A){let Q=new Set();for(let x of R)for(let y of a)Q.add(x^y);R=Q}explicit=R.size;if(explicit<2**m)throw Error("floor")}
 let Q=new Set([0n]);for(let a of S){let R=new Set();for(let x of Q)for(let y of a){c++;R.add(x^f.red(y))}Q=R}
 if(!Q.has(f.red(e(m+1)))||Q.has(f.red(e(m+1)^e(m+2))))throw Error("target");
 rows.push({m,explicitPrefix:explicit,lowerBound:"2^"+m,rank:f.B.length,initialPeriodicFactors:1,forwardChecks:f.checks,reverseChecks:g.checks,quotientJoinAttempts:c,finalStates:Q.size,SAT:true,UNSAT:true});}
 return rows;
}
console.log(JSON.stringify(check(),null,2));
