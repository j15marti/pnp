function check(){
let seed=0x39a21bcd;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function mul(a,b,n,p){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<n))a^=p;}return r;}
function assert(x,msg){if(!x)throw Error(msg);}
function rank(rows){let piv=new Map();for(let v of rows){while(v){let b=v.toString(2).length-1;if(!piv.has(b)){piv.set(b,v);break;}v^=piv.get(b);}}return piv.size;}
let counts={sidonPairs:0,transforms:0,projections:0,cutChecks:0,rankChecks:0,matchingChecks:0,pointChecks:0};
for(const [n,p] of [[3,0xb],[4,0x13],[5,0x25],[6,0x43],[7,0x83],[8,0x11b]]){
 let M=1<<n, graph=Array.from({length:M},(_,x)=>(x<<n)|mul(mul(x,x,n,p),x,n,p));
 let ds=new Set();for(let i=0;i<M;i++)for(let j=0;j<i;j++){let d=graph[i]^graph[j];assert(!ds.has(d),"Sidon");ds.add(d);counts.sidonPairs++;}
 for(let trial=0;trial<80;trial++){
 let ops=[];for(let j=0;j<12*n*n;j++){let a=rand(2*n),b=rand(2*n-1);if(b>=a)b++;ops.push([a,b]);}
 let shift=rand(1<<(2*n)), f=x=>{for(let [a,b] of ops)x^=((x>>a)&1)<<b;return x^shift;};
 let inv=x=>{x^=shift;for(let j=ops.length-1;j>=0;j--){let [a,b]=ops[j];x^=((x>>a)&1)<<b;}return x;};
 let transformed=graph.map(f);counts.transforms++;
 for(let odd=0;odd<=1;odd++)for(let l=0;l<=Math.min(n-3,4);l++){
 let fibers=new Map();for(let x of transformed.slice(odd)){let z=x>>l;fibers.set(z,(fibers.get(z)||0)+1);}
 let points=[...fibers].filter(([z,c])=>c%2).map(([z])=>z),s=points.length,k=2*n-l;
 assert(s>=M-odd-2*((1<<l)-1),"projection bound");
 assert(s%2===odd,"root parity");counts.projections++;
 let pointSet=new Set(points);
 for(let j=0;j<8;j++){let z=j<4?points[rand(s)]:rand(1<<k),v=0;for(let y=0;y<(1<<l);y++){let t=inv((z<<l)|y),x=t>>n,w=t&(M-1);v^=+(w===mul(mul(x,x,n,p),x,n,p)&&(!odd||x!==0));}assert(v===+pointSet.has(z),"direct marginal");counts.pointChecks++;}
 for(let a=0;a<=k;a++){let b=k-a,mask=(1<<b)-1,R=new Map(),C=new Map();for(let z of points){let u=z>>b,v=z&mask;if(!R.has(u))R.set(u,[]);if(!C.has(v))C.set(v,[]);R.get(u).push(v);C.get(v).push(u);}
 let pairs=X=>[...X.values()].reduce((t,x)=>t+x.length*(x.length-1)/2,0);
 assert(pairs(R)<=(1<<(b+l))-1&&pairs(C)<=(1<<(a+l))-1,"fiber direction pairs");
 let classes=new Map();for(let row of R.values()){let key=row.slice().sort((x,y)=>x-y).join(",");classes.set(key,(classes.get(key)||0)+row.length);}
 let entropy=0;for(let count of classes.values()){let prob=count/s;entropy-=prob*Math.log2(prob);}
 let floor=n-5-Math.max(0,n-a)-Math.max(0,a+l-n);
 assert(entropy+1e-9>=floor,"entropy");
 counts.cutChecks++;
 if(a===Math.floor(k/2)){let K=1<<Math.ceil(l/2),D=16*K;
 let edges=[];for(let [u,vs] of R)if(vs.length<=D)for(let v of vs)if(C.get(v).length<=D)edges.push([u,v]);
 assert(edges.length>=M/2,"pruned edge bound");
 let adj=new Map();for(let [u,v] of edges){if(!adj.has(u))adj.set(u,new Set());adj.get(u).add(v);}
 let chosen=[];let live=edges.slice();while(live.length){let [u,v]=live[0];chosen.push([u,v]);live=live.filter(([x,y])=>!adj.get(u).has(y)&&!adj.get(x).has(v));}
 for(let i=0;i<chosen.length;i++)for(let j=0;j<i;j++){let [u,v]=chosen[i],[x,y]=chosen[j];assert(!R.get(u).includes(y)&&!R.get(x).includes(v),"induced matching");counts.matchingChecks++;}
 let r=rank([...R.values()].map(vs=>vs.reduce((x,v)=>x|(1n<<BigInt(v)),0n)));
 assert(r>=chosen.length&&chosen.length>=M/(1024*K*K),"rank bound");counts.rankChecks++;
 }
 }
 }
 }
}
return counts;
}
console.log(JSON.stringify(check(),null,2));
