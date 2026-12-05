// M49-LFD finite controls. Not an asymptotic proof or native resource benchmark.
function runChecks(){
 const out={edgeSets:0,countProfiles:0,divisibilityControls:0,binomialBits:0,endpointChecks:0,noncommutingControl:0};
 function assert(v,m){if(!v)throw Error(m)}
 function beta(k,s){let z=0;for(let i=0;i<k;i++){let p=2**(i+1),r=s%p;z+=Math.min(r,p-r)}return z}
 function edge(k,c){let sum=0;for(let a=0;a<c.length;a++)for(let i=0;i<k;i++)if(!(a&(1<<i)))sum+=Math.abs(c[a]-c[a^(1<<i)]);return sum}
 for(let k=1;k<=4;k++){let M=2**k,min=Array(M+1).fill(Infinity);for(let mask=0;mask<2**M;mask++){let c=Array.from({length:M},(_,i)=>(mask>>i)&1),s=c.reduce((a,b)=>a+b,0),v=edge(k,c);min[s]=Math.min(min[s],v);out.edgeSets++}for(let s=0;s<=M;s++)assert(min[s]===beta(k,s),"edge profile")}
 for(let k=1;k<=3;k++){let M=2**k,c=Array(M).fill(0);for(let C=0;C<=9;C++){let min=Infinity;function rec(i,left){if(i===M-1){c[i]=left;let e=edge(k,c);assert(e>=beta(k,C%M),"coarea bound");min=Math.min(min,e);out.countProfiles++;return}for(let v=0;v<=left;v++){c[i]=v;rec(i+1,left-v)}}rec(0,C);assert(min===beta(k,C%M),"balanced optimum")}}
 function binom(n,k){if(k>n)return 0n;let x=1n;for(let i=1;i<=k;i++)x=x*BigInt(n-i+1)/BigInt(i);return x}
 for(let C=0;C<=128;C++)for(let j=0;j<8;j++){assert(Number(binom(C,2**j)%2n)===((C>>j)&1),"Lucas bit");out.binomialBits++}
 for(let n=1;n<=3;n++){let N=2**n,M=2*N;for(let mask=0;mask<2**N;mask++){let S=Array.from({length:N},(_,i)=>i).filter(i=>mask&(1<<i));for(let c=0;c<=N;c++){assert(((S.length+M-c)%M===0)===(S.length===c),"padding");out.divisibilityControls++}
 for(let k=1;k<=n;k++){let m=2**k;if(S.length%m)continue;for(let r=0;r<S.length;r++)for(let a=0;a<m;a++){let rr=r;for(let i=0;i<k;i++)if(a&(1<<i))rr^=1<<i;assert(rr<S.length&&(rr%m)===((r%m)^a),"label endpoint");out.endpointChecks++}}}}
 // color a in 0..3, layer b in 0..1. T0 toggles layer iff high bit of color is set, T1 does not.
 const T0=x=>{let a=x>>1,b=x&1;return ((a^1)<<1)|(b^((a>>1)&1))},T1=x=>x^4;
 for(let x=0;x<8;x++){assert(T0(T0(x))===x&&T1(T1(x))===x&&(T0(x)>>1)===((x>>1)^1)&&(T1(x)>>1)===((x>>1)^2)&&T0(T1(x))!==T1(T0(x)),"noncommuting");out.noncommutingControl++}
 return out;
}
console.log(JSON.stringify(runChecks(),null,2));
