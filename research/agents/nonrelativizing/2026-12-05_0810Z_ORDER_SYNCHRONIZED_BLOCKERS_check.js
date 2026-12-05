// OSB finite controls; not a performance or space benchmark.
function checker(){
 let seed=20261205;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const perm=n=>{let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 const pref=a=>{let p=[0];for(let x of a)p.push(p.at(-1)|(1<<x));return p};
 const make=(n,w)=>({order:perm(n),w,trans:Array.from({length:n},()=>Array.from({length:w},()=>[rnd(w),rnd(w)])),accept:Array.from({length:w},()=>rnd(2))});
 const run=(a,x)=>{let s=0;for(let i=0;i<a.order.length;i++)s=a.trans[i][s][(x>>a.order[i])&1];return a.accept[s]};
 const schedule=(a,b)=>{let n=a.length,P=pref(a),Q=pref(b),D=Array.from({length:n+1},()=>Array(n+1).fill(Infinity)),par=Array.from({length:n+1},()=>Array(n+1));D[0][0]=0;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){if(i+j===0)continue;let c=pop(P[i]^Q[j]),opts=[];if(i)opts.push([i-1,j,1]);if(j)opts.push([i,j-1,2]);if(i&&j&&a[i-1]===b[j-1])opts.push([i-1,j-1,3]);for(let [u,v,s] of opts){let z=Math.max(c,D[u][v]);if(z<D[i][j]){D[i][j]=z;par[i][j]=[u,v,s]}}}let i=n,j=n,path=[];while(i+j){let [u,v,s]=par[i][j];path.push(s);i=u;j=v}return [D[n][n],path.reverse()]};
 const count=(a,b,path,q)=>{let i=0,j=0,P=0,Q=0,peak=0,D=new Map([["0,0,0",1]]);for(let s of path){let v=s&1?a.order[i]:b.order[j],bit=1<<v,E=new Map(),pending=P^Q;for(let [key,c] of D){let [u,w,h]=key.split(",").map(Number);for(let z of (pending&bit?[(h>>v)&1]:[0,1])){let nu=s&1?a.trans[i][u][z]:u,nw=s&2?b.trans[j][w][z]:w,nh=pending&bit||s===3?h&~bit:h|(z<<v),k=[nu,nw,nh].join(",");E.set(k,((E.get(k)||0)+c)%q)}}if(s&1){i++;P|=bit}if(s&2){j++;Q|=bit}peak=Math.max(peak,pop(P^Q));D=E}let t=0;for(let [key,c] of D){let [u,w,h]=key.split(",").map(Number);if(h)throw Error("pending");t=(t+c*a.accept[u]*b.accept[w])%q}return [t,peak]};
 const evalF=(a,r,q)=>{let f=Array(a.w).fill(0);f[0]=1;for(let i=0;i<a.order.length;i++){let x=r[a.order[i]],g=Array(a.w).fill(0);for(let j=0;j<a.w;j++)for(let z=0;z<2;z++){let k=a.trans[i][j][z];g[k]=(g[k]+f[j]*(z?x:1-x))%q}f=g}return (f.reduce((s,v,i)=>s+v*a.accept[i],0)%q+q)%q};
 let comparisons=0,extension=0,hardness=0,reverse=0;
 for(let t=0;t<700;t++){let n=1+rnd(8),a=make(n,3),b=make(n,4),[k,p]=schedule(a.order,b.order),actual=0;for(let x=0;x<1<<n;x++)actual+=run(a,x)*run(b,x);for(let q of [3,5,101]){let [c,peak]=count(a,b,p,q);if(c!==actual%q||peak!==k)throw Error("count");comparisons++}let q=101,r=Array.from({length:n},()=>rnd(q)),want=0;for(let x=0;x<1<<n;x++){let c=run(a,x);for(let i=0;i<n;i++)c=c*(((x>>i)&1)?r[i]:1-r[i])%q;want=(want+c)%q}if(evalF(a,r,q)!==(want+q)%q)throw Error("extension");extension++}
 for(let n=1;n<=12;n++){let a=Array.from({length:n},(_,i)=>i),b=a.slice().reverse();if(schedule(a,a)[0]!==0||schedule(a,b)[0]!==n-1)throw Error("reverse");reverse++}
 // Literal occurrence assignment vs original satisfying assignment, all variables active.
 for(let t=0;t<120;t++){let n=3+rnd(3),m=2+rnd(3),clauses=Array.from({length:m},()=>Array.from({length:3},()=>[rnd(n),rnd(2)]));let active=[...new Set(clauses.flat().map(v=>v[0]))],a=0,b=0;for(let x=0;x<1<<active.length;x++)if(clauses.every(c=>c.some(([j,s])=>((x>>active.indexOf(j))&1)===s)))a++;for(let x=0;x<1<<(3*m);x++){let vals=new Map(),good=true;for(let i=0;i<3*m;i++){let v=clauses[Math.floor(i/3)][i%3][0],z=(x>>i)&1;if(vals.has(v)&&vals.get(v)!==z){good=false;break}vals.set(v,z)}if(good&&clauses.every((c,i)=>c.some(([j,s],l)=>((x>>(3*i+l))&1)===s)))b++}if(a!==b)throw Error("parsimonious");hardness++}
 return {comparisons,extension,hardness,reverse,failures:0};
}
console.log(checker());
