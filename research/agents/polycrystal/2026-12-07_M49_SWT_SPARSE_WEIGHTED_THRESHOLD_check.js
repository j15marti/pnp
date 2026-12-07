// M49-SWT standalone Node.js checker
function checker(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 let fibers=0,closureTests=0,constructChecks=0,frameChecks=0,weightedChecks=0,sparseChecks=0;
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const maxFiber=[];
 for(let n=1;n<=4;n++){
   const N=1<<n,full=(1<<N)-1;
   const cols=Array.from({length:n},(_,j)=>{let a=0;for(let x=0;x<N;x++)if((x>>j)&1)a|=1<<x;return a});
   let best=0;
   for(let S=1;S<=full;S++){
     fibers++;
     const A=[0,S,...cols.flatMap(c=>[c&S,(~c)&S])],B=new Set(A);
     let ok=true;
     for(const a of A)for(const b of A){closureTests++;if(!B.has(a&b))ok=false}
     if(ok){const k=pop(S);assert(B.size===2**k,"closed algebra not full");best=Math.max(best,k)}
   }
   assert(best===Math.floor(Math.log2(2*n+2)),"max fiber");maxFiber.push([n,best]);
 }
 let seed=123456789;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(const n of [1,2,3,4,5,7,8,15,31,63,100,127,1000]){
   const K=Math.floor(Math.log2(2*n+2)),d=Math.floor(Math.log2(K)),k=2**d;
   const m=2**(k-1)-1;
   assert(m<=n,"columns");
   const rows=Array(k).fill(0n);
   for(let j=0;j<m;j++)for(let i=1;i<k;i++)if(((j+1)>>(i-1))&1)rows[i]|=1n<<BigInt(j);
   const L=x=>{let label=0;for(let i=1;i<k;i++)if((x>>BigInt(2**(i-1)-1))&1n)label^=i;return label};
   for(let i=0;i<k;i++)assert(L(rows[i])===i,"quotient");
   for(let r=0;r<20;r++){
     let x=0n;for(let j=0;j<n;j++)if((rand()>>>29)&1)x|=1n<<BigInt(j);
     const i=L(x),c=x^rows[i];assert(L(c)===0,"kernel");
     for(let a=0;a<2**k;a++){
       const sign=a&1,mask=(a>>1)^(sign?m:0);
       const out=mask===0?sign:Number(((x^c)>>BigInt(mask-1))&1n)^sign;
       assert(out===((a>>i)&1),"universal one-probe decode");constructChecks++;
     }
   }
 }
 const U=(a,b,c)=>a>b||a>c,V=(a,b,c)=>a<b||a<c;
 // Frame: two original variables, four anchors; exhaust all assignments at h=1..4.
 for(let h=1;h<=4;h++){
   for(let code=0;code<h**6;code++){
     let v=[],z=code;for(let i=0;i<6;i++){v.push(z%h+1);z=Math.floor(z/h)}
     const [x,y,l,l2,u,u2]=v;
     const ok=[x,y].every(a=>U(u,a,u2)&&U(u2,a,u)&&V(l,a,l2)&&V(l2,a,l));
     const expected=[x,y].every(a=>Math.max(l,l2)<a&&a<Math.min(u,u2));
     assert(ok===expected,"frame");frameChecks++;
   }
 }
 // Compare 8 port clauses to all cross-block clauses on random valid framed intervals.
 for(let r=0;r<10000;r++){
   const blocks=Array.from({length:3},()=>{let a=1+rand()%8,b=a+2+rand()%5;
     return [a,a+rand()%2,a+1,a+1+rand()%(b-a-1),b-1,b]});
   // first pair must lie below all internal; normalize by generating fresh explicit valid frame.
   for(let i=0;i<3;i++){let a=blocks[i][0],b=blocks[i][5];blocks[i]=[a,a,a+1,b-1,b,b]}
   const [A,B,C]=blocks;
   for(const pred of [U,V]){
     const all=A.every(a=>B.every(b=>C.every(c=>pred(a,b,c))));
     const lo=pred===U?[0,1]:[4,5],hi=pred===U?[4,5]:[0,1];
     const sparse=lo.every(i=>hi.every(j=>hi.every(k=>pred(A[i],B[j],C[k]))));
     assert(all===sparse,"sparse port equivalence");sparseChecks++;
   }
 }
 // All subsets of the six possible directed native clauses on three vertices,
 // with weights 1..3: compare acyclic-selection weighted path optimum to interval placements.
 const clauses=[];
 for(let i=0;i<3;i++){const [j,k]=[0,1,2].filter(x=>x!==i);clauses.push([i,j,k,1],[i,j,k,-1])}
 for(let mask=0;mask<64;mask++){
   const cs=clauses.filter((_,i)=>(mask>>i)&1);
   for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++){
     const w=[a,b,c];let best=Infinity;
     for(let choice=0;choice<2**cs.length;choice++){
       const E=cs.map(([i,j,k,dir],l)=>{let v=(choice>>l)&1?k:j;return dir===1?[v,i]:[i,v]});
       let d=w.slice(),changed=false;
       for(let t=0;t<3;t++){changed=false;for(const [u,v] of E)if(d[v]<d[u]+w[v]){d[v]=d[u]+w[v];changed=true}}
       if(!changed)best=Math.min(best,Math.max(...d));
     }
     let opt=Infinity;const H=a+b+c;
     for(let x=1;x<=H-a+1;x++)for(let y=1;y<=H-b+1;y++)for(let z=1;z<=H-c+1;z++){
       const l=[x,y,z],r=l.map((u,i)=>u+w[i]-1);
       if(cs.every(([i,j,k,dir])=>dir===1?(l[i]>r[j]||l[i]>r[k]):(r[i]<l[j]||r[i]<l[k])))opt=Math.min(opt,Math.max(...r));
     }
     assert(best===opt,"weighted interval optimum");weightedChecks++;
   }
 }
 return {fibers,closureTests,maxFiber,constructChecks,frameChecks,weightedChecks,sparseChecks};
}
console.log(JSON.stringify(checker(),null,2));
