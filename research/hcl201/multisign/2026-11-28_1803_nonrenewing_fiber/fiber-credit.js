function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]; const L=s.length; const a=new Uint8Array(Math.ceil((L+9)/64)*64);for(let i=0;i<L;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");a[i]=s.charCodeAt(i)}a[L]=128;let bits=BigInt(L)*8n;for(let j=0;j<8;j++){a[a.length-1-j]=Number(bits&255n);bits>>=8n}const R=(v,n)=>(v>>>n)|(v<<(32-n)),w=new Uint32Array(64);
 for(let i=0;i<a.length;i+=64){for(let j=0;j<16;j++)w[j]=(a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=w[j-16]+(R(x,7)^R(x,18)^(x>>>3))+w[j-7]+(R(y,17)^R(y,19)^(y>>>10))}let [p,q,r,t,u,v,x,y]=H;for(let j=0;j<64;j++){let t1=(y+(R(u,6)^R(u,11)^R(u,25))+((u&v)^(~u&x))+K[j]+w[j])|0,t2=((R(p,2)^R(p,13)^R(p,22))+((p&q)^(p&r)^(q&r)))|0;y=x;x=v;v=u;u=(t+t1)|0;t=r;r=q;q=p;p=(t1+t2)|0} [p,q,r,t,u,v,x,y].forEach((z,j)=>H[j]=(H[j]+z)>>>0)}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}

function parity(x){let b=0;while(x){b^=1;x&=x-1}return b}

function chart(G){
 const n=4*G.types.length,adj=Array.from({length:n},()=>[]);let visits=0; const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 for(const [a,b,s] of G.edges)add(a,b,s);for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0);
 const comp=new Int32Array(n).fill(-1),sign=new Uint8Array(n),roots=[];for(let i=0;i<n;i++)if(comp[i]<0){const k=roots.length;roots.push(i);comp[i]=k;const stack=[i];while(stack.length){let a=stack.pop();for(const [b,s] of adj[a]){visits++;let t=sign[a]^s;if(comp[b]<0){comp[b]=k;sign[b]=t;stack.push(b)}else if(comp[b]!==k||sign[b]!==t)throw Error("signed cycle")}}}
 const all=[];let wordChecks=0;
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){
 const scope=[...new Set([0,1,2,3].map(j=>comp[4*i+j]))].sort((a,b)=>a-b), words=[];
 for(let x=0;x<2**scope.length;x++){wordChecks++;let t=0;for(let j=0;j<4;j++)t+=((x>>scope.indexOf(comp[4*i+j]))&1)^sign[4*i+j];if(t===2)words.push(x)}
 all.push({s:scope,w:words,o:[i]});
 }
 const merged=new Map();for(const f of all){let k=f.s.join(",");if(!merged.has(k))merged.set(k,f);else{let a=merged.get(k);a.w=a.w.filter(x=>f.w.includes(x));a.o.push(...f.o)}}
 return {n:roots.length,fs:[...merged.values()],comp:Array.from(comp),sign:Array.from(sign),roots,visits,wordChecks,physicalB:all.length};
}

function basis(n,ledger){
 const rows=Array(n).fill(0n),rhs=new Uint8Array(n);let rank=0,bad=false;
 const reduce=(x,b=0)=>{for(let i=n-1;i>=0;i--){ledger.pivotTests++;if(rows[i]&&((x>>BigInt(i))&1n)){x^=rows[i];b^=rhs[i];ledger.xors++}}return [x,b]};
 const add=(x,b=0)=>{let [y,z]=reduce(x,b);if(!y){if(z)bad=true;return false}let p=y.toString(2).length-1;rows[p]=y;rhs[p]=z;rank++;return true};
 return {reduce,add,get rank(){return rank},get bad(){return bad}};
}

function mask(s,k){let x=0n;for(let j=0;j<s.length;j++)if((k>>j)&1)x|=1n<<BigInt(s[j]);return x}

function subword(x,s,t){let y=0;for(let j=0;j<t.length;j++)if((x>>s.indexOf(t[j]))&1)y|=1<<j;return y}

function privatePeel(fs){
 let count=0;const log=[];
 for(;;){let freq=new Map();for(const f of fs)for(const v of f.s)freq.set(v,(freq.get(v)||0)+1);
 let changed=false;for(const f of fs){let s=f.s.filter(v=>freq.get(v)>1);if(s.length!==f.s.length){let prev={s:f.s,w:f.w,o:f.o};let w=[...new Set(f.w.map(x=>subword(x,f.s,s)))].sort((a,b)=>a-b);count+=f.s.length-s.length;log.push({before:prev,after:{s,w}});f.s=s;f.w=w;changed=true}}if(!changed)break;
 }return {count,log}
}

