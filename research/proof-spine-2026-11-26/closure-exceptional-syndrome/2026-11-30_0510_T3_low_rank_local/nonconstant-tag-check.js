function run(){
const bit=i=>1n<<BigInt(i),has=(x,i)=>!!(x&bit(i)),pc=x=>{let k=0;while(x){x&=x-1n;k++}return k},par=x=>pc(x)%2,mask=c=>c.reduce((a,l)=>a^bit(Math.abs(l)-1),0n),assert=(p,m)=>{if(!p)throw Error(m)};
const block=[[5,1,-6],[-4,6,3],[-5,-3,-2],[6,4,-2],[-6,3,2],[5,2,-1],[-3,-4,-1],[4,1,-5]],S=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]],NO=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>S(p,4+3*i,5+3*i,6+3*i)),YES=NO.map(c=>c.slice());YES[0][0]=-1;YES[10][0]=1;
let fullWords=0,sparseProbes=0,lifts=0,ballWords=0,comparisons=0,acqDistances=0,groupProducts=0,connectedSets=0;
function validate(F,n){let d=Array.from({length:n},()=>[0,0]),seen=new Set;for(const c of F){assert(new Set(c.map(Math.abs)).size===3,"arity");const k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"unique");seen.add(k);for(const l of c)d[Math.abs(l)-1][+(l<0)]++}assert(d.every(z=>z[0]===2&&z[1]===2),"balance")}
function basis(rows){let B=new Map;for(let [x,y] of rows){while(x){const p=x.toString(2).length-1;if(!B.has(p)){B.set(p,[x,y]);break}const [a,b]=B.get(p);x^=a;y^=b}}return B}
function solve(B,x){let y=0n;while(x){const p=x.toString(2).length-1;if(!B.has(p))return null;const [a,b]=B.get(p);x^=a;y^=b}return y}
function chart(F,n){const M=F.map(mask),C=basis(M.map((x,i)=>[x,bit(i)])),J=Array.from({length:n},(_,i)=>i).filter(i=>!C.has(i)),G=J.reduce((z,i)=>z|bit(i),0n),keep=(bit(n)-1n)^G,P=basis(M.map((x,i)=>[x&keep,bit(i)])),b=F.reduce((z,c,i)=>z|((c.filter(l=>l<0).length%2===0)?bit(i):0n),0n);
let rows=Array(n).fill(0n),cols=Array(F.length).fill(0n);
for(let v=0;v<n;v++)if(!has(G,v)){
 let vars=new Set([v]),ids=new Set,z=null;for(let r=0;r<=n;r++){for(let i=0;i<M.length;i++)if([...vars].some(j=>has(M[i],j)))ids.add(i);z=solve(basis([...ids].sort((a,b)=>a-b).map(i=>[M[i]&keep,bit(i)])),bit(v));if(z!==null)break;for(const i of ids)for(const l of F[i])vars.add(Math.abs(l)-1)}
 assert(z!==null,"recover");rows[v]=z;for(let i=0;i<M.length;i++)if(has(z,i))cols[i]|=bit(v)}
 const ax=x=>M.reduce((z,r,i)=>z|(par(x&r)?bit(i):0n),0n),apply=(H,y)=>H.reduce((z,c,i)=>has(y,i)?z^c:z,0n);
 for(let v=0;v<n;v++)if(!has(G,v))assert(apply(cols,ax(bit(v)))===bit(v),"left inverse");
 // Every column of A has weight four, so all-one syndrome row annihilates A.
 const H=cols.map(c=>c^keep);for(let v=0;v<n;v++)if(!has(G,v))assert(apply(H,ax(bit(v)))===bit(v),"perturbed inverse");
 function acquire(H,a,B){let U=[],span=[0n];for(;;){let far=null;for(const c of H){let mn=Infinity;for(const v of span){mn=Math.min(mn,pc(c^v));acqDistances++}if(mn>(a+1)*B){far=c;break}}if(far===null)break;assert(U.length<a,"promised rank");U.push(far);span=span.concat(span.map(v=>v^far))}
 const tags=H.map(c=>{let best=0;for(let i=1;i<span.length;i++){acqDistances++;if(pc(c^span[i])<pc(c^span[best]))best=i}return best});const R=H.map((c,i)=>c^span[tags[i]]);assert(R.every(x=>pc(x)<=(a+1)*B),"residual cap");return {U,span,tags,R}}
 const B=Math.max(...cols.map(pc)),D=acquire(H,1,B),Q={span:[0n,keep],tags:H.map(()=>1),R:cols}; // exact known rank-one certificate, independently verify
 const gauge=g=>J.reduce((z,v,j)=>g&(1<<j)?z|bit(v):z,0n);
 return {M,J,G,keep,b,ax,apply,H,B,D,Q,gauge}
}
function score(F,x){let e=0,t=0;for(const c of F){const k=c.reduce((z,l)=>z+(+(has(x,Math.abs(l)-1)!==(l<0))),0);e+=+(k===0);t+=+(k%2===0)}return [e,t]}
const add=(M,k,v=1n)=>{let z=(M.get(k)||0n)+v;if(z)M.set(k,z);else M.delete(k)},cmp=(A,B)=>{for(const k of new Set([...A.keys(),...B.keys()])){comparisons++;assert((A.get(k)||0n)===(B.get(k)||0n),"count "+k)}};
function tag(D,s){let t=0;for(let i=0;i<D.tags.length;i++)if(has(s,i))t^=D.tags[i];return t}
function center(C,D,g,t){const u=C.gauge(g);return u^C.apply(C.H,C.b^C.ax(u))^D.span[t]}
function histFull(F,C,n,s){let M=new Map;for(let i=0;i<2**n;i++){fullWords++;const x=BigInt(i),[e,t]=score(F,x);if(t<=s)add(M,`${e},${t}`)}return M}
function direct(F,C,s,D){let M=new Map;const B=Math.max(...D.R.map(pc));
 for(let g=0;g<2**C.J.length;g++){const u=C.gauge(g);function rec(z,j,k){sparseProbes++;const x=u^C.apply(C.H,z^C.b^C.ax(u));if((C.ax(x)^C.b)===z){const [e,t]=score(F,x);assert(t===k,"score");assert(pc(x^center(C,D,g,tag(D,z)))<=B*s,"cover");lifts++;add(M,`${e},${t}`)}if(k<s)for(let i=j;i<F.length;i++)rec(z^bit(i),i+1,k+1)}rec(0n,0,0)}return M}
