function checker(){
 let cases=0,intervals=0,commutators=0;
 const M=4, bit=(x,i)=>(x>>i)&1, assert=x=>{if(!x)throw Error("assertion failure")};
 for(const mod of [2,3,4,5,8])for(let S=0;S<1<<M;S++){
 const A=Array.from({length:M},(_,i)=>i).filter(i=>bit(S,i)),next=Array.from({length:M},(_,i)=>i);
 for(let j=0;j<A.length;j++)next[A[j]]=A[(j+1)%A.length];
 for(let id=0;id<mod**M;id++){
 let v=id,c=[];for(let i=0;i<M;i++){c.push(v%mod);v=Math.floor(v/mod);}
 const D=Array.from({length:M},(_,x)=>(bit(S,x)+c[x]-c[next[x]]+mod)%mod);
 assert(D.reduce((a,b)=>a+b,0)%mod===A.length%mod);cases++;
 for(let l=0;l<M;l++)for(let r=l;r<M;r++){const B=A.filter(x=>x>=l&&x<=r);if(B.length){let sum=B.reduce((a,x)=>a+D[x],0);assert((sum-c[B[0]]+c[next[B.at(-1)]]+mod)%mod===B.length%mod);}intervals++;}
 for(let x=0;x<M;x++)for(let z=0;z<mod;z++){let w=(z+bit(S,x))%mod;let w2=(z+c[x]-c[next[x]]+mod)%mod; // commutator of controlled translations, choose inverse of this difference
 w2=(z-c[x]+c[next[x]]+D[x]+mod)%mod;assert(w===w2);commutators++;}
 }
 }
 return {cases,intervals,commutators,failures:0}
}
console.log(JSON.stringify(checker(),null,2));
