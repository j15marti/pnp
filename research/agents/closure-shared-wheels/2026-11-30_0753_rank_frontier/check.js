function sha256(s){
 const bytes=Array.from(s,c=>c.charCodeAt(0));if(bytes.some(x=>x>127))throw Error("ASCII only");const len=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let j=7;j>=0;j--)bytes.push(Math.floor(len/2**(j*8))%256);
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let p=0;p<bytes.length;p+=64){let w=[];for(let j=0;j<16;j++)w[j]=(bytes[p+4*j]<<24)|(bytes[p+4*j+1]<<16)|(bytes[p+4*j+2]<<8)|bytes[p+4*j+3];for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(R(a,7)^R(a,18)^(a>>>3))+w[j-7]+(R(b,17)^R(b,19)^(b>>>10)))|0;}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g];} [a,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)|0);}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}

function checkRun(sha256){
 const ok=(v,m)=>{if(!v)throw Error(m)}, ledger={rowXors:0,transitions:0,validTransitions:0,coefficientAdds:0,bruteWords:0,histComparisons:0,rankIdentityChecks:0,compatibilityPairs:0};let seed=58321;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const bit=i=>1n<<BigInt(i), pivot=v=>v.toString(2).length-1, basis=()=>new Map(), vectors=B=>[...B.values()].map(a=>a[0]);
 function red(B,v,b=0n){while(v){let p=pivot(v);if(!B.has(p)){let keys=[...B.keys()].filter(k=>k<p).sort((x,y)=>y-x);for(let k of keys)if(v&bit(k)){let [a,c]=B.get(k);v^=a;b^=c;ledger.rowXors++}break}let [a,c]=B.get(p);v^=a;b^=c;ledger.rowXors++}return [v,b]}
 function add(B,v,b=0n){[v,b]=red(B,v,b);if(!v)return b===0n;B.set(pivot(v),[v,b]);return true}
 function span(xs){let B=basis();for(let v of xs)add(B,v);return B}
 function inter(A,B){let T=basis(),out=[];for(let v of vectors(A)){let [r]=red(B,v);let [s,w]=red(T,r,v);if(!s){if(w)out.push(w)}else T.set(pivot(s),[s,w])}let rank=span([...vectors(A),...vectors(B)]).size;ok(out.length===A.size+B.size-rank,"intersection");ledger.rankIdentityChecks++;return out}
 function evalAt(B,v){let [a,b]=red(B,v);ok(a===0n,"undefined eval");return Number(b)}
 function bind(B,vs,x){for(let i=0;i<vs.length;i++)if(!add(B,vs[i],BigInt(x>>i&1)))return false;return true}
 function key(B,vs){let x=0;for(let i=0;i<vs.length;i++)x+=evalAt(B,vs[i])*2**i;return x}
 function validate(F,n){let deg=Array.from({length:n},()=>[0,0]),seen=new Set();for(let c of F){ok(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let s=c.slice().sort((a,b)=>a-b).join(",");ok(!seen.has(s),"duplicate");seen.add(s);for(let l of c)deg[Math.abs(l)-1][l<0?1:0]++}ok(F.length*3===4*n&&deg.every(d=>d[0]===2&&d[1]===2),"balance")}
 function dimacs(F,n){return "p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")}
 function sumHist(H){return [...H.values()].reduce((s,x)=>s+x,0n)}
 function increment(H,k,x){H.set(k,(H.get(k)||0n)+x);ledger.coefficientAdds++}
 function equal(A,B){ok(A.size===B.size&&[...A].every(([k,v])=>B.get(k)===v),"hist mismatch");ledger.histComparisons++}
 function solve(F,n,sig=null,pins=[]){
  let G=basis(),m=F.length,step=m+1;
  if(sig)for(let i=0;i<m;i++){let c=F[i],a=c.reduce((v,l)=>v^bit(Math.abs(l)-1),0n),b=BigInt(sig[i]^c.reduce((s,l)=>s^(l<0?1:0),0));if(!add(G,a,b))return {H:new Map(),w:0,D:0,peak:0}}
  for(let [i,x] of pins)if(!add(G,bit(i),BigInt(x)))return {H:new Map(),w:0,D:0,peak:0};
  let forms=F.map(c=>c.map(l=>red(G,bit(Math.abs(l)-1),BigInt(l<0?1:0)))),P=forms.map(f=>vectors(span(f.map(x=>x[0])))),suf=Array(m+1);suf[m]=basis();
  for(let i=m-1;i>=0;i--){suf[i]=new Map(suf[i+1]);for(let v of P[i])add(suf[i],v)}
  let L=basis(),prev=[],D=n-G.size,w=0,peak=1,dp=new Map([[0,new Map([[0,1n]])]]);
  for(let i=0;i<m;i++){
   for(let v of P[i])add(L,v);let next=inter(L,suf[i+1]);w=Math.max(w,next.length);ok(w<=20,"test width budget");
   let local=[];for(let x=0;x<2**P[i].length;x++){let B=basis();ok(bind(B,P[i],x),"local basis");let t=forms[i].reduce((s,[v,b])=>s+(evalAt(B,v)^Number(b)),0);local.push({x,shift:(t===0?step:0)+(t%2===0?1:0)})}
   let nd=new Map();for(let [s,H] of dp)for(let {x,shift} of local){ledger.transitions++;let B=basis();ok(bind(B,prev,s),"prev basis");if(!bind(B,P[i],x))continue;ledger.validTransitions++;let a=key(B,next);if(!nd.has(a))nd.set(a,new Map());let Z=nd.get(a);for(let [k,v] of H)increment(Z,k+shift,v)}
   dp=nd;prev=next;peak=Math.max(peak,dp.size);
  }
  let H=dp.get(0)||new Map(),mul=1n<<BigInt(D-L.size);for(let [k,v] of H)H.set(k,v*mul);ok(sumHist(H)===(1n<<BigInt(D)),"mass");return {H,w,D,peak}
 }
 function brute(F,n,sig=null,pins=[]){let H=new Map(),m=F.length;for(let x=0;x<2**n;x++){ledger.bruteWords++;if(!pins.every(([i,b])=>(x>>i&1)===b))continue;let e=0,t=0,valid=true;for(let i=0;i<m;i++){let a=F[i].reduce((s,l)=>s+((x>>(Math.abs(l)-1)&1)^(l<0?1:0)),0);if(sig&&sig[i]!==a%2){valid=false;break}e+=+(a===0);t+=+(a%2===0)}if(valid)increment(H,e*(m+1)+t,1n)}return H}
 function energy(H,m){let A=new Map();for(let [k,v] of H)increment(A,Math.floor(k/(m+1)),v);return A}
 function roots(){let F=[],next=1;function S(a,b,c){let p=++next,q=++next,r=++next;F.push([a,-p,q],[b,-q,r],[c,p,-r],[p,q,r],[-p,-q,-r])}for(let x of [1,-1]){let y=++next;S(x,y,y);S(x,-y,-y)}let G=F.map(c=>c.slice()),u=G.findIndex(c=>c.includes(1)),v=G.findIndex(c=>c.includes(-1));G[u][G[u].indexOf(1)]=-1;G[v][G[v].indexOf(-1)]=1;return [F,G]}
 let controls=roots().map((F,i)=>({F,n:15,label:i?"BKS-YES":"BKS-NO"}));for(let n of [6,9,12])for(let j=0;j<6;j++){let F=[];for(let q=0;q<4;q++){let a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<n;i+=3)F.push(a.slice(i,i+3).map(x=>q<2?x:-x))}if(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)controls.push({F,n,label:"random"})}
 let small=[];for(let {F,n,label} of controls){validate(F,n);let a=solve(F,n);equal(a.H,brute(F,n));let sat=energy(a.H,F.length).get(0)||0n;for(let j=0;j<3;j++){let x=rand(2**n),sig=F.map(c=>c.reduce((s,l)=>s^((x>>(Math.abs(l)-1)&1)^(l<0?1:0)),0)),pins=[[rand(n),rand(2)]];let b=solve(F,n,sig,pins);equal(b.H,brute(F,n,sig,pins))}small.push({label,n,width:a.w,count:String(sat),sha256:sha256(dimacs(F,n)),N:8*dimacs(F,n).length})}
 function mono(g){let F=[];for(let i=0;i<g;i++){let a=[3*i+1,3*i+2,3*i+3],b=[3*i+2,3*i+3,3*((i+1)%g)+1];for(let c of [a,b])F.push(c,c.map(x=>-x))}return F}
 function monoTransfer(g,pins=[]){let H=new Map();for(let a=0;a<2;a++){let dp=new Map([[a,new Map([[0,1n]])]]);for(let i=0;i<g;i++){let nd=new Map();for(let [u,Z] of dp)for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let v=0;v<2;v++){if(i===g-1&&v!==a)continue;if(!pins.every(([j,x])=>Math.floor(j/3)!==i||[u,b,c][j%3]===x))continue;let e=+(u===b&&b===c)+ +(b===c&&c===v);if(!nd.has(v))nd.set(v,new Map());for(let [k,w] of Z)increment(nd.get(v),k+e,w)}dp=nd}for(let [k,v] of dp.get(a)||[])increment(H,k,v)}return H}
 let growing=[];for(let g of [2,4,8,16,32,64,128]){let F=mono(g),n=3*g;validate(F,n);let A=solve(F,n);equal(energy(A.H,F.length),monoTransfer(g));let plus=solve(F,n,null,[[0,0],[1,0],[2,1]]),minus=solve(F,n,null,[[0,0],[1,0],[2,0]]);equal(energy(plus.H,F.length),monoTransfer(g,[[0,0],[1,0],[2,1]]));equal(energy(minus.H,F.length),monoTransfer(g,[[0,0],[1,0],[2,0]]));ok((energy(plus.H,F.length).get(0)||0n)>0n&&!energy(minus.H,F.length).get(0),"paired guards");let L=span(F.filter(c=>c[0]>0).flat().map(l=>bit(l-1))),R=span(F.filter(c=>c[0]<0).flat().map(l=>bit(-l-1))),bad=inter(L,R).length;ok(bad===n&&A.w<=4,"width separation");growing.push({g,n,m:F.length,N:8*dimacs(F,n).length,sha256:sha256(dimacs(F,n)),badWidth:bad,goodWidth:A.w,peak:A.peak,count:String(energy(A.H,F.length).get(0)),guardYes:String(energy(plus.H,F.length).get(0)),guardNo:"0"})}
 function paired(b){let v=2*b,F=[],p=[];for(let i=0;i<v;i++){let j=Math.floor(i/4)*2+i%2,z=v+j+1;F.push([-((i+v-1)%v+1),i+1,z],[-((i+v-1)%v+1),i+1,-z]);p.push(0)}return F}
 function binomial(b){let h=new Map(),a=1n;for(let j=0;j<=b;j++){h.set(j,a);a=a*BigInt(b-j)/BigInt(j+1)}return h}
 let rare=[];for(let b of [4,8,16,32,64]){let F=paired(b),n=3*b;validate(F,n);let sig=F.map((c,i)=>c.reduce((s,l)=>s^(l<0?1:0),0)),no=sig.map((x,i)=>x^(i<4?1:0)),pins=[[1,0]],A=solve(F,n,sig,pins),B=solve(F,n,no,pins);equal(energy(A.H,F.length),binomial(b));let H=new Map([...binomial(b-2)].map(([j,z])=>[j+1,4n*z]));equal(energy(B.H,F.length),H);ok(A.D===b&&B.D===b,"dimension");let G=basis();for(let i=0;i<F.length;i++)ok(add(G,F[i].reduce((v,l)=>v^bit(Math.abs(l)-1),0n)),"parity homogeneous");ok(add(G,bit(1)),"pin homogeneous");let chosen=[];for(let j=1;j<b/2;j++){let c=F[2*(4*j+1)],P=span(c.map(l=>red(G,bit(Math.abs(l)-1))[0]));ok(P.size===2,"rank-two witness plane");chosen.push(...vectors(P))}ok(span(chosen).size===b-2,"direct-sum planes");if(b===4){equal(A.H,brute(F,n,sig,pins));equal(B.H,brute(F,n,no,pins))}rare.push({b,n,m:F.length,N:8*dimacs(F,n).length,sha256:sha256(dimacs(F,n)),yesSigmaSha:sha256(sig.join("")),noSigmaSha:sha256(no.join("")),yesWidth:A.w,noWidth:B.w,yesCount:"1",noCount:"0",staticRankLower:b/2-1,staticSectorsLower:String(1n<<BigInt(b/2-1)),independentPlaneSpanRank:b-2,yesMass:String(sumHist(A.H)),noMass:String(sumHist(B.H))})}
 // A two-party raw observation compatibility matrix: test general nonlocal subspaces,
 // not only coordinate cuts. Each block is exactly one equality signature.
 for(let d=1;d<=6;d++)for(let rep=0;rep<10;rep++){let A=span(Array.from({length:d},()=>BigInt(rand(2**d)))),B=span(Array.from({length:d},()=>BigInt(rand(2**d)))),U=vectors(A),V=vectors(B),S=inter(A,B),labels=new Set();for(let a=0;a<2**U.length;a++)for(let b=0;b<2**V.length;b++){let X=basis(),Y=basis();bind(X,U,a);bind(Y,V,b);let equalSig=key(X,S)===key(Y,S);ok(bind(X,V,b)===equalSig,"compatibility");labels.add(key(Y,S));ledger.compatibilityPairs++}ok(labels.size===2**S.length,"label count")}
 return {ledger,small,growing,rare,discrepancies:0};
}
console.log(JSON.stringify(checkRun(sha256),null,2));
