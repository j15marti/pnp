// Small finite identity checker, not the asymptotic algorithm.
let seed=123456789; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}; const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
let comparisons=0,hashChecks=0,extractChecks=0;
for(let t=0;t<80;t++){
 const n=2+rand(3),g=1+rand(5), gates=Array.from({length:g},(_,i)=>[rand(1<<(n+i+1)),rand(1<<(n+i+1))]),out=rand(1<<(n+g+1));
 const f=x=>{let y=(x<<1)|1; for(let i=0;i<g;i++)y|=(parity(y&gates[i][0])&parity(y&gates[i][1]))<<(n+i+1);return parity(y&out)};
 const W=Array.from({length:1<<n},(_,a)=>{let s=0;for(let x=0;x<1<<n;x++)s+=1-2*(f(x)^parity(a&x));return s*2**(g-n)});
 const F=Array(1<<n).fill(0);
 function rec(i,mask,weight){if(i<0){F[mask>>1]+=weight*(1-2*(mask&1));return}
 let bit=1<<(n+i+1);if(!(mask&bit)){rec(i-1,mask,2*weight);return}
 mask^=bit;for(let a=0;a<2;a++)for(let b=0;b<2;b++)rec(i-1,mask^(a?gates[i][0]:0)^(b?gates[i][1]:0),weight*(1-2*(a&b)))}
 rec(g-1,out,1);
 for(let a=0;a<F.length;a++){if(W[a]!==F[a])throw Error("Walsh");comparisons++}
 for(let j=0;j<15;j++){let k=1+rand(n+1),rows=Array.from({length:k},()=>rand(1<<n)),rhs=rand(1<<k),r=1+rand(g+2),mod=2**r;let ok=a=>rows.every((row,i)=>parity(row&a)===((rhs>>i)&1));
 let sum=W.reduce((s,w,a)=>s+(ok(a)?w:0),0),agg=0;
 for(let J=0;J<1<<g;J++){let c=0;for(let v=J;v;v&=v-1)c++;if(c>=r)continue;
 for(let u=0;u<1<<(2*g);u++){let E=out,q=0,valid=true;for(let i=0;i<g;i++){let a=(u>>(2*i))&1,b=(u>>(2*i+1))&1;if((J>>i&1)&&(a||b)){valid=false;break}if(a)E^=gates[i][0];if(b)E^=gates[i][1];q^=a&b}if(!valid)continue;
 for(let i=0;i<g;i++)if(((E>>(n+i+1))&1)===(J>>i&1)){valid=false;break}
 if(valid&&ok((E>>1)&((1<<n)-1)))agg+=2**c*(1-2*(q^(E&1)));
 }}
 if((sum-agg)%mod)throw Error("aggregate");hashChecks++;
 if(sum%mod){let candidates=Array.from({length:1<<n},(_,a)=>a).filter(ok);for(let i=0;i<n;i++){let left=candidates.filter(a=>!(a>>i&1));let ls=left.reduce((s,a)=>s+W[a],0);candidates=ls%mod?left:candidates.filter(a=>a>>i&1)}if(candidates.length!==1||W[candidates[0]]%mod===0)throw Error("extract");extractChecks++}
 }
}
console.log({comparisons,hashChecks,extractChecks});
