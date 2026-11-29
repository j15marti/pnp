const pins={
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "packing": [
    "research/coordination/2026-11-28_1900_UCAC_review/defect-packing.json",
    "3924e8ad1aab5c0f633d8669af633368c563c836"
  ],
  "native": [
    "research/coordination/2026-11-28_1800_UCAC_review/native-audit.js",
    "9ab054db4fc788f8e55d0504a9355634e7d12629"
  ]
};
const audit=function audit(d,pins){
 const {sha}=new Function(d.native+";return {sha}")(),ck=(q,m)=>{if(!q)throw Error(m)},enc=x=>JSON.stringify(x)+"\n";
 const x=JSON.parse(d.corpus).instances.find(x=>x.id==="RANDOM-3CNF-40"),reg=JSON.parse(d.registry).instances.find(x=>x.alias==="EB-RANDOM-3CNF-40"),C=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
 ck(sha(x.dimacs)===reg.source_cnf.sha256&&x.dimacs.length*8===reg.source_cnf.N_bits,"source auth");
 const parentHash=sha(d.packing),P=JSON.parse(d.packing).packing.cert,O=new Set();
 ck(parentHash==="0d785ca0e8c1107a8473592b46e3243fb8911897fc3cdbe1e0c9826e73846abc","parent hash");
 for(let ids of P){let a=0n,b=0;for(let id of ids){ck(!O.has(id)&&C[id-1].length===3,"owners");O.add(id);for(let l of C[id-1]){a^=1n<<BigInt(Math.abs(l)-1);b^=Number(l<0)}b^=1}ck(a===0n&&b===1,"odd relation")}
 const groups=P.concat(C.map((_,i)=>i+1).filter(i=>!O.has(i)).map(i=>[i])),single=C.map((_,i)=>[i+1]);
 function build(G){let cnt={words:0,literalVisits:0,globalBits:0};let T=G.map(ids=>{let V=[...new Set(ids.flatMap(i=>C[i-1].map(Math.abs)))].sort((a,b)=>a-b),M=V.reduce((a,v)=>a|(1n<<BigInt(v-1)),0n),rows=[],local=ids.map(i=>C[i-1].map(l=>[V.indexOf(Math.abs(l)),Number(l>0)]));for(let w=0;w<2**V.length;w++){cnt.words++;let cost=0,ok=true;for(let cl of local){let k=0;for(const [j,b] of cl){cnt.literalVisits++;k+=Number((w>>j&1)===b)}if(!k){ok=false;break}cost+=1-k%2}if(ok){let x=0n;for(let j=0;j<V.length;j++){cnt.globalBits++;if(w>>j&1)x|=1n<<BigInt(V[j]-1)}rows.push({w,x,cost})}}return {ids,V,M,rows}});return {T,cnt}}
 function spectral(T,R,guards=[]){let ops={projectBits:0,butterflies:0,rankXors:0,basisChecks:0},data=[],periodRank=0,feasRank=0,words=0,quotientWords=0,projected=0;
  function spectrum(a,n){let F=a.slice();for(let s=1;s<F.length;s*=2)for(let i=0;i<F.length;i+=2*s)for(let j=0;j<s;j++){let x=F[i+j],y=F[i+j+s];F[i+j]=x+y;F[i+j+s]=x-y;ops.butterflies++}let B=new Map();for(let z=1;z<F.length;z++)if(F[z]){let x=z;while(x){let k=31-Math.clz32(x);if(!B.has(k)){B.set(k,x);break}x^=B.get(k);ops.rankXors++}}let H=[];const par=x=>{let a=0;while(x){x&=x-1;a^=1}return a};for(let k=0;k<n;k++)if(!B.has(k)){let h=1<<k;for(let [j,v] of [...B].sort((a,b)=>a[0]-b[0]))if(par(v&h))h^=1<<j;for(let z=0;z<a.length;z++){ops.basisChecks++;ck(a[z]===a[z^h],"period replay")}H.push(h)}return {rank:H.length,basis:H}}
  for(let i=0;i<T.length;i++){let t=T[i],R0=R[i];if(!R0.length){data.push({ids:t.ids,empty:true});continue}let V=t.V.filter(v=>guards.some(([q])=>q===v)||T.some((u,j)=>i!==j&&u.V.includes(v))),A=new Int32Array(2**V.length).fill(t.ids.length+1),B=new Int32Array(A.length);
   for(let r of R0){let w=0;for(let j=0;j<V.length;j++){ops.projectBits++;if(r.x&(1n<<BigInt(V[j]-1)))w|=1<<j}A[w]=Math.min(A[w],r.cost);B[w]=1}
   let f=spectrum(B,V.length),p=spectrum(A,V.length),count=B.reduce((a,b)=>a+b,0);ck(p.rank<=f.rank&&count%2**p.rank===0,"rank relation");periodRank+=p.rank;feasRank+=f.rank;words+=R0.length;projected+=count;quotientWords+=count/2**p.rank;data.push({ids:t.ids,scope:t.V,boundary:V,rows:R0.length,imageRows:count,feasibilityPeriod:f.rank,costPeriod:p.rank,costBasis:p.basis,quotientWords:count/2**p.rank})
  }return {periodRank,feasRank,words,projected,quotientWords,ops,data}}
 function star(T,B,pins,cap=20000000,doSpectrum=true){let R=T.map(t=>t.rows.filter(r=>pins.every(([v,b])=>!(t.M&(1n<<BigInt(v-1)))||Number((r.x>>BigInt(v-1))&1n)===b))),vis=0,rounds=0,deleted=0,first=null;const count=()=>R.reduce((a,r)=>a+r.length,0);let start=count();
  while(true){rounds++;if(R.some(t=>!t.length))return {B,pins,status:"NO",vis,rounds,deleted,start,end:count(),first};let m=R.map(t=>t.reduce((a,r)=>Math.min(a,r.cost),Infinity)),sum=m.reduce((a,b)=>a+b,0);if(sum>B)return {B,pins,status:"NO",vis,rounds,deleted,start,end:count(),first,reason:"sum"};
   let change=0;for(let i=0;i<R.length;i++){let bounds=R[i].map(r=>r.cost+sum-m[i]);for(let j=0;j<R.length;j++){if(i===j)continue;let mask=T[i].M&T[j].M;if(!mask)continue;let S=new Map();for(let r of R[j]){if(++vis>cap)return {B,pins,status:"UNKNOWN",reason:"cap",vis,rounds,deleted:deleted+change,start,end:count(),first};let z=r.x&mask;S.set(z,Math.min(S.get(z)??Infinity,r.cost))}for(let k=0;k<bounds.length;k++){if(++vis>cap)return {B,pins,status:"UNKNOWN",reason:"cap",vis,rounds,deleted:deleted+change,start,end:count(),first};if(bounds[k]<=B)bounds[k]+=(S.get(R[i][k].x&mask)??Infinity)-m[j]}}
    let keep=R[i].filter((_,k)=>bounds[k]<=B);change+=R[i].length-keep.length;R[i]=keep;if(!keep.length)return {B,pins,status:"NO",reason:"empty",empty:T[i].ids,vis,rounds,deleted:deleted+change,start,end:count(),first}
   }deleted+=change;if(rounds===1&&doSpectrum)first=spectral(T,R,pins);if(!change)return {B,pins,status:"UNKNOWN",reason:"fixed point",vis,rounds,deleted,start,end:count(),first};
  }
 }
 let a=build(single),b=build(groups),base=spectral(a.T,a.T.map(t=>t.rows)),groupSpec=spectral(b.T,b.T.map(t=>t.rows));
 let leaves=[[[32,0]],[[32,1],[6,0]],[[32,1],[6,1],[9,0]],[[32,1],[6,1],[9,1]]];
 for(let w=0;w<8;w++){let A=new Map([[32,w&1],[6,w>>1&1],[9,w>>2&1]]);ck(leaves.filter(p=>p.every(([v,b])=>A.get(v)===b)).length===1,"cover")}
 let independent=leaves.map(p=>star(b.T,C.length,p,20000000,true)),sourceOnly=leaves.map(p=>star(a.T,C.length,p,2000000,false));
 const cert={format:"T3-UNRESTRICTED-PERIOD-REPLAY-v1",model:"DIMACS-CNF-v1",instance_id:reg.source_cnf.instance_id,short_id:reg.source_cnf.short_id,original_N_bits:reg.source_cnf.N_bits,associated_native:reg.instance_id,native_N_bits:reg.N_bits,source_pins:pins,guard_id:"EMPTY",residual_id:"ROOT",scope:"unrestricted companion CNF SAT conjunction; B=m and exact cover; independently verified native decision separately",original_clause_ids:[1,C.length],original_variable_ids:[1,x.nvars],parent_sha256:parentHash,receiving_parent_comment:"https://github.com/j15marti/pnp/issues/328#issuecomment-7250762745",groups,leafGuardIDs:leaves.map(p=>"GUARD-v1:sha256:"+sha(enc(["PNP-GUARD-v1",reg.source_cnf.instance_id,"CNF-VAR-PINS-v1",sha(enc(p.slice().sort((a,b)=>a[0]-b[0])))]))),sourceOnlyBuild:a.cnt,groupBuild:b.cnt,base,groupSpec,independent,sourceOnly};
 return {cert,certificate_id:"CERT-v1:sha256:"+sha(enc(cert))}
};

const fs=require('node:fs');const d=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));console.log(JSON.stringify(audit(d,pins),null,2));
