function sha256(s){
const K=[],H=[];for(let n=2;K.length<64;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break}if(prime){if(H.length<8)H.push(Math.floor(Math.sqrt(n)%1*4294967296)>>>0);K.push(Math.floor(Math.cbrt(n)%1*4294967296)>>>0)}}
const rot=(x,k)=>(x>>>k)|(x<<(32-k));const w=new Uint32Array(64),len=s.length,blocks=Math.ceil((len+9)/64);
for(let b=0;b<blocks;b++){for(let j=0;j<16;j++){let x=0;for(let k=0;k<4;k++){let i=b*64+j*4+k;let c=i<len?s.charCodeAt(i):i===len?128:i===blocks*64-1?(len*8)&255:i===blocks*64-2?((len*8)>>>8)&255:i===blocks*64-3?((len*8)>>>16)&255:i===blocks*64-4?((len*8)>>>24)&255:0;x=(x<<8)|c}w[j]=x}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rot(x,7)^rot(x,18)^(x>>>3))+w[j-7]+(rot(y,17)^rot(y,19)^(y>>>10)))>>>0}let [a,c,d,e,f,g,h,i]=H;for(let j=0;j<64;j++){let t1=(i+(rot(f,6)^rot(f,11)^rot(f,25))+((f&g)^(~f&h))+K[j]+w[j])>>>0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&c)^(a&d)^(c&d)))>>>0;[a,c,d,e,f,g,h,i]=[(t1+t2)>>>0,a,c,d,(e+t1)>>>0,f,g,h]}[a,c,d,e,f,g,h,i].forEach((x,j)=>H[j]=(H[j]+x)>>>0)}
return H.map(x=>x.toString(16).padStart(8,"0")).join("")}

function star(weights){const n=weights.length,D=1<<(Math.max(0,n-1)),out=new Map();for(let word=0;word<D;word++){let spins=weights.map((_,i)=>i===0?1:((word>>(i-1))&1)?-1:1);let v=weights.reduce((s,w,i)=>s+w*BigInt(spins[i]),0n);if(v<0n)v=-v;for(let mask=0;mask<(1<<n);mask++){let p=1;for(let i=0;i<n;i++)if(mask>>i&1)p*=spins[i];if(mask.toString(2).split("1").length%2===0)continue;out.set(mask,(out.get(mask)||0n)+v*BigInt(p))}}return {D:BigInt(D),out}}

function audit(){let count=0;for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)for(let c=1;c<=4;c++)for(let d=1;d<=4;d++)for(let neg=0;neg<16;neg++){let w=[a,b,c,d].map((x,i)=>BigInt(x*((neg>>i&1)?-1:1)));let {D,out}=star(w);let [A,B,C,E]=[a,b,c,d].sort((x,y)=>y-x);let expected=BigInt(Math.max(0,B+C-A-E)-Math.max(0,B+C+E-A))*D/4n;if(neg.toString(2).split("1").length%2===0)expected=-expected;if(out.get(15)!==expected)throw Error("quartic");for(let x=0;x<16;x++){let s=w.reduce((z,v,i)=>z+v*BigInt((x>>i&1)?-1:1),0n);if(s<0n)s=-s;let t=0n;for(let [m,v] of out){let p=1;for(let i=0;i<4;i++)if((m&x)>>i&1)p=-p;t+=v*BigInt(p)}if(t!==D*s)throw Error("expansion");count++}}return count}

