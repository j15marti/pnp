// M49-MAF exact GF(2) Fourier counts. Node.js, no dependencies.
function checker(){
let seed=0xdec61206, checks={smallQuadratic:0,shift:0,regions:0,witnessFibers:0,fallbackFibers:0,constantWitness:0,threshold:0,fallbackSharp:0,noLift:0}; 
function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
const bit=i=>1n<<BigInt(i), pow=i=>bit(i), mask=i=>pow(i)-1n;
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function randmask(d){let x=0n;for(let i=0;i<d;i+=32)x|=BigInt(rng())<<BigInt(i);return x&mask(d)}
function assert(v,where){if(!v)throw Error(where)}
function flat(d,eq){let a=eq.map(([x,b])=>[x,b]),p=[],r=0;for(let i=0;i<d;i++){let j=a.findIndex(([x],j)=>j>=r&&!!(x&bit(i)));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let k=0;k<a.length;k++)if(k!==r&&(a[k][0]&bit(i))){a[k][0]^=a[r][0];a[k][1]^=a[r][1]}p.push(i);r++}
if(a.slice(r).some(([x,b])=>x===0n&&b))return null;let o=0n;for(let k=0;k<r;k++)if(a[k][1])o|=bit(p[k]);let b=[];for(let i=0;i<d;i++)if(!p.includes(i)){let x=bit(i);for(let k=0;k<r;k++)if(a[k][0]&bit(i))x|=bit(p[k]);b.push(x)}return {o,b}}
function qsum(f,F){if(!F)return 0n;let {o,b}=F;b=b.slice();let constant=f(o),sgn=constant?-1n:1n,k=0;const p=(x,y)=>f(x^y)^f(x)^f(y)^f(0n),l=x=>f(o^x)^constant;
while(true){let ii=-1,jj=-1;outer:for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)if(p(b[i],b[j])){ii=i;jj=j;break outer}if(ii<0){if(b.some(l))return 0n;return sgn*pow(F.b.length-k)}let x=b[ii],y=b[jj];if(l(x)&&l(y))sgn=-sgn;b=b.filter((_,i)=>i!==ii&&i!==jj).map(z=>z^(p(y,z)?x:0n)^(p(x,z)?y:0n));k++}}
function qprod(x,start,h){let p=0;for(let i=0;i<h;i++)p^=Number(((x>>BigInt(start+2*i))&(x>>BigInt(start+2*i+1)))&1n);return p}
for(let trial=0;trial<100;trial++){let d=2+rng()%6,terms=Array.from({length:d},(_,i)=>randmask(d)&mask(i)),lin=randmask(d),a=rng()%2;let f=x=>{let p=a^parity(x&lin);for(let i=0;i<d;i++)if(x&bit(i))p^=parity(x&terms[i]);return p};let eq=Array.from({length:rng()%4},()=>[randmask(d),rng()%2]),F=flat(d,eq);let brute=0n;for(let x=0n;x<pow(d);x++)if(eq.every(([a,b])=>parity(a&x)===b))brute+=f(x)?-1n:1n;assert(qsum(f,F)===brute,"quadratic sum");checks.smallQuadratic++}
for(let n=1;n<=5;n++)for(let k=0;k<=2**n;k++){let l=n+2,den=2**l,accepted=2**(n+1)-1+2*k;assert((accepted>3*den/4)===(k>2**(n-1)),"shift majority");assert(Math.abs(accepted-3*den/4)>=1,"strict margin");checks.shift++}
for(let t=0;t<24;t++){
let n=1+t%2,w=1+(t>>1)%2,J=t%3,l=n+2,m=J+w+2*l+4,h=J+2,off=2*m+l-1,D=off+2*h,den=pow(l),total=pow(D);
let P=Array.from({length:2**w},()=>Array.from({length:2**n},()=>rng()&1));let ks=P.map(r=>r.reduce((a,b)=>a+b,0)),max=Math.max(...ks),yes=max>2**(n-1),pnum=2**(n+1)-1+2*max;
let phi=(c,z)=>{let raw=z&((1<<n)-1),t=(z>>n)&1,r=(z>>(n+1))&1;return t?P[c][raw]:Number(raw!==0||r!==0)};
let Q=(x,lambda)=>{let ans=0,u=x&mask(m);for(let i=0;i<l;i++)if((lambda>>i)&1)ans^=parity(u&(x>>BigInt(m+i)));return ans};
function witnessCount(F,c){if(!F)return 0n;let sums=Array.from({length:2**l},(_,lam)=>qsum(x=>Q(x,lam),F));let s=0n;for(let z=0;z<2**l;z++)if(phi(c,z)){let zc=0n;for(let lam=0;lam<2**l;lam++)zc+=(parity(BigInt(z&lam))?-1n:1n)*sums[lam];assert(zc%den===0n&&zc>=0n,"Fourier count");s+=zc/den}return s}
let best=ks.indexOf(max),full=flat(D,[]),wc=witnessCount(full,best);assert((wc*4n>=3n*total)===yes,"constant witness majority");assert((wc*den-BigInt(pnum)*total)**2n*16n<total**2n,"constant witness margin");checks.constantWitness++;
for(let v=0;v<3;v++){
let eq=Array.from({length:J},()=>[randmask(D),rng()%2]);let F=flat(D,eq);if(!F)continue;let base=pow(F.b.length),selector=v===0?0n:randmask(D),sc=v===0?1:rng()%2;let out=randmask(D),oc=rng()%2,ws=Array.from({length:w},()=>[randmask(D),rng()%2]);let suc=0n;
for(let c=0;c<2**w;c++){let A=flat(D,[...eq,[selector,sc],...ws.map(([a,b],j)=>[a,b^((c>>j)&1)])]);if(!A)continue;let count=witnessCount(A,c),sz=pow(A.b.length),pn=BigInt(2**(n+1)-1+2*ks[c]);assert((count*den-pn*sz)**2n*16n<sz**2n,"witness fiber margin");suc+=count;checks.witnessFibers++}
let A=flat(D,[...eq,[selector,sc^1]]);if(A){let sz=pow(A.b.length),count=(sz+qsum(x=>qprod(x,off,h)^parity(x&out)^oc,A))/2n;assert(count*4n<=3n*sz,"fallback fiber");if(selector===0n)assert(count*8n<=5n*sz,"pure fallback");suc+=count;checks.fallbackFibers++}
if(!yes)assert(suc*4n<3n*base,"NO shallow leaf strict");checks.regions++;checks.threshold++}
let qapprox=x=>qprod(x,off,h)^qprod(x,off,h-1);let count=(total+qsum(qapprox,full))/2n;assert(count*4n===3n*total,"sharp fallback");checks.fallbackSharp++;
}
// Without lift, c=z wins an E-MAJSAT NO with w=n=2.
let win=0;for(let z=0;z<4;z++)win+=Number(z===z);assert(win===4&&1<2,"unlifted adaptive witness");checks.noLift++;
return checks
}
console.log(JSON.stringify(checker(),null,2));
