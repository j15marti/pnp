function sha256(s) {
 const k=[],h=[];for(let n=2;k.length<64;n++){let prime=true;for(let i=2;i*i<=n;i++)if(n%i===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(n)%1*2**32)>>>0);k.push((Math.cbrt(n)%1*2**32)>>>0)}}
 const a=Array.from(s,c=>c.charCodeAt(0));if(a.some(x=>x>127))throw Error("ASCII");let L=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(L/2**(8*i))&255);
 const R=(x,n)=>(x>>>n)|(x<<(32-n));let w=new Uint32Array(64);
 for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++)w[i]=(a[o+4*i]<<24)|(a[o+4*i+1]<<16)|(a[o+4*i+2]<<8)|a[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))>>>0}
 let [A,B,C,D,E,F,G,H]=h;for(let i=0;i<64;i++){let t=(H+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+k[i]+w[i])>>>0,u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))>>>0;[A,B,C,D,E,F,G,H]=[(t+u)>>>0,A,B,C,(D+t)>>>0,E,F,G]}[A,B,C,D,E,F,G,H].forEach((v,i)=>h[i]=(h[i]+v)>>>0)}
 return h.map(x=>x.toString(16).padStart(8,"0")).join("");
}

function parse(s){return s.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))}

function match(F){
 const A=F.map(c=>[...new Set(c.map(Math.abs))]),vm=new Map(),cm=new Map();let scans=0;
 function aug(i,seen){for(const v of A[i]){scans++;if(seen.has(v))continue;seen.add(v);if(!vm.has(v)||aug(vm.get(v),seen)){vm.set(v,i);cm.set(i,v);return true}}return false}
 for(let i=0;i<F.length;i++)aug(i,new Set());
 const S=new Set(),V=new Set(),q=[];for(let i=0;i<F.length;i++)if(!cm.has(i)){S.add(i);q.push(i)}
 for(let j=0;j<q.length;j++)for(const v of A[q[j]]){scans++;if(!V.has(v)){V.add(v);if(!vm.has(v))throw Error("augmenting path");let i=vm.get(v);if(!S.has(i)){S.add(i);q.push(i)}}}
 const assignment=new Map();for(const [i,v] of cm)if(!S.has(i))assignment.set(v,F[i].find(l=>Math.abs(l)===v)>0);
 let checks=0;const union=new Set(),used=new Set();for(const [i,v] of cm){if(used.has(v)||!F[i].some(l=>Math.abs(l)===v))throw Error("matching");used.add(v)}
 for(let i=0;i<F.length;i++){const c=F[i];if(S.has(i)){for(const l of c){checks++;union.add(Math.abs(l));if(assignment.has(Math.abs(l)))throw Error("touch core")}}else{if(!c.some(l=>{checks++;return assignment.has(Math.abs(l))&&assignment.get(Math.abs(l))===(l>0)}))throw Error("outside unsatisfied")}}
 if(S.size-union.size!==F.length-cm.size)throw Error("Hall mismatch");
 return {deficiency:F.length-cm.size,matching:cm.size,core:S.size,coreVars:V.size,removed:F.length-S.size,scans,checks,coreIds:[...S].sort((a,b)=>a-b).map(i=>i+1),matchingPairs:[...cm].map(([i,v])=>[i+1,v]),autarky:[...assignment]};
}

function close(F){let A=new Map(),steps=0,scans=0;for(;;){let changed=false;for(const c of F){let sat=false,U=[];for(const l of c){scans++;if(!A.has(Math.abs(l)))U.push(l);else if(A.get(Math.abs(l))===(l>0)){sat=true;break}}if(sat)continue;if(!U.length)return {conflict:true,steps,scans};if(U.length===1){A.set(Math.abs(U[0]),U[0]>0);changed=true;steps++}}if(!changed){const sign=new Map();for(const c of F){if(c.some(l=>A.has(Math.abs(l))&&A.get(Math.abs(l))===(l>0)))continue;for(const l of c){scans++;if(!A.has(Math.abs(l)))sign.set(Math.abs(l),(sign.get(Math.abs(l))||0)|(l>0?1:2))}}for(const [v,s] of sign)if(s!==3){A.set(v,s===1);steps++;changed=true}}if(!changed)return {conflict:false,steps,scans};}}

function collapse(F){const key=c=>[...c].sort((a,b)=>a-b).join(","),map=new Map(F.map((c,i)=>[key(c),i])),out=new Map(),used=new Set();let probes=0;
 for(let i=0;i<F.length;i++){let c=F[i];if(c.length!==3)continue;for(let j=0;j<3;j++){probes++;let d=c.slice();d[j]=-d[j];let t=map.get(key(d));if(t!==undefined&&t!==i){let a=c.filter((_,k)=>k!==j);out.set(key(a),{clause:a,parents:[i+1,t+1]});used.add(i);used.add(t)}}}
 return {out:[...out.values()],covered:used.size,probes};}

function ring(n,unsat){let F=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,s=unsat&&i===n-1;let cs=s?[[a,b],[-a,-b]]:[[-a,b],[a,-b]];for(let c of cs)for(let z of [n+1,-n-1])F.push([...c,z])}return F}

function satcheck(F,A,skip=-1){let scans=0;for(let i=0;i<F.length;i++){if(i===skip)continue;let sat=false;for(let l of F[i]){scans++;if(Boolean(A[Math.abs(l)])===(l>0)){sat=true;break}}if(!sat)throw Error("witness failure")}return scans}

function ringProof(n,F,unsat){let r=collapse(F),B=r.out.map(x=>x.clause),keys=new Set(B.map(c=>c.slice().sort((a,b)=>a-b).join(",")));if(r.covered!==F.length)throw Error("collapse");let parity=0;
 for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,has=(x,y)=>keys.has([x,y].sort((a,b)=>a-b).join(","));if(has(-a,b)&&has(a,-b)){}else if(has(a,b)&&has(-a,-b))parity^=1;else throw Error("no XOR pair")}
 if(parity!==Number(unsat))throw Error("parity");
 let scans=0,witnesses=0;if(!unsat){scans+=satcheck(F,new Uint8Array(n+2));witnesses++}else for(let j=0;j<F.length;j++){let e=Math.floor(j/4),A=new Uint8Array(n+2),a=e+1,b=(e+1)%n+1;let l=F[j][0];A[a]=Number(l<0);A[n+1]=Number(F[j][2]<0);
 // Start at a, traverse backwards along every edge except e.
 let cur=a;for(let k=0;k<n-1;k++){let prev=cur===1?n:cur-1;A[prev]=A[cur]^(prev===n?1:0);cur=prev}
 if(cur!==b||F[j].some(l=>Boolean(A[Math.abs(l)])===(l>0)))throw Error("wrong omitted clause");scans+=satcheck(F,A,j);witnesses++}
 return {pairs:B.length,probes:r.probes,parity,witnesses,witnessLiteralScans:scans};
}
module.exports={sha256,parse,match,close,collapse,ring,satcheck,ringProof};
