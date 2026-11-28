function sha(s){const K=[],H=[];for(let n=2;K.length<64;n++){let p=true;for(let j=2;j*j<=n;j++)if(n%j===0){p=false;break}if(p){if(H.length<8)H.push((Math.sqrt(n)%1*4294967296)>>>0);K.push((Math.cbrt(n)%1*4294967296)>>>0)}}let a=Array.from(s,c=>c.charCodeAt(0));let L=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);a.push(0,0,0,0,(L>>>24)&255,(L>>>16)&255,(L>>>8)&255,L&255);const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(R(x,7)^R(x,18)^(x>>>3))+w[j-7]+(R(y,17)^R(y,19)^(y>>>10)))|0)}let [b,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((R(b,2)^R(b,13)^R(b,22))+((b&c)^(b&d)^(c&d)))|0;[b,c,d,e,f,g,h,k]=[(t+u)|0,b,c,d,(e+t)|0,f,g,h]}[b,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[];let next=n;
 lines.forEach(line=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0)throw Error("clause");if(a.length===0){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}});
 const types=[],used=[],edges=[],groups=new Map();
 const V=t=>{types.push(t);used.push(0);return types.length-1};
 const P=v=>4*v+used[v]++;
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b))throw Error("not simple");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {format:"STRICT-EB4-v1",types,edges};
}

function audit(g){
 const n=g.types.length*4,p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),sz=new Int32Array(n).fill(1);let unions=0;
 function find(x){if(p[x]===x)return [x,0];const [r,t]=find(p[x]);s[x]^=t;p[x]=r;return [r,s[x]]}
 function join(a,b,t){unions++;let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==t)throw Error("inconsistent signed E");return}if(sz[x]<sz[y])[x,y]=[y,x];p[y]=x;s[y]=u^v^t;sz[x]+=sz[y]}
 for(const [a,b,t] of g.edges)join(a,b,t);g.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 const seen=new Map(),rows=[];let dup=0,localTests=0;
 g.types.forEach((t,i)=>{if(t!=="B")return;const ports=[0,1,2,3].map(j=>find(4*i+j));const ids=[...new Set(ports.map(x=>x[0]))].sort((a,b)=>a-b);const words=[];for(let x=0;x<2**ids.length;x++){localTests++;if(ports.reduce((a,[r,q])=>a+(((x>>ids.indexOf(r))&1)^q),0)===2)words.push(x)}const k=ids.join(",")+":"+words.join(",");if(seen.has(k)){dup++;seen.get(k).owners.push(i)}else{let row={ids,words,owners:[i]};rows.push(row);seen.set(k,row)}});
 // exact local fixed/equality relations are measured, not silently discarded.
 let fixed=0,pair=0;for(const r of rows){if(!r.words.length)throw Error("empty local");for(let a=0;a<r.ids.length;a++){if(r.words.every(x=>((x>>a)&1)===(r.words[0]>>a&1)))fixed++;for(let b=0;b<a;b++)if(r.words.every(x=>(((x>>a)^(x>>b))&1)===(((r.words[0]>>a)^(r.words[0]>>b))&1)))pair++}}
 // agreement star: each non-anchor occurrence receives a unique coordinate.
 const occ=new Map();rows.forEach((r,i)=>r.ids.forEach((v,j)=>{if(!occ.has(v))occ.set(v,[]);occ.get(v).push([i,j])}));
 let dim=0;const cols=rows.map(r=>r.ids.map(()=>0n));for(const O of occ.values()){for(let k=1;k<O.length;k++){const bit=1n<<BigInt(dim++);for(const [i,j] of [O[0],O[k]])cols[i][j]^=bit}}
 const D=rows.map((r,i)=>[...new Set(r.words.map(x=>cols[i].reduce((a,c,j)=>a^((x>>j&1)?c:0n),0n)))]);
 return {D,rows,dim,unions,dup,localTests,fixed,pair,carriers:occ.size,portMap:p.length};
}

