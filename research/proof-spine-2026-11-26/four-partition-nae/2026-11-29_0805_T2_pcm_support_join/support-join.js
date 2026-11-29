// PCM-04 exact support-adaptive XOR join. Node >=18 or plain JS.
const bit=x=>x.toString(2).length-1;
function basis(v){const m=new Map();for(let x of v)while(x){const p=bit(x);if(!m.has(p)){m.set(p,x);break}x^=m.get(p)}return [...m.values()]}
function intersection(A,B){const m=new Map(),out=[];for(let x of A)while(x){const p=bit(x);if(!m.has(p)){m.set(p,[x,0n]);break}x^=m.get(p)[0]}for(let z of B){let x=z;while(x){const p=bit(x);if(!m.has(p)){m.set(p,[x,z]);break}const [y,w]=m.get(p);x^=y;z^=w}if(!x&&z)out.push(z)}return basis(out)}
function coords(V){const m=new Map();V.forEach((x,i)=>{let z=1n<<BigInt(i);while(x){const p=bit(x);if(!m.has(p)){m.set(p,[x,z]);return}const [y,w]=m.get(p);x^=y;z^=w}throw Error("dependent")});return x=>{let z=0n;while(x){const q=m.get(bit(x));if(!q)throw Error("outside span");x^=q[0];z^=q[1]}return z}}
function extend(I,A){let V=I.slice();for(let x of A)if(basis(V.concat(x)).length>V.length)V.push(x);return V.slice(I.length)}
function fwht(a){for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let u=a[j],v=a[j+h];a[j]=u+v;a[j+h]=u-v}return a}
function join(A,B,cap=1000000){if(!A.size||!B.size)return {out:new Map(),work:0,r:0,transforms:0,sparse:0};let a=A.keys().next().value,b=B.keys().next().value;
let U=basis([...A.keys()].map(x=>x^a)),V=basis([...B.keys()].map(x=>x^b)),I=intersection(U,V),r=I.length,UA=extend(I,U),VB=extend(I,V),D=I.concat(UA,VB),coord=coords(D),mask=(1n<<BigInt(r))-1n;
let lift=z=>{let x=a^b;for(let j=0;j<D.length;j++)if(z>>BigInt(j)&1n)x^=D[j];return x};
function group(M,anchor){let G=new Map();for(let [x,c] of M){let z=coord(x^anchor),k=z&~mask,t=z&mask;if(!G.has(k))G.set(k,new Map());G.get(k).set(t,c)}return G}
const GA=group(A,a),GB=group(B,b),out=new Map();let work=0,transforms=0,sparse=0;const stride=BigInt(r+1),n=r<=30?2**r:Infinity,put=(x,c)=>{let y=out.get(x);if(y===undefined||c<y)out.set(x,c)};
for(let [ka,P] of GA)for(let [kb,Q] of GB){let pair=P.size*Q.size, dense=(3*r+1)*n;if(work+Math.min(pair,dense)>cap)return {out:null,work,r,transforms,sparse};work+=Math.min(pair,dense);
if(pair<=dense){sparse++;for(let [x,c] of P)for(let [y,d] of Q)put(lift(ka^kb^x^y),c+d)}
else{transforms++;let p=Array(n).fill(0n),q=Array(n).fill(0n);for(let [x,c] of P)p[Number(x)]=1n<<(stride*BigInt(c));for(let [x,c] of Q)q[Number(x)]=1n<<(stride*BigInt(c));fwht(p);fwht(q);let h=fwht(p.map((x,j)=>x*q[j]));for(let j=0;j<n;j++){if(h[j]<0n||h[j]%BigInt(n))throw Error("bad convolution");let c=h[j]/BigInt(n);if(c){let low=c&-c;put(lift(ka^kb^BigInt(j)),Math.floor(bit(low)/(r+1)))}}}}
return {out,work,r,transforms,sparse}}
function brute(A,B){let M=new Map();for(let [x,c] of A)for(let [y,d] of B){let z=x^y,v=c+d;if(!M.has(z)||v<M.get(z))M.set(z,v)}return M}
function same(A,B){return A&&A.size===B.size&&[...A].every(([x,c])=>B.get(x)===c)}
function target(A,B,z){let best=Infinity,w=null;for(let [x,c] of A){let d=B.get(x^z);if(d!==undefined&&c+d<best){best=c+d;w=[x,x^z]}}return {best,w}}
function test(){let seed=292911;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let random=0,transforms=0;for(let t=1;t<=7;t++)for(let k=0;k<80;k++){let A=new Map(),B=new Map();for(let x=0;x<2**t;x++){if(rnd(7)>1)A.set(BigInt(x),rnd(9));if(rnd(7)>1)B.set(BigInt(x),rnd(9))}let R=join(A,B),Z=brute(A,B);if(!same(R.out,Z))throw Error("random mismatch");for(let z=0;z<2**t;z++)if(target(A,B,BigInt(z)).best!==(Z.get(BigInt(z))??Infinity))throw Error("target mismatch");random++;transforms+=R.transforms}let growth=[];for(let t of [4,8,16,32,64,128,256,512]){let A=new Map(),B=new Map(),a=1n<<BigInt(t+12),b=1n<<BigInt(t+13);for(let x=0;x<64;x++){A.set(a^(BigInt(x)<<BigInt(t)),x%5);B.set(b^(BigInt(x)<<BigInt(t)),x%7)}let R=join(A,B),Z=brute(A,B);if(!same(R.out,Z))throw Error("growth mismatch");let yes=target(A,B,a^b),no=target(A,B,a^b^1n);if(yes.best!==0||no.best!==Infinity)throw Error("control");growth.push({ambient:t+14,r:R.r,rows:R.out.size,work:R.work,transforms:R.transforms,pairs:4096})}return {random,transforms,growth}}
if(typeof module!=="undefined"&&require.main===module)console.log(JSON.stringify(test(),null,2));
