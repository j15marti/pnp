// M49-FWD finite checks. Run with node. No dependencies.
function main(){
let seed=20261205;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const bit=(x,i)=>Number((x>>BigInt(i))&1n);
const parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p};
const assert=(x,msg)=>{if(!x)throw Error(msg)};
function rank(rows){const b=new Map();for(let x of rows){while(x){const i=x.toString(2).length-1;if(b.has(i))x^=b.get(i);else{b.set(i,x);break}}}return b.size}
function field(e){const q=2**e;function mul0(a,b,p){let x=0;while(b){if(b&1)x^=a;b>>=1;a<<=1;if(a&q)a^=p}return x}
for(let p=q+1;p<2*q;p+=2){let powers=[],x=1;do{powers.push(x);x=mul0(x,2,p)}while(x!==1&&x!==0&&powers.length<q);if(x===1&&powers.length===q-1&&new Set(powers).size===q-1)return{q,mul:(a,b)=>mul0(a,b,p),powers,p}}
throw Error('primitive polynomial not found')}
function design(m,c,mode){let e=2,b,t,h,L,limit;for(;;e++){b=Math.ceil(m/e);t=mode==='lean'?c:c+Math.max(b,c);h=b+t;L=mode==='lean'?2*c*(h-1)+1:6*c+1;limit=mode==='lean'?L:L*t;if(2**e-1>=Math.max(h,limit))break}
const f=field(e),rows=[];
for(let i=0;i<L;i++){let p=[1];for(let j=0;j<t;j++){let a=f.powers[(mode==='lean'?i:i*t)+j < f.q-1?(mode==='lean'?i:i*t)+j:((mode==='lean'?i:i*t)+j)%(f.q-1)],next=Array(p.length+1).fill(0);for(let k=0;k<p.length;k++){next[k]^=f.mul(p[k],a);next[k+1]^=p[k]}p=next}
let rr=[];for(let v=0;v<b;v++)for(let u=0;u<e;u++){let x=0n;for(let j=0;j<p.length;j++)x|=BigInt(f.mul(1<<u,p[j]))<<BigInt((j+v)*e);rr.push(x)}rr=rr.slice(0,m);assert(rank(rr)===m,'row rank');rows.push(rr)}
return{m,c,e,b,t,h,H:e*h,L,rows,bad:mode==='lean'?c*(h-1):Math.floor(c*(h-1)/(t-c+1)),mode}}
function randomBits(H){let x=0n;for(let j=0;j<H;j+=32)x|=BigInt(rand())<<BigInt(j);return x&((1n<<BigInt(H))-1n)}
function map(d,i,x){let z=0;for(let j=0;j<d.m;j++)z|=parity(d.rows[i][j]&x)<<j;return z}
let rankTests=0,designTests=0,maxBad=[],fiberTests=0,robustTests=0,rareTests=0,probeTests=0;
for(let [m,c] of [[1,1],[2,1],[3,1],[2,2],[5,2],[8,3],[12,4],[25,5]])for(let mode of ['lean','short']){
const d=design(m,c,mode);let worst=0;function check(W){let r=rank(W),bad=0;for(let rr of d.rows){if(rank([...W,...rr])<r+m)bad++;rankTests++}assert(bad<=d.bad,'bad map bound');assert(2*bad<d.L,'majority good');worst=Math.max(worst,bad);designTests++}
if(c===1&&d.H<=12){for(let x=1n;x<(1n<<BigInt(d.H));x++)check([x])}
else for(let k=0;k<240;k++){let W=[],r=1+rand()%c;while(W.length<r){let x=randomBits(d.H);if(rank([...W,x])>W.length)W.push(x)}check(W)}
maxBad.push({m,c,mode,H:d.H,L:d.L,worst,bound:d.bad})}
// Gate-fiber partition, exhaustive input points of random small circuits.
for(let trial=0;trial<250;trial++){let n=6,g=rand()%4,t=1+rand()%3;let gates=[];for(let j=0;j<g;j++)gates.push([randomBits(n+j+1),randomBits(n+j+1)]);let outs=Array.from({length:t},()=>randomBits(n+g+1));let groups=new Map();
for(let x=0;x<2**n;x++){let v=BigInt(x),k='';for(let j=0;j<g;j++){let a=parity(gates[j][0]& (v|(1n<<BigInt(n+j)))),b=parity(gates[j][1]&(v|(1n<<BigInt(n+j))));k+=a;v|=BigInt(a&b)<<BigInt(n+j)}
for(let o of outs)k+=parity(o&(v|(1n<<BigInt(n+g))));if(!groups.has(k))groups.set(k,[]);groups.get(k).push(BigInt(x))}
for(let xs of groups.values()){let r=rank(xs.map(x=>x^xs[0]));assert(xs.length===2**r&&n-r<=g+t,'affine fiber partition');fiberTests++}}
// Robust sampled-index bound for affine tag, y, q; F(y,z)=[y=z], m=ell=1, g=0, c=2.
const d=design(1,2,'lean'),R=2,ns=2**d.H;
let maps=Array.from({length:ns},(_,x)=>Array.from({length:d.L},(_,i)=>map(d,i,BigInt(x))));
for(let tr=0;tr<40;tr++){let t=randomBits(d.H+R+1),y=randomBits(d.H+R+1),q=randomBits(d.H+R+1),zero=0,err=0,qerr=0,total=ns*4;
for(let x=0;x<ns;x++)for(let r=0;r<4;r++){let a=BigInt(x)|(BigInt(r)<<BigInt(d.H))|(1n<<BigInt(d.H+R));let tg=parity(t&a),yy=parity(y&a),qq=parity(q&a),f=parity(BigInt(r))^Number(r===3);if(!tg){zero++;for(let z of maps[x])err+=Number(z!==yy)}else err+=d.L*Number(qq!==f);qerr+=Number(qq!==f)}
let den=d.L*total,gamma=1-d.bad/d.L;
assert(err/den+1e-12>=gamma*.5*zero/total,'robust tag floor');assert(qerr/total<=err/den/(gamma*.5)+1e-12,'robust q transfer');robustTests+=2}
// Rare failure: F ignores y and rejects only zero, every map has uniform marginal.
for(let m=1;m<=4;m++){const d=design(m,1,'lean');if(d.H>16)continue;let hits=0,union=0;for(let x=0;x<2**d.H;x++){let c=0;for(let i=0;i<d.L;i++)c+=Number(map(d,i,BigInt(x))===0);hits+=c;union+=Number(c>0)}assert(hits*2**m===d.L*2**d.H,'uniform marginal');assert(union<=hits,'rare union');rareTests+=2}
// Scalar fallback: all subcubes with at least two free bits remain nonconstant.
for(let r=2;r<=8;r++){let full=(1<<r)-1;for(let fixed=0;fixed<=full;fixed++){if(r-parityPop(fixed)<2)continue;for(let val=fixed;;val=(val-1)&fixed){let first=-1,other=false;for(let x=0;x<=full;x++)if((x&fixed)===val){let f=parity(BigInt(x))^Number(x===full);if(first===-1)first=f;else if(f!==first){other=true;break}}assert(other,'fallback subcube');probeTests++;if(val===0)break}}}
function parityPop(x){let t=0;while(x){x&=x-1;t++}return t}
const flmv=.5*((1.2045+2)/(1.2045**2)-1.2045);assert(flmv>.501,'FLMV endpoint');
return{rankTests,designTests,fiberTests,robustTests,rareTests,probeTests,flmv,maxBad,failures:0}}
console.log(JSON.stringify(main(),null,2));