function analyze(D,target=0n,cap=10000000){
 let ops=0;const tick=()=>{if(++ops>cap)throw Error("cap")};const basis=new Map();
 function reduce(x,B=basis){for(const [p,b] of B){tick();if(x&p)x^=b}return x}
 function add(x,B=basis){x=reduce(x,B);if(!x)return false;let p=1n<<BigInt(x.toString(2).length-1);B.set(p,x);return true}
 function rank(A){let B=new Map();for(let x of A)add(x,B);return B.size}
 function quotient(A){return [...new Set(A.map(x=>reduce(x)))]}
 function period(A){const S=new Set(A);return A.map(x=>x^A[0]).filter(p=>p&&A.every(x=>{tick();return S.has(x^p)}))}
 let shift=0n;for(const A of D)shift^=A[0];let R=D.map(A=>A.map(x=>x^A[0]));target^=shift;
 const initialRank=rank(R.flat()),initialOutside=reduce(target,(()=>{let B=new Map();for(let x of R.flat())add(x,B);return B})())!==0n;
 let sweeps=0, trace=[];while(true){let before=basis.size;sweeps++;for(let i=0;i<R.length;i++){let A=quotient(R[i]);for(let v of period(A))if(add(v))trace.push({i,v:v.toString(16)})}if(before===basis.size)break}
 R=R.map(quotient);let residual=R.filter(A=>A.length>1),rr=rank(residual.flat());let greedy=new Map(),chosen=[];for(let i=0;i<R.length;i++){for(let a=0;a<R[i].length;a++)for(let b=a+1;b<R[i].length;b++){let v=R[i][a]^R[i][b];if(add(v,greedy)){chosen.push([i,a,b]);a=R[i].length;b=R[i].length;break}}}
 // Deterministic multi-generator affine-cube packing: centered local cube through any word.
 let cube=new Map(),cubeChoices=[];for(let i=0;i<R.length;i++){const A=R[i],S=new Set(A);let best=null;for(let a=0;a<A.length;a++){for(let b=0;b<A.length;b++){if(a===b)continue;let u=A[a]^A[b];for(let c=0;c<A.length;c++){if(c===a||c===b)continue;let v=A[a]^A[c];tick();if(!S.has(A[a]^u^v))continue;let B=new Map(cube);add(u,B);add(v,B);if(!best||B.size>best.B.size)best={B,a,u,v}}let B=new Map(cube);add(u,B);if(!best||B.size>best.B.size)best={B,a,u,v:0n}}}if(best&&best.B.size>cube.size){cube=best.B;cubeChoices.push([i,best.a,best.u.toString(16),best.v.toString(16)])}}
 let pairTests=0,pairPeriod=0,pairCandidates=[]; // pair sums only if both share an actual quotient coordinate; capped
 const masks=R.map(A=>A.reduce((a,x)=>a|x,0n));
 outer:for(let i=0;i<R.length;i++)if(R[i].length>1)for(let j=i+1;j<R.length;j++)if(R[j].length>1&&(masks[i]&masks[j])){if(pairTests>=2000)break outer;pairTests++;let A=[...new Set(R[i].flatMap(x=>R[j].map(y=>{tick();return x^y})))];let pp=period(A);if(pp.length){pairPeriod++;if(pairCandidates.length<10)pairCandidates.push([i,j,pp.map(x=>x.toString(16))])}}
 return {initialRank,initialOutside,periodRank:basis.size,sweeps,residualRank:rr,residualOwners:residual.length,greedyRank:greedy.size,cubeRank:cube.size,pairTests,pairPeriod,pairCandidates,periodTrace:trace,selected:chosen,cubeChoices,ops,terminal:initialOutside?"NO":rr===0?"YES":greedy.size===rr||cube.size===rr?"AFFINE-SATURATED":"UNKNOWN"};
}
module.exports={sha,compile,audit,analyze};
