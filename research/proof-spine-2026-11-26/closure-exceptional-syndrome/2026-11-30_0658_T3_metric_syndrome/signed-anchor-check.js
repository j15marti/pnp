function run(){
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0)),len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(x+H[j])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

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

 let compressions=0,labels=0,flowCalls=0,flowScans=0,sourceWords=0,fullWords=0;
 function solveSigned(E,n,k){
 let x=Array(n).fill(0);const bad=(e,v)=>v[e[0]]^v[e[1]]^e[2];
 for(let end=1;end<=E.length;end++){
 const edges=E.slice(0,end),S=edges.filter(e=>bad(e,x));if(S.length<=k)continue;assert(S.length===k+1,"compression invariant");compressions++;
 const good=edges.filter(e=>!bad(e,x)),Q=[...new Set(S.flatMap(e=>e.slice(0,2)))],pin=Array(n).fill(-1);let found=null;
 for(let w=0;w<2**Q.length;w++){labels++;for(let j=0;j<Q.length;j++)pin[Q[j]]=Math.floor(w/2**j)%2;
 const c=S.filter(e=>pin[e[0]]===pin[e[1]]).length;if(c>k)continue;flowCalls++;
 const src=n,snk=n+1,v=n+2,cap=Array.from({length:v},()=>Array(v).fill(0)),inf=edges.length+1;
 for(let [a,b] of good){cap[a][b]++;cap[b][a]++}for(let q of Q){if(pin[q]===0)cap[src][q]+=inf;else cap[q][snk]+=inf}
 let val=0,seen;for(;;){let p=Array(v).fill(-1),q=[src];p[src]=src;for(let i=0;i<q.length&&p[snk]===-1;i++)for(let j=0;j<v;j++){flowScans++;if(p[j]===-1&&cap[q[i]][j]>0){p[j]=q[i];q.push(j)}}if(p[snk]===-1){seen=p;break}
 let aug=inf;for(let j=snk;j!==src;j=p[j])aug=Math.min(aug,cap[p[j]][j]);for(let j=snk;j!==src;j=p[j]){cap[p[j]][j]-=aug;cap[j][p[j]]+=aug}val+=aug;if(val+c>k)break}
 if(val+c<=k){assert(seen,"complete cut");let z=Array.from({length:n},(_,j)=>+(seen[j]===-1));for(let q of Q)assert(z[q]===pin[q],"pin");found=x.map((a,j)=>a^z[j]);assert(edges.filter(e=>bad(e,found)).length===val+c,"cut objective");break}}
 if(!found)return null;x=found;
 }assert(E.filter(e=>bad(e,x)).length<=k,"anchor");return x}
 function signed(F,nd){const g=F.length/4,b=F.map(c=>1^(c.filter(v=>v<0).length&1)),y0=Array(g).fill(0),groups=Array.from({length:g},()=>[]);for(let i=0;i<F.length;i++){let t=F[i].map(Math.abs),a=t.find(x=>x>nd)-nd-1,v=t.filter(x=>x<=nd).map(x=>x-1);groups[a].push({i,v})}
 for(let a=0;a<g;a++){let rows=groups[a];assert(rows.length===4,"group");let tri=null;for(let j=0;j<4;j++){let set=rows.filter((_,k)=>j!==k),d=new Map;for(let q of set)for(let v of q.v)d.set(v,(d.get(v)||0)+1);if(d.size===3&&[...d.values()].every(v=>v===2)){tri=set;break}}assert(tri,"triangle");y0[a]=tri.reduce((z,r)=>z^b[r.i],0)}
 let E=[];for(let a=0;a<g;a++)for(let r of groups[a])E.push([...r.v,b[r.i]^y0[a],a]);return {E,y0}}
 function opt(E,nd,g){let best=Infinity,raw=Infinity;for(let x=0;x<2**nd;x++){sourceWords++;let w=Array(g).fill(0);for(let [i,j,b,a] of E)w[a]+=((x>>i)^(x>>j)^b)&1;raw=Math.min(raw,w.reduce((a,b)=>a+Math.min(b,4-b),0));best=Math.min(best,w.reduce((a,b)=>a+b,0))}return {raw,best}}
 function score(F,x){let E=0,t=0;for(let c of F){let w=c.reduce((a,v)=>a+Number(x[Math.abs(v)-1]!==+(v<0)),0);E+=+(w===0);t+=+(w%2===0)}return [E,t]}
 function perturb(F,n,q){let C=F.map(c=>c.slice());for(let k=0;k<q;k++){let v=1+rand(n),p=[],m=[];for(let i=0;i<C.length;i++)for(let j=0;j<3;j++){if(C[i][j]===v)p.push([i,j]);if(C[i][j]===-v)m.push([i,j])}let a=p[rand(p.length)],b=m[rand(m.length)];C[a[0]][a[1]]*=-1;C[b[0]][b[1]]*=-1}return C}
 let rows=[],C=formula(base(4));for(let k=0;k<20;k++){let F=perturb(C.F,C.n,k%9),{E,y0}=signed(F,C.nd),v=opt(E,C.nd,y0.length);assert(v.raw<=v.best&&v.best<=3*v.raw,"3-factor");let z=solveSigned(E,C.nd,v.best);assert(z!==null,"min YES");if(v.best>0)assert(solveSigned(E,C.nd,v.best-1)===null,"min NO");assert(score(F,z.concat(y0))[1]===v.best,"original anchor score");let s=2,a=solveSigned(E,C.nd,3*s);assert(a!==null||v.raw>s,"safe negative");if(a){let anchor=a.concat(y0),at=score(F,anchor)[1];assert(at<=3*s,"safe positive");if(k<4){let min=Infinity,near=0,md=0;for(let i=0;i<2**C.n;i++){fullWords++;let x=Array.from({length:C.n},(_,j)=>(i>>j)&1),[,w]=score(F,x);min=Math.min(min,w);if(w<=s){near++;let d=x.reduce((q,v,j)=>q+(v!==anchor[j]),0),e=x.reduce((q,v,j)=>q+(v!==(anchor[j]^+(j<C.nd))),0);md=Math.max(md,Math.min(d,e));assert(Math.min(d,e)<=161*(w+at),"cover")}}assert(min===v.raw,"independent min");rows.push({k,...v,anchor:at,near,maxDistance:md});continue}}rows.push({k,...v,anchor:a?score(F,a.concat(y0))[1]:null})}
 let growing=[];for(let l of [8,16,32,64]){let C=formula(base(l)),F=perturb(C.F,C.n,3),{E,y0}=signed(F,C.nd),a=solveSigned(E,C.nd,18);assert(a!==null,"three switches imply original t<=6 and signed <=18");let at=score(F,a.concat(y0))[1];assert(at<=18,"anchor bound");let dim="p cnf "+C.n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("");growing.push({n:C.n,m:F.length,N:8*dim.length,anchor:at,sha256:sha256(dim)})}
 return {rows,growing,compressions,labels,flowCalls,flowScans,sourceWords,fullWords}
}
console.log(JSON.stringify(run(),null,2));
