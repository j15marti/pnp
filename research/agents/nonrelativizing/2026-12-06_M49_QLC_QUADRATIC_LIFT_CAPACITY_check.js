function rank(rows){const basis=new Map();for(let row of rows){while(row){const j=row.toString(2).length-1;if(basis.has(j))row^=basis.get(j);else{basis.set(j,row);break}}}return basis.size}

function xor(a,b){return [a[0]^b[0],a[1]^b[1],a[2]^b[2]]}

function constant(c){return [0n,0n,c]}

function input(i){return [1n<<BigInt(i),0n,0]}

function make(n){const gates=[];return {n,gates,and(a,b){const j=gates.length;gates.push([a,b]);return [0n,1n<<BigInt(j),0]}}}

function params(c,outputs){const rows=c.gates.flat().concat(outputs),joint=a=>a[0]|(a[1]<<BigInt(c.n));const r=rank(rows.map(a=>a[0])),R=rank(rows.map(joint)),k=rank(outputs.map(joint));return {r,h:R-r,k,d:c.n-r,G:c.gates.length,K:outputs.length}}

function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}

function evaluate(c,outputs,x){let z=0n;const val=a=>parity(a[0]&x)^parity(a[1]&z)^a[2];for(let i=0;i<c.gates.length;i++)if(val(c.gates[i][0])&val(c.gates[i][1]))z|=1n<<BigInt(i);let t=0n;outputs.forEach((a,i)=>{if(val(a))t|=1n<<BigInt(i)});return t}

function indicators(c,ss){if(!ss.length)return [constant(1)];let a=[xor(constant(1),ss[0]),ss[0]];for(let j=1;j<ss.length;j++){const b=a.map(x=>c.and(x,ss[j]));a=a.map((x,i)=>xor(x,b[i])).concat(b)}return a}

function shell(r){const n=2**r,c=make(n),u=Math.floor(r/2),s=Array.from({length:r},(_,j)=>[Array.from({length:n},(_,i)=>i).reduce((z,i)=>i&(1<<j)?z|(1n<<BigInt(i)):z,0n),0n,0]),a=indicators(c,s.slice(0,u)),b=indicators(c,s.slice(u)),piv=new Set(Array.from({length:r},(_,j)=>1<<j)),free=Array.from({length:n},(_,i)=>i).filter(i=>!piv.has(i)),outputs=free.map(i=>xor(input(i),c.and(a[i%2**u],b[i>>u])));return {c,outputs,free,r,n}}

function syndrome(x,n){let s=0;for(let i=0;i<n;i++)if(x&(1n<<BigInt(i)))s^=i;return s}

function pack(x,free){let t=0n;free.forEach((i,j)=>{if(x&(1n<<BigInt(i)))t|=1n<<BigInt(j)});return t}

function volume(n,q){let a=1n,s=1n;for(let j=1;j<=Math.min(n,q);j++){a=a*BigInt(n-j+1)/BigInt(j);s+=a}return s}

function needD(M){let d=0;while(1n+BigInt(d)*(BigInt(d)+1n)/2n<M)d++;return d}

function main(){let checks=0,shellPoints=0,shellPairs=0,randomCircuits=0,fastChecks=0;function ok(x,msg){checks++;if(!x)throw Error(msg)}const table=[];for(let r=2;r<=10;r++){const o=shell(r),{c,outputs,free,n}=o,p=params(c,outputs),lower=Math.max(0,needD(BigInt(n))-r,r-2),upper=2**Math.floor(r/2)+2**Math.ceil(r/2)-4;ok(p.r===n&&p.k===n-r,"full ranks");ok(p.h>=lower&&p.h<=upper,"h bounds");table.push({n,k:p.k,lower,h:p.h,upper,G:p.G});if(r<=4){const groups=new Map();for(let xi=0;xi<2**n;xi++){const x=BigInt(xi),s=syndrome(x,n),center=x^(1n<<BigInt(s)),t=evaluate(c,outputs,x);ok(t===pack(center,free),"circuit vs center");const a=groups.get(t)||[];a.push([x,s,center]);groups.set(t,a);shellPoints++}ok(groups.size===2**(n-r),"group count");for(const a of groups.values()){ok(a.length===n,"shell capacity");for(const [x,s,center] of a)for(const [y,,cy] of a){ok(center===cy&&(((x^y)>>BigInt(s)&1n)===0n)===(x===y),"one probe");shellPairs++}}}}
let rng=0x6d49b123;function rand(n){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)%n}for(let trial=0;trial<450;trial++){const n=3+rand(4),c=make(n),pool=Array.from({length:n},(_,i)=>input(i));function form(){let v=constant(rand(2));for(let i=0;i<pool.length;i++)if(rand(3)===0)v=xor(v,pool[i]);return v}const G=rand(7);for(let g=0;g<G;g++)pool.push(c.and(form(),form()));const outputs=Array.from({length:rand(n+1)},form),p=params(c,outputs),groups=new Map(),D=n+p.h-p.k;for(let x=0;x<2**n;x++){const t=evaluate(c,outputs,BigInt(x)),a=groups.get(t)||[];a.push(x);groups.set(t,a)}for(let q=0;q<=3;q++){let fast=0;for(const a of groups.values()){let count=0;for(const x of a){let good=false;for(let mask=0;mask<2**n;mask++){if(mask.toString(2).replace(/0/g,"").length>q)continue;if(a.every(y=>y===x||((x^y)&mask)!==0)){good=true;break}}if(good)count++}ok(BigInt(count)<=volume(D,2*q)&&BigInt(count)<=volume(n,q),"per-fiber lifted dimension");fast+=count}ok(BigInt(fast)<=(1n<<BigInt(p.k))*volume(D,2*q),"global fast bound");fastChecks++}randomCircuits++}return {checks,shellPoints,shellPairs,randomCircuits,fastChecks,table}}

console.log(JSON.stringify(main(),null,2));