// Independent filtered ball oracle, only on small controls; enumeration not the claimed algorithm.
function balls(F,C,n,s,D){let M=new Map,B=Math.max(...D.R.map(pc));for(let g=0;g<2**C.J.length;g++)for(let h=0;h<D.span.length;h++){const a=center(C,D,g,h),u=C.gauge(g);for(let i=0;i<2**n;i++){const x=BigInt(i);if((x&C.G)!==u||pc(x^a)>B*s)continue;ballWords++;const z=C.ax(x)^C.b;if(pc(z)>s||tag(D,z)!==h)continue;const [e,t]=score(F,x);add(M,`${e},${t}`)}}return M}
// Test connected formal coefficients with XOR group tags at radius 2, independent full-radius ball oracle above.
function local(F,C,n,D,a,L){const adj=Array.from({length:n},()=>new Set);for(const c of F)for(const l of c)for(const q of c)if(Math.abs(l)!==Math.abs(q))adj[Math.abs(l)-1].add(Math.abs(q)-1);
 const parse=k=>k.split(",").map(Number),key=(j,e,t,h)=>[j,e,t,h].join(","),mul=(A,B)=>{let R=new Map;for(const [ka,av] of A){const [i,e,t,h]=parse(ka);for(const [kb,bv] of B){const [j,f,u,v]=parse(kb);if(i+j<=L){add(R,key(i+j,e+f,t+u,h^v),av*bv);groupProducts++}}}return R};
 const logder=Z=>{let H=new Map;for(let j=1;j<=L;j++){let Q=new Map;for(const [k,v] of Z)if(parse(k)[0]===j)add(Q,k,BigInt(j)*v);for(const [k,v] of mul(H,Z))if(parse(k)[0]===j)add(Q,k,-v);for(const [k,v] of Q)add(H,k,v)}return H};
 const inv=H=>{let Z=new Map([[key(0,0,0,0),1n]]);for(let j=1;j<=L;j++)for(const [k,v] of mul(H,Z))if(parse(k)[0]===j){assert(v%BigInt(j)===0n,"division");add(Z,k,v/BigInt(j))}return Z};
 const [e0,t0]=score(F,a),h0=tag(D,C.ax(a)^C.b),val=x=>{const [e,t]=score(F,x);return [e-e0,t-t0,tag(D,C.ax(x)^C.b)^h0]};
 const subsets=(T,fn)=>{for(let i=0;i<2**T.length;i++)fn(T.filter((_,j)=>i&(1<<j)))};
 const vars=Array.from({length:n},(_,i)=>i).filter(i=>!has(C.G,i));let layer=vars.map(i=>[i]),H=new Map;
 for(let k=1;k<=L;k++){for(const T of layer){connectedSets++;subsets(T,U=>{let Z=new Map;subsets(U,S=>{const x=S.reduce((v,i)=>v^bit(i),a);add(Z,key(S.length,...val(x)))});for(const [p,v] of logder(Z))add(H,p,(T.length-U.length)%2?-v:v)})}
 let next=new Map;if(k<L)for(const T of layer)for(const i of T)for(const j of adj[i])if(!has(C.G,j)&&!T.includes(j)){let U=[...T,j].sort((a,b)=>a-b);next.set(U.join(","),U)}layer=[...next.values()]}
 const ref=new Map;function rec(x,i,k){add(ref,key(k,...val(x)));if(k<L)for(let j=i;j<vars.length;j++)rec(x^bit(vars[j]),j+1,k+1)}rec(a,0,0);cmp(inv(H),ref)
}
const shift=(F,i)=>F.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+i)));
function chain(g){let F=Array.from({length:g},(_,i)=>shift(block,6*i)).flat();for(let i=0;i<g-1;i++){let a=F[8*i+6],b=F[8*(i+1)+7],p;for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(Math.sign(a[j])===Math.sign(b[k]))p=[j,k];assert(p,"seam");let [j,k]=p;[a[j],b[k]]=[b[k],a[j]]}return F}
let rows=[];
for(const [F,n,label] of [[NO,15,"NO"],[YES,15,"YES"],...[1,2,4,8,16].map(g=>[chain(g),6*g,"chain"])]){
 validate(F,n);const C=chart(F,n),s=2,A=direct(F,C,s,C.Q),B=direct(F,C,s,C.D);cmp(A,B);
 if(n<=15){cmp(A,histFull(F,C,n,s));cmp(A,balls(F,C,n,s,C.Q));cmp(A,balls(F,C,n,s,C.D))}
 const v=Array.from({length:n},(_,i)=>i).find(i=>!has(C.G,i)&&has(C.M[0],i));assert(v!==undefined,"tag pivot");
 const w=bit(v);const Q2={span:[0n,C.keep,w,C.keep^w],tags:C.Q.tags.map((t,i)=>i===0?t^2:t),R:C.Q.R.map((z,i)=>i===0?z^w:z)};
 for(let i=0;i<F.length;i++)assert((Q2.R[i]^Q2.span[Q2.tags[i]])===C.H[i],"rank-two decomposition");
 assert(tag(Q2,C.ax(0n)^C.b)!==tag(Q2,C.ax(w)^C.b),"nonconstant attainable tag");
 cmp(A,direct(F,C,s,Q2));if(n<=15)cmp(A,balls(F,C,n,s,Q2));
 for(let t=0;t<Q2.span.length;t++)local(F,C,n,Q2,center(C,Q2,0,t),2);
 const full=n===15?histFull(F,C,n,F.length):null;if(full)assert([...full.keys()].some(k=>k.startsWith("0,"))===(label==="YES"),"label");
 rows.push({n,label,d:C.J.length,denseB:Math.max(...C.H.map(pc)),givenB:C.B,acquiredRank:C.D.U.length,acquiredB:Math.max(...C.D.R.map(pc)),hist:[...A].sort().map(([k,v])=>[k,v.toString()])})
}
return {rows,fullWords,sparseProbes,lifts,ballWords,comparisons,acqDistances,groupProducts,connectedSets}
}
console.log(JSON.stringify(run(),null,2));
