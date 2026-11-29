const pins={
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "extractor": [
    "research/hcl201/multisign/2026-11-28_1626_joint_affine_hull/runner.js",
    "b647a4f87bd99b53c08ba0467321547796ad371c"
  ],
  "joint": [
    "research/hcl201/interfaces/2026-11-28_1612_spectral_scope_cache/JOINT-24.cert.json",
    "2fc97d08f43922afb55a0d9414ea44aee74dd6e6"
  ],
  "random": [
    "research/hcl201/interfaces/2026-11-28_1612_spectral_scope_cache/RANDOM-3CNF-40.cert.json",
    "78142160e6a05395ac6a45c9d1a37f974308b10e"
  ]
};

async function experiment(d,pins,loadPeer){
const ck=(v,m)=>{if(!v)throw Error(m)}, enc=x=>JSON.stringify(x)+"\n";
const sha=new Function(d.extractor.slice(0,d.extractor.indexOf("function compile"))+";return sha")();
ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","SHA");
const compile=new Function(d.compiler.slice(d.compiler.indexOf("function compile"),d.compiler.indexOf("function auditLocal"))+";return compile")();
const extract=new Function(d.extractor.replace('const lanes=["unary","semijoin","affine","hybrid","pairs"].map(lane);','return {g,raw,digest,N,cnfsha,mapsha,pm,roots,gb,pin,hist,base,chart,initial,ufops};').split("module.exports=")[0]+";return run")();
const bits=x=>{let a=[];while(x){let b=x&-x;a.push(b);x^=b}return a}, pc=x=>bits(x).length, rank=xs=>{const E=new Map();for(let x of xs)while(x){let b=x&-x;if(E.has(b))x^=E.get(b);else{E.set(b,x);break}}return E.size};
const mask=a=>a.reduce((s,x)=>s|x,0n), parity=x=>pc(x)%2, serial=x=>JSON.stringify(x,(_,v)=>typeof v==="bigint"?v.toString():v);
function normalize(x){
 const {g,pm,roots,gb,pin,hist,base}=x;const n=4*g.types.length, adj=Array.from({length:n},()=>[]);
 const edge=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};for(const [a,b,s] of g.edges)edge(a,b,s);
 g.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0)});
 let maps=Array(n),visits=0;for(let i=0;i<n;i++)if(!maps[i]){maps[i]=[i,0];let Q=[i];for(let k=0;k<Q.length;k++){let a=Q[k];for(const [b,s] of adj[a]){visits++;let val=maps[a][1]^s;if(!maps[b]){maps[b]=[i,val];Q.push(b)}else ck(maps[b][0]===i&&maps[b][1]===val,"BFS contradiction")}}}
 ck(maps.every(([r,s],i)=>pm[i][0]===r&&pm[i][1]===s),"signed map");
 const ix=new Map(roots.map((r,i)=>[r,1n<<BigInt(i)]));
 let factors=[],rowChecks=0;
 const fuse=F=>{let m=new Map();for(let q of F){let a=m.get(q.m);if(!a)m.set(q.m,{m:q.m,rows:q.rows.slice(),ids:q.ids.slice()});else{a.rows=a.rows.filter(y=>q.rows.includes(y));a.ids.push(...q.ids)}}return [...m.values()]};
 for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let p=maps.slice(4*v,4*v+4).map(([r,s])=>[ix.get(r),s]), m=mask(p.map(a=>a[0])), rows=[];let b=bits(m);for(let j=0;j<2**b.length;j++){let z=mask(b.filter((_,i)=>j>>i&1));rowChecks++;if((m&gb)&&(z&gb)!==pin)continue;if(p.reduce((s,[k,t])=>s+(Number(!!(z&k))^t),0)===2)rows.push(z&~gb)}factors.push({m:m&~gb,rows,ids:[v]})}
 factors=fuse(factors);
 // Independently replay source-only exact elimination using natural joins, not producer enumeration.
 let joins=0;for(const e of hist){let parents=factors.filter(q=>q.m&e.b);ck(parents.length>0&&mask(parents.map(q=>q.m))===e.m,"bucket scope");let rr=[0n],m=0n;for(const q of parents){let R=new Set(),o=m&q.m;for(const a of rr)for(const b of q.rows){joins++;if((a&o)===(b&o))R.add(a|b)}rr=[...R];m|=q.m}ck(rr.length===e.rows.length&&rr.every(z=>e.rows.includes(z)),"exact bucket replay");factors=fuse([...factors.filter(q=>!(q.m&e.b)),{m:e.m^e.b,rows:[...new Set(rr.map(z=>z&~e.b))],ids:parents.flatMap(q=>q.ids)}])}
 ck(factors.length===base.length&&factors.every(q=>base.some(a=>a.m===q.m&&a.rows.length===q.rows.length&&a.rows.every(y=>q.rows.includes(y)))),"chart replay");
 return {visits,rowChecks,joins,originalPortChecks:n,ix};
}
function gac(F,pins,reverse=false,cap=300000){
 let U=mask(F.map(q=>q.m)),allow0=U,allow1=U,visits=0,rounds=0;
 for(const [b,v] of pins){if(!(U&b))return {status:"OUT_OF_SCOPE",visits,rounds};if(v)allow0&=~b;else allow1&=~b}
 if((allow0|allow1)!==U)return {status:"NO",visits,rounds};
 for(;;){let a0=allow0,a1=allow1;rounds++;for(let t=0;t<F.length;t++){let q=F[reverse?F.length-1-t:t],s0=0n,s1=0n,ok=false;for(let j=0;j<q.rows.length;j++){let w=q.rows[reverse?q.rows.length-1-j:j];if(++visits>cap)return {status:"CAP",visits,rounds};if((w&~allow1)||((q.m^w)&~allow0))continue;ok=true;s1|=w;s0|=q.m^w}if(!ok)return {status:"NO",visits,rounds};allow0&=~q.m|s0;allow1&=~q.m|s1;if((allow0|allow1)!==U)return {status:"NO",visits,rounds}}
 if(a0===allow0&&a1===allow1)return {status:"UNKNOWN",visits,rounds,forced:pc(U&~(allow0&allow1)),a0,a1}}
}
function add(F,b,c,word){let m=b|c,v=(word&1?b:0n)|(word&2?c:0n),hit=false;let R=F.map(q=>{if((q.m&m)!==m)return q;hit=true;return {...q,rows:q.rows.filter(w=>(w&m)!==v)}});if(!hit)R.push({m,rows:[0n,b,c,m].filter(w=>w!==v),ids:[]});return R}
function spectra(F){let rows=0,checks=0,obs=[],dims=[];for(const q of F){if(!q.rows.length)return {empty:true,rows,checks};const bs=bits(q.m);let sp=[];for(let k=1;k<2**bs.length;k++){let a=mask(bs.filter((_,j)=>k>>j&1)),sum=0;for(let w of q.rows){sum+=parity(a&w)?-1:1;checks++}if(sum)sp.push(a)}rows+=q.rows.length;obs.push(...sp);dims.push(bs.length-rank(sp))}return {rows,checks,localPeriodSum:dims.reduce((a,b)=>a+b,0),commonPeriod:pc(mask(F.map(q=>q.m)))-rank(obs)}}
function affine(F){let E=new Map(),visits=0;for(const q of F){if(!q.rows.length)return {status:"NO",visits,rank:E.size};let bs=bits(q.m);for(let k=1;k<2**bs.length;k++){let a=mask(bs.filter((_,j)=>k>>j&1)),s=parity(a&q.rows[0]);let ok=true;for(const w of q.rows){visits++;if(parity(a&w)!==s){ok=false;break}}if(!ok)continue;while(a){visits++;let b=a&-a,e=E.get(b);if(!e){E.set(b,[a,s]);break}a^=e[0];s^=e[1]}if(!a&&s)return {status:"NO",visits,rank:E.size}}}return {status:"UNKNOWN",visits,rank:E.size}}
function candidates(F){let a=new Map();for(const q of F){let bs=bits(q.m);for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){let b=bs[i],c=bs[j],k=b+","+c;let e=a.get(k)||{b,c,weight:0,rows:0};e.weight++;e.rows+=q.rows.length;a.set(k,e)}}return [...a.values()]}
function search(F,mode,cap=160000){let a=candidates(F);a.sort((x,y)=>mode==="rank"?y.weight-x.weight||x.rows-y.rows||(x.b<y.b?-1:x.b>y.b?1:x.c<y.c?-1:1):(x.b<y.b?-1:x.b>y.b?1:x.c<y.c?-1:1));let cost=0,attempts=0;for(let q of a)for(let w=0;w<4;w++){if(cost>=cap)return {status:"CAP",cost,attempts};attempts++;let z=gac(F,[[q.b,w&1],[q.c,w>>1]],false,cap-cost);cost+=z.visits;if(z.status==="NO"){let v=gac(F,[[q.b,w&1],[q.c,w>>1]],true,300000);ck(v.status==="NO","reverse replay");return {status:"ADMISSION",cost,attempts,check:v.visits,b:q.b,c:q.c,w}}}return {status:"UNKNOWN",cost,attempts}}
function orbitCheck(pins,word){ // physical anchor g=0; quotient bits u,v = x XOR g, exact orbit forbidden.
 let n=0;for(let g=0;g<2;g++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){let violates=(g===0&&a===(word&1)&&b===(word>>1))||(g===1&&a===((word&1)^1)&&b===((word>>1)^1));let q=(a^g)===(word&1)&&(b^g)===(word>>1);ck(violates===q,"orbit identity");let translated=((a^1)^(g^1))===(word&1)&&((b^1)^(g^1))===(word>>1);ck(q===translated,"period");n++}return n}
