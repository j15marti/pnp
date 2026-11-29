/* node rado.js compile.js registry.json benchmarks.json */
function sha(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(H.length<8)H.push(Math.floor((Math.sqrt(p)%1)*4294967296)>>>0);K.push(Math.floor((Math.cbrt(p)%1)*4294967296)>>>0)}}
 const n=s.length,L=Math.ceil((n+9)/64)*64,a=new Uint8Array(L),w=new Uint32Array(64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");a[i]=s.charCodeAt(i)}a[n]=128;let bits=BigInt(n)*8n;for(let i=0;i<8;i++)a[L-1-i]=Number(bits>>BigInt(8*i)&255n);
 const rr=(x,r)=>(x>>>r)|(x<<(32-r));
 for(let i=0;i<L;i+=64){for(let j=0;j<16;j++){let k=i+4*j;w[j]=(a[k]<<24)|(a[k+1]<<16)|(a[k+2]<<8)|a[k+3]}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}let [A,B,C,D,E,F,G,T]=H;for(let j=0;j<64;j++){let t1=(T+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+K[j]+w[j])>>>0,t2=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))>>>0;[A,B,C,D,E,F,G,T]=[(t1+t2)>>>0,A,B,C,(D+t1)>>>0,E,F,G]}for(let j=0;j<8;j++)H[j]=(H[j]+[A,B,C,D,E,F,G,T][j])>>>0}return H.map(x=>x.toString(16).padStart(8,"0")).join("")
}
function run(compile,registry,corpus,sha){
 if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("hash");
 const bit=i=>1n<<BigInt(i),low=x=>x&-x,parity=v=>{let p=0;while(v){v^=low(v);p^=1}return p};
 function basis(rows,c){let M=new Map;for(let v of rows)while(v){let k=low(v);if(!M.has(k)){M.set(k,v);break}v^=M.get(k);c.xor++}return M}
 function reduce(v,M,c){for(let [k,w] of M){/* not ordered: use ordered basis below */}for(let [k,w] of [...M].sort((a,b)=>a[0]<b[0]?-1:1)){c.tests++;if(v&k){v^=w;c.xor++}}return v}
 function chart(g,c){
  let n=g.types.length*4,P=Int32Array.from({length:n},(_,i)=>i),D=new Uint8Array(n),sz=new Int32Array(n).fill(1);
  function find(x){c.find++;if(P[x]===x)return [x,0];let [r,t]=find(P[x]);D[x]^=t;P[x]=r;return [r,D[x]]}
  function union(a,b,s){let [r,t]=find(a),[q,u]=find(b);if(r===q){if((t^u)!==s)throw Error("signed contradiction");return}if(sz[r]<sz[q])[r,q]=[q,r];P[q]=r;D[q]=t^u^s;sz[r]+=sz[q];c.union++}
  for(let [a,b,s] of g.edges)union(a,b,s);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)union(4*i,4*i+j,0);
  let ids=new Map,raw=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let a=[];for(let j=0;j<4;j++){let [r,t]=find(4*i+j);if(!ids.has(r))ids.set(r,ids.size);a.push([ids.get(r),t])}raw.push({owner:i,ports:a})}
  let h=ids.size,C=bit(h),mask=C-1n,R=raw.map(r=>({owner:r.owner,f:r.ports.map(([v,t])=>bit(v)^(t?C:0n))})),M=basis(R.map(r=>r.f.reduce((a,b)=>a^b,0n)),c),groups,forced=[],taut;
  for(;;){if(M.has(C))return {contradiction:true,h};groups=[];taut=0;let add=[],seen=new Map;
   for(let r of R){let [a,b,d,e]=r.f.map(v=>reduce(v,M,c));if(a^b^d^e)throw Error("parity");let f=[...new Set([a^b,a^d,a^e])];if(f.includes(C)||f.some(x=>f.includes(x^C))){taut++;continue}f=f.filter(x=>x!==0n).sort((x,y)=>x<y?-1:1);if(!f.length)return {contradiction:true,h};if(f.length===1){add.push(f[0]^C);forced.push(r.owner);continue}let key=f.join(",");if(seen.has(key)){seen.get(key).owners.push(r.owner);continue}let q={forms:f,owners:[r.owner]};seen.set(key,q);groups.push(q)}
   if(!add.length)break;let old=M.size;M=basis([...M.values(),...add],c);if(M.size===old)throw Error("no progress");
  }return {h,C,mask,raw,M,groups,forced,taut,ids,find};
 }
 function rado(groups,mask,c){
  let elems=[],by=groups.map((g,i)=>g.forms.map(f=>{let e=elems.length;elems.push({i,v:f&mask,f});return e})),I=new Set,S;
  for(;;){let selected=[...I].sort((a,b)=>a-b),chosen=new Map(selected.map(e=>[elems[e].i,e])),B=new Map;
   for(let j=0;j<selected.length;j++){let v=elems[selected[j]].v,rep=bit(j);while(v){let k=low(v);if(!B.has(k)){B.set(k,[v,rep]);break}let [w,t]=B.get(k);v^=w;rep^=t;c.xor+=2}if(!v)throw Error("dependent")}
   let prev=new Map,Q=[];for(let i=0;i<by.length;i++)if(!chosen.has(i))for(let e of by[i]){prev.set(e,-1);Q.push(e)}
   let target=-1;for(let j=0;j<Q.length&&target<0;j++){let e=Q[j];c.queue++;if(I.has(e)){for(let f of by[elems[e].i])if(!I.has(f)&&!prev.has(f)){prev.set(f,e);Q.push(f)}continue}let v=elems[e].v,rep=0n;while(v){let k=low(v);if(!B.has(k))break;let [w,t]=B.get(k);v^=w;rep^=t;c.xor+=2}if(v){target=e;break}while(rep){let k=low(rep),f=selected[k.toString(2).length-1];rep^=k;if(!prev.has(f)){prev.set(f,e);Q.push(f)}}}
   if(target<0){S=[...new Set(Q.map(e=>elems[e].i))].sort((a,b)=>a-b);break}
   for(let e=target;e>=0;e=prev.get(e)){if(I.has(e))I.delete(e);else I.add(e)}c.augment++;
  }
  let selected=[...I].sort((a,b)=>a-b),core=new Set(S),outside=selected.filter(e=>!core.has(elems[e].i));
  function rank(rows){let B=new Map;for(let v of rows)while(v){let k=v.toString(2).length-1;c.check++;if(!B.has(k)){B.set(k,v);break}v^=B.get(k)}return B.size}
  let rows=S.flatMap(i=>groups[i].forms.map(f=>f&mask)),r=rank(rows);
  if(rank(selected.map(e=>elems[e].v))!==selected.length||new Set(selected.map(e=>elems[e].i)).size!==selected.length||selected.length!==groups.length-S.length+r||outside.length!==groups.length-S.length||rank([...rows,...outside.map(e=>elems[e].v)])!==r+outside.length)throw Error("certificate");
  let encode=e=>({group:elems[e].i,form:elems[e].f.toString(16)});
  return {S,rank:r,selected:selected.map(encode),outside:outside.map(encode),deficiency:groups.length-selected.length}
 }
 function solve(ch,r,c,cap=16){
  let rows=r.S.flatMap(i=>ch.groups[i].forms.map(f=>f&ch.mask)),B=[...basis(rows,c).values()],P=new Map(B.map((v,j)=>[low(v),[v,bit(j)]]));if(B.length>cap)return {decision:"UNKNOWN"};
  function enc(v){let a=0n;while(v){let q=P.get(low(v));if(!q)throw Error("span");v^=q[0];a^=q[1];c.xor+=2}return a}
  let G=r.S.map(i=>ch.groups[i].forms.map(f=>[enc(f&ch.mask),Number(Boolean(f&ch.C))]));
  for(let z=0;z<2**B.length;z++){c.assign++;if(!G.every(g=>g.some(([v,t])=>parity(v&BigInt(z))^t)))continue;
   let T=basis([...ch.M.values(),...B.map((v,j)=>v^((z>>j&1)?ch.C:0n)),...r.outside.map(x=>BigInt("0x"+x.form)^ch.C)],c);if(T.has(ch.C))throw Error("lift");let val=0n;for(let [k,v] of [...T].sort((a,b)=>a[0]>b[0]?-1:1))if(Number(Boolean(v&ch.C))!==parity(v&val&ch.mask))val|=k;return {decision:"SAT",val}
  }return {decision:"UNSAT"}
 }
 function counter(){return {find:0,union:0,xor:0,tests:0,queue:0,augment:0,check:0,assign:0}}
 function one(x,entry){let start=Date.now(),g=compile(x),raw=JSON.stringify(g.network)+"\n",hash=sha(raw),N=raw.length*8,cnfSha=sha(x.dimacs),mapSha=sha(JSON.stringify(g.source_map)+"\n");
  if(entry&&(hash!==entry.sha256||N!==entry.N_bits||cnfSha!==entry.source_cnf.sha256||mapSha!==entry.source_map_sha256||x.dimacs.length*8!==entry.source_cnf.N_bits))throw Error("identity mismatch "+x.id);
  let c=counter(),ch=chart(g.network,c);if(ch.contradiction)return {summary:{id:x.id,hash,N,cnfSha,mapSha,decision:"UNSAT affine",c}};
  let r=rado(ch.groups,ch.mask,c),s=solve(ch,r,c),physical=0;
  if(s.decision==="SAT"){let v=new Uint8Array(g.network.types.length*4);for(let p=0;p<v.length;p++){let [root,t]=ch.find(p),i=ch.ids.get(root);v[p]=(i===undefined?0:Number(Boolean(s.val&bit(i))))^t}for(let i=0;i<g.network.types.length;i++){let a=Array.from(v.slice(i*4,i*4+4));if(g.network.types[i]==="B"?a.reduce((a,b)=>a+b,0)!==2:!a.every(x=>x===a[0]))throw Error("physical vertex");physical++}for(let [p,q,t] of g.network.edges){if((v[p]^v[q])!==t)throw Error("physical edge");physical++}}
  return {summary:{id:x.id,hash,N,cnfSha,mapSha,h:ch.h,parityRank:ch.M.size,forced:ch.forced.length,taut:ch.taut,rawB:ch.raw.length,groups:ch.groups.length,selected:r.selected.length,coreGroups:r.S.length,coreRank:r.rank,peeled:r.outside.length,deficiency:r.deficiency,decision:s.decision,physical,c,ms:Date.now()-start},certificate:{hash,N,cnfSha,mapSha,owners:ch.groups.map(g=>g.owners),forms:ch.groups.map(g=>g.forms.map(v=>v.toString(16))),core:r.S,selected:r.selected,outside:r.outside,rank:r.rank,assignment:s.val?.toString(16)??null,decision:s.decision}};
 }
 let results=[],certs={};for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(x=>x.id===id),entry=registry.instances.find(e=>e.alias==="EB-"+id),r=one(x,entry);results.push(r.summary);certs[id]=r.certificate}
 for(let k of [1,4,16,32])for(let no of [false,true]){let clauses=[[1]];if(no)clauses.push([-1]);for(let i=0;i<k;i++)clauses.push([2+3*i,3+3*i,4+3*i]);let x={id:`RADO-${k}-${no?"NO":"YES"}`,nvars:1+3*k,dimacs:`p cnf ${1+3*k} ${clauses.length}\n`+clauses.map(c=>c.join(" ")+" 0\n").join("")},r=one(x,null);results.push(r.summary);certs[x.id]=r.certificate}
 let seed=827213,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},controls={cases:0,peeled:0,sat:0,unsat:0,checked:0};for(let i=0;i<120;i++){let C=64n,mask=63n,groups=Array.from({length:1+rand(12)},(_,j)=>({owners:[j],forms:[BigInt(1+rand(63))^(rand(2)?C:0n),BigInt(1+rand(63))^(rand(2)?C:0n)]})),c=counter(),r=rado(groups,mask,c),sat=xs=>{for(let a=0;a<64;a++)if(xs.every(j=>groups[j].forms.some(f=>parity((f&mask)&BigInt(a))^Number(Boolean(f&C)))))return true;return false};let a=sat(groups.map((_,j)=>j)),b=sat(r.S);if(a!==b)throw Error("control mismatch");controls.cases++;controls.peeled+=r.outside.length;controls[a?"sat":"unsat"]++;controls.checked+=c.check}
 return {results,certs,controls};
}
const fs=require("node:fs");const src=fs.readFileSync(process.argv[2],"utf8");const comp=new Function(src.slice(src.indexOf("function compile("),src.indexOf("function auditLocal("))+";return compile;")();console.log(JSON.stringify(run(comp,JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8")),sha),null,2));
