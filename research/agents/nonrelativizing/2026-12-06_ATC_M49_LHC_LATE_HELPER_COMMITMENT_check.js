// ATC-M49-LHC finite checks; run with node
function check(){
let checks=0, cases=0, good=0; const ck=(x)=>{checks++;if(!x)throw Error("check "+checks)};const wt=x=>{let k=0;while(x){x&=x-1;k++}return k};const rows=(z,n,k)=>Array.from({length:k},(_,i)=>(z>>i)&((1<<n)-1));const syn=(r,x)=>r.reduce((v,a,i)=>v|((wt(a&x)%2)<<i),0);const V=(n,q)=>{let v=1,c=1;for(let i=1;i<=Math.min(q,n);i++){c=c*(n-i+1)/i;v+=c}return v};const mix=x=>{x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0};
for(let n=1;n<=6;n++)for(let k=1;k<=Math.min(n,4);k++)for(let b=1;b<(1<<k);b++){let cnt=Array(1<<n).fill(0);for(let z=0;z<(1<<(n+k-1));z++){let a=rows(z,n,k).reduce((v,r,i)=>v^((b>>i&1)?r:0),0);cnt[a]++}for(let c of cnt)ck(c===(1<<(k-1)))}
for(let n=3;n<=6;n++)for(let k=1;k<=Math.min(n-1,3);k++)for(let s=0;s<=1;s++)for(let Q=0;Q<=1;Q++)for(let z=0;z<(1<<(n+k-1));z++){let r=rows(z,n,k), outside=(1<<n)-(1<<s);if(r.some(a=>a===0))continue;let isGood=true;for(let b=1;b<(1<<k);b++){let a=r.reduce((v,u,i)=>v^((b>>i&1)?u:0),0);if(wt(a&outside)<=Q)isGood=false}if(!isGood)continue;good++;for(let p=0;p<(1<<s);p++)for(let mask=0;mask<(1<<n);mask++){if(wt(mask)>Q)continue;let counts=new Map();for(let x=p;x<(1<<n);x+=1<<s){let key=x&mask;let arr=counts.get(key)||Array(1<<k).fill(0);arr[syn(r,x)]++;counts.set(key,arr)}for(let arr of counts.values())for(let c of arr)ck(c===arr[0]);}}
for(let n=4;n<=8;n++)for(let k=2;k<=3;k++)for(let s=0;s<=1;s++)for(let q=0;q<=1;q++)for(let h=0;h<=1;h++)for(let trial=0;trial<2;trial++){
 let K=1<<k,M=1<<h,N=1<<n,Z=1<<(n+k-1),tot=N*Z;
 let subset=Array.from({length:M},()=>Array(K).fill(0)),exp=Array(M).fill(0),actual=0,actualExp=0;
 for(let z=0;z<Z;z++){let r=rows(z,n,k);for(let x=0;x<N;x++){let p=mix(x+12345*trial)&((1<<s)-1),y=syn(r,x),max=0;
 for(let m=0;m<M;m++){let guess=0;for(let i=0;i<k;i++){let v=mix(1+z*173+p*2347+m*883+i*79+trial*193);let a=q?(x>>(v%n)&1):0;guess|=((mix(v+a*293)&1)<<i)}let match=(~(guess^y))&(K-1);let c=wt(match);max=Math.max(max,c);exp[m]+=2**c;for(let b=1;b<K;b++)if((match&b)===b)subset[m][b]++}actual+=max;actualExp+=2**max;
 }} 
 for(let m=0;m<M;m++){for(let b=1;b<K;b++){let t=wt(b),eps=Math.sqrt(2**(s-n)*V(n,t*q));ck(subset[m][b]/tot<=2**(-t)+(1-2**(-t))*eps+1e-10)}
 let e=Math.sqrt(2**(s-n)*V(n,k*q));ck(exp[m]/tot<=1.5**k+e*(2**k-1)+1e-10)}
 let e=Math.sqrt(2**(s-n)*V(n,k*q));let bound=M*(1.5**k+e*(2**k-1));ck(actualExp/tot<=bound+1e-10);ck(2**(actual/tot)<=bound+1e-10);cases++;
}
return {checks,cases,goodAffineSeeds:good};
}
console.log(check());
