
// Closure Shared Wheels: exact ternary phase saturation. ASCII SHA256.
function sha(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let ok=true;for(let q=2;q*q<=p;q++)if(p%q===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)*4294967296)|0);K.push((Math.cbrt(p)*4294967296)|0)}}
 const n=s.length, b=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");b[i]=s.charCodeAt(i)}b[n]=128;let len=BigInt(n)*8n;for(let i=0;i<8;i++){b[b.length-1-i]=Number(len&255n);len>>=8n}
 const w=new Int32Array(64),r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){for(let j=0;j<16;j++)w[j]=(b[i+4*j]<<24)|(b[i+4*j+1]<<16)|(b[i+4*j+2]<<8)|b[i+4*j+3];for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;k=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}const z=[a,c,d,e,f,g,h,k];for(let j=0;j<8;j++)H[j]=(H[j]+z[j])|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}
function run(G){
 const n=G.types.length*4, adj=Array.from({length:n},()=>[]),p=new Int32Array(n).fill(-1),sign=new Uint8Array(n);let edges=0;
 const link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);edges++};
 for(const [a,b,s] of G.edges)link(a,b,s);
 G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});
 const reps=[];let visits=0;
 for(let i=0;i<n;i++)if(p[i]<0){let k=reps.length;reps.push(i);p[i]=k;let q=[i];for(let j=0;j<q.length;j++){let a=q[j];for(const [b,s] of adj[a]){visits++;if(p[b]<0){p[b]=k;sign[b]=sign[a]^s;q.push(b)}else if(p[b]!==k||sign[b]!== (sign[a]^s))return {status:"UNSAT",reason:"signed equality cycle",edge:[a,b,s]}}}}
 const k=reps.length, bit=Array.from({length:k},(_,i)=>1n<<BigInt(i)), Z=[0n,0n],neg=a=>[a[1],a[0]],zero=a=>!(a[0]|a[1]);
 let ops=0,tests=0,checkOps=0,insertions=0,phaseTests=0;
 function add(a,b){ops++;let [x,y]=a,[u,v]=b;return [(x&~(u|v))|(u&~(x|y))|(y&v),(y&~(u|v))|(v&~(x|y))|(x&u)]}
 const unit=i=>[bit[i],0n], rows=[], seen=new Set(), raw=[];
 const key=a=>a[0].toString(16)+":"+a[1].toString(16), canon=a=>a[0]<a[1]?neg(a):a;
 G.types.forEach((t,i)=>{if(t==="B"){let a=Z;for(let j=0;j<4;j++){let q=4*i+j;a=add(a,sign[q]?neg(unit(p[q])):unit(p[q]))}const x=canon(a);if(!zero(x)&&!seen.has(key(x))){seen.add(key(x));rows.push(x);raw.push(i)}}});
 // Low pivot basis, then quotient coordinate forms by descending back-substitution.
 const B=new Array(k);
 function reduce(a){for(let i=0;i<k;i++){if(B[i]){if(a[0]&bit[i])a=add(a,neg(B[i]));else if(a[1]&bit[i])a=add(a,B[i])}}return a}
 function put(a){a=reduce(a);if(zero(a))return false;let i=0;while(!((a[0]|a[1])&bit[i]))i++;B[i]=(a[0]&bit[i])?a:neg(a);insertions++;return true}
 rows.forEach(put);const initialRank=insertions, cert=[];
 // Independent checker uses sparse coefficient maps and high pivot.
 const C=new Map();function sparse(a){const z=new Map();for(let i=0;i<k;i++){if(a[0]&bit[i])z.set(i,1);else if(a[1]&bit[i])z.set(i,2)}return z}
 function red(a){for(let i=k-1;i>=0;i--){let c=a.get(i),b=C.get(i);if(c&&b){for(const [j,v] of b){checkOps++;let w=((a.get(j)||0)+3-c*v%3)%3;if(w)a.set(j,w);else a.delete(j)}}}return a}
 function ins(a){a=red(a);if(!a.size)return;let i=Math.max(...a.keys()),c=a.get(i);if(c===2)for(const [j,v] of a)a.set(j,3-v);C.set(i,a)}
 rows.forEach(a=>ins(sparse(a)));
 let status="UNKNOWN",terminal=null,rounds=0, counts=[];
 // Each inferred equality is backed by an independently checked row-space identity.
 while(rounds<=k){rounds++;const forms=bit.map((_,i)=>reduce(unit(i))),dict=new Map(),uniq=[];
 for(let i=0;i<k;i++){if(zero(forms[i])){if(red(new Map([[i,1]])).size)throw Error("zero checker");status="UNSAT";terminal={zero:reps[i]};break}let c=canon(forms[i]),s=key(c),sg=key(forms[i])===s?1:2;if(!dict.has(s)){dict.set(s,{i,sg});uniq.push(i)}}
 if(status==="UNSAT")break;
 
 // Full B phase guard: x0=xj implies xk=xl=-x0. Refute via zero coordinate in rank-two guard span.
 let changed=0;
 phase:for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){
  const u=Array.from({length:4},(_,j)=>sign[4*v+j]?neg(unit(p[4*v+j])):unit(p[4*v+j]));
  for(let j=1;j<4;j++){
   let k2=[1,2,3].find(k=>k!==j),g1=add(u[0],neg(u[j])),g2=add(u[0],u[k2]),eq=add(u[0],u[j]);
   if(zero(reduce(eq)))continue;
   let a=reduce(g1),b=reduce(g2);
   for(let alpha=0;alpha<3;alpha++)for(let beta=0;beta<3;beta++){
    if(!alpha&&!beta)continue;phaseTests++;
    const scale=(z,c)=>c===0?Z:c===1?z:neg(z);
    const q=add(scale(a,alpha),scale(b,beta)),target=dict.get(key(canon(q)));if(!target)continue;
    let t=key(q)===key(forms[target.i])?1:2;
    const identity=add(add(scale(g1,alpha),scale(g2,beta)),neg(scale(unit(target.i),t)));
    if(red(sparse(identity)).size)throw Error("phase checker");
    if(put(eq)){ins(sparse(eq));cert.push({kind:"phase",B_vertex:v,ports:[4*v,4*v+j,4*v+k2],alpha,beta,t,forced:[reps[p[4*v]],reps[p[4*v+j]],1^sign[4*v]^sign[4*v+j]],zero:reps[target.i]});changed++;break phase;}
   }
  }
 }
 if(changed){counts.push({projectiveDirections:uniq.length,admitted:changed,kind:"phase"});continue}
 outer:for(let ii=0;ii<uniq.length;ii++){let i=uniq[ii];for(let jj=ii+1;jj<uniq.length;jj++){let j=uniq[jj];for(let s of [1,2]){tests++;let z=add(forms[i],s===1?forms[j]:neg(forms[j])),v=dict.get(key(canon(z)));if(!v)continue;let t=key(z)===key(forms[v.i])?1:2;
 // u_i+s*u_j=t*u_l, all nonzero => u_i=s*u_j.
 let identity=new Map([[i,1],[j,s],[v.i,3-t]]);
 if(red(identity).size)throw Error("triple checker");
 let eq=add(unit(i),s===1?neg(unit(j)):unit(j));
 if(put(eq)){ins(sparse(eq));cert.push({i:reps[i],j:reps[j],l:reps[v.i],s,t});changed++;break outer}
 }}}
 counts.push({projectiveDirections:uniq.length,admitted:changed});
 if(!changed)break;
 }
 // Signed equalities in initial matrix also give exact occupancy semantics; no claiming SAT from rank.
 return {status,terminal,carriers:k,vertices:G.types.length,balanceRows:raw.length,initialRank,finalRank:insertions,rounds,tests,phaseTests,bitplaneAdds:ops,checkerCoefficientUpdates:checkOps,normalizationVisits:visits,counts,cert};
}
function brute(G){let m=G.edges.length, yes=false;for(let a=0;a<2**m;a++){let b=new Uint8Array(G.types.length*4);G.edges.forEach(([i,j,s],k)=>{b[i]=(a>>k)&1;b[j]=b[i]^s});if(G.types.every((t,i)=>t==="B"?b.slice(4*i,4*i+4).reduce((x,y)=>x+y,0)===2:b.slice(4*i,4*i+4).every(x=>x===b[4*i]))){yes=true;break}}return yes}
function test(compile,corpus,registry){
 if(sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"||sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 const out=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(x=>x.id===id),r=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(x),s=JSON.stringify(g.network)+"\n",m=JSON.stringify(g.source_map)+"\n";
 if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(m)!==r.source_map_sha256)throw Error("auth");
 out.push({id:r.instance_id,N:r.N_bits,cnf:r.source_cnf.instance_id,map:r.source_map_sha256,guard:"EMPTY",residual:"ROOT",...run(g.network)})
 }
 let controls={sat:0,unsat:0,rejected:0,falseReject:0,admissions:0};for(let mask=0;mask<64;mask++){let use=[0,0,0,0,0],edges=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+use[i]++,4*j+use[j]++,(mask>>edges.length)&1]);const g={format:"STRICT-EB4-v1",types:Array(5).fill("B"),edges},b=brute(g),r=run(g);controls[b?"sat":"unsat"]++;if(r.status==="UNSAT"){controls.rejected++;if(b)controls.falseReject++}controls.admissions+=r.cert?.length||0}
 return {out,controls};
}

