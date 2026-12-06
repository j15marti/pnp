function checker(){
 let pairs=0,intervals=0,toggles=0,minima=0,anchorCases=0,portfolioCases=0;
 const bit=(x,i)=>(x>>i)&1, pop=x=>{let r=0;while(x){r++;x&=x-1}return r;};
 const assert=(b)=>{if(!b)throw Error("assertion failure")};
 function defects(S,C,M){const A=Array.from({length:M},(_,i)=>i).filter(i=>bit(S,i));let ds=0;for(let j=0;j<A.length;j++){const x=A[j],y=A[(j+1)%A.length];if(1^bit(C,x)^bit(C,y))ds|=1<<x;}return [ds,A];}
 for(let m=1;m<=3;m++){const M=1<<m,L=1<<M;
 for(let S=0;S<L;S++){let min=M+1;
 for(let C=0;C<L;C++){const [D,A]=defects(S,C,M);pairs++;assert((pop(D)&1)===(A.length&1));min=Math.min(min,pop(D));
 for(let l=0;l<M;l++)for(let r=l;r<M;r++){const a=A.filter(x=>x>=l&&x<=r);if(a.length){const next=A[(A.indexOf(a.at(-1))+1)%A.length];let q=bit(C,a[0])^bit(C,next);for(const x of a)q^=bit(D,x);assert(q===(a.length&1));}intervals++;}
 for(let j=0;j<M;j++){assert(Math.abs(pop(defects(S^(1<<j),C,M)[0])-pop(D))===1);toggles++;}
 }assert(min===(pop(S)&1));minima++;}
 }
 for(let k=1;k<=8;k++){let L=1<<k;for(let C=0;C<L;C++)for(let Y=0;Y<L;Y++){let S=0,colors=0,pred=0;for(let i=0;i<k;i++){S|=1<<(2*i);if(bit(Y,i))S|=1<<(2*i+1);if(bit(C,i))colors|=1<<(2*i);if(!bit(C,i))colors|=1<<(2*i+1);if(bit(C,i)^bit(C,(i+1)%k))pred|=1<<i;}
 const [D]=defects(S,colors,2*k);assert(pop(D)===pop((Y^(L-1))^pred));anchorCases++;}}
 let seed=49;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let K of [1,2,4,8])for(let it=0;it<300;it++){let M=16,B=M/K,cs=Array.from({length:K},()=>rand()&65535),S=0;for(let j=0;j<K;j++){let a=[];for(let i=j*B;i<(j+1)*B;i++)a.push(i);let z=a.filter(i=>!bit(cs[j],i)),o=a.filter(i=>bit(cs[j],i));for(const i of (z.length>=o.length?z:o))S|=1<<i;}
 for(const c of cs){assert(pop(defects(S,c,M)[0])>=Math.ceil(B/2)-1);portfolioCases++;}
 }
 return {pairs,intervals,toggles,minima,anchorCases,portfolioCases,failures:0};
}
console.log(JSON.stringify(checker(),null,2));
