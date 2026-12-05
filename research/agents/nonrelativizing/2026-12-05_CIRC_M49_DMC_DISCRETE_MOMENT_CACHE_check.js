// CIRC-M49-DMC finite checks. Node.js, no dependencies.
const assert=(x,msg)=>{if(!x)throw Error(msg||'assert')};
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){let t=a%b;a=b;b=t}return a};
class F{constructor(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d}let g=gcd(n,d);this.n=n/g;this.d=d/g}add(b){return new F(this.n*b.d+b.n*this.d,this.d*b.d)}mul(b){return new F(this.n*b.n,this.d*b.d)}neg(){return new F(-this.n,this.d)}abs(){return new F(this.n<0n?-this.n:this.n,this.d)}lt(b){return this.n*b.d<b.n*this.d}eq(b){return this.n===b.n&&this.d===b.d}div(b){return new F(this.n*b.d,this.d*b.n)}toString(){return this.n+'/'+this.d}}
const zero=new F(0),one=new F(1),two=new F(2);
function* subsets(n,k,start=1,p=[]){if(k===0){yield p;return}for(let i=start;i<=n-k+1;i++)yield* subsets(n,k-1,i+1,[...p,i])}
function basis(nodes,i,x){let a=one;for(let j=0;j<nodes.length;j++)if(j!==i)a=a.mul(new F(x-nodes[j],nodes[i]-nodes[j]));return a}
let counts={instances:0,interpolationSubsets:0,dualMoments:0,polynomialPoints:0,cacheTests:0,projectionChecks:0};
let results=[];
for(let N=1;N<=12;N++)for(let m=0;m<N;m++){
 let best=null,nodes,lam;
 for(const S of subsets(N,m+1)){let L=S.map((_,i)=>basis(S,i,0)),K=L.reduce((a,b)=>a.add(b.abs()),zero);counts.interpolationSubsets++;if(best===null||K.lt(best)){best=K;nodes=S;lam=L}}
 const q=x=>nodes.reduce((a,_,i)=>a.add(basis(nodes,i,x).mul(new F(lam[i].n<0n?-1:1))),zero);
 assert(q(0).eq(best),'primal-dual optimum');
 for(let j=1;j<=N;j++){assert(!one.lt(q(j).abs()),'bounded grid');counts.polynomialPoints++}
 let Lp=lam.reduce((a,b)=>b.n>0n?a.add(b):a,zero);
 assert(Lp.eq(best.add(one).div(two)));
 let mu=[one.div(Lp),...nodes.map((_,i)=>lam[i].n<0n?lam[i].neg().div(Lp):zero)];
 let nu=[zero,...nodes.map((_,i)=>lam[i].n>0n?lam[i].div(Lp):zero)];
 let points=[0,...nodes];
 for(let j=0;j<=m;j++){let u=zero,v=zero;for(let i=0;i<points.length;i++){const p=new F(BigInt(points[i])**BigInt(j));u=u.add(mu[i].mul(p));v=v.add(nu[i].mul(p))}assert(u.eq(v),'matched moment');counts.dualMoments++}
 if(m===N-1)assert(best.eq(new F((1n<<BigInt(N))-1n)));
 if(m===1)assert(best.eq(new F(N+1,N-1)));
 if(N===8||N===12)results.push([N,m,best.toString(),mu[0].toString()]);
 counts.instances++;
}
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
function rank(x,n){let rows=Array.from({length:n},(_,i)=>(x>>(i*n))&((1<<n)-1)),r=0;for(let j=0;j<n;j++){let p=rows.findIndex((v,i)=>i>=r&&((v>>j)&1));if(p<0)continue;[rows[r],rows[p]]=[rows[p],rows[r]];for(let i=r+1;i<n;i++)if((rows[i]>>j)&1)rows[i]^=rows[r];r++}return r}
function mult(a,b){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&8)a^=11}return v}
function mat(a){let H=0;for(let j=0;j<3;j++){let c=mult(a,1<<j);for(let i=0;i<3;i++)if((c>>i)&1)H|=1<<(i*3+j)}return H}
const masks=Array.from({length:7},(_,i)=>mat(i+1));
for(let i=0;i<7;i++){assert(rank(masks[i],3)===3);for(let j=i+1;j<7;j++)assert(rank(masks[i]^masks[j],3)===3)}
let seed=20261205;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const size=512, rks=Array.from({length:size},(_,x)=>rank(x,3)), low=rks.map((r,x)=>r<=1?x:-1).filter(x=>x>=0);
function fourier(a){a=a.slice();for(let b=1;b<a.length;b*=2)for(let i=0;i<a.length;i+=2*b)for(let j=0;j<b;j++){let x=a[i+j],y=a[i+j+b];a[i+j]=x+y;a[i+j+b]=x-y}return a.map(x=>x/a.length)}
for(let run=0;run<100;run++){
 const C=1+(run%4),cache=Array.from({length:size},()=>rand(C)), eps=.25; // degree 1, N=2, K=3
 let total=0;
 for(let c=0;c<C;c++){let ind=cache.map(x=>+(x===c)),mass=ind.reduce((a,b)=>a+b,0)/size,ft=fourier(ind);
 let energies=masks.map(H=>low.reduce((a,b)=>a+ft[H^b]**2,0));assert(energies.reduce((a,b)=>a+b,0)<=mass+1e-12,'Bessel');
 for(let j=0;j<masks.length;j++){
 let H=masks[j],a=low[rand(low.length)],b=low[rand(low.length)],off1=rand(2),off2=rand(2);
 let P=Array.from({length:size},(_,x)=>(3-2*((parity(a&x)^off1)+(parity(b&x)^off2)))/4);
 let f=P.map(v=>+(v===.75)),pft=fourier(P);
 for(let x=0;x<size;x++)if(rks[x]>1)assert(Math.abs(pft[x])<1e-12,'rank support');
 let corr=0,pcorr=0;
 for(let x=0;x<size;x++){let sign=1-2*parity(H&x);corr+=ind[x]*f[x]*sign/size;pcorr+=ind[x]*P[x]*sign/size}
 assert(Math.abs(pcorr)<=Math.sqrt(energies[j])+1e-12,'projection');
 assert(Math.abs(corr)<=eps*mass+Math.sqrt(energies[j])+1e-12,'cache correlation');counts.projectionChecks++;
 total+=Math.abs(corr)/masks.length;
 }
 }
 assert(total<=eps+Math.sqrt(C/masks.length)+1e-12,'cache sum');
 counts.cacheTests++;
}
console.log(JSON.stringify({counts,results,assertionFailures:0}));
