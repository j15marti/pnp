/* M49-RIP finite consistency controls; not an asymptotic proof. */
function checkRIP(){
let counts={vandermonde:0,support:0,conditional:0,moments:0,escape:0};
function ck(v,key){if(!v)throw Error(key);counts[key]++}
const mul=(a,b)=>{let p=0;while(b){if(b&1)p^=a;b>>=1;a<<=1;if(a&4)a^=7}return p};
const pow=(a,j)=>{let p=1;while(j--)p=mul(p,a);return p};
const k=6, F=[1,2,3], N=4**k;
function evalZ(z,x){let y=0;for(let i=k-1;i>=0;i--)y=mul(y,x)^z[i];return y&1}
for(let mask=1;mask<8;mask++){
const xs=F.filter((_,i)=>mask>>i&1), m=xs.length, seq=Array.from({length:k},(_,j)=>xs.reduce((a,x)=>a^pow(x,j),0));
for(let j=0;j+m<=k;j++)ck(seq.slice(j,j+m).some(v=>v!==0),"vandermonde");
ck(seq.filter(v=>v).length>=Math.floor(k/m),"support");
if(m<=2){for(let a=0;a<k;a++)for(let b=a+1;b<k;b++)ck(seq.some((v,j)=>v!==0&&j!==a&&j!==b),"conditional")}
}
const seeds=Array.from({length:N},(_,i)=>Array.from({length:k},(_,j)=>(i>>(2*j))&3));
for(let offset=0;offset<k;offset++)for(let variant=0;variant<4;variant++){
function out(z,x){const a=(x+offset)%k, v=z[a];return ((v>>((x+variant)&1))^(x&variant))&1}
const first=[0,0,0],second=[0,0,0];let sum=0;
for(const z of seeds){const signs=F.map(x=>1-2*(out(z,x)^evalZ(z,x)));
for(let j=0;j<3;j++){first[j]+=signs[j];second[j]+=signs[j]*signs[(j+1)%3]}
sum+=(signs.reduce((a,b)=>a+b,0))**2}
for(const x of first)ck(x===0,"moments");for(const x of second)ck(x===0,"moments");ck(sum===3*N,"moments")
}
// Adaptive two-probe batch: enumerate terminal transcripts for two one-probe runs and parity balance.
for(const x of F)for(const y of F)if(x<y){const buckets=new Map();for(const z of seeds){let i=x%k,j=(y+z[i])%k;const key=[i,z[i],j,z[j]].join(",");buckets.set(key,(buckets.get(key)||0)+(1-2*(evalZ(z,x)^evalZ(z,y))))}for(const bal of buckets.values())ck(bal===0,"conditional")}
for(const z of seeds.slice(0,32))ck(evalZ(z,0)===(z[0]&1),"escape");
return counts;
}
console.log(JSON.stringify(checkRIP()));
