// node eight-pilot.js results.json benchmarks.json spectral.json
const fs=require('node:fs');
function sha256(str){const k=[],h=[];for(let p=2;k.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break}if(prime){if(h.length<8)h.push((Math.sqrt(p)*4294967296)|0);k.push((Math.cbrt(p)*4294967296)|0)}}const b=Array.from(str,c=>c.charCodeAt(0));if(b.some(x=>x>127))throw Error("nonascii");const len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/2**(i*8))&255);const rr=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((b[i+j*4]<<24)|(b[i+j*4+1]<<16)|(b[i+j*4+2]<<8)|b[i+j*4+3]);for(let j=16;j<64;j++){const a=w[j-15],z=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(z,17)^rr(z,19)^(z>>>10)))|0}let [a,c,d,e,f,g,l,m]=h;for(let j=0;j<64;j++){const t1=(m+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&l))+k[j]+w[j])|0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;m=l;l=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}const q=[a,c,d,e,f,g,l,m];for(let j=0;j<8;j++)h[j]=(h[j]+q[j])|0}return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
function pilot(raw,ctext,sp,sha256){
 const assert=(b,m)=>{if(!b)throw Error(m||"assert")},d=JSON.parse(raw),corpus=JSON.parse(ctext),spec=JSON.parse(sp),out=[];
 const rank=(xs)=>{let B=new Map(),ops=0;for(let a of xs){while(a){let k=a.toString(2).length;if(!B.has(k)){B.set(k,a);break}a^=B.get(k);ops++}}return {rank:B.size,ops}};
 for(const r of d.cases){const input=corpus.instances.find(x=>x.id===r.name),n=input.nvars,cs=input.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));assert(sha256(input.dimacs)===r.registry.source_cnf.sha256);
 const groups=r.source.groups,used=new Set();let costs={A:0,B:0,C:0,D:0,E:0,F:0,G:0,H:0};
 const cuts=groups.map(J=>{const a=Array(n).fill(0);let c=0;for(const j of J){assert(!used.has(j));used.add(j);for(const l of cs[j-1]){a[Math.abs(l)-1]+=l>0?1:-1;c+=Number(l<0);costs.E++}}assert(a.every(x=>x%2===0)&&((J.length+c)&1)===1);return {a:a.map(x=>x/2),rhs:Math.ceil((J.length-c)/2),ids:J}});
 function up(p,reverse=false){let a=p.slice(),ch=true,checks=0,trace=[];while(ch){ch=false;for(let j=0;j<cs.length;j++){let id=reverse?cs.length-1-j:j,c=cs[id];let good=false,f=[];for(const l of c){checks++;let v=a[Math.abs(l)-1];if(v===Number(l>0)){good=true;break}if(v<0)f.push(l)}if(good)continue;if(!f.length)return {a,trace,checks,conflict:id+1};if(f.length===1){let v=Math.abs(f[0])-1,b=Number(f[0]>0);a[v]=b;trace.push([v,b,id+1]);ch=true}}}return {a,trace,checks,conflict:null}}
 const rows=cs.map(c=>c.reduce((m,l)=>m^(1n<<BigInt(Math.abs(l)-1)),0n));
 // A-H run one finite turn per lane on each identical guard; exchange only checked source-UP facts.
 const guards=[];for(let w=0;w<8;w++){const p=Array(n).fill(-1);for(let j=0;j<3;j++)p[j]=(w>>j)&1;let A=up(p),check=up(p,true);costs.A+=A.checks+check.checks;assert(Boolean(A.conflict)===Boolean(check.conflict));if(!A.conflict)assert(A.a.every((x,i)=>x===check.a[i]));const live=A.conflict?null:A.a.slice(),lane={A:{conflict:A.conflict,forced:A.trace.length},B:{status:"SKIP_TERMINAL"},C:{status:"SKIP_TERMINAL"},D:{status:"SKIP_TERMINAL"},E:{status:"SKIP_TERMINAL"},F:{status:"SKIP_TERMINAL"},G:{status:"SKIP_TERMINAL"},H:{status:"SKIP_TERMINAL"}};
 if(live){
 // B: scope-local odd-parity relaxation diagnostic on the actual restricted clauses.
 let masks=new Map(),nc=true;for(let c of cs){if(c.some(l=>live[Math.abs(l)-1]===Number(l>0)))continue;let v=c.filter(l=>live[Math.abs(l)-1]===-1);let key=v.map(Math.abs).sort((a,b)=>a-b).join(","),par=v.filter(l=>l<0).length&1;costs.B+=c.length;if(v.length<3||new Set(v.map(Math.abs)).size!==v.length||masks.has(key)&&masks.get(key)!==par)nc=false;masks.set(key,par)}lane.B={localNC:nc,scopeCount:masks.size};
 // C: guarded probing on the shared A closure, replay exclusions from exact source UP.
 let ex=[];for(let v=0;v<n;v++)if(live[v]<0){for(let b=0;b<2;b++){let a=live.slice();a[v]=b;let q=up(a),z=up(a,true);costs.C+=q.checks+z.checks;assert(Boolean(q.conflict)===Boolean(z.conflict));if(q.conflict)ex.push([v,b])}}
 lane.C={excluded:ex};let imported=live.slice(),clash=false;for(const [v,b] of ex){if(imported[v]!==-1&&imported[v]!==1-b)clash=true;imported[v]=1-b}let shared=clash?null:up(imported);if(shared)costs.C+=shared.checks;const a=shared&&!shared.conflict?shared.a:live;lane.C.imports=ex.length;lane.C.contradiction=clash||Boolean(shared?.conflict);
 // D: rank of restricted additive parity map.
 let freeMask=0n;for(let i=0;i<n;i++)if(a[i]<0)freeMask|=1n<<BigInt(i);let q=rank(rows.map(r=>r&freeMask));costs.D+=q.ops;lane.D={rank:q.rank,unfilteredStates:(1n<<BigInt(q.rank)).toString()};
 // E: checked source group rounded cuts and bound propagation on imported guarded domain.
 let e=a.slice(),forced=[],conflict=false,ch=true;while(ch&&!conflict){ch=false;for(const c of cuts){let mx=0;for(let i=0;i<n;i++){costs.E++;mx+=e[i]===-1?Math.max(0,c.a[i]):c.a[i]*e[i]}if(mx<c.rhs){conflict=true;break}for(let i=0;i<n;i++)if(e[i]===-1&&mx-Math.abs(c.a[i])<c.rhs){e[i]=Number(c.a[i]>0);forced.push(i);ch=true}}}lane.E={forced:forced.length,conflict};let rr=conflict?null:up(e);if(rr)costs.E+=rr.checks;
 // F: exact integer tally upper and parity-group lower under the imported A/C/E state.
 let z=rr&&!rr.conflict?rr.a:a,T=Array(n).fill(0),neg=0;for(const c of cs)for(const l of c){T[Math.abs(l)-1]+=l>0?1:-1;neg+=Number(l<0);costs.F++}let U=neg+T.reduce((s,w,i)=>s+(z[i]<0?Math.max(0,w):z[i]*w),0);costs.F+=n;lane.F={upper:U,lower:cs.length+groups.length,contradiction:U<cs.length+groups.length};
 // G: exact cache key of closed guard domain and source IDs; no equality by hash alone.
 const key=z.join(",");lane.G={exactDomainKey:key,pins:w,bytes:key.length};
 // H: exact prefix rank growth over the same free carrier columns.
 let columns=[];for(let i=0;i<n;i++)if(z[i]<0){let col=0n;for(let j=0;j<rows.length;j++){costs.H++;if(rows[j]&(1n<<BigInt(i)))col|=1n<<BigInt(j)}columns.push(col)}let pref=[];for(let i=0;i<=columns.length;i++){let h=rank(columns.slice(0,i));costs.H+=h.ops;pref.push(h.rank)}assert(pref.every((v,i)=>!i||v-pref[i-1]===0||v-pref[i-1]===1));lane.H={prefixRanks:pref,last:pref.at(-1)}
 }guards.push({w,pins:[0,1,2].map(i=>[i+1,p[i]]),lane})}
 // Exact literal-table rails; no inference from signed or mod-3 collisions.
 const patterns=cs.map((c,i)=>({id:i+1,allTrue:c.filter(l=>l>0).length,allFalse:c.filter(l=>l<0).length,satisfy:c.map(l=>[Math.abs(l),Number(l>0)]),falsify:c.map(l=>[Math.abs(l),Number(l<0)])}));
 function evalWord(a){let bad=0,tie=0,k3=0;for(let c of cs){let k=0,s=0;for(let l of c){costs.G++;if(a[Math.abs(l)-1]===Number(l>0)){k++;s+=l>0?1:-1}}if(!k)bad++;if(k&&s%3===0)tie++;if(k%3===0)k3++}return [bad,tie,k3]}
 function flip(start,mode){let a=start.slice(),q=evalWord(a),moves=[],limit=n*4;while(q[0]&&moves.length<limit){let best=null;for(let v=0;v<n;v++){let b=a.slice();b[v]^=1;let x=evalWord(b);if(x[0]>=q[0])continue;if(!best||x[0]<best.x[0]||(mode==="residue"&&x[0]===best.x[0]&&x[1]<best.x[1]))best={v,b,x}}if(!best)break;a=best.b;q=best.x;moves.push(best.v+1)}return {moves,violations:q[0],witness:q[0]===0?a:null}}
 let starts=[Array(n).fill(0),Array(n).fill(1)],fb=starts.map(a=>({exact:flip(a,"plain"),residue:flip(a,"residue")}));
 out.push({name:r.name,guards,feedback:fb,patterns,events:costs,spectralAlreadyPaid:spec.cases.find(x=>x.name===r.name).arms.map(x=>x.events),execution:"serial round robin A-H per companion-CNF guard, terminal lanes skipped; partial pilots only, not full native eight-way suite"})}
 return out;
}
console.log(JSON.stringify(pilot(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8')),sha256),null,2));
