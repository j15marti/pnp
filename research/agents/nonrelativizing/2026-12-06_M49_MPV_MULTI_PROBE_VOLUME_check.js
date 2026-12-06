// M49-MPV finite controls; run with node. No physical resource benchmark.
function checker(){
let seed=491122, checks=0,cases=0,fibers=0,paths=0,heavy=0,blocks=0,products=0;
function assert(b){checks++;if(!b)throw Error("assertion "+checks);}
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
function rank(xs){let m=new Map();for(let a of xs){while(a){let k=a.toString(2).length-1;if(m.has(k))a^=m.get(k);else{m.set(k,a);break;}}}return m.size;}
function pop(a){let c=0;while(a){a&=a-1n;c++;}return c;}
function V(n,q){let c=1n,s=1n;for(let i=1;i<=Math.min(n,q);i++){c=c*BigInt(n-i+1)/BigInt(i);s+=c;}return s;}
function stats(n,ops,out){let g=ops.length,mask=(1n<<BigInt(n))-1n,allmask=(1n<<BigInt(n+g))-1n,rows=ops.flat().concat(out);return {h:rank(rows.map(a=>a&allmask))-rank(rows.map(a=>a&mask)),k:rank(out.map(a=>a&allmask)),g};}
function evaluate(n,ops,out,x){let g=ops.length,v=BigInt(x)|(1n<<BigInt(n+g));for(let j=0;j<g;j++)if((pop(ops[j][0]&v)&1)&&(pop(ops[j][1]&v)&1))v|=1n<<BigInt(n+j);let t=0;out.forEach((a,j)=>{if(pop(a&v)&1)t+=2**j;});return t;}
for(let trial=0;trial<500;trial++){
 let n=2+rnd(6),g=rnd(6),K=1+rnd(n),cb=1n<<BigInt(n+g),ops=[],out=[];
 function form(j){let a=rnd(2)?cb:0n;for(let i=0;i<n+j;i++)if(rnd(2))a|=1n<<BigInt(i);return a;}
 for(let j=0;j<g;j++)ops.push([form(j),form(j)]);
 for(let j=0;j<K;j++)out.push(form(g));
 let {h,k}=stats(n,ops,out),map=new Map(),outputs=[];
 for(let x=0;x<2**n;x++){let t=evaluate(n,ops,out,x);outputs.push(t);if(!map.has(t))map.set(t,[]);map.get(t).push(x);}
 let kact=rank([...map.keys()].map(t=>BigInt(t^outputs[0]))),fast=Array(n+1).fill(0);
 assert(kact<=k);
 for(const [t,arr] of map){fibers++;let af=rank(arr.map(x=>BigInt(x^arr[0])));assert(af<=n-kact+g);
 let local=Array(n+1).fill(0);
 for(const x of arr){let ds=arr.filter(z=>z!==x).map(z=>x^z),best=n;
 for(let mask=0;mask<2**n;mask++){let c=pop(BigInt(mask));if(c<best&&ds.every(d=>d&mask))best=c;}
 for(let q=best;q<=n;q++){local[q]++;fast[q]++;}
 paths++;}
 for(let q=0;q<=n;q++){assert(BigInt(local[q])<=V(n,q));assert(BigInt(local[q])<=V(n+h-k,2*q));assert(BigInt(local[q])<=V(n-kact+g,q));}
 }
 for(let q=0;q<=n;q++){assert(BigInt(fast[q])<=(1n<<BigInt(k))*V(n+h-k,2*q));assert(BigInt(fast[q])<=(1n<<BigInt(kact))*V(n-kact+g,q));}
 // Greedy heavy cache using independent affine-envelope output coordinates.
 let basis=[],idx=[];for(let j=0;j<K;j++){let row=out[j]&((1n<<BigInt(n+g))-1n);if(rank([...basis,row])>basis.length){basis.push(row);idx.push(j);}}
 let remain=Array.from({length:2**n},(_,i)=>i);
 for(let j of idx){let a=remain.filter(x=>!(outputs[x]&(1<<j))),b=remain.filter(x=>outputs[x]&(1<<j));remain=a.length>=b.length?a:b;}
 assert(remain.length>=2**(n-k));assert(remain.every(x=>outputs[x]===outputs[remain[0]]));
 for(let q=0;q<=Math.min(n,3);q++){let M=[V(n,q),V(n+h-k,2*q),V(n-k+g,q)].reduce((a,b)=>a<b?a:b);
 if(q===1&&n>=2&&M>BigInt(n))M=BigInt(n);
 if(BigInt(remain.length)>M){let sample=remain.slice(0,Number(M)+1);assert(sample.some(x=>{let ds=remain.filter(z=>z!==x).map(z=>x^z);return !Array.from({length:2**n},(_,i)=>i).some(mask=>pop(BigInt(mask))<=q&&ds.every(d=>d&mask));}));heavy++;}
 }
 cases++;
}
// Split-syndrome construction and formal gate/rank charges.
for(let r=2;r<=9;r++){
 let n=2**r,u=Math.floor(r/2),v=r-u,free=Array.from({length:n},(_,i)=>i).filter(i=>!(i>0&&(i&(i-1))===0));
 let U=2**u+2**v-4,g=free.length+U,cb=1n<<BigInt(n+g),ops=[],out=[],sy=[];
 for(let j=0;j<r;j++){let a=0n;for(let i=0;i<n;i++)if(i&(1<<j))a|=1n<<BigInt(i);sy.push(a);}
 function and(a,b){let i=ops.length;ops.push([a,b]);return 1n<<BigInt(n+i);}
 function indicators(bits){let p=[cb^bits[0],bits[0]];for(let j=1;j<bits.length;j++){let a=[];for(let i=0;i<p.length;i++){let z=and(p[i],bits[j]);a[i]=p[i]^z;a[i+(1<<j)]=z;}p=a;}return p;}
 let a=indicators(sy.slice(0,u)),b=indicators(sy.slice(u));
 for(let i of free)out.push((1n<<BigInt(i))^and(a[i&((1<<u)-1)],b[i>>u]));
 let st=stats(n,ops,out);assert(st.g===g);assert(st.h<=U);assert(st.k===n-r);
 if(n<=16){let map=new Map();for(let x=0;x<2**n;x++){let s=0;for(let i=0;i<n;i++)if(x&(1<<i))s^=i;let c=x^(1<<s);let expected=0;free.forEach((i,j)=>{if(c&(1<<i))expected+=2**j;});assert(evaluate(n,ops,out,x)===expected);if(!map.has(expected))map.set(expected,[]);map.get(expected).push([x,s]);blocks++;}
 for(let arr of map.values()){assert(arr.length===n);for(let [x,i] of arr)for(let [z,j] of arr)assert((((x^z)>>i)&1)===(i===j?0:1));}}
}
// Balanced integer allocation; arithmetic finite checks, not asymptotic proofs.
for(let q=1;q<=16;q++)for(let s=2*q;s<=24*q;s++){
 let a=Math.floor(s/q),b=s%q,rs=Array(q-b).fill(a).concat(Array(b).fill(a+1));
 let n0=rs.reduce((x,r)=>x+2**r,0),H=rs.reduce((x,r)=>x+2**Math.floor(r/2)+2**Math.ceil(r/2)-4,0),G=n0-s+H;
 assert(rs.reduce((x,r)=>x+r,0)===s);assert(n0<=2*q*2**(s/q)+1e-6);assert(H<=3*q*2**(s/(2*q))+1e-6);
 assert((1n<<BigInt(s))<=V(s+H,2*q));assert((1n<<BigInt(s))<=V(s+G,q));assert((1n<<BigInt(s))<=V(n0,q));products++;
}
return {checks,cases,fibers,paths,heavy,blocks,products};
}
console.log(checker());