function run(net){
const L=net.types.length*4,p=Int32Array.from({length:L},(_,i)=>i),sg=new Uint8Array(L),sz=new Int32Array(L).fill(1);let unions=0;
function root(i){if(p[i]===i)return [i,0];let [r,t]=root(p[i]);sg[i]^=t;p[i]=r;return [r,sg[i]]}
function join(i,j,s){unions++;let [a,u]=root(i),[b,v]=root(j);if(a===b){if((u^v)!==s)throw Error("DSU conflict");return}if(sz[a]<sz[b])[a,b]=[b,a];p[b]=a;sg[b]=u^v^s;sz[a]+=sz[b]}
for(let [a,b,s] of net.edges)join(a,b,s);
for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
let C=0n,scale=1n;const adj=new Map(),brows=[],ids=new Map();let updates=0,scans=0,scaleUps=0;
function id(r){if(!ids.has(r)){ids.set(r,ids.size);adj.set(ids.get(r),new Map())}return ids.get(r)}
function add(i,j,w){updates++;if(i===j){C+=w;return}if(!adj.has(i)||!adj.has(j))throw Error("deleted endpoint");let v=(adj.get(i).get(j)||0n)+w;if(v){adj.get(i).set(j,v);adj.get(j).set(i,v)}else{adj.get(i).delete(j);adj.get(j).delete(i)}}
for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let row=Array.from({length:4},(_,j)=>{let [r,s]=root(4*i+j);return [id(r),s]});brows.push(row);C+=4n;for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)add(row[a][0],row[b][0],(row[a][1]^row[b][1])?-2n:2n)}
// necessary B parity rank, not substituted in energy chart.
let basis=new Map(),contradiction=false;for(let row of brows){let v=0n,s=0;for(let [i,t] of row){v^=1n<<BigInt(i);s^=t}while(v){let j=v.toString(2).length-1;if(!basis.has(j)){basis.set(j,[v,s]);break}let [w,t]=basis.get(j);v^=w;s^=t}if(!v&&s)contradiction=true}
const initial={variables:adj.size,B:brows.length,parityRank:basis.size,parityContradiction:contradiction,edges:[...adj.values()].reduce((s,a)=>s+a.size,0)/2};
let history=[],single=0,dom=0,pair=0,maxBits=0,probed=0;
function get(i){let ns=[...adj.get(i).keys()].sort((a,b)=>a-b);return {i,ns,...star(ns.map(j=>adj.get(i).get(j)))}}
function eliminate(es){let D=es[0].D;let coeff=new Map();for(let e of es){if(e.D!==D||e.ns.join()!=es[0].ns.join())throw Error("group mismatch");for(let [m,v] of e.out)coeff.set(m,(coeff.get(m)||0n)+v)}
if((coeff.get(15)||0n)!==0n)throw Error("quartic");if([...coeff.values()].some(v=>v%D!==0n)){C*=D;scale*=D;scaleUps++;for(let [i,a] of adj)for(let [j,w] of a)a.set(j,w*D);D=1n}
for(let e of es){for(let j of e.ns)adj.get(j).delete(e.i);adj.delete(e.i)}
for(let [m,v] of coeff){if(!v)continue;let w=-v/D;if(m===0){C+=w;continue}let is=[];for(let k=0;k<es[0].ns.length;k++)if(m>>k&1)is.push(es[0].ns[k]);if(is.length!==2)throw Error("nonpair");add(is[0],is[1],w)}history.push(es.map(e=>e.i));maxBits=Math.max(maxBits,scale.toString(2).length,C.toString(2).length)}
while(adj.size){let low=null;for(let [i,a] of adj){scans++;if(a.size<=3){low=i;break}}if(low!==null){eliminate([get(low)]);single++;continue}
let groups=new Map(),chosen=null;for(let [i,a] of adj){scans++;if(a.size!==4)continue;probed++;let e=get(i),q=e.out.get(15);if(!q){chosen=[e];dom++;break}let key=e.ns.join(",");if(!groups.has(key))groups.set(key,new Map());let g=groups.get(key);if(g.has((-q).toString())){chosen=[g.get((-q).toString()),e];pair++;break}g.set(q.toString(),e)}if(!chosen)break;eliminate(chosen)}
return {initial,residual:{variables:adj.size,edges:[...adj.values()].reduce((s,a)=>s+a.size,0)/2,degree4:[...adj.values()].filter(a=>a.size===4).length},single,dom,pair,probed,unions,updates,scans,scaleUps,maxBits,offset:C.toString(),scale:scale.toString(),history}}

// Node: node experiment.js compile.js benchmarks.json registry.json
const fs=require('fs'), compileSource=fs.readFileSync(process.argv[2],'utf8');
const compile=new Function(compileSource.slice(compileSource.indexOf('function compile('),compileSource.indexOf('function auditLocal('))+';return compile')();
const corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),registry=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
console.log('audit',audit()); for(const alias of ['JOINT-24','RANDOM-3CNF-40']) {const x=corpus.instances.find(z=>z.id===alias), n=compile(x).network,s=JSON.stringify(n)+'\n',h=sha256(s),ref=registry.instances.find(z=>z.alias==='EB-'+alias);if(h!==ref.sha256||s.length*8!==ref.N_bits)throw Error('identity');console.log(JSON.stringify({alias,sha:h,N:s.length*8,...run(n)}));}

function pairedControls(){let out=[];for(let k of [1,2,4,8,16,32,64,128]){let checks=0,witnesses=0;for(let j=0;j<k;j++){for(let x=0;x<16;x++){let s=Array.from({length:4},(_,i)=>x>>i&1?-1:1),A=s.reduce((a,b)=>a+b,0),B=A-2*s[0],clique=6-s.flatMap((v,i)=>s.slice(i+1).map(w=>v*w)).reduce((a,b)=>a+b,0),expected=6-(3+s[1]*s[2]+s[1]*s[3]+s[2]*s[3])+clique;let values=[];for(let t of [-1,1])for(let u of [-1,1])values.push(6-t*A-u*B+clique);if(Math.min(...values)!==expected||expected<0)throw Error("pair");if(values.some(v=>v+1===0))throw Error("unsat");let t=A<0?-1:1,u=B<0?-1:1;if(6-t*A-u*B+clique!==expected)throw Error("lift");if(x===0){if(expected!==0)throw Error("sat");witnesses++}checks+=4}}out.push({k,fullEnergyChecks:checks,allPositiveWitnessBlocks:witnesses,SATMinimum:0,UNSATMinimum:1})}return out}
console.log(JSON.stringify({pairedControls:pairedControls()}));
