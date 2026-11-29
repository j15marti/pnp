const pins={
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "projective": [
    "research/coordination/2026-11-28_2200_UCAC_review/projective.js",
    "dfedd7a9907d99b1cc46aa636627b71e879035c7"
  ]
};
const run=function(d,pins){
const sha=new Function(d.projective.slice(0,d.projective.indexOf("function norm"))+";return sha")();
const compile=new Function(d.compiler.slice(d.compiler.indexOf("function compile("),d.compiler.indexOf("function auditLocal("))+";return compile")();
const {norm,tableSolve}=new Function(d.projective.slice(d.projective.indexOf("function norm"),d.projective.indexOf("function auditSmall"))+";return {norm,tableSolve}")();
const ck=(v,m)=>{if(!v)throw Error(m)}, enc=o=>JSON.stringify(o)+"\n", parity=x=>{let b=0;while(x){x&=x-1n;b^=1}return b}, bit=i=>1n<<BigInt(i+1), mod=x=>(x%3+3)%3;
ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","hash");
function gf2(n,rows,extra=[]){let B=new Map(),work=0;
function reduce(v){for(let j=n;j>=1;j--){work++;if((v>>BigInt(j)&1n)&&B.has(j))v^=B.get(j)}return v}
function add(v){v=reduce(v);if(v===1n)return false;if(v>1n)B.set(v.toString(2).length-1,v);return true}
for(let row of rows){let v=0n;for(let [i,s]of row)v^=bit(i)^BigInt(s);if(!add(v))return{bad:true,work,rank:B.size}}
for(let v of extra)if(!add(v))return{bad:true,work,rank:B.size};
let forms=Array.from({length:n},(_,i)=>reduce(bit(i)));return{bad:false,forms,rank:B.size,work}}
function early(n,rows){let a=new Int8Array(n).fill(-1),work=0,rounds=0,changes=true;while(changes){changes=false;rounds++;for(const row of rows){let v=[...new Set(row.map(x=>x[0]))],R=[];for(let w=0;w<2**v.length;w++){work++;if(v.some((x,j)=>a[x]>=0&&a[x]!==((w>>j)&1)))continue;if(row.reduce((t,[i,s])=>t+(((w>>v.indexOf(i))&1)^s),0)===2)R.push(w)}if(!R.length)return{bad:true,work,rounds};for(let j=0;j<v.length;j++)if(a[v[j]]<0&&R.every(w=>(w>>j&1)===(R[0]>>j&1))){a[v[j]]=R[0]>>j&1;changes=true}}}return{bad:false,work,rounds,pins:[...a].flatMap((v,i)=>v<0?[]:[[i,v]])}}
function moment(n,rows,forms){let work=0,keys=new Map(),chars=[0n],src=[],parent=[],B=new Map(),contr=null,maxEntries=0;
function id(v){if(!keys.has(v)){keys.set(v,chars.length);chars.push(v)}return keys.get(v)}
function inc(r,k,c){work++;let z=mod((r.get(k)||0)+c);if(z)r.set(k,z);else r.delete(k)}
function axpy(a,b,c){for(let[k,v]of b)inc(a,k,c*v)}
function rowsFor(r){let a=new Map([[0,1]]);for(let j=1;j<4;j++){let q=forms[r[0][0]]^forms[r[j][0]]^BigInt(r[0][1]^r[j][1]),v=q&~1n;inc(a,v?id(v):0,(q&1n)?2:1)}return a}
for(let r of rows)src.push(rowsFor(r));
let rawTerms=src.reduce((t,r)=>t+r.size,0);
for(let i=0;i<src.length;i++){let a=new Map(src[i]),p=new Map([[i,1]]);while(a.size){let k=Math.max(...a.keys()),c=a.get(k);if(k===0){contr={row:[...a],parents:[...p]};break}if(!B.has(k)){if(c===2){a=new Map([...a].map(([j,v])=>[j,mod(v*2)]));p=new Map([...p].map(([j,v])=>[j,mod(v*2)]));work+=a.size+p.size}B.set(k,{a,p});break}let q=B.get(k);axpy(a,q.a,3-c);axpy(p,q.p,3-c)}if(contr)break}
if(!contr){const order=[...B.keys()].sort((a,b)=>a-b);for(let k of order){let q=B.get(k);for(let j of [...q.a.keys()].sort((a,b)=>b-a)){if(j===k||!j||!B.has(j))continue;let c=q.a.get(j);if(c){let v=B.get(j);axpy(q.a,v.a,3-c);axpy(q.p,v.p,3-c)}}}}
let forced=[];if(!contr)for(let [k,{a,p}]of B){if(a.size<=2&&[...a.keys()].every(j=>j===0||j===k)){let val=mod(-(a.get(0)||0));let cert={row:[...a],parents:[...p],char:chars[k].toString(),val};if(!val){contr=cert;break}forced.push(cert)}}
let checks=0;function replay(c){let a=new Map();for(let [i,coef]of c.parents)for(let [j,v]of src[i]){checks++;let z=mod((a.get(j)||0)+coef*v);if(z)a.set(j,z);else a.delete(j)}ck(a.size===c.row.length&&c.row.every(([j,v])=>a.get(j)===v),"replay")}
for(let c of forced)replay(c);if(contr)replay(contr);
for(const {a,p}of B.values())maxEntries+=a.size+p.size;
return{variables:chars.length-1,rawTerms,rank:B.size,storedEntries:maxEntries,work,checks,forced,contr,chars:chars.map(String)}}
function close(n,rows,cap=5){let extra=[],steps=[],result="UNKNOWN";for(let t=0;t<cap;t++){let q=gf2(n,rows,extra);if(q.bad){result="UNSAT";steps.push({parityBad:true,rank:q.rank,work:q.work});break}let m=moment(n,rows,q.forms),add=m.forced.map(c=>BigInt(c.char)^BigInt(c.val===2));steps.push({parityRank:q.rank,parityWork:q.work,forms:q.forms.map(String),moment:m});if(m.contr){result="UNSAT";break}if(!add.length)break;extra.push(...add)}return{result,steps,extra:extra.map(String)}}
function cnfPilot(x){let F=x.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),visits=0,nodes=0;function go(a){if(++nodes>20000)return null;for(let ch=true;ch;){ch=false;for(let c of F){let u=[],hit=false;for(let l of c){visits++;let v=a[Math.abs(l)-1];if(v<0)u.push(l);else if(v===Number(l>0)){hit=true;break}}if(hit)continue;if(!u.length)return false;if(u.length===1){a[Math.abs(u[0])-1]=Number(u[0]>0);ch=true}}}let i=a.indexOf(-1);if(i<0)return a;for(let b of [0,1]){let q=a.slice();q[i]=b;let r=go(q);if(r!==false)return r}return false}let r=go(new Int8Array(x.nvars).fill(-1));let k0=F.map(c=>c.filter(l=>l<0).length),k1=F.map(c=>c.filter(l=>l>0).length);let descriptors=F.map((c,i)=>({id:i+1,k0:k0[i],k1:k1[i],signed0:-k0[i],signed1:k1[i],mod0:mod(-k0[i]),mod1:mod(k1[i]),T:c.map(l=>[Math.abs(l),Number(l>0)]),F:c.map(l=>[Math.abs(l),Number(l<0)])}));return{result:r===false?"UNSAT":r===null?"UNKNOWN":"SAT",nodes,visits,allFalseBad:k0.filter(k=>!k).length,allTrueBad:k1.filter(k=>!k).length,descriptorHash:sha(enc(descriptors))}}
let cases=[];const corpus=JSON.parse(d.corpus),reg=JSON.parse(d.registry);
for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(q=>q.id===name),r=reg.instances.find(q=>q.alias==="EB-"+name),g=compile(x),s=enc(g.network);ck(sha(s)===r.sha256&&s.length*8===r.N_bits&&sha(x.dimacs)===r.source_cnf.sha256&&x.dimacs.length*8===r.source_cnf.N_bits&&sha(enc(g.source_map))===r.source_map_sha256,"auth");let z=norm(g.network);ck(!z.bad,"norm");let e=early(z.n,z.rows),a=gf2(z.n,z.rows);let baseline=moment(z.n,z.rows,Array.from({length:z.n},(_,i)=>bit(i))),hybrid=close(z.n,z.rows);let exact=tableSolve(z.n,z.rows,[],false,20000);let cnf=cnfPilot(x);cases.push({name,instance:r.instance_id,short:r.short_id,N:r.N_bits,cnf:r.source_cnf,guard:"EMPTY",residual:"ROOT",originalRepresentatives:z.ids,owners:z.owners,normalization:{finds:z.finds,joins:z.joins,n:z.n},early:e,baseline,hybrid,exact,cnf})}
let controls=[],checks=0;let seed=0x85ebca6b;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
for(let i=0;i<128;i++){let types=Array.from({length:5},()=>rnd()%2?"B":"E"),edges=[],used=Array(5).fill(0);for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)edges.push([4*a+used[a]++,4*b+used[b]++,rnd()%2]);let g={format:"STRICT-EB4-v1",types,edges},s=enc(g),z=norm(g),witnesses=[];for(let w=0;w<1024;w++){let a=new Uint8Array(20);edges.forEach(([p,q,t],j)=>{a[p]=w>>j&1;a[q]=a[p]^t});checks++;if(types.every((v,j)=>{let k=a[4*j]+a[4*j+1]+a[4*j+2]+a[4*j+3];return v==="B"?k===2:k===0||k===4}))witnesses.push([...a])}let sat=!!witnesses.length;if(z.bad){ck(!sat,"norm control");controls.push({hash:sha(s),N:s.length*8,source:g,sat,method:"normalization",witnesses:witnesses.length});continue}let e=early(z.n,z.rows),h=close(z.n,z.rows),b=tableSolve(z.n,z.rows);ck(!(h.result==="UNSAT"&&sat)&&!(e.bad&&sat)&&(b.result==="SAT")===sat,"control decision");for(let c of h.extra)for(let a of witnesses){let w=0n;z.ids.forEach((p,j)=>{if(a[p])w|=bit(j)});ck(parity(BigInt(c)&(w|1n))===0,"false parity")}controls.push({hash:sha(s),N:s.length*8,source:g,sat,method:h.result,admitted:h.extra.length,witnesses:witnesses.length})}
return{pins,cases,controls,checks,mode:"serial partial pilots; no peer imports, no complete eight-lane schedule or aggregate bit/RSS clock"};
};
const fs=require('node:fs');const d=Object.fromEntries(Object.keys(pins).map((k,i)=>[k,fs.readFileSync(process.argv[i+2],'utf8')]));console.log(JSON.stringify(run(d,pins),null,2));
