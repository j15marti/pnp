function run(){
 const assert=(b,m)=>{if(!b)throw Error(m)},bit=i=>1n<<BigInt(i),pc=x=>{let c=0;while(x){x&=x-1n;c++}return c},hi=x=>x.toString(2).length-1;
 let seed=20261130;const rand=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k};function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function base(l){for(let a=0;a<10000;a++){const P=[perm(l),perm(l),perm(l)];if(P[0].some((v,i)=>new Set(P.map(p=>p[i])).size!==3))continue;let T=Array.from({length:2*l},()=>[]),edges=[];for(let i=0;i<l;i++)for(let j=0;j<3;j++){let v=l+P[j][i],e=edges.length;edges.push([i,v]);T[i].push(e);T[v].push(e)}let seen=new Set([0]),q=[0];for(let i=0;i<q.length;i++)for(let e of T[q[i]])for(let v of edges[e])if(!seen.has(v)){seen.add(v);q.push(v)}if(q.length===2*l)return {l,T,edges}}throw Error("base")}
 // Rational Laplacian certificate gamma=1/16. Bareiss on principal minor.
 function psd(G){let v=2*G.l,k=v-1, M=Array.from({length:k},(_,i)=>Array.from({length:k},(_,j)=>BigInt(1+(i===j?47*v:0))));for(const [i,j] of G.edges)if(i<k&&j<k){M[i][j]-=BigInt(16*v);M[j][i]-=BigInt(16*v)}let p=1n;for(let a=0;a<k;a++){let z=M[a][a];if(z<=0n)return false;for(let i=a+1;i<k;i++)for(let j=a+1;j<k;j++){let u=M[i][j]*z-M[i][a]*M[a][j];assert(u%p===0n,"Bareiss");M[i][j]=u/p}p=z}return true}
 function formula(G){let {l,T}=G,nd=3*l,g=3*l/2,n=nd+g,F=[],extra=[];for(let i=g;i<2*l;i++){let [a,b,c]=T[i];extra.push([a+1,-(b+1)],[b+1,-(c+1)],[c+1,-(a+1)])}
 for(let i=0;i<g;i++){let [a,b,c]=T[i].map(x=>x+1),u=nd+i+1;
 // cyclic orientation then reverse a's choice: edges (a,b) both negative, (c,a) both positive.
 F.push([-a,-b,-u],[b,-c,u],[c,a,-u],[...extra[i],u])}
 let cnt=Array.from({length:n},()=>[0,0]);let keys=new Set;for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"distinct");let key=c.map(Math.abs).sort((a,b)=>a-b).join(",");assert(!keys.has(key),"unsigned unique");keys.add(key);assert(c.filter(x=>x<0).length%2===1,"b zero");for(let x of c)cnt[Math.abs(x)-1][+(x<0)]++}assert(cnt.every(z=>z[0]===2&&z[1]===2),"balance");
 return {F,n,nd}}
 function check({F,n,nd},s,brute){let m=F.length,cols=Array(n).fill(0n),rows=F.map((c,i)=>{let w=0n;for(let v of c){cols[Math.abs(v)-1]|=bit(i);w|=bit(Math.abs(v)-1)}return w}),K=bit(nd)-1n;
 function score(x){let e=0,t=0;for(let c of F){let u=c.reduce((z,v)=>z+Number(Boolean(x&bit(Math.abs(v)-1))!==(v<0)),0);e+=+(u===0);t+=+(u%2===0)}return [e,t]}
 function ax(x){let z=0n;for(let i=0;i<n;i++)if(x&bit(i))z^=cols[i];return z}
 assert(ax(K)===0n,"kernel");let B=new Map;for(let i=1;i<n;i++){let w=cols[i],x=bit(i);while(w){let h=hi(w);if(!B.has(h)){B.set(h,[w,x]);break}let [v,y]=B.get(h);w^=v;x^=y}assert(w!==0n,"rank")}
 function solve(w){let x=0n;while(w){let h=hi(w);if(!B.has(h))return null;let [v,y]=B.get(h);w^=v;x^=y}return x}
 assert(B.size===n-1,"nullity");let far=K^1n;assert(solve(cols[0])===far,"all inverse forced on attained syndrome");
 let H={},J={},visits=0,admitted=0,full=0,maxdist=0,closest=(x)=>Math.min(pc(x),pc(x^K));function add(hist,e,t){let k=e+","+t;hist[k]=(hist[k]||0)+1}
 function rec(w,start,k){visits++;let x=solve(w);if(x!==null){for(let z of [x,x^K]){admitted++;let [e,t]=score(z);assert(t===k&&ax(z)===w,"lift");maxdist=Math.max(maxdist,closest(z));assert(closest(z)<=161*t,"spectral distance");add(H,e,t)}}if(k<s)for(let i=start;i<m;i++)rec(w^bit(i),i+1,k+1)}
 rec(0n,0,0);if(brute){let w=0n,old=0n;for(let i=0;i<2**n;i++){let x=BigInt(i^(i>>1));if(i)w^=cols[hi(x^old)];old=x;full++;let t=pc(w);assert(closest(x)<=161*t,"all word distance");if(t<=s){let [e,t2]=score(x);assert(t===t2,"direct energy");add(J,e,t)}}assert(JSON.stringify(Object.entries(H).sort())===JSON.stringify(Object.entries(J).sort()),"hist")}
 assert(H["0,0"]===2,"exact zero syndrome SAT count");return {n,m,nd,N:8*("p cnf "+n+" "+m+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length,rank:B.size,minimumForcedColumn:Math.ceil((nd-1)/4),s,visits,admitted,full,maxdist,hist:H}}
 let out=[];for(let l of [4,8,16,32,64]){let G=base(l);assert(psd(G),"spectral gamma");let C=formula(G);out.push(check(C,l===4?4:2,l===4))}
 return out
}
console.log(JSON.stringify(run(),null,2));