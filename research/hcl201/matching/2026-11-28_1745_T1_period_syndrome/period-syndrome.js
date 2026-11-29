function red(B,x,t=0n,W){for(const [k,[b,u]] of B){if(W)W.tests++;if((x>>BigInt(k))&1n){x^=b;t^=u;if(W)W.xors++}}return [x,t]}

function add(B,x,t=0n,W){[x,t]=red(B,x,t,W);if(!x)return false;let k=x.toString(2).length-1;B.set(k,[x,t]);let a=[...B].sort((a,b)=>b[0]-a[0]);B.clear();for(let z of a)B.set(...z);return true}

function prepare(F,periods,W){
 let O=new Map(),L=F.map(f=>f.B.map(()=>0n)),n=0;for(let i=0;i<F.length;i++)for(let j=0;j<F[i].B.length;j++){let x=F[i].B[j];if(!O.has(x))O.set(x,[i,j]);else{let [a,b]=O.get(x),v=1n<<BigInt(n++);L[i][j]^=v;L[a][b]^=v}}
 let img=(i,w)=>L[i].reduce((a,x,j)=>a^((w>>j&1)?x:0n),0n),P=new Map(),G=[],local=0;
 if(F.some(f=>!f.W.length))return {empty:true};
 if(periods)for(let i=0;i<F.length;i++){let S=F[i].W,T=new Set(S),Q=new Map();for(let a of S){let v=a^S[0],ok=true;for(let b of S){W.periodChecks++;if(!T.has(b^v)){ok=false;break}}if(ok)add(Q,BigInt(v),0n,W)}for(let [v] of Q.values()){local++;if(add(P,img(i,Number(v)),1n<<BigInt(G.length),W))G.push([i,Number(v)])}}
 let groups=[],offset=0n,words=0;for(let i=0;i<F.length;i++){let T=new Map();for(let w of F[i].W){let [s]=red(P,img(i,w),0n,W);if(!T.has(s))T.set(s,w);W.images++}let a=T.keys().next().value;offset^=a;groups.push([...T].map(([s,w])=>[s^a,w]));words+=T.size}
 let A=new Map();for(let R of groups)for(let [s] of R)add(A,s,0n,W);
 return {F,P,G,img,groups,offset,stats:{equalityRows:n,periodRank:P.size,localPeriods:local,rank:A.size,words,originalWords:F.reduce((s,f)=>s+f.W.length,0)}}
}

function greedy(F){let I=F.map((_,i)=>i),O=[],seen=new Set(),left=new Map();for(let f of F)for(let v of f.B)left.set(v,(left.get(v)||0)+1);while(I.length){let best=I[0],score=Infinity;for(let i of I){let s=F[i].B.reduce((a,v)=>a+(seen.has(v)?-1:1)-(left.get(v)===1?2:0),0);if(s<score){best=i;score=s}}O.push(best);I=I.filter(i=>i!==best);for(let v of F[best].B){seen.add(v);left.set(v,left.get(v)-1)}}return O}

function DP(P,order,W,stateCap=2048,visitCap=30000){
 if(P.empty)return {status:"NO",reason:"empty"};let R=order.map(i=>P.groups[i]),S=Array(R.length+1);S[R.length]=new Map();for(let i=R.length-1;i>=0;i--){let B=new Map(S[i+1]);for(let [v] of R[i])add(B,v,0n,W);S[i]=B}
 if(red(S[0],P.offset,0n,W)[0])return {status:"NO",reason:"linear",peak:0};let D=new Map([[0n,null]]),peak=1,width=0,A=new Map(),layers=[1],trans=0;
 for(let i=0;i<R.length;i++){for(let [v] of R[i])add(A,v,0n,W);let B=new Map(S[i+1]);for(let [v] of A.values())add(B,v,0n,W);width=Math.max(width,A.size+S[i+1].size-B.size);let next=new Map();for(let [s,back] of D)for(let [v,w] of R[i]){if(++trans>visitCap)return {status:"UNKNOWN",reason:"transition-cap",peak,width,layers,trans};let a=s^v;if(next.has(a)||red(S[i+1],P.offset^a,0n,W)[0])continue;next.set(a,{back,i:order[i],w});if(next.size>stateCap)return {status:"UNKNOWN",reason:"state-cap",peak:Math.max(peak,next.size),width,layers,trans}}
 D=next;peak=Math.max(peak,D.size);layers.push(D.size);if(!D.size)return {status:"NO",peak,width,layers,trans,reason:"empty-frontier"}}
 if(!D.has(P.offset))return {status:"NO",peak,width,layers,trans,reason:"target"};let words=Array(R.length);for(let q=D.get(P.offset);q;q=q.back)words[q.i]=q.w;let z=words.reduce((a,w,i)=>a^P.img(i,w),0n),[r,t]=red(P.P,z,0n,W);if(r)throw Error("lift");P.G.forEach(([i,v],j)=>{if((t>>BigInt(j))&1n)words[i]^=v});let val=new Map();for(let i=0;i<P.F.length;i++){let f=P.F[i],w=words[i];if(!f.W.includes(w))throw Error("period lift");for(let j=0;j<f.B.length;j++){let x=f.B[j],b=w>>j&1;if(val.has(x)&&val.get(x)!==b)throw Error("tag lift");val.set(x,b)}}return {status:"YES",peak,width,layers,trans,words}
}

function fresh(){return {periodChecks:0,tests:0,xors:0,images:0}}

function overlap(F,limit=3000000){let T=F.map(f=>({B:f.B.slice(),W:f.W.slice()})),E=[],work=0,deleted=0;for(let i=0;i<T.length;i++)for(let j=0;j<i;j++){let a=T[i].B.map((v,k)=>[k,T[j].B.indexOf(v)]).filter(z=>z[1]>=0);if(a.length)E.push([i,j,a])}function proj(w,a,k){return a.reduce((v,x,i)=>v|(((w>>x[k])&1)<<i),0)}let ch=true;while(ch){ch=false;for(let [i,j,a] of E){let X=T[i].W,Y=T[j].W,U=new Set(X.map(w=>proj(w,a,0))),V=new Set(Y.map(w=>proj(w,a,1)));work+=2*(X.length+Y.length)*a.length;if(work>limit)return {status:"CAP",T,work,deleted,edges:E.length};let X1=X.filter(w=>V.has(proj(w,a,0))),Y1=Y.filter(w=>U.has(proj(w,a,1)));if(X1.length<X.length||Y1.length<Y.length){ch=true;deleted+=X.length+Y.length-X1.length-Y1.length;T[i].W=X1;T[j].W=Y1}if(!X1.length||!Y1.length)return {status:"NO",T,work,deleted,edges:E.length}}}return {status:"CLOSED",T,work,deleted,edges:E.length}}

function trial(F){let T=overlap(F),arms=[];for(let [name,Z] of [["raw",F],["closed",T.T]])for(let periods of [false,true]){let C=fresh(),P=prepare(Z,periods,C);for(let kind of ["natural","greedy"]){let O=kind==="natural"?Z.map((_,i)=>i):greedy(Z),W=fresh(),a=DP(P,O,W);arms.push({name,periods,kind,...a,stats:P.stats,prep:C,work:W})}}return {closure:T.status,work:T.work,deleted:T.deleted,edges:T.edges,arms}}

function brute(F){let V=[...new Set(F.flatMap(f=>f.B))];for(let x=0;x<2**V.length;x++)if(F.every(f=>f.W.includes(f.B.reduce((w,v,i)=>w|(((x>>V.indexOf(v))&1)<<i),0))))return "YES";return "NO"}

function controls(){let seed=20261128,rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)},out=[];for(let k=0;k<100;k++){let n=3+rnd(6),m=3+rnd(7),F=[];for(let i=0;i<m;i++){let B=[...new Set(Array.from({length:2+rnd(2)},()=>rnd(n)))].sort((a,b)=>a-b),W=[];for(let w=0;w<2**B.length;w++)if(rnd(5)<3)W.push(w);if(!W.length)W.push(rnd(2**B.length));if(k%3===0){const V=W.map(w=>w^((1<<B.length)-1));W=[...new Set([...W,...V])]}F.push({B,W})}let expect=brute(F),R=trial(F);if(R.arms.some(a=>a.status!==expect))throw Error("control disagreement "+k);out.push({F,expect,R})}return out}