function runChart(C,mode){
 let fs=C.fs.map(f=>({s:[...f.s],w:[...f.w],o:[...f.o]}));let ledger={pivotTests:0,xors:0,parityChecks:0,joinChecks:0,periodChecks:0};
 const peel=privatePeel(fs);let used=[...new Set(fs.flatMap(f=>f.s))].sort((a,b)=>a-b);const idx=new Map(used.map((x,i)=>[x,i]));for(const f of fs)f.s=f.s.map(v=>idx.get(v));
 const n=used.length,H=basis(n,ledger);const history=[];let fused=0;
 function affine(f,add){if(!f.w.length)return false;for(let a=1;a<2**f.s.length;a++){const b=parity(a&f.w[0]);let good=true;for(const w of f.w){ledger.parityChecks++;if(parity(a&w)!==b){good=false;break}}if(good)add(mask(f.s,a),b)}return true}
 function sat(){for(let round=0;round<=n+fs.reduce((t,f)=>t+f.w.length,0);round++){
 let old=H.rank,oldM=fs.reduce((t,f)=>t+f.w.length,0);
 for(const f of fs){if(!affine(f,(a,b)=>H.add(a,b)))return "UNSAT"}
 if(H.bad)return "UNSAT";
 for(const f of fs){for(let a=1;a<2**f.s.length;a++){const [v,b]=H.reduce(mask(f.s,a),0);if(v===0n){f.w=f.w.filter(w=>{ledger.parityChecks++;return parity(a&w)===b});if(!f.w.length)return "UNSAT"}}}
 let M=fs.reduce((t,f)=>t+f.w.length,0);history.push([H.rank,M]);if(old===H.rank&&oldM===M)return "UNKNOWN";
 }throw Error("closure cap")}
 const pre=sat();let post=pre;
 if(mode==="pair"&&pre!=="UNSAT"){
 // A protected, deterministic one-pass disjoint owner fusion; all attempted pair costs counted.
 const taken=new Set(),out=[];
 for(let i=0;i<fs.length;i++){if(taken.has(i))continue;let f=fs[i], best=null;
 for(let j=i+1;j<fs.length;j++){if(taken.has(j))continue;let g=fs[j];ledger.joinChecks++;let overlap=f.s.filter(v=>g.s.includes(v));if(!overlap.length)continue;
 let s=[...new Set([...f.s,...g.s])].sort((a,b)=>a-b);if(s.length>6)continue;
 let w=[];for(let x=0;x<2**s.length;x++){ledger.joinChecks++;if(f.w.includes(subword(x,s,f.s))&&g.w.includes(subword(x,s,g.s)))w.push(x)}
 // Pick a join that removes a local affine dimension beyond the common variables.
 let d=(a)=>{if(!a.w.length)return -1;let v=a.w.map(x=>x^a.w[0]),b=[];for(let x of v){for(let y of b)x=Math.min(x,x^y);if(x)b.push(x)}return b.length};
 let score=d(f)+d(g)-overlap.length-d({w});if(!best||score>best.score)best={j,s,w,score,o:[...f.o,...g.o]};
 }
 if(best&&best.score>0){taken.add(best.j);out.push({s:best.s,w:best.w,o:best.o});fused++}else out.push(f);
 }fs=out;post=sat();
 }
 // Effective factor periods and global surviving observation rank (no approximate arithmetic).
 let d=0,periodDims=0;const obs=basis(n,ledger);let M=0;
 if(post!=="UNSAT")for(const f of fs){M+=f.w.length;let non=0;affine(f,()=>non++);let hullDim=f.s.length-Math.log2(non+1);d+=hullDim;
 let P=[];for(let p=0;p<2**f.s.length;p++){let ok=true;for(let w of f.w){ledger.periodChecks++;if(!f.w.includes(w^p)){ok=false;break}}if(ok)P.push(p)}periodDims+=Math.log2(P.length);
 for(let a=1;a<2**f.s.length;a++){if(P.every(p=>{ledger.periodChecks++;return parity(a&p)===0})){let [x]=H.reduce(mask(f.s,a),0);obs.add(x,0)}}
 }
 const r=n-H.rank,c=post==="UNSAT"?null:d-r,rq=obs.rank,dq=d-periodDims,cq=post==="UNSAT"?null:dq-rq;
 return {mode,post,n,owners:fs.length,peel:peel.count,fused,history,rank:H.rank,d,r,c,periodDims,rq,dq,cq,M,ledger,chartHash:sha(JSON.stringify({used,fs,peel:peel.log})),affectedOwners:fs.flatMap(f=>f.o).length};
}

function controls(){
 // Independently compare exact feasibility before/after local period quotient on small affine carriers.
 let seed=20261129,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let cases=0,sat=0,unsat=0,strict=0;
 for(let j=0;j<256;j++){let n=2+rand(5),m=2+rand(4),L=[],D=[];for(let i=0;i<m;i++){let a=1+rand((1<<n)-1),b=1+rand((1<<n)-1);L.push([a,b]);let w=[];for(let x=0;x<4;x++)if(rand(7)<4)w.push(x);if(!w.length)w=[rand(4)];D.push(w)}
 let P=D.map(w=>[0,1,2,3].filter(p=>w.every(x=>w.includes(x^p))));let q=(x,p)=>Math.min(...p.map(z=>z^x));let old=false,now=false;for(let x=0;x<2**n;x++){let y=L.map(([a,b])=>parity(x&a)+2*parity(x&b));if(y.every((z,i)=>D[i].includes(z)))old=true;if(y.every((z,i)=>D[i].some(w=>q(w,P[i])===q(z,P[i]))))now=true}
 if(old!==now)throw Error("quotient control");cases++;old?sat++:unsat++;if(P.some(p=>p.length>1))strict++;
 }return {cases,sat,unsat,periodCases:strict}
}

module.exports={sha,chart,runChart,controls};
