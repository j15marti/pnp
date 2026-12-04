// Run: node research/agents/nonrelativizing/2026-12-04_1833Z_ABI_AFFINE_ADDRESS_AUDIT_check.js
function checker(){
 let seed=0xdec0418; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}, assert=(p)=>{if(!p)throw Error("mismatch")};
 const lit=(a,l)=>((a>>Math.abs(l)-1)&1)^(l<0?1:0);
 function accept(a,d){for(let j=0;j<d;j+=3)if(((a>>j)&7)===0)return false;return true}
 let cases=0,records=0,invalid=0;
 for(let rep=0;rep<120;rep++){
   let m=1+rand(3),d=3*m,n=1+rand(Math.min(5,d)), F=Array.from({length:d},()=> (1+rand(n))*(rand(2)?1:-1));
   let sat=false;for(let a=0;a<1<<n;a++)sat ||= F.every((_,j)=>j%3!==0||lit(a,F[j])||lit(a,F[j+1])||lit(a,F[j+2]));
   let bad=0,B=4*(1<<d),mask=(1<<d)-1;
   const line=i=>{let tag=i>>d;return tag===0?[accept(i&mask,d)?2:1]:tag===1?[-1]:[]};
   for(let i=0;i<B;i++){
     let tag=i>>d,cl=line(i),ok;
     if(tag<2)ok=cl.length===1&&[1,2,-1].includes(cl[0]);
     else {let a=i&mask,p=F.reduce((v,l,j)=>v|(lit(a,l)<<j),0),q=1<<d;let left=line(p),right=line(q);ok=p<i&&q<i&&left.includes(1)&&right.includes(-1)&&cl.length===0}
     records++;if(!ok)bad++;
   }
   assert((bad>0)===!!sat);invalid+=bad;cases++;
 }
 function basisAdd(b,v){while(v){let k=31-Math.clz32(v);if(b[k])v^=b[k];else{b[k]=v;return}}}
 function dot(a,b){let t=a&b,z=0;while(t){z^=1;t&=t-1}return z}
 function mul(v,M){let u=0;for(let j=0;j<M.length;j++)if(v>>j&1)u^=M[j];return u}
 let spanCases=0,assignmentTests=0,maxF=0;
 for(let rep=0;rep<1200;rep++){
   let n=1+rand(6),d=1+rand(12),W=1+rand(5),lim=1<<W;
   let seq=Array.from({length:d},()=>rand(n)),neg=seq.map(()=>rand(2)),M=seq.map(()=>Array.from({length:2},()=>Array.from({length:W},()=>rand(lim))));
   let a=rand(lim),b=rand(lim),exists=false;
   for(let x=0;x<1<<n;x++){let v=a;for(let j=0;j<d;j++)v=mul(v,M[j][((x>>seq[j])&1)^neg[j]]);exists ||= !!dot(v,b);assignmentTests++}
   let first=Array(n).fill(d),last=Array(n).fill(-1);seq.forEach((v,i)=>{first[v]=Math.min(first[v],i);last[v]=i});
   let states=new Map([[0,Array(W).fill(0)]]);basisAdd(states.get(0),a);
   for(let j=0;j<d;j++){
     let v=seq[j],next=new Map();
     for(let [key,bas] of states)for(let bit of first[v]===j?[0,1]:[(key>>v)&1]){
       let k=(key&~(1<<v))|(bit<<v);if(last[v]===j)k&=~(1<<v);
       if(!next.has(k))next.set(k,Array(W).fill(0));for(let row of bas)basisAdd(next.get(k),mul(row,M[j][bit^neg[j]]))
     }
     states=next;maxF=Math.max(maxF,first.filter((f,v)=>f<=j&&last[v]>j).length)
   }
   assert(states.size===1);assert(exists===states.get(0).some(v=>dot(v,b)));spanCases++;
 }
 let ranks=[];for(let n=1;n<=7;n++){let D=1<<n;let b=Array(D).fill(0n);for(let a=0;a<D;a++){let v=1n<<BigInt(a);for(let i=D-1;i>=0;i--)if((v>>BigInt(i))&1n){if(b[i])v^=b[i];else{b[i]=v;break}}}let rank=b.filter(v=>v!==0n).length;assert(rank===D);ranks.push(rank)}
 return {cases,records,invalid,spanCases,assignmentTests,maxF,ranks,discrepancies:0}
}
console.log(JSON.stringify(checker()));