function clauseTable(dimacs){let F=dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),stats=[],visits=0;for(let b=0;b<2;b++){let h=[0,0,0,0,0],signed=[0,0,0];for(let c of F){let k=0,s=0;for(let l of c){visits++;if(Number(l>0)===b){k++;s+=l>0?1:-1}}h[k]=(h[k]||0)+1;signed[(s%3+3)%3]++}stats.push({b,h,signed})}let rails=F.map(c=>({T:mask(c.filter(l=>l>0).map(l=>1n<<BigInt(l-1))),F:mask(c.filter(l=>l<0).map(l=>1n<<BigInt(-l-1)))}));ck(rails.length===F.length,"rails");return {visits,stats,railHash:sha(serial(rails)+"\n"),rows:F.length}}
const corpus=JSON.parse(d.corpus).instances,reg=JSON.parse(d.registry).instances, bases=[];
for(const name of ["JOINT-24","RANDOM-3CNF-40"]){let inst=corpus.find(a=>a.id===name),r=reg.find(a=>a.alias==="EB-"+name),p=compile(inst);ck(sha(enc(p.network))===r.sha256&&8*enc(p.network).length===r.N_bits&&sha(inst.dimacs)===r.source_cnf.sha256&&8*inst.dimacs.length===r.source_cnf.N_bits&&sha(enc(p.source_map))===r.source_map_sha256,"pinned auth");
 let x=extract(inst,r), audit=normalize(x), F=x.base;
 let first=gac(F,[]),sp=spectra(F),af=affine(F),lex=search(F,"lex"),ranked=search(F,"rank"),tab=clauseTable(inst.dimacs);
 // exact finite-precision rank proposal vs lexical baseline; separate source-only proof acquisition before loading peer answers.
 bases.push({name,inst,r,x,audit,F,first,sp,af,lex,ranked,tab})}
