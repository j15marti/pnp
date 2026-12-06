// Finite checks only, not proof of asymptotic claims.
const check = ()=>{
let count=0;const pc=x=>{let r=0;while(x){r+=x&1;x>>>=1}return r};const H=x=>-x*Math.log2(x)-(1-x)*Math.log2(1-x);
const deg=(f,n)=>{let d=0;for(let a=0;a<(1<<n);a++){let z=0;for(let m=0;m<(1<<n);m++)z+=((f>>m)&1)*(pc(a&m)%2?-1:1);if(z)d=Math.max(d,pc(a))}return d};
let ds=Array.from({length:256},(_,f)=>deg(f,3));
for(let f=0;f<256;f++)for(let g=0;g<256;g++){if(ds[f&g]>ds[f]+ds[g])throw Error("product");if(ds[f^g]>Math.min(3,ds[f]+ds[g]))throw Error("xor sign");count+=2}
let trees=0;for(let f=0;f<256;f+=3)for(let g=0;g<256;g+=5)for(let h=0;h<256;h+=7){let o=(f&g)|((255^f)&h);if(ds[o]>ds[f]+Math.max(ds[g],ds[h]))throw Error("adaptive degree");trees++}
let constants=0;for(let n of [2048,2049,4096,8192,65536])for(let i=0;i<=1000;i++){let r=Math.floor(n*n*i/16000),k=Math.max(64,Math.ceil(8*(r+1)/n)),g=Math.floor(n/k),T=Math.floor(n*n/256),t=Math.floor(T/(2*k));if(!(k<=n&&g>=n/(2*k)&&r<k*n/8&&2*T/g<=k*n/64&&t>=n**3/(2**18*(r+n))))throw Error("params");let logcorr=(r-(1-H(1/16))*k*n/4+k*n/64)/2;if(logcorr> -k*n/128+1e-8)throw Error("corr");if(2**(-(1-H(1/4)-H(1/64))*k)+2**(H(1/64)*k-k*n/128)>=1/8)throw Error("tail");constants++}
let covering=0;for(let h=1;h<=3;h++){let N=1<<h,full=(1<<N)-1;for(let S=0;S<=full;S++){let shifts=[];for(let x=0;x<N;x++){let z=0;for(let y=0;y<N;y++)if((S>>y)&1)z|=1<<(y^x);shifts.push(z)}let reachable=new Set([0]);for(let t=1;t<=4;t++){reachable=new Set([...reachable].flatMap(z=>shifts.map(y=>z|y)));let cover=reachable.has(full),size=pc(S);if(t*size<N&&cover)throw Error("cover necessity");if(N*(1-size/N)**t<1&&!cover)throw Error("cover sufficiency");covering++}}}
let state=123456789;const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state};let fourier=0;
for(let i=0;i<10000;i++){let E=1+rand()%255,cache=rand()%256,qs=1+rand()%255,T=rand()%4,qcount=pc(qs),eCount=pc(E),maxcount=0,total=0;for(let a=0;a<8;a++){let z=0;for(let q=0;q<8;q++)if(((qs>>q)&1)&&pc(q^a)<=T)z++;maxcount=Math.max(maxcount,z)}
let allowed=ds.map((d,f)=>d<=T?f:-1).filter(f=>f>=0);for(let q=0;q<8;q++)if((qs>>q)&1){let f0=allowed[rand()%allowed.length],f1=allowed[rand()%allowed.length];for(let m=0;m<8;m++)if((E>>m)&1){let f=(cache>>m)&1?f1:f0;total+=((pc(q&m)+((f>>m)&1))%2?-1:1)}}
if(total*total>16*maxcount*qcount*eCount)throw Error("conditional Fourier");fourier++}
return {product_xor_checks:count,adaptive_tree_checks:trees,parameter_checks:constants,cover_checks:covering,conditional_fourier_checks:fourier,entropy_sum:H(1/4)+H(1/64)}
};
console.log(JSON.stringify(check(),null,2));
