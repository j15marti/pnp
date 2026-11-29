function sha(s){let K=[],H=[];for(let p=2;K.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(H.length<8)H.push((Math.sqrt(p)%1*2**32)|0);K.push((Math.cbrt(p)%1*2**32)|0)}}let a=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("ASCII");a[i]=s.charCodeAt(i)}a[s.length]=128;let n=s.length*8;for(let j=0;j<8;j++){a[a.length-1-j]=n%256;n=Math.floor(n/256)}let rot=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Int32Array(64);for(let b=0;b<a.length;b+=64){for(let i=0;i<16;i++)w[i]=(a[b+4*i]<<24)|(a[b+4*i+1]<<16)|(a[b+4*i+2]<<8)|a[b+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rot(x,7)^rot(x,18)^(x>>>3))+w[i-7]+(rot(y,17)^rot(y,19)^(y>>>10)))|0}let [A,B,C,D,E,F,G,I]=H;for(let j=0;j<64;j++){let t=(I+(rot(E,6)^rot(E,11)^rot(E,25))+((E&F)^(~E&G))+K[j]+w[j])|0,u=((rot(A,2)^rot(A,13)^rot(A,22))+((A&B)^(A&C)^(B&C)))|0;I=G;G=F;F=E;E=(D+t)|0;D=C;C=B;B=A;A=(t+u)|0}for(const [j,x] of [A,B,C,D,E,F,G,I].entries())H[j]=(H[j]+x)|0}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function native(instance){let lines=instance.dimacs.trimEnd().split("\n");lines.shift();let n=instance.nvars,F=[],next=n;for(const l of lines){let a=l.split(/\s+/).map(Number);a.pop();if(!a.length){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let p=++next;F.push([a[0],a[1],p]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-p,a[j],t]);p=t}F.push([-p,a[a.length-2],a[a.length-1]])}}
let types=[],used=[],edges=[],groups=new Map(),V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]),wire=(a,b,s)=>{let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)},occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};F.forEach(([a,b,c],i)=>{let L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(let [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});for(let [id,O] of groups){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(let v of a)while(used[v]<4){let [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("wire")}if(used.some(x=>x!==4))throw Error("ports");return {format:"STRICT-EB4-v1",types,edges}}

function control(n,no){let C=[];let seq=[...Array(n).keys()].filter(i=>i%2===0).concat([...Array(n).keys()].filter(i=>i%2===1));for(let i of seq){let a=i+1,b=(i+1)%n+1,g=n+i+1;let p=no&&i===n-1;for(let q of p?[[a,b],[-a,-b]]:[[-a,b],[a,-b]])for(let s of [g,-g])C.push([...q,s])}return {id:`guard-ring-${n}-${no?"NO":"YES"}`,nvars:2*n,dimacs:`p cnf ${2*n} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("")}}

function bfsChart(net){let n=4*net.types.length,A=Array.from({length:n},()=>[]),cost=0,edges=new Set(),ports=new Set();function add(a,b,s){A[a].push([b,s]);A[b].push([a,s])}for(let [a,b,s] of net.edges){let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||edges.has(k)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("native topology");edges.add(k);ports.add(a);ports.add(b);add(a,b,s);cost++}if(ports.size!==n)throw Error("degree");for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++){add(4*i,4*i+j,0);cost++}let c=new Int32Array(n).fill(-1),s=new Uint8Array(n),rep=[];for(let i=0;i<n;i++)if(c[i]<0){let v=rep.length;rep.push(i);let Q=[i];c[i]=v;for(let h=0;h<Q.length;h++){let a=Q[h];for(let [b,t] of A[a]){cost++;if(c[b]<0){c[b]=v;s[b]=s[a]^t;Q.push(b)}else if(c[b]!==v||(s[a]^s[b])!==t)throw Error("parity")}}}let rows=[];for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let V=[...new Set([0,1,2,3].map(j=>c[4*i+j]))].sort((a,b)=>a-b),ok=[];for(let w=0;w<2**V.length;w++){cost++;let sum=0;for(let j=0;j<4;j++){let p=4*i+j;sum+=((w>>V.indexOf(c[p]))&1)^s[p]}if(sum===2)ok.push(w)}rows.push({id:i,v:V,ok})}return {c,s,rep,rows,cost}}

function word(w,scope,part){let x=0;for(let i=0;i<part.length;i++)x|=((w>>scope.indexOf(part[i]))&1)<<i;return x}

function eliminate(C,width){let R=new Map(C.rows.map(r=>[r.id,r])),next=Math.max(...C.rows.map(r=>r.id))+1,log=[],cost=0,peak=R.size,scan=0,initialForced=0;function fuse(){let map=new Map();for(let r of R.values()){let k=r.v.join(",");if(!map.has(k)){map.set(k,r);continue}let p=map.get(k),ok=p.ok.filter(w=>{cost++;return r.ok.includes(w)}),z={id:next++,v:r.v,ok};log.push({kind:"fuse",parents:[p.id,r.id],out:z});R.delete(p.id);R.delete(r.id);R.set(z.id,z);map.set(k,z)}}// Avoid mutation during iterator by snapshot.
function fuseOnce(){let m=new Map();for(let r of [...R.values()]){let k=r.v.join(",");if(!m.has(k)){m.set(k,r);continue}let p=m.get(k),ok=p.ok.filter(w=>{cost++;return r.ok.includes(w)}),z={id:next++,v:r.v,ok};log.push({kind:"fuse",parents:[p.id,r.id],out:z});R.delete(p.id);R.delete(r.id);R.set(z.id,z);m.set(k,z)}}
fuseOnce();
function forced(){let a=new Map(),changed=true;while(changed){changed=false;for(let r of R.values()){let ok=r.ok.filter(w=>{cost++;return r.v.every((v,j)=>!a.has(v)||a.get(v)===((w>>j)&1))});if(!ok.length)return {a,conflict:true};for(let j=0;j<r.v.length;j++){let v=r.v[j],b=(ok[0]>>j)&1;if(!a.has(v)&&ok.every(w=>((w>>j)&1)===b)){a.set(v,b);changed=true}}}}return {a,conflict:false}}
let early=forced();initialForced=early.a.size;
while(true){if([...R.values()].some(r=>!r.ok.length))break;let inc=new Map();for(let r of R.values())for(let v of r.v){scan++;if(!inc.has(v))inc.set(v,[]);inc.get(v).push(r)}let candidates=[];for(let [v,rs] of inc){let u=[...new Set(rs.flatMap(r=>r.v))].sort((a,b)=>a-b);scan+=rs.reduce((a,r)=>a+r.v.length,0);if(u.length<=width)candidates.push({v,rs,u})}if(!candidates.length)break;candidates.sort((a,b)=>a.u.length-b.u.length||b.rs.length-a.rs.length||a.v-b.v);let {v,rs,u}=candidates[0],q=u.filter(x=>x!==v),ok=[];for(let w=0;w<2**u.length;w++){let valid=true;for(let r of rs){cost++;if(!r.ok.includes(word(w,u,r.v))){valid=false;break}}if(valid)ok.push(word(w,u,q))}ok=[...new Set(ok)].sort((a,b)=>a-b);let out={id:next++,v:q,ok};log.push({kind:"elim",v,parents:rs.map(r=>r.id),out});for(let r of rs)R.delete(r.id);if(ok.length!==2**q.length)R.set(out.id,out);else log[log.length-1].taut=true;fuseOnce();peak=Math.max(peak,R.size)}
return {R:[...R.values()],log,cost,scan,peak,initialForced,earlyConflict:early.conflict}}

function verify(C,P){let R=new Map(C.rows.map(r=>[r.id,r])),work=0;for(let st of P.log){let rs=st.parents.map(id=>R.get(id));if(rs.some(r=>!r)||new Set(st.parents).size!==rs.length||R.has(st.out.id))throw Error("bad parent");let union=[...new Set(rs.flatMap(r=>r.v))].sort((a,b)=>a-b);let target=st.kind==="elim"?union.filter(v=>v!==st.v):union;if(st.kind==="fuse"&&!rs.every(r=>JSON.stringify(r.v)===JSON.stringify(union)))throw Error("fuse scopes");if(st.kind==="elim"){let full=[...R.values()].filter(r=>r.v.includes(st.v)).map(r=>r.id).sort((a,b)=>a-b);if(JSON.stringify(full)!==JSON.stringify(st.parents.slice().sort((a,b)=>a-b)))throw Error("missing incidence")}
if(JSON.stringify(target)!==JSON.stringify(st.out.v))throw Error("output scope");let expect=[];for(let w=0;w<2**target.length;w++){let a=new Map(target.map((v,i)=>[v,(w>>i)&1]));let found=false;for(let b of st.kind==="elim"?[0,1]:[0]){if(st.kind==="elim")a.set(st.v,b);let pass=true;for(let r of rs){work++;let z=0;for(let j=0;j<r.v.length;j++)z+=a.get(r.v[j])*2**j;if(r.ok.indexOf(z)<0){pass=false;break}}if(pass)found=true}if(found)expect.push(w)}if(JSON.stringify(expect)!==JSON.stringify(st.out.ok)||Boolean(st.taut)!==(st.kind==="elim"&&expect.length===2**target.length))throw Error("support mismatch");for(let id of st.parents)R.delete(id);if(!st.taut)R.set(st.out.id,st.out)}if(JSON.stringify([...R.values()].sort((a,b)=>a.id-b.id))!==JSON.stringify(P.R.slice().sort((a,b)=>a.id-b.id)))throw Error("final map");return work}

function finish(net,C,P){if(P.R.some(r=>!r.ok.length))return {result:"UNSAT",proof:"empty exact support"};if(P.R.length)return {result:"UNKNOWN"};let a=new Map(),all=new Map(C.rows.map(r=>[r.id,r]));for(let st of P.log)all.set(st.out.id,st.out);for(let st of P.log.slice().reverse()){let rs=st.parents.map(id=>all.get(id));if(st.kind==="fuse")continue;let v=st.v;for(let x of st.out.v)if(!a.has(x))a.set(x,0);let found=false;for(let b of [0,1]){a.set(v,b);if(rs.every(r=>r.ok.includes(r.v.reduce((w,x,i)=>w+(a.get(x)??0)*2**i,0)))){found=true;break}}if(!found)throw Error("reconstruction")}let bits=Array.from(C.c,(v,i)=>(a.get(v)??0)^C.s[i]);for(let [x,y,s] of net.edges)if((bits[x]^bits[y])!==s)throw Error("edge lift");for(let i=0;i<net.types.length;i++){let b=bits.slice(4*i,4*i+4);if(net.types[i]==="B"?b.reduce((a,b)=>a+b,0)!==2:!b.every(x=>x===b[0]))throw Error("vertex lift")}return {result:"SAT",witness:bits.join("")}}

function measure(instance,expected){let net=native(instance),bytes=JSON.stringify(net)+"\n",hash=sha(bytes),N=bytes.length*8;if(hash!==expected.hash||N!==expected.N||sha(instance.dimacs)!==expected.cnfHash)throw Error("authentication "+instance.id);let C=bfsChart(net),P=eliminate(C,6),verification=verify(C,P),decision=finish(net,C,P),remaining=[...new Set(P.R.flatMap(r=>r.v))],support=P.R.reduce((a,r)=>a+r.ok.length,0),initialRank=C.rep.length,cert={model:"STRICT-EB4-v1",id:instance.id,hash,N,guard:"EMPTY",root:"ROOT",width:6,representativePorts:C.rep,log:P.log,final:P.R,decision};let summary={id:instance.id,hash,N,rawRows:C.rows.length,initialRank,initialForced:P.initialForced,earlyConflict:P.earlyConflict,eliminations:P.log.filter(x=>x.kind==="elim").length,fusions:P.log.filter(x=>x.kind==="fuse").length,remainingRows:P.R.length,remainingVariables:remaining.length,remainingSupport:support,decision:decision.result,normalizationEvents:C.cost,joinChecks:P.cost,incidenceEvents:P.scan,verificationChecks:verification,peakRows:P.peak,certificateHash:sha(JSON.stringify(cert)+"\n")};return {summary,cert}}

function pilot(){
 function witnesses(r,mode,ledger){
   const masks=new Set(), S=new Set(r.ok);
   for(let i=0;i<r.ok.length;i++)for(let j=i+1;j<r.ok.length;j++)for(let k=j+1;k<r.ok.length;k++){
     ledger.triples++;const a=r.ok[i],b=r.ok[j],c=r.ok[k],m=mode==="maj"?((a&b)|(a&c)|(b&c)):(a^b^c);
     if(!S.has(m))masks.add((a^b)|(a^c));
   }
   return [...masks].sort((a,b)=>a-b)
 }
 function rank(rows){let piv=new Map();for(let x of rows){while(x){let p=31-Math.clz32(x);if(piv.has(p))x^=piv.get(p);else{piv.set(p,x);break}}}return piv.size}
 function independentClass(rows,w,mode){
   if(!rows.length)return true;
   if(mode==="xor")return rows.length===2**rank(rows.map(x=>x^rows[0]));
   let allowed=0;
   for(let x=0;x<2**w;x++){
     let pass=true;
     for(let i=0;i<w;i++){
       if(!rows.some(a=>((a^x)&(1<<i))===0)){pass=false;break}
       for(let j=i+1;j<w;j++)if(!rows.some(a=>((a^x)&((1<<i)|(1<<j)))===0)){pass=false;break}
       if(!pass)break;
     }
     if(pass)allowed++;
   }
   return allowed===rows.length
 }
 let audit={relations:256,checks:0,triples:0};
 for(let s=0;s<256;s++){let ok=Array.from({length:8},(_,x)=>x).filter(x=>(s>>x)&1);
   for(let mode of ["maj","xor"]){let H=witnesses({ok},mode,audit);for(let z=0;z<8;z++){
     let pred=H.every(m=>m&z),actual=true;
     for(let a=0;a<8;a++)if((a&z)===a){let rows=ok.filter(x=>(x&z)===a);if(!independentClass(rows,3,mode))actual=false}
     audit.checks++;if(pred!==actual)throw Error("semantic backdoor audit")
   }}
 }
 function edgeBank(R,mode,ledger){
   let M=new Map();
   for(let r of R)for(let m of witnesses(r,mode,ledger)){let e=r.v.filter((v,i)=>(m>>i)&1);M.set(e.join(","),e)}
   let es=[...M.values()].sort((a,b)=>a.length-b.length||a.join(",").localeCompare(b.join(",")));
   let keep=[];for(let e of es){let subsumed=false;for(let f of keep){ledger.subsetChecks++;if(f.every(v=>e.includes(v))){subsumed=true;break}}if(!subsumed)keep.push(e)}
   return keep
 }
 function bounds(H,L){
   let P=[],used=new Set();
   for(let e of H)if(e.every(v=>!used.has(v))){P.push(e);for(let v of e)used.add(v)}
   let E=H.slice(),G=[];
   while(E.length){let count=new Map();for(let e of E)for(let v of e){L.greedyVisits++;count.set(v,(count.get(v)||0)+1)}let v=[...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];G.push(v);E=E.filter(e=>!e.includes(v))}
   if(!H.every(e=>e.some(v=>G.includes(v))))throw Error("hitting witness");
   return {packing:P,greedy:G}
 }
 function solve(R,order,cap,reverse=false){
   let L={nodes:0,rowVisits:0,bitChecks:0},proof=null;
   function rec(input){
     if(++L.nodes>cap)return {status:"UNKNOWN"};
     let a=new Map(input),change=true;
     while(change){change=false;for(let r of reverse?R.slice().reverse():R){
       let ok=[];for(let w of r.ok){L.rowVisits++;let p=true;for(let j=0;j<r.v.length;j++){L.bitChecks++;if(a.has(r.v[j])&&a.get(r.v[j])!==((w>>j)&1)){p=false;break}}if(p)ok.push(w)}
       if(!ok.length)return {status:"UNSAT",node:{conflict:r.id}};
       for(let j=0;j<r.v.length;j++){let v=r.v[j],b=(ok[0]>>j)&1;if(!a.has(v)&&ok.every(w=>{L.bitChecks++;return ((w>>j)&1)===b})){a.set(v,b);change=true}}
     }}
     let v=order.find(v=>!a.has(v));
     if(v===undefined)return {status:"SAT",assignment:[...a]};
     let x=rec(new Map([...a,[v,0]]));if(x.status!=="UNSAT")return x;
     let y=rec(new Map([...a,[v,1]]));if(y.status!=="UNSAT")return y;
     return {status:"UNSAT",node:{v,zero:x.node,one:y.node}}
   }
   let out=rec(new Map());return {...out,ledger:L}
 }
 function replay(R,tree){
   let L={nodes:0,checks:0};
   function rec(input,t){
     L.nodes++;let a=new Map(input),changed=true,conflicts=[];
     while(changed){changed=false;conflicts=[];for(let r of R.slice().reverse()){
       const ok=r.ok.filter(w=>{L.checks++;return r.v.every((v,j)=>!a.has(v)||a.get(v)===((w>>j)&1))});
       if(!ok.length){conflicts.push(r.id);continue}
       for(let j=r.v.length-1;j>=0;j--){let v=r.v[j],b=(ok[0]>>j)&1;if(!a.has(v)&&ok.every(w=>((w>>j)&1)===b)){a.set(v,b);changed=true}}
     }if(conflicts.length)break}
     if(conflicts.length)return;
     if(t.conflict!==undefined)throw Error("unreplayed conflict");
     if(a.has(t.v)){rec(a,a.get(t.v)?t.one:t.zero);return}
     rec(new Map([...a,[t.v,0]]),t.zero);rec(new Map([...a,[t.v,1]]),t.one)
   }
   rec(new Map(),tree);return L
 }
 function measure(i,expected){
   let net=native(i),bytes=JSON.stringify(net)+"\n",hash=sha(bytes),N=bytes.length*8,cnfHash=sha(i.dimacs);
   if(expected&&(hash!==expected.sha256||N!==expected.N_bits||cnfHash!==expected.source_cnf.sha256))throw Error("root mismatch "+i.id);
   let C=bfsChart(net),P=eliminate(C,6),verifyCost=verify(C,P),R=P.R;
   let V=[...new Set(R.flatMap(r=>r.v))].sort((a,b)=>a-b), L={triples:0,subsetChecks:0,greedyVisits:0};
   let maj=edgeBank(R,"maj",L),xor=edgeBank(R,"xor",L),mb=bounds(maj,L),xb=bounds(xor,L);
   let synt=R.flatMap(r=>r.v.flatMap((a,i)=>r.v.slice(i+1).flatMap((b,j)=>r.v.slice(i+j+2).map(c=>[a,b,c])))),sb=bounds(synt,L);
   let occ=new Map(V.map(v=>[v,0]));for(let r of R)for(let v of r.v)occ.set(v,occ.get(v)+1);
   let base=V.slice().sort((a,b)=>occ.get(b)-occ.get(a)||a-b);
   let order=[...mb.greedy,...base.filter(v=>!mb.greedy.includes(v))];
   let b=solve(R,base,20000),m=solve(R,order,20000);
   let bv=b.status==="UNSAT"?replay(R,b.node):null,mv=m.status==="UNSAT"?replay(R,m.node):null;
   let decision=finish(net,C,P);
   if(b.status!==m.status||decision.result!=="UNKNOWN"&&decision.result!==m.status)throw Error("decision mismatch");
   if(m.status==="SAT"&&decision.result!=="SAT")throw Error("unlifted SAT");
   let cert={model:"STRICT-EB4-v1",instance_id:"STRICT-EB4-v1:sha256:"+hash,N,cnfHash,guard:"EMPTY",residual:"ROOT",projection:P.log,representativePorts:C.rep,final:R,majority:maj,affine:xor,majorityPacking:mb.packing,majorityBackdoor:mb.greedy,affinePacking:xb.packing,affineBackdoor:xb.greedy,baseline:b,semantic:m,decision};
   let summary={id:i.id,hash,N,cnfHash,carrier:C.rep.length,rows:C.rows.length,earlyUnits:P.initialForced,remaining:V.length,finalRows:R.length,eliminations:P.log.filter(x=>x.kind==="elim").length,normalization:C.cost,projection:P.cost,incidence:P.scan,projectionVerify:verifyCost,majorityEdges:maj.length,affineEdges:xor.length,majorityPacking:mb.packing.length,majorityUpper:mb.greedy.length,affinePacking:xb.packing.length,affineUpper:xb.greedy.length,syntacticPacking:sb.packing.length,syntacticUpper:sb.greedy.length,semanticAcquisition:L,baseline:b.ledger,semantic:m.ledger,baselineVerify:bv,semanticVerify:mv,result:m.status,certificateHash:sha(JSON.stringify(cert)+"\n")};
   return {summary,cert}
 }
 return {audit,measure};
}
const fs=require('fs');const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const {audit,measure}=pilot();let cases=['JOINT-24','RANDOM-3CNF-40'].map(id=>corpus.instances.find(i=>i.id===id));for(let n of [4,8,16])for(let no of [false,true])cases.push(control(n,no));console.log(JSON.stringify({audit,results:cases.map(i=>measure(i,reg.instances.find(x=>x.alias==='EB-'+i.id)))},null,2));