if(typeof module!=="undefined")module.exports={sha,run,brute,test};

function parity(G){
 let n=G.types.length*4,B=new Map(),add=(r,b)=>{while(r){let i=r.toString(2).length-1;if(B.has(i)){let [x,y]=B.get(i);r^=x;b^=y}else{B.set(i,[r,b]);return true}}return !b};
 for(let [a,b,s] of G.edges)if(!add((1n<<BigInt(a))^(1n<<BigInt(b)),s))return false;
 for(let i=0;i<G.types.length;i++){let x=4*i;if(G.types[i]==="E"){for(let j=1;j<4;j++)if(!add((1n<<BigInt(x))^(1n<<BigInt(x+j)),0))return false}else if(!add(15n<<BigInt(x),0))return false}
 return true
}
function mixedControls(){
 let cases=[],by=[];
 for(let e=0;e<=5;e++){
  let m={E:e,SAT:0,UNSAT:0,parityReject:0,phaseReject:0,extraReject:0,falseReject:0};
  for(let mask=0;mask<64;mask++){
   let use=[0,0,0,0,0],edges=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+use[i]++,4*j+use[j]++,(mask>>edges.length)&1]);
   const G={format:"STRICT-EB4-v1",types:Array.from({length:5},(_,i)=>i<e?"E":"B"),edges},truth=brute(G),p=parity(G),g=run(G),reject=g.status==="UNSAT";
   m[truth?"SAT":"UNSAT"]++;m.parityReject+=!p;m.phaseReject+=reject;m.extraReject+=reject&&p;m.falseReject+=truth&&(!p||reject);
   cases.push({instance:"STRICT-EB4-v1:sha256:"+sha(JSON.stringify(G)+"\n"),N:8*(JSON.stringify(G).length+1),e,mask,truth,parityConsistent:p,status:g.status,certificate:g.cert||[],terminal:g.terminal||g.reason,phaseTests:g.phaseTests||0,normalizationVisits:g.normalizationVisits||0});
  }
  by.push(m)
 }
 return {by,cases}
}

if(typeof module!=="undefined")module.exports={sha,run,brute,test,parity,mixedControls};
