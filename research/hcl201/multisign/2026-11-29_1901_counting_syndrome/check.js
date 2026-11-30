// Independent compact checker: node check.js
const A=(b,m)=>{if(!b)throw Error(m)}, val=(l,x)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0), pop=x=>{let c=0;while(x){x&=x-1;c++}return c}, en=(F,x)=>F.filter(c=>!c.some(l=>val(l,x))).length;
function ge(R,n){let M=new Map();for(let [a,b] of R){while(a){let j=31-Math.clz32(a);if(!M.has(j)){M.set(j,[a,b]);break}let [u,v]=M.get(j);a^=u;b^=v}if(!a&&b)return 0n}return 1n<<BigInt(n-M.size)}
function comb(n,k){let a=1n;for(let j=1;j<=k;j++)a=a*BigInt(n-j+1)/BigInt(j);return a}
function run(){let state=931,rand=m=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%m},cases=0,flips=0,syndromes=0,bins=0;
for(let n of [3,6,9])for(let q=0;q<25;q++){
 let F;for(;;){let a=[];for(let v=1;v<=n;v++)a.push(v,v,-v,-v);for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)break}
 let x=rand(1<<n),guard=1<<rand(n),e=en(F,x);
 for(let exact of [false,true]){
 let forbidden=guard,occ=[0,0,0,0],T=F.map(c=>c.filter(l=>val(l,x)).map(l=>Math.abs(l)-1));
 for(let i=0;i<T.length;i++){let t=T[i];occ[t.length]++;if(t.length===1)forbidden|=1<<t[0];if(exact&&!t.length)for(let l of F[i])forbidden|=1<<(Math.abs(l)-1)}
 let free=((1<<n)-1)^forbidden,G=Array(n).fill(0),f=pop(free);
 for(let t of T)if(t.length>=2&&t.every(v=>free>>v&1)){let [a,b]=t;G[a]|=1<<b;G[b]|=1<<a}
 A(G.every(a=>pop(a)<=2),"degree");A(2*f>=occ[2]+(exact?-3:3)*occ[0]-2*pop(guard),"free floor");
 let count=0n;for(let s=free;;s=(s-1)&free){if(G.every((a,v)=>!(s>>v&1)||!(a&s))){A(exact?en(F,x^s)===e:en(F,x^s)<=e,"energy");A(!(s&guard),"guard");count++;flips++}if(!s)break}
 let left=free,prod=1n;const path=k=>{let a=1n,b=2n;for(let i=0;i<k;i++)[a,b]=[b,a+b];return a};
 while(left){let front=left&-left,seen=0;while(front){let bit=front&-front;front^=bit;if(seen&bit)continue;seen|=bit;front|=G[31-Math.clz32(bit)]&~seen}let l=pop(seen),cycle=G.every((a,i)=>!(seen>>i&1)||pop(a)===2);prod*=cycle?path(l-1)+path(l-3):path(l);left&=~seen}
 A(prod===count&&count**3n>=4n**BigInt(f),"graph count");cases++}
 const table=new Map();for(let y=0;y<1<<n;y++){if((x^y)&guard)continue;let E=F.map((c,i)=>c.reduce((s,l)=>s+val(l,y),0)%2?-1:i).filter(i=>i>=0),key=E.join(",");if(!table.has(key))table.set(key,{E,C:Array(E.length+1).fill(0n)});table.get(key).C[en(F,y)]++}
 for(let {E,C} of table.values()){let set=new Set(E),rows=F.map((c,i)=>[c.reduce((a,l)=>a^(1<<(Math.abs(l)-1)),0),1^(set.has(i)?1:0)^(c.filter(l=>l<0).length%2)]);for(let v=0;v<n;v++)if(guard>>v&1)rows.push([1<<v,x>>v&1]);let out=Array(E.length+1).fill(0n);for(let mask=0;mask<1<<E.length;mask++){let U=E.filter((_,j)=>mask>>j&1),k=U.length,R=rows.slice();for(let i of U)for(let l of F[i])R.push([1<<(Math.abs(l)-1),+(l<0)]);let z=ge(R,n);for(let j=0;j<=k;j++)out[j]+=z*comb(k,j)*((k-j)%2?-1n:1n)}A(out.every((a,i)=>a===C[i]),"syndrome");syndromes++;bins+=C.length}
}return {cases,flips,syndromes,bins}}
console.log(JSON.stringify(run()));
