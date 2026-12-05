const check = function(){
let checks={mleTraceRanks:0,adaptiveFourier:0,winningFibers:0,matchedMoments:0,toeplitzCollisions:0,isolation:0,hostileBanks:0};let seed=20261205;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const assert=(b,m)=>{if(!b)throw Error(m)};
function parity(a){a^=a>>>16;a^=a>>>8;a^=a>>>4;return (0x6996>>>(a&15))&1}
function rank(x,n){let a=Array.from({length:n},(_,i)=>(x>>>(i*n))&((1<<n)-1)),r=0;for(let j=0;j<n;j++){let i=r;while(i<n&&!(a[i]&(1<<j)))i++;if(i===n)continue;[a[i],a[r]]=[a[r],a[i]];for(let k=r+1;k<n;k++)if(a[k]&(1<<j))a[k]^=a[r];r++}return r}
function outer(a,b,n){let x=0;for(let i=0;i<n;i++)if(a&(1<<i))x|=b<<(n*i);return x}
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&4)a^=7}return c}
function weights(t){let a=[1];for(let x of t)a=a.flatMap(v=>[mul(v,1^x),mul(v,x)]);return a}
for(let i=0;i<256;i++){let t=[i&3,(i>>2)&3,(i>>4)&3,(i>>6)&3],u=weights(t.slice(0,2)),v=weights(t.slice(2));for(let l=1;l<4;l++){let x=0;for(let a=0;a<4;a++)for(let b=0;b<4;b++)x|=parity(l&mul(u[a],v[b]))<<(a*4+b);assert(rank(x,4)<=2,"GF4 trace rank");checks.mleTraceRanks++}}
function fwht(f){let a=f.slice();for(let l=1;l<a.length;l*=2)for(let i=0;i<a.length;i+=2*l)for(let j=0;j<l;j++){let x=a[i+j],y=a[i+j+l];a[i+j]=x+y;a[i+j+l]=x-y}return a}
const n=3,D=9,M=1<<D,H=1|(1<<4)|(1<<8);const query=()=>outer(1+rand(7),1+rand(7),3);
function tree(k){if(!k)return rand(2);return [query(),tree(k-1),tree(k-1)]}
function run(t,z){while(Array.isArray(t))t=t[1+parity(t[0]&z)];return t}
for(let k=1;k<=2;k++)for(let i=0;i<120;i++){let t=tree(k),a=fwht(Array.from({length:M},(_,z)=>run(t,z)));for(let x=0;x<M;x++){assert(a[x]===0||rank(x,3)<=k,"adaptive Fourier");checks.adaptiveFourier++}}
function testLoss(rows,bits){let count=[0,0],mom=[[0,0,0],[0,0,0]],N=rows.length;for(let z=0;z<M;z++){let p=parity(H&z),l=rows.reduce((a,x,j)=>a+(parity(x&z)^bits[j]),0);if(l===0)count[p]++;for(let t=0;t<=2;t++)mom[p][t]+=l**t}for(let t=0;t<=2;t++){assert(mom[0][t]===mom[1][t],"moment");checks.matchedMoments++}if(count[0]===0||count[1]===0){let C=(N+1)/(N-1);assert(Math.max(...count)/M<=1/(2*C*C)+1e-12,"winner Chebyshev");checks.winningFibers++}}
for(let bits=0;bits<8;bits++)testLoss([1,1<<4,1<<8],Array.from({length:3},(_,i)=>(bits>>i)&1));
for(let i=0;i<240;i++){let N=3+rand(4);testLoss(Array.from({length:N},query),Array.from({length:N},()=>rand(2)))}
function hash(t,d,l,z){let o=0;for(let i=0;i<l;i++){let v=0;for(let j=0;j<d;j++)v^=((z>>j)&1)&((t>>(i-j+d-1))&1);o|=v<<i}return o}
for(let d=2;d<=5;d++)for(let l=1;l<=d;l++)for(let v=1;v<(1<<d);v++){let c=0;for(let t=0;t<(1<<(d+l-1));t++)if(hash(t,d,l,v)===0)c++;assert(c===1<<(d-1),"Toeplitz collision count");checks.toeplitzCollisions++}
for(let i=0;i<80;i++){let d=5,l=3,A=new Set;while(A.size<4)A.add(rand(32));let J=12,bank=Array.from({length:J},()=>rand(1<<(d+l-1)));for(let z of A){let good=bank.some(t=>Array.from(A).every(v=>v===z||hash(t,d,l,z)!==hash(t,d,l,v)));if(!good){bank.push(...Array.from({length:1<<(d+l-1)},(_,t)=>t));}assert(bank.some(t=>Array.from(A).every(v=>v===z||hash(t,d,l,z)!==hash(t,d,l,v))),"isolation");checks.isolation++}}
for(let i=0;i<60;i++){let d=5,l=3,J=4,bank=Array.from({length:J},()=>rand(1<<(d+l-1))),A=new Set([0]);for(let t of bank){let v=1;while(hash(t,d,l,v)!==0)v++;A.add(v)}assert(A.size<=J+1&&bank.every(t=>Array.from(A).some(v=>v!==0&&hash(t,d,l,v)===0)),"hostile bank");checks.hostileBanks++}
return checks
};
console.log(JSON.stringify(check(),null,2));
