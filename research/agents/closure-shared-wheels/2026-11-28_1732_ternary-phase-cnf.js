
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
 let ops=0,tests=0,checkOps=0,insertions=0;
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
 let changed=0; outer:for(let ii=0;ii<uniq.length;ii++){let i=uniq[ii];for(let jj=ii+1;jj<uniq.length;jj++){let j=uniq[jj];for(let s of [1,2]){tests++;let z=add(forms[i],s===1?forms[j]:neg(forms[j])),v=dict.get(key(canon(z)));if(!v)continue;let t=key(z)===key(forms[v.i])?1:2;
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
 return {status,terminal,carriers:k,vertices:G.types.length,balanceRows:raw.length,initialRank,finalRank:insertions,rounds,tests,bitplaneAdds:ops,checkerCoefficientUpdates:checkOps,normalizationVisits:visits,counts,cert};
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

function cnfTrial(x,mode){
 const F=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),n=x.nvars;
 let visits=0,scoreVisits=0,replayVisits=0,nodes=0,ties=0,flips=0;
 const cap=2000000;
 function prop(a){for(;;){let change=false;for(const c of F){let u=0,v=0,hit=false;for(const l of c){visits++;if(visits+scoreVisits>cap)throw Error("cap");let t=a[Math.abs(l)];if(t===Math.sign(l)){hit=true;break}if(!t){u++;v=l}}if(hit)continue;if(!u)return false;if(u===1){a[Math.abs(v)]=Math.sign(v);change=true}}if(!change)return true}}
 let pref=new Int8Array(n+1).fill(-1);
 const root=new Int8Array(n+1),ok=prop(root);
 const descriptors=F.map(c=>({allTrue:c.filter(l=>l>0).length,allFalse:c.filter(l=>l<0).length,allSatisfied:c.map(l=>[Math.abs(l),Math.sign(l)]),allFalsified:c.map(l=>[Math.abs(l),-Math.sign(l)])}));
 const score=a=>{let bad=0,res=0;for(let c of F){let k=0,s=0;for(let l of c){scoreVisits++;if(visits+scoreVisits>cap)throw Error("cap");let t=a[Math.abs(l)]===Math.sign(l)?Math.sign(l):0;k+=t*t;s+=t}const kmod=k%3,smod=((s%3)+3)%3;if(!k)bad++;else if(smod===0)res++;if(kmod!==k%3)throw Error("residue")}return [bad,res]};
 let tree=null,status="UNKNOWN";
 try{
 if(ok&&mode!=="plain"){
  for(let i=1;i<=n;i++)if(root[i])pref[i]=root[i];let s=score(pref);
  while(true){let best=0,bv=s[0],br=Infinity,table=0;for(let v=1;v<=n;v++)if(!root[v]){pref[v]*=-1;let [b,r]=score(pref);pref[v]*=-1;if(b>=s[0])continue;if(b<bv){best=table=v;bv=b;br=r}else if(b===bv&&mode==="mod3"&&r<br){best=v;br=r}}
   if(!best)break;if(best!==table)ties++;pref[best]*=-1;flips++;s=score(pref)
  }
 }
 function dfs(a){nodes++;if(!prop(a))return {no:1};let counts=new Int32Array(n+1),all=true;for(let c of F){if(c.some(l=>a[Math.abs(l)]===Math.sign(l)))continue;all=false;for(let l of c){visits++;if(visits+scoreVisits>cap)throw Error("cap");if(!a[Math.abs(l)])counts[Math.abs(l)]++}}
 if(all)return {yes:Array.from(a).slice(1).map(t=>t===1?1:0)};
 let v=1;for(let i=2;i<=n;i++)if(counts[i]>counts[v])v=i;let t=pref[v];let b=a.slice();b[v]=t;let left=dfs(b);if(left.yes)return left;let d=a.slice();d[v]=-t;let right=dfs(d);if(right.yes)return right;return {v,t,left,right}
 }
 tree=ok?dfs(root.slice()):{no:1};status=tree.yes?"SAT":"UNSAT";
 }catch(e){if(e.message!=="cap")throw e}
 // Independent replay uses sets and simultaneous unit collection, reverse clause order.
 function replay(node,A){let b=new Set(A);while(true){let add=[];for(let c of F.slice().reverse()){let sat=false,u=[];for(let l of c){replayVisits++;if(b.has(l)){sat=true;break}if(!b.has(-l))u.push(l)}if(sat)continue;if(!u.length)return true;if(u.length===1)add.push(u[0])}let change=false;for(let l of add){if(b.has(-l))return true;if(!b.has(l)){change=true;b.add(l)}}if(!change)break}
 if(node.no)return false;if(!node.v||b.has(node.v)||b.has(-node.v))return false;return replay(node.left,[...b,node.v*node.t])&&replay(node.right,[...b,-node.v*node.t])}
 const verified=status==="UNSAT"?replay(tree,[]):status==="SAT"?F.every(c=>c.some(l=>tree.yes[Math.abs(l)-1]===Number(l>0))):false;
 if(status!=="UNKNOWN"&&!verified)throw Error("proof replay");
 return {mode,status,verified,nodes,visits,scoreVisits,replayVisits,flips,ties,rootForced:root.reduce((a,b)=>a+Number(b!==0),0),descriptors,tree};
}
function cnfSuite(corpus,registry){let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(a=>a.id===id),r=registry.instances.find(a=>a.alias==="EB-"+id).source_cnf;if(sha(x.dimacs)!==r.sha256||8*x.dimacs.length!==r.N_bits)throw Error("auth");let trials=[];for(let mode of ["plain","table","mod3"])trials.push(cnfTrial(x,mode));out.push({instance:r.instance_id,N:r.N_bits,guard:"EMPTY",residual:"ROOT",trials})}return out}

if(typeof module!=="undefined")module.exports={cnfTrial,cnfSuite};