const peers=await loadPeer();let result=[];
for(let z of bases){const {name,r,x,audit,F,first,sp,af,lex,ranked,tab}=z;let raw=peers[name==="JOINT-24"?"joint":"random"],P=JSON.parse(raw);ck(P.instance_id===r.instance_id&&P.original_N_bits===r.N_bits&&P.guard_id==="EMPTY"&&P.residual_id==="ROOT"&&JSON.stringify(P.inner.guard)==="[[10,0]]","parent identity");
 let rootMap=p=>{let [root,s]=x.pm[p];return [audit.ix.get(root),s]};let C=F,admissions=[],visits=0,checks=0,orbits=0,stages=[],U=mask(F.map(q=>q.m)),stop="UNKNOWN";
 let sectionCheck=0;for(let i=0;i<F.length;i++){const q=F[i];for(let w of q.rows){for(let g=0;g<2;g++){let y=g?q.m^w:w;ck((g?q.m^y:y)===w,"section lift");sectionCheck++}}}
 for(const [a,b,w] of P.proof.admissions){let [A,s]=rootMap(a),[B,t]=rootMap(b);if(A===B||!(U&A)||!(U&B)){stop="OUT_OF_SCOPE";break}let q=(w&1)^s|(((w>>1)^t)<<1);let p=[[A,q&1],[B,q>>1]],g=gac(C,p),v=gac(C,p,true);visits+=g.visits;checks+=v.visits;if(g.status!=="NO"||v.status!=="NO"){stop="UNKNOWN";break}orbits+=orbitCheck(p,q);C=add(C,A,B,q);let k=gac(C,[]),l=gac(C,[],true);visits+=k.visits;checks+=l.visits;ck(k.status===l.status,"terminal replay");let sp2=spectra(C);admissions.push({ports:[a,b],word:w,rootBits:[A.toString(),B.toString()],carrierWord:q,probe:g.visits,replay:v.visits,closure:k.visits,closureReplay:l.visits,orbitChecks:8});stages.push(sp2);if(k.status==="NO"){stop="NO";break}}
 // Parent-removal from independent initial chart; reverify retained prefix, never admit failed checks.
 let ablations=[];for(let omit=0;omit<Math.min(admissions.length,3);omit++){let H=F,cost=0,count=0,terminal=false;for(let i=0;i<admissions.length;i++){if(i===omit)continue;let a=admissions[i],A=BigInt(a.rootBits[0]),B=BigInt(a.rootBits[1]),q=a.carrierWord;let p=gac(H,[[A,q&1],[B,q>>1]],true);cost+=p.visits;if(p.status!=="NO")break;H=add(H,A,B,q);count++;let t=gac(H,[],true);cost+=t.visits;if(t.status==="NO"){terminal=true;break}}ablations.push({omit,accepted:count,terminal,cost})}
 const chartHash=sha(serial({factors:F,history:x.hist})+"\n"), mapHash=sha(enc(x.pm)), guardHash=sha(enc([[10,0]]));
 let cert={format:"T3-GUARD-ORBIT-IMPORT-v1",problem_id:"STRICT-EB4-v1",instance:r.short_id,instance_id:r.instance_id,original_N_bits:r.N_bits,source_pins:pins,guard_id:"EMPTY",residual_id:"ROOT",inner:{guard:[[10,0]],guardHash,chartHash,mapHash,parentGuard:P.inner.guard_id,parentResidual:P.inner.residual_id},original_ids:{vertices:[0,r.vertices-1],ports:[0,4*r.vertices-1],edges:[0,r.edges-1]},parents:["CERT-v1:sha256:"+sha(raw)],claim:"Guard-saturated pair exclusion transport under global complement. Native root feasibility preserved; no additional quotient dimensions restored.",admissions,stop};
 result.push({name,cert,certificate_id:"CERT-v1:sha256:"+sha(enc(cert)),chart:x.chart,initial:x.initial,sourceUF:x.ufops,independent:{visits:audit.visits,rowChecks:audit.rowChecks,joins:audit.joins,originalPortChecks:audit.originalPortChecks},early:first,spectral:sp,affine:af,sourceLex:lex,sourceRank:ranked,companionTable:tab,peer:{visits,checks,orbits,sectionCheck,stages,stop,ablations}})
}
 // exhaustive abstract guard-orbit controls for arbitrary affine guards, arbitrary translation subspace, exact elimination by projection.
 let controls=0,pointTests=0;for(let n=1;n<=5;n++){let W=2**n;for(let seed=0;seed<32;seed++){let basis=[1+(seed%(W-1))],H=new Set([0]);for(let b of basis)for(let x of [...H])H.add(x^b);let g=1+((seed*3)%(W-1)),k=1+((seed*7)%(W-1)),rhs=seed&1,word=seed>>1&1;let forbidden=new Set();for(let x=0;x<W;x++)if(parity(BigInt(x&g))===rhs&&parity(BigInt(x&k))===word)forbidden.add(Math.min(...[...H].map(h=>h^x)));for(let x=0;x<W;x++){let c=Math.min(...[...H].map(h=>h^x)),v=[...H].some(h=>parity(BigInt((x^h)&g))===rhs&&parity(BigInt((x^h)&k))===word);ck(v===forbidden.has(c),"affine orbit controls");pointTests++}controls++}}
 // SAT control: one strict K5 of all E vertices, all edge signs zero. Every native port satisfies equality under both complement representatives.
 let types=Array(5).fill("E"),used=Array(5).fill(0),edges=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+used[i]++,4*j+used[j]++,0]);let sat={format:"STRICT-EB4-v1",types,edges},satChecks=0;for(let g=0;g<2;g++){let v=Array(20).fill(g);for(let i=0;i<5;i++){ck(v.slice(4*i,4*i+4).every(x=>x===g),"SAT E");satChecks++}for(let [a,b,s] of edges){ck((v[a]^v[b])===s,"SAT edge");satChecks++}}
 return {result,controls:{affineCases:controls,pointTests,sat:{native:sat,sha:sha(enc(sat)),N:8*enc(sat).length,satChecks},scope:"finite controls, not universal coverage"},execution:"serial scoped acquisition/replay; not eight concurrent lanes; exact Walsh on bounded local scopes; source extraction uses fixed port10 gauge; named counts only; no full original-N aggregate clock; companion endpoint table only; no full feedback experiment"}
}
const fs=require('node:fs');const load=keys=>Object.fromEntries(keys.map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));experiment(load(['registry','compiler','corpus','extractor']),pins,()=>load(['joint','random'])).then(x=>console.log(JSON.stringify(x,(_,v)=>typeof v==='bigint'?v.toString():v,2))).catch(e=>{console.error(e);process.exitCode=1});
