function escape(){
 let started=Date.now(), checks=0,words=0,mults=0;const assert=(b,s)=>{if(!b)throw Error(s)};
 let F=[];let q=5;for(let s=0;s<4;s++)for(let i=0;i<q;i++){let a=[i+1,q+(i+s)%q+1,2*q+(i+2*s)%q+1];F.push(s<2?a:a.map(x=>-x))}
 let U=[],h=1;
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 for(let x of [1,-1]){let y=++h;for(let p of [y,-y]){let a=++h,b=++h,c=++h;U.push(...S([x,p,p],a,b,c))}}
 assert(h===15&&U.length===20,"seed size");
 function hist(F,guard=[]){let A=Array(11).fill(0n),d=Array.from({length:15},()=>[0,0]),seen=new Set;for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"unique");seen.add(k);for(let l of c)d[Math.abs(l)-1][+(l<0)]++}assert(d.every(a=>a[0]===2&&a[1]===2),"balance");for(let x=0;x<32768;x++)if(guard.every(([i,b])=>((x>>i)&1)===b)){words++;let e=0;for(let c of F){let ok=false;for(let l of c){checks++;if(((x>>(Math.abs(l)-1))&1)^(l<0))ok=true}if(!ok)e++}A[e]++}return A}
 let A=hist(F),B=hist(U),AP=hist(F,[[0,0]]),BP=hist(U,[[0,0]]);
 assert(A[0]>0n&&B[0]===0n&&B[1]>0n,"paired truth");
 function mul(a,b){let c=[0n,0n,0n];for(let i=0;i<3;i++)for(let j=0;i+j<3;j++){c[i+j]+=a[i]*b[j];mults++}return c}
 let result=[];for(let c of [1,2,4,16,64,256,1024])for(let no of [false,true])for(let guarded of [false,true]){let X=[1n,0n,0n];for(let i=0;i<c;i++)X=mul(X,no&&i===c-1?(guarded&&i===0?BP:B):(guarded&&i===0?AP:A));let n=15*c,K=BigInt(n)**2n;
 assert((X[0]===0n)===no,"SAT/UNSAT");let formula=[];for(let i=0;i<c;i++)for(let clause of no&&i===c-1?U:F)formula.push(clause.map(l=>Math.sign(l)*(Math.abs(l)+15*i)));
 let N=8*(`p cnf ${n} ${formula.length}\n`+formula.map(c=>c.join(" ")+" 0\n").join("")).length;
 result.push({c,n,N,no,guarded,chartLogFloor:5*(c-(no?1:0)),countsBits:X.map(z=>z===0n?0:z.toString(2).length),cap:X.map(z=>(z<K?z:K).toString())})}
 return {blockA:A.map(String),blockB:B.map(String),blockAP:AP.map(String),blockBP:BP.map(String),checks,words,mults,elapsed_ms:Date.now()-started,result}
}
console.log(JSON.stringify(escape(),null,2));
