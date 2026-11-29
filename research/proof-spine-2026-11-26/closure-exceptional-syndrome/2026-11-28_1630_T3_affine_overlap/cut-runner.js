// Run node runner.js benchmarks.json instance-registry-v1.json
function sha(s){let H=[],K=[];for(let p=2;K.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}const ro=(x,n)=>(x>>>n)|(x<<(32-n));let n=s.length,buf=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++)buf[i]=s.charCodeAt(i);buf[n]=128;for(let i=0;i<8;i++)buf[buf.length-1-i]=Math.floor(n*8/256**i)%256;let w=new Int32Array(64);for(let o=0;o<buf.length;o+=64){for(let i=0;i<16;i++)w[i]=(buf[o+4*i]<<24)|(buf[o+4*i+1]<<16)|(buf[o+4*i+2]<<8)|buf[o+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(ro(a,7)^ro(a,18)^(a>>>3))+w[i-7]+(ro(b,17)^ro(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=[a,b,c,d,e,f,g,h].map((x,i)=>(x+H[i])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function normalize(g){const n=4*g.types.length,adj=Array.from({length:n},()=>[]);let edgeVisits=0;const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of g.edges)add(a,b,s);for(let v=0;v<g.types.length;v++)if(g.types[v]==="E")for(let k=1;k<4;k++)add(4*v,4*v+k,0);const rep=new Int32Array(n).fill(-1),sign=new Uint8Array(n);for(let p=0;p<n;p++)if(rep[p]<0){rep[p]=p;let Q=[p];for(let i=0;i<Q.length;i++){let a=Q[i];for(const [b,s] of adj[a]){edgeVisits++;let z=sign[a]^s;if(rep[b]<0){rep[b]=p;sign[b]=z;Q.push(b)}else if(rep[b]!==p||sign[b]!==z)throw Error("signed conflict")}}}let factors=[],seen=new Set(),wordTests=0;for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let ps=[0,1,2,3].map(j=>4*v+j),vs=[...new Set(ps.map(p=>rep[p]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**vs.length;w++){wordTests++;if(ps.reduce((a,p)=>a+(((w>>vs.indexOf(rep[p]))&1)^sign[p]),0)===2)rows.push(w)}let key=JSON.stringify([vs,rows]);if(!seen.has(key)){seen.add(key);factors.push({vs,rows})}}return {factors,rep:[...rep],sign:[...sign],edgeVisits,wordTests}}

function project(factors){let fs=factors.slice(),trace=[],tests=0,checks=0;while(true){let idx=new Map();for(let i=0;i<fs.length;i++)for(const v of fs[i].vs){checks++;if(!idx.has(v))idx.set(v,[]);idx.get(v).push(i)}let chosen;for(let [v,ids] of [...idx].sort((a,b)=>a[0]-b[0]))if(ids.length<=2){const scope=[...new Set(ids.flatMap(i=>fs[i].vs))].sort((a,b)=>a-b);if(scope.length<=10){chosen={v,ids,scope};break}}if(!chosen)break;let {v,ids,scope}=chosen,vs=scope.filter(x=>x!==v),parents=ids.map(i=>fs[i]),rows=[],ext=[];for(let w=0;w<2**vs.length;w++){let lift=-1;for(let b=0;b<2;b++){tests++;if(parents.every(f=>f.rows.includes(f.vs.reduce((a,x,j)=>a|((x===v?b:(w>>vs.indexOf(x))&1)<<j),0)))){lift=b;break}}if(lift>=0){rows.push(w);ext.push(lift)}}trace.push({v,vs,rows,ext});fs=fs.filter((_,i)=>!ids.includes(i));if(rows.length!==2**vs.length)fs.push({vs,rows});}return {fs,trace,tests,checks}}





function experiment(I,expected,helpers,peer=null,source=null){
 const {sha,compile,normalize,project}=helpers;const start=Date.now(),C=compile(I),g=C.network,raw=JSON.stringify(g)+"\n",hash=sha(raw),N=raw.length*8;
 if(hash!==expected.sha256||N!==expected.N_bits|| (expected.source_cnf&&sha(I.dimacs)!==expected.source_cnf.sha256)||(expected.source_map_sha256&&sha(JSON.stringify(C.source_map)+"\n")!==expected.source_map_sha256))throw Error("authentication");
 const A=normalize(g),P=project(A.factors),vs=[...new Set(P.fs.flatMap(f=>f.vs))].sort((a,b)=>a-b),h=vs.length,ix=new Map(vs.map((x,i)=>[x,i])),anchor=ix.get(A.rep[10]),gbit=A.sign[10],guard=[[anchor,gbit]],F=P.fs.map(f=>({v:f.vs.map(x=>ix.get(x)),r:f.rows.slice()}));
 const par=x=>{let t=0;while(x){t^=1;x&=x-1}return t}, bits=Array.from({length:h+1},(_,i)=>1n<<BigInt(i)),target=bits[h],pair=(a,b)=>a*h+b;
 const cost=()=>({row:0,join:0,xor:0,mask:0,probe:0,nodes:0,peakRows:0});
 const total=s=>s.row+s.join+s.xor+s.mask;
 const charge=(s,k,n=1)=>{s[k]+=n;if(total(s)>s.cap)throw Error("CAP")};
 const proj=(w,pos)=>pos.reduce((a,p,i)=>a|(((w>>p)&1)<<i),0);
 const degrees=Array(h).fill(0),overlap=new Map();
 F.forEach(f=>{f.v.forEach(x=>degrees[x]++);for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){let k=pair(f.v[i],f.v[j]);overlap.set(k,(overlap.get(k)||0)+1)}});
 const pool=[];for(let a=0;a<h;a++)for(let b=a+1;b<h;b++)if(a!==anchor&&b!==anchor)for(let w=0;w<4;w++)pool.push([a,b,w]);
 pool.sort((x,y)=>(overlap.get(pair(y[0],y[1]))||0)-(overlap.get(pair(x[0],x[1]))||0)||degrees[y[0]]+degrees[y[1]]-degrees[x[0]]-degrees[x[1]]||x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
 function factors(mask){return F.concat([...mask].map(([k,m])=>({v:[Math.floor(k/h),k%h],r:[0,1,2,3].filter(w=>m&(1<<w))})))}

 function ge(rs,fs,s){
 const B=Array(h).fill(0n);let rank=0,bad=false;
 function reduce(x){for(let i=h-1;i>=0;i--){if((x&bits[i])&&B[i]){charge(s,"xor");x^=B[i]}}return x}
 function add(x){x=reduce(x);for(let i=h-1;i>=0;i--)if(x&bits[i]){B[i]=x;rank++;return}if(x&target)bad=true}
 function localBasis(words,n){let b=Array(n).fill(0);for(let w of words){for(let i=n-1;i>=0;i--)if((w>>i)&1){charge(s,"xor");if(b[i])w^=b[i];else{b[i]=w;break}}}return b}
 function equations(f,r){let n=f.v.length,anchor=r[0],basis=localBasis(r.map(w=>w^anchor),n);
 for(let k=0;k<n;k++)if(!basis[k]){let m=1<<k;for(let j=0;j<n;j++)if(basis[j]){charge(s,"mask");if(par(basis[j]&m))m^=1<<j}let x=par(m&anchor)?target:0n;for(let j=0;j<n;j++)if((m>>j)&1)x^=bits[f.v[j]];add(x)}}
 for(let i=0;i<fs.length;i++){if(!rs[i].length)return {bad:true,rank};equations(fs[i],rs[i]);if(bad)return {bad,rank}}
 let anchor=0n;for(let i=0;i<h;i++)if(B[i]){let x=B[i]&anchor;let p=0;while(x){p^=1;x&=x-1n}charge(s,"mask");if(p!==Number(Boolean(B[i]&target)))anchor^=bits[i]}
 let kernel=[];for(let j=0;j<h;j++)if(!B[j]){let x=bits[j];for(let i=0;i<h;i++)if(B[i]){let v=B[i]&x,p=0;while(v){p^=1;v&=v-1n}charge(s,"mask");if(p)x^=bits[i]}kernel.push(x)}
 function projectRows(f,r){let extract=x=>f.v.reduce((a,v,j)=>a|(Number(Boolean(x&bits[v]))<<j),0),a=extract(anchor),b=localBasis(kernel.map(extract),f.v.length);
 return r.filter(w=>{charge(s,"row");w^=a;for(let i=f.v.length-1;i>=0;i--)if((w>>i)&1){charge(s,"xor");if(!b[i])return false;w^=b[i]}return w===0})}
 return {bad,rank,reduce,projectRows}}
 function closure(fs,pins,mode,s,reverse=false){let d=Array(h).fill(3);for(let [i,b] of [...guard,...pins]){d[i]&=1<<b;if(!d[i])return null}
 let rs=fs.map(f=>f.r.slice()),change=true,rank=0;const order=fs.map((_,i)=>i);if(reverse)order.reverse();let joins=[];
 if(mode.includes("J"))for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++){charge(s,"join");let shared=fs[i].v.filter(x=>fs[j].v.includes(x));if(shared.length>=2)joins.push([i,j,shared.map(x=>fs[i].v.indexOf(x)),shared.map(x=>fs[j].v.indexOf(x))])}
 while(change){change=false;for(let i of order){let f=fs[i],r=rs[i].filter(w=>{charge(s,"row");return f.v.every((x,j)=>d[x]&(1<<((w>>j)&1)))});if(!r.length)return null;if(r.length<rs[i].length){rs[i]=r;change=true}for(let j=0;j<f.v.length;j++){let v=f.v[j],m=0;for(let w of r){charge(s,"mask");m|=1<<((w>>j)&1)}let t=d[v]&m;if(!t)return null;if(t!==d[v]){d[v]=t;change=true}}}
 if(mode.includes("J"))for(let [i,j,pi,pj] of joins){let a=new Set(),b=new Set();for(let w of rs[i]){charge(s,"join");a.add(proj(w,pi))}for(let w of rs[j]){charge(s,"join");b.add(proj(w,pj))}let ri=rs[i].filter(w=>{charge(s,"join");return b.has(proj(w,pi))}),rj=rs[j].filter(w=>{charge(s,"join");return a.has(proj(w,pj))});if(!ri.length||!rj.length)return null;if(ri.length<rs[i].length||rj.length<rs[j].length)change=true;rs[i]=ri;rs[j]=rj}
 if(mode.includes("A")){let L=ge(rs,fs,s);if(L.bad)return null;rank=L.rank;for(let i of order){let r=L.projectRows(fs[i],rs[i]);if(!r.length)return null;if(r.length<rs[i].length){change=true;rs[i]=r}}}
 s.peakRows=Math.max(s.peakRows,rs.reduce((a,r)=>a+r.length,0));
 }return {d,rs,rank}}
 function diagnostics(fs,root,s){if(!root)return null;let L=ge(root.rs,fs,s);if(L.bad)return {contradictoryHull:true};
 let active=0,dirs=[];for(let i=0;i<fs.length;i++){let f=fs[i],r=root.rs[i],basis=[];for(let m=1;m<2**f.v.length;m++){let z=0;for(let w of r){charge(s,"mask");z+=par(w&m)?-1:1}if(z!==0){let v=m;for(let p of basis)v=Math.min(v,v^p);if(v){basis.push(v);basis.sort((a,b)=>b-a)}}}active+=basis.length;for(let m of basis){let v=0n;for(let j=0;j<f.v.length;j++)if((m>>j)&1)v^=bits[f.v[j]];dirs.push(v)}}
 function span(a){let b=Array(h).fill(0n),rank=0;for(let v of a)for(let i=h-1;i>=0;i--)if(v&bits[i]){charge(s,"xor");if(b[i])v^=b[i];else{b[i]=v;rank++;break}}return rank}
 let common=h-span(dirs);return {hullRank:L.rank,activeIndicatorRankSum:active,commonTranslationDimension:common,rows:root.rs.reduce((a,r)=>a+r.length,0),forced:root.d.filter(x=>x!==3).length}}
 function learn(mode,cap,doDiag=false){let s={...cost(),cap},diag={...cost(),cap:2000000},mask=new Map(),seq=[],first=null,root=null,status="UNKNOWN",hist=[],t=Date.now();try{root=closure(factors(mask),[],mode,s);if(doDiag&&root)hist.push(diagnostics(factors(mask),root,diag));while(root){let found=false;for(let [a,b,w] of pool){let k=pair(a,b);if(!((mask.get(k)??15)&(1<<w)))continue;if(!(root.d[a]&(1<<(w&1)))||!(root.d[b]&(1<<(w>>1))))continue;s.probe++;if(!closure(factors(mask),[[a,w&1],[b,w>>1]],mode,s)){mask.set(k,(mask.get(k)??15)&~(1<<w));seq.push([vs[a],vs[b],w&1,w>>1]);if(first===null)first=total(s);found=true;break}}
 if(!found)break;root=closure(factors(mask),[],mode,s);if(doDiag&&root){try{hist.push(diagnostics(factors(mask),root,diag))}catch(e){if(e.message!=="CAP")throw e;doDiag=false}}
 }if(!root)status="UNSAT";}catch(e){if(e.message!=="CAP")throw e;status="UNKNOWN"}return {mode,status,seq,first,cost:s,diagnosticCost:diag,hist,ms:Date.now()-t}}
 function branch(fs,pins,s,depth=0){s.nodes++;let z=closure(fs,pins,"G",s,true);if(!z)return false;let a=-1;for(let i=0;i<h;i++)if(z.d[i]===3&&(a<0||degrees[i]>degrees[a]))a=i;if(a<0)return z.d.map(d=>d===2?1:0);let r=branch(fs,pins.concat([[a,0]]),s,depth+1);return r||branch(fs,pins.concat([[a,1]]),s,depth+1)}
 function lift(z){let map=new Map(vs.map((v,i)=>[v,z[i]]));for(let e of P.trace.slice().reverse()){let w=e.vs.reduce((a,x,j)=>{if(!map.has(x))map.set(x,0);return a|(map.get(x)<<j)},0),i=e.rows.indexOf(w);if(i<0)throw Error("lift");map.set(e.v,e.ext[i])}let port=A.rep.map((v,p)=>(map.get(v)??0)^A.sign[p]);if(port[10]!==0||!g.edges.every(([a,b,s])=>(port[a]^port[b])===s)||!g.types.every((t,i)=>{let z=port.slice(4*i,4*i+4);return t==="B"?z.reduce((a,b)=>a+b,0)===2:z.every(x=>x===z[0])}))throw Error("bad witness");return port}

 // Fixed original-factor compatibility map. Learned factors are sound consequences, not new obligations.
 const occ=Array.from({length:h},()=>[]),cols=F.map(f=>f.v.map(()=>0n));F.forEach((f,i)=>f.v.forEach((v,j)=>occ[v].push([i,j])));let ambient=0;
 for(let a of occ)if(a.length){let [i,j]=a[0];for(let k=1;k<a.length;k++){let bit=1n<<BigInt(ambient++),[p,q]=a[k];cols[i][j]^=bit;cols[p][q]=bit}}
 const wordMaps=F.map((f,i)=>new Map(f.r.map(w=>[w,cols[i].reduce((v,x,j)=>((w>>j)&1)?v^x:v,0n)])));
 const origOrder=F.map((_,i)=>i),greedy=[],left=Array(h).fill(0),right=degrees.slice(),unused=new Set(origOrder);let orderChecks=0;
 while(unused.size){let best=-1,bs=Infinity;for(let i of unused){let score=0;for(let v=0;v<h;v++){orderChecks++;let inF=F[i].v.includes(v)?1:0;if(left[v]+inF>0&&right[v]-inF>0)score++}if(score<bs){best=i;bs=score}}greedy.push(best);unused.delete(best);for(let v of F[best].v){left[v]++;right[v]--}}
 const rcost=()=>({xor:0,insertions:0,tests:0,transitions:0,bitSpan:0,basisEntriesCopied:0,cap:3000000});
 function reduce(v,b,s){while(v){let k=v.toString(2).length-1;s.tests++;s.bitSpan+=k+1;if(!b[k])break;v^=b[k];s.xor++;if(s.xor+s.tests+s.transitions>s.cap)throw Error("CAP")}return v}
 function insert(v,b,s){s.insertions++;v=reduce(v,b,s);if(!v)return 0;b[v.toString(2).length-1]=v;return 1}
 function profile(rs,order,s){
  let local=order.map(i=>{let row=rs[i];if(!row.length)throw Error("empty original factor");let a=wordMaps[i].get(row[0]);return {i,anchor:a,opts:row.map(w=>[wordMaps[i].get(w),w]),dirs:row.slice(1).map(w=>wordMaps[i].get(w)^a)}});
  let suffix=Array(local.length+1),B=Array(ambient).fill(0n),anchor=0n,r=0;suffix[local.length]={basis:B.slice(),anchor,rank:r};for(let k=local.length-1;k>=0;k--){anchor^=local[k].anchor;for(let v of local[k].dirs)r+=insert(v,B,s);suffix[k]={basis:B.slice(),anchor,rank:r};s.basisEntriesCopied+=ambient}
  let fullRank=suffix[0].rank,preB=Array(ambient).fill(0n),pr=0,w=[0];for(let k=0;k<local.length;k++){for(let v of local[k].dirs)pr+=insert(v,preB,s);w.push(pr+suffix[k+1].rank-fullRank)}return {w,local,suffix,fullRank}}
 function dp(P,prune,s){let layer=new Map([[0n,null]]),peak=1,stored=1;let status="UNKNOWN",hit=null;try{for(let i=0;i<P.local.length;i++){let L=new Map(),S=P.suffix[i+1];for(let [x,parent] of layer)for(let [y,w] of P.local[i].opts){s.transitions++;if(s.xor+s.tests+s.transitions>s.cap)throw Error("CAP");let z=x^y;if(L.has(z))continue;if(prune&&reduce(z^S.anchor,S.basis,s)!==0n)continue;L.set(z,{parent,w,i:P.local[i].i});if(L.size>8192)throw Error("STATE CAP")}layer=L;peak=Math.max(peak,L.size);stored+=L.size;if(!layer.size){status="UNSAT";break}}
 if(status!=="UNSAT"){hit=layer.get(0n);status=hit?"SAT":"UNSAT"}}catch(e){if(!["CAP","STATE CAP"].includes(e.message))throw e;return {status:"UNKNOWN",peak,stored,cost:s,reason:e.message}}
 let witness=null;if(status==="SAT"){let z=Array(h).fill(-1);for(let p=hit;p;p=p.parent){let f=F[p.i];for(let j=0;j<f.v.length;j++){let v=f.v[j],b=(p.w>>j)&1;if(z[v]>=0&&z[v]!==b)throw Error("tag lift");z[v]=b}}if(z.some(x=>x<0)||z[anchor]!==gbit)throw Error("guard lift");witness=lift(z)}return {status,peak,stored,cost:s,witness}}
 function lane(name,mode,seq){let s={...cost(),cap:9000000},mask=new Map(),states=[],prev=null,prevProfiles=null,certified=[],terminal=null;let rankCost=rcost();rankCost.cap=12000000;
 for(let j=0;j<=seq.length;j++){if(j){let [pa,pb,a,b]=seq[j-1],x=ix.get(A.rep[pa]),y=ix.get(A.rep[pb]);a^=A.sign[pa];b^=A.sign[pb];if(x>y){[x,y]=[y,x];[a,b]=[b,a]}if(x===y){if(a!==b){certified.push(j);continue}else throw Error("alias");}let proofMode=name==="peer"?"G":mode;
 try{if(closure(factors(mask),[[x,a],[y,b]],proofMode,s,true))throw Error("unverified exclusion "+name+" "+j)}catch(e){if(e.message==="CAP")break;throw e}let k=pair(x,y);mask.set(k,(mask.get(k)??15)&~(1<<(a+2*b)));certified.push(j)}
 let root;try{root=closure(factors(mask),[],mode,s)}catch(e){if(e.message==="CAP")break;throw e}if(!root){terminal=j;states.push({prefix:j,status:"UNSAT via closure"});break}
 let rs=root.rs.slice(0,F.length);if(prev&&rs.some((r,i)=>r.some(w=>!prev[i].includes(w))))throw Error("row resurrection");if(rs.some((r,i)=>F[i].v.includes(anchor)&&r.some(w=>((w>>F[i].v.indexOf(anchor))&1)!==gbit)))throw Error("unpreserved gauge");
 let p,q;try{p=profile(rs,origOrder,rankCost);q=profile(rs,greedy,rankCost)}catch(e){if(e.message==="CAP")break;throw e}if(prevProfiles&&[p.w,q.w].some((w,i)=>w.some((x,k)=>x>prevProfiles[i][k])))throw Error("cut increased");
 let d={prefix:j,rows:rs.reduce((a,r)=>a+r.length,0),originalMax:Math.max(...p.w),greedyMax:Math.max(...q.w),originalProfile:p.w,greedyProfile:q.w};
 if(j===0||j===seq.length-1||Math.min(d.originalMax,d.greedyMax)<=12){let P=d.originalMax<=d.greedyMax?p:q;d.raw=dp(P,false,rcost());d.pruned=dp(P,true,rcost());}
 states.push(d);prev=rs;prevProfiles=[p.w,q.w];
 }return {name,mode,certified,terminal,states,closureCost:s,rankCost}}
 function lift(z){let map=new Map(vs.map((v,i)=>[v,z[i]]));for(let e of P.trace.slice().reverse()){let w=e.vs.reduce((a,x,j)=>{if(!map.has(x))map.set(x,0);return a|(map.get(x)<<j)},0),i=e.rows.indexOf(w);if(i<0)throw Error("lift");map.set(e.v,e.ext[i])}let port=A.rep.map((v,p)=>(map.get(v)??0)^A.sign[p]);if(port[10]!==0||!g.edges.every(([a,b,s])=>(port[a]^port[b])===s)||!g.types.every((t,i)=>{let z=port.slice(4*i,4*i+4);return t==="B"?z.reduce((a,b)=>a+b,0)===2:z.every(x=>x===z[0])}))throw Error("bad witness");return port}
 let lanes=[];
 if(source)for(let a of source.arms.filter(x=>x.status==="UNSAT"||x.mode==="A"))lanes.push(lane("source-"+a.mode,a.mode,a.seq));
 if(peer){let p=JSON.parse(peer);if(p.instance_id!=="STRICT-EB4-v1:sha256:"+hash||p.original_N_bits!==N||p.inner.artifact_sha256!==sha(JSON.stringify(P.fs)+"\n")||p.inner.reconstruction_map_sha256!==sha(JSON.stringify([A.rep,A.sign,P.trace])+"\n")||JSON.stringify(p.inner.guard)!==JSON.stringify([[10,0]]))throw Error("peer identity");lanes.push(lane("peer","G",p.inner.excluded_pairs));}
 if(!lanes.length)lanes.push(lane("root","JA",[]));
 return {I:I.id,N,hash,h,ambient,orderChecks,greedy,lanes,chartHash:sha(JSON.stringify(P.fs)+"\n"),mapHash:sha(JSON.stringify([A.rep,A.sign,P.trace])+"\n")};
}

const fs=require("node:fs"),corp=JSON.parse(fs.readFileSync(process.argv[2])),reg=JSON.parse(fs.readFileSync(process.argv[3])),basis=JSON.parse(fs.readFileSync(process.argv[4]));const cases=corp.instances.filter(x=>["JOINT-24","RANDOM-3CNF-40"].includes(x.id));cases.push({id:"SAT-CONTROL",nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"});for(let i=0;i<cases.length;i++){let I=cases[i],ex=reg.instances.find(x=>x.alias==="EB-"+I.id)||{sha256:"b11ee1c2d8733e1ec694ad0c34f8485e1bfb2a09ebea18ca77f6def37d130508",N_bits:78792};let peer=i<2&&process.argv[5+i]?fs.readFileSync(process.argv[5+i],"utf8"):null;console.log(JSON.stringify(experiment(I,ex,{sha,compile,normalize,project},peer,basis[i])));}
