const fs=require('node:fs');
function sha(s){const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let j=2;j*j<=p;j++)if(p%j===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}} const len=s.length, pad=((len+9+63)>>6)<<6, buf=new Uint8Array(pad);for(let i=0;i<len;i++){let c=s.charCodeAt(i);if(c>127)throw Error("nonascii");buf[i]=c}buf[len]=128;const dv=new DataView(buf.buffer);dv.setUint32(pad-8,Math.floor(len*8/4294967296));dv.setUint32(pad-4,len*8);const rr=(a,b)=>(a>>>b)|(a<<(32-b)), w=new Int32Array(64);for(let o=0;o<pad;o+=64){for(let i=0;i<16;i++)w[i]=dv.getInt32(o+4*i);for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}for(let i=0;i<8;i++)H[i]=(H[i]+[a,b,c,d,e,f,g,h][i])|0}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
function dsu(n){let p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);function find(x){if(p[x]===x)return [x,0];let [r,t]=find(p[x]);s[x]^=t;p[x]=r;return [r,s[x]]}function join(a,b,t=0){let [r,u]=find(a),[q,v]=find(b);if(r===q)return (u^v)===t; if(r>q){[r,q]=[q,r];[u,v]=[v,u]}p[q]=r;s[q]=u^v^t;return true}return {find,join}}
const bit=(x,i)=>(x>>i)&1, parity=x=>{let a=0;while(x){x&=x-1n;a^=1}return a}, hi=x=>x.toString(2).length-1;

const one=i=>1n<<BigInt(i), cmp=(a,b)=>a<b?-1:a>b?1:0;
function basis(){let B=new Map(),ops=0;return {B,add(x,b=0){while(x){let h=hi(x);if(!B.has(h)){B.set(h,[x,b]);return 1}let [y,c]=B.get(h);x^=y;b^=c;ops++}return b?-1:0},reduce(x){while(x){let h=hi(x);if(!B.has(h))return x; x^=B.get(h)[0];ops++}return 0n},ops:()=>ops}}



function exactPeriodPilot(R,dim){
 let W=basis(),cost={passes:0,groups:0,pairs:0,overlapPairs:0,productSkips:0,unknownSupport:0,products:0,membership:0,verification:0,projection:0,geXors:0},trace=[],cap=5000000,stopped=false;
 const rem=x=>{for(let [h,[a]] of [...W.B].sort((a,b)=>b[0]-a[0]))if(x&one(h)){x^=a;cost.projection++}return x};
 const project=g=>g.support?new Set(g.support.map(([h])=>rem(BigInt("0x"+h)))):null;
 const spans=S=>{let b=basis();for(let x of S)b.add(x);cost.geXors+=b.ops();return b};
 function addPeriods(S,ids){
  for(let h of S){if(!h||!rem(h))continue;let ok=true;for(let a of S){if(++cost.membership>cap){stopped=true;return false}if(!S.has(a^h)){ok=false;break}}
   if(ok){for(let a of S){cost.verification++;if(!S.has(a^h))throw Error("period replay")}let before=W.B.size,Wpre=[...W.B.values()].map(([a])=>a.toString(16));if(W.add(h)===1){trace.push({ids,owners:ids.flatMap(i=>R[i].owners),h:h.toString(16),rankBefore:before,rankAfter:W.B.size,Wpre,projectedSupport:[...S].map(x=>x.toString(16))});return true}}
  }return false
 }
 while(!stopped){cost.passes++;let S=R.map(project),B=S.map(s=>s?spans(s):null),changed=false;
  for(let i=0;i<S.length&&!stopped;i++){cost.groups++;if(!S[i]){cost.unknownSupport++;continue}if(addPeriods(S[i],[i])){changed=true;break}}
  if(changed)continue;
  outer:for(let i=0;i<S.length&&!stopped;i++)for(let j=i+1;j<S.length&&!stopped;j++){cost.pairs++;if(!S[i]||!S[j])continue;let b=basis();for(let x of B[i].B.values())b.add(x[0]);for(let x of B[j].B.values())b.add(x[0]);cost.geXors+=b.ops();if(b.B.size===B[i].B.size+B[j].B.size)continue;cost.overlapPairs++;
   if(S[i].size*S[j].size>8192){cost.productSkips++;continue}let U=new Set();for(let a of S[i])for(let c of S[j]){cost.products++;U.add(a^c)}if(addPeriods(U,[i,j])){changed=true;break outer}
  }if(!changed)break;
 }
 return {dimension:dim,rank:W.B.size,remaining:dim-W.B.size,status:stopped?"CAP-UNKNOWN":"SCAN-COMPLETE-ON-EXPLICIT-SUBSET",cost,trace}
}

function componentSyndrome(C,forms,free,equations,base,owners){
 let cost={literalVisits:0,assignments:0,clauseTests:0,projectionXors:0,rankTests:0,passes:0}, U=dsu(free),F=[];
 const idx=w=>hi(w);
 for(let i=0;i<C.length;i++){
 let lits=[],taut=false;
 for(let l of C[i]){let [w,s]=forms[l>>1],target=(l&1)^s;cost.literalVisits++;if(!w){if(!target)taut=true}else lits.push([idx(w),target])}
 if(taut)continue;if(!lits.length)throw Error("false quotient clause");
 if(lits.length===2&&lits[0][0]===lits[1][0]&&lits[0][1]!==lits[1][1])continue;
 if(lits.length===2)U.join(lits[0][0],lits[1][0]);F.push({lits,owner:owners?owners[i]:i})
 }
 let groups=new Map();for(let j=0;j<free;j++){let r=U.find(j)[0];if(!groups.has(r))groups.set(r,{vars:[],clauses:[]});groups.get(r).vars.push(j)}
 for(let f of F)groups.get(U.find(f.lits[0][0])[0]).clauses.push(f);
 let columns=Array(free).fill(0n),target=0n;
 equations.forEach(([u,s],i)=>{if(s)target|=one(i);for(let j=0;j<free;j++)if(u&one(j))columns[j]|=one(i)});
 // Center at a verified binary model, so all response sets contain zero.
 let anchor=0n;for(let i=0;i<forms.length;i++)if(forms[i][0]&&(base.x[i]^forms[i][1]))anchor|=forms[i][0];
 for(let j=0;j<free;j++)if(anchor&one(j))target^=columns[j];
 let records=[...groups.values()].map(g=>{let cb=g.vars.map(v=>columns[v]),r=basis();cb.forEach(x=>r.add(x));let data={vars:g.vars,owners:g.clauses.map(f=>f.owner),size:g.vars.length,rank:r.B.size,cols:cb,clauses:g.clauses,anchor:g.vars.map(v=>Number(Boolean(anchor&one(v))))};let S=null;
 if(g.vars.length<=12){S=new Map();for(let w=0;w<2**g.vars.length;w++){cost.assignments++;let ok=true;for(let c of g.clauses){cost.clauseTests++;if(!c.lits.some(([v,b])=>((w>>g.vars.indexOf(v))&1)===b)){ok=false;break}}if(!ok)continue;let z=0n;for(let i=0;i<g.vars.length;i++)if(((w>>i)&1)!==data.anchor[i])z^=cb[i];if(!S.has(z))S.set(z,w)}if(!S.has(0n))throw Error("anchor absent")}
 return {...data,S};
 });
 // A quotient representative is computed by clearing every pivot (not stopping at the first nonpivot).
 let W=basis(),removed=new Set(),trace=[];
 function rem(x){for(let [h,[a]] of [...W.B].sort((a,b)=>b[0]-a[0]))if(x&one(h)){x^=a;cost.projectionXors++}return x}
 for(;;){cost.passes++;let productive=false;
 for(let i=0;i<records.length;i++)if(!removed.has(i)){let g=records[i],r=basis(),P;
 if(g.S){P=[...new Set([...g.S.keys()].map(rem))];P.forEach(x=>r.add(x))}
 else{g.cols.map(rem).forEach(x=>r.add(x));P=null}
 cost.rankTests++;let admitted=P?BigInt(P.length)===(1n<<BigInt(r.B.size)):r.B.size<=1;
 if(!admitted)continue;let before=W.B.size;for(let [a] of r.B.values())W.add(a);removed.add(i);productive=true;trace.push({group:i,rankBefore:g.rank,projectedRank:r.B.size,rankGain:W.B.size-before,kind:P?"explicit-exact-affine":"SCC-affine-hull-rank<=1",originalOwners:g.owners,vars:g.vars,projectedBasis:[...r.B.values()].map(([a])=>a.toString(16)),periodRankBefore:before,periodRankAfter:W.B.size});
 }
 if(!productive)break;
 }
 let hist={},remain=[];for(let i=0;i<records.length;i++){let g=records[i];let key=g.size+":"+g.rank;hist[key]=(hist[key]||0)+1;if(!removed.has(i)){let P=g.S?[...new Set([...g.S.keys()].map(rem))]:null;remain.push({group:i,size:g.size,rank:g.rank,projectedSize:P?.length??null,owners:g.owners})}}
 return {components:records.length,hist,removed:removed.size,remaining:remain.length,periodRank:W.B.size,dependencyRank:equations.length,residualDimension:equations.length-W.B.size,target:target.toString(16),projectedTarget:rem(target).toString(16),trace,remainingGroups:remain,cost,records:records.map(g=>({vars:g.vars,owners:g.owners,rank:g.rank,columns:g.cols.map(x=>x.toString(16)),clauses:g.clauses,anchor:g.anchor,support:g.S?[...g.S].map(([x,w])=>[x.toString(16),w]):null}))};
}

function binaryParity(B,C,owners){
 const n=B.length, E=Array.from({length:2*n},()=>[]), closure=[],cnt={edgeVisits:0,reachNodes:0,dependencyXors:0,substitutionXors:0,flipChecks:0,formulaChecks:0};
 for(let [a,b] of C){E[a^1].push(b);E[b^1].push(a)}
 for(let i=0;i<2*n;i++){let q=[i],seen=new Set(q);for(let j=0;j<q.length;j++){let v=q[j];cnt.reachNodes++;for(let w of E[v]){cnt.edgeVisits++;if(!seen.has(w)){seen.add(w);q.push(w)}}}closure.push(seen)}
 let base=sat2(n,C);if(base.decision==="UNSAT")return {decision:"UNSAT-binary",checked:base.checked,certificate:base.paths,cnt};
 let forms=[],rep=new Map(),free=0,fixed=0;
 for(let i=0;i<n;i++){
   let a=2*i,b=a+1,forced=closure[a].has(b)?1:closure[b].has(a)?0:-1;
   if(forced>=0){forms.push([0n,forced]);fixed++;continue}
   let r=Math.min(...[...closure[a]].filter(v=>closure[v].has(a))),s=Math.min(...[...closure[b]].filter(v=>closure[v].has(b))),key=Math.min(r,s);
   if(!rep.has(key))rep.set(key,free++);
   forms.push([one(rep.get(key)),Number(r!==key)]);
 }
 const evalForm=(f,x)=>parity(f[0]&x)^f[1];
 // Independently check each quotient form against base model and all source clauses.
 let t=0n;for(let i=0;i<n;i++)if(forms[i][0]&&(base.x[i]^forms[i][1]))t|=forms[i][0];
 if(forms.some((f,i)=>evalForm(f,t)!==base.x[i]))throw Error("SCC lift");
 let deps=[],D=new Map();
 for(let i=0;i<n;i++){let v=B[i],w=one(i);while(v){let h=hi(v);if(!D.has(h)){D.set(h,[v,w]);break}let [a,b]=D.get(h);v^=a;w^=b;cnt.dependencyXors++}if(!v)deps.push(w)}
 let sys=basis(), equations=[],conflict=false;
 for(let w of deps){let u=0n,s=0;while(w){let i=hi(w);w^=one(i);u^=forms[i][0];s^=forms[i][1];cnt.substitutionXors++}let d=sys.add(u,s);if(d<0)conflict=true;if(d===1)equations.push([u,s])}
 let check=(x)=>{cnt.formulaChecks++;return C.every(c=>c.some(l=>x[l>>1]===(l&1)))&&deps.every(w=>parity(w&x.reduce((v,b,i)=>v|(b?one(i):0n),0n))===0)};
 let rank=sys.B.size,ans={decision:"UNKNOWN",checked:false,coordinates:n,originalDependencyRank:deps.length,fixed,free,aliasReductions:n-fixed-free,remainingDependencyRank:rank,cnt};
 if(conflict)return {...ans,decision:"UNSAT-affine-on-binary-hull",checked:true};
 ans.componentSyndrome=componentSyndrome(C,forms,free,equations,base,owners); // GE diagnosis; not independent certificate replay
 if(check(base.x))return {...ans,decision:"SAT-coordinate",checked:true,x:base.x};
 if(rank!==1)return ans;
 let [mask,rhs]=equations[0],witness=null;
 // Search all single SCC-pair flips starting at base; if necessary acquire an opposite model
 // using a forced unit on an odd-weight flexible SCC and walk toward it monotonically.
 for(let k=0;k<free&&!witness;k++)if(mask&one(k)){
   let i=forms.findIndex(f=>f[0]===one(k)),l=2*i+(1-base.x[i]);let other=sat2(n,[...C,[l,l]]);
   if(other.decision!=="SAT")throw Error("flexible SCC");
   let target=0n;for(let j=0;j<n;j++)if(forms[j][0]&&(other.x[j]^forms[j][1]))target|=forms[j][0];
   let cur=t;while(cur!==target&&!witness){let diff=cur^target,move=false;for(let j=0;j<free;j++)if(diff&one(j)){let next=cur^one(j),x=forms.map(f=>evalForm(f,next));cnt.flipChecks++;if(C.every(c=>c.some(l=>x[l>>1]===(l&1)))){cur=next;move=true;if(check(x))witness=x;break}}if(!move)throw Error("SCC path")}
 }
 if(!witness)throw Error("rank-one parity not attained");return {...ans,decision:"SAT-coordinate-rank-one",checked:check(witness),x:witness};
}

function coordinate(C){
 const P=new Map(),D=new Map();for(let c of C){if(!c.a||!c.b||c.a===c.b)throw Error("need rank two");let t=[c.a,c.b,c.a^c.b].sort(cmp),key=t.join(',');if(!P.has(key))P.set(key,t)}
 for(let t of P.values())for(let v of t)D.set(v,(D.get(v)||0)+1);
 let F=[...D].filter(([v,d])=>d>1).map(([v])=>v),triple=0,selected=new Set(),bad=[];
 for(let [key,t] of P){let f=t.filter(v=>D.get(v)>1);if(f.length===3){triple++;if(bad.length<5)bad.push(t.map(x=>x.toString(16)));continue}let choice=[...f,...t.filter(v=>D.get(v)===1)].slice(0,2);for(let v of choice)selected.add(v)}
 const rank=basis();for(let v of D.keys())rank.add(v);
 const B=[...selected].sort(cmp),G=basis();for(let v of B)G.add(v);
 let status=triple?"NONMEMBER-3-LINES":G.B.size===B.length?"ADMITTED":"NONMEMBER-DEPENDENT";
 const rec={planes:P.size,forcedLines:F.length,threeLinePlanes:triple,selected:B.length,selectedRank:G.B.size,observationRank:rank.B.size,geXors:rank.ops()+G.ops(),status,bad};
 if(triple)return rec;
 if(rank.B.size!==G.B.size)throw Error("span mismatch");
 const index=new Map(B.map((v,i)=>[v,i]));let clauses=[];
 for(let c of C){let t=[c.a,c.b,c.a^c.b],u=t.filter(v=>index.has(v));if(u.length!==2)throw Error("coordinate basis");
 let evalv=(m,x,y)=>m===u[0]?x:m===u[1]?y:x^y;let bad=[];for(let x=0;x<2;x++)for(let y=0;y<2;y++)if(!(evalv(c.a,x,y)^c.s)&&!(evalv(c.b,x,y)^c.t))bad.push([x,y]);
 if(bad.length!==1)throw Error("bad word");clauses.push([2*index.get(u[0])+(1-bad[0][0]),2*index.get(u[1])+(1-bad[0][1])])}
 return {...rec,binary:binaryParity(B,clauses,C.map(c=>c.owner)),B,clauses};
}
function sat2(n,C){let E=Array.from({length:2*n},()=>[]),R=Array.from({length:2*n},()=>[]),vis=new Uint8Array(2*n),order=[];const edge=(a,b)=>{E[a].push(b);R[b].push(a)};for(let [a,b] of C){edge(a^1,b);edge(b^1,a)}
 function dfs(v){vis[v]=1;for(let w of E[v])if(!vis[w])dfs(w);order.push(v)}
 for(let v=0;v<2*n;v++)if(!vis[v])dfs(v);let label=Array(2*n).fill(-1),k=0;function back(v){label[v]=k;for(let w of R[v])if(label[w]<0)back(w)}
 for(let v of order.reverse())if(label[v]<0){back(v);k++}
 function path(a,b){let q=[a],prev=new Map([[a,-1]]);for(let i=0;i<q.length;i++){let v=q[i];if(v===b){let p=[];while(v!==-1){p.push(v);v=prev.get(v)}return p.reverse()}for(let w of E[v])if(!prev.has(w)){prev.set(w,v);q.push(w)}}return null}
 for(let i=0;i<n;i++)if(label[2*i]===label[2*i+1]){let p=path(2*i,2*i+1),q=path(2*i+1,2*i);if(!p||!q)throw Error("SCC proof");return {decision:"UNSAT",paths:[p,q],checked:[p,q].every(P=>P.slice(1).every((v,i)=>C.some(([a,b])=>((a^1)===P[i]&&b===v)||((b^1)===P[i]&&a===v))))}}
 let x=Array.from({length:n},(_,i)=>Number(label[2*i+1]>label[2*i]));let checked=C.every(c=>c.some(l=>x[l>>1]===(l&1)));if(!checked)throw Error("2SAT assignment");return {decision:"SAT",x,checked};
}
function physical(G){
 const g=G.network,uf=dsu(4*g.types.length);let checks=0;
 for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)if(!uf.join(4*i,4*i+j))throw Error("equality");
 for(let [a,b,s] of g.edges)if(!uf.join(a,b,s))throw Error("edge");
 let roots=[...new Set(Array.from({length:4*g.types.length},(_,i)=>uf.find(i)[0]))].sort((a,b)=>a-b),idx=new Map(roots.map((r,i)=>[r,i])),ports=Array.from({length:4*g.types.length},(_,i)=>{let [r,s]=uf.find(i);return [idx.get(r),s]});
 let sys=basis(),C=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let L=ports.slice(4*i,4*i+4),v=L.map(([v])=>one(v)),s=L.map(([v,s])=>s),r=v.reduce((a,b)=>a^b,0n),t=s.reduce((a,b)=>a^b,0);if(sys.add(r,t)<0)throw Error("parity conflict");C.push({a:v[0]^v[1],s:s[0]^s[1],b:v[0]^v[2],t:s[0]^s[2],owner:i});let local=[...new Set(L.map(x=>x[0]))];for(let w=0;w<2**local.length;w++){let x=L.map(([v,s])=>((w>>local.indexOf(v))&1)^s);checks++;if((x.reduce((a,b)=>a+b,0)===2)!==((x.reduce((a,b)=>a^b,0)===0)&&Boolean((x[0]^x[1])||(x[0]^x[2]))))throw Error("local equivalence")}}
 let rawRank=sys.B.size,form=[],free=0,forced=0,iterations=0;
 while(true){iterations++;form=[];free=0;for(let i=0;i<roots.length;i++){if(!sys.B.has(i)){form.push([one(free++),0]);continue}let [row,b]=sys.B.get(i),mask=0n;for(let j=0;j<i;j++)if(row&one(j)){mask^=form[j][0];b^=form[j][1]}form.push([mask,b])}
 function tr(mask,off){let x=0n;while(mask){let j=hi(mask);mask^=one(j);x^=form[j][0];off^=form[j][1]}return [x,off]}
 let out=[],again=false;
 for(let c of C){let [a,s]=tr(c.a,c.s),[b,t]=tr(c.b,c.t);if(a&&b&&a!==b){out.push({a,b,s,t,owner:c.owner});continue}
 let w=a||b,allowed=[];for(let bit=0;bit<(w?2:1);bit++)if((s^(a?bit:0))||(t^(b?bit:0)))allowed.push(bit);
 if(!allowed.length)return {decision:"UNSAT-affine",rawRank,forced,checks};if(w&&allowed.length===1){let baseMask=0n;for(let i=0;i<roots.length;i++)if(!sys.B.has(i)&&(w&form[i][0]))baseMask^=one(i);let d=sys.add(baseMask,allowed[0]);if(d<0)throw Error("force conflict");if(d===1){forced++;again=true;break}}}
 if(!again){let result=coordinate(out);delete result.B;delete result.clauses;return {rawRank,forced,free,checks,iterations,result,normalized:roots.length,owners:C.length,activeClauses:out.length}}
 }
}
function controls(){let rows=[];for(let n of [4,8,16,32,64,128,256])for(let unsat of [false,true]){
 // Signed equality/disequality cycle: each edge relation encoded by two ORs on a coordinate plane.
 let C=[];for(let i=0;i<n;i++){let a=one(i),b=one((i+1)%n),s=Number(unsat&&i===n-1);C.push({a,b,s:0,t:1^s},{a,b,s:1,t:s})}
 let z=coordinate(C);if(z.status!=="ADMITTED")throw Error("cycle recognition");let t=sat2(z.B.length,z.clauses);if(!t.checked||t.decision!==(unsat?"UNSAT":"SAT"))throw Error("cycle result");rows.push({n,unsat,status:z.status,planes:z.planes,forced:z.forcedLines,rank:z.observationRank,decision:t.decision,checked:t.checked,certificate:t})}
 // Three-line obstruction: three neighboring planes share three different directions with central plane.
 let x=1n,y=2n;let bad=coordinate([{a:x,b:y,s:0,t:0},{a:x,b:4n,s:0,t:0},{a:y,b:8n,s:0,t:0},{a:x^y,b:16n,s:0,t:0}]);if(bad.status!=="NONMEMBER-3-LINES")throw Error("obstruction");
 // Distinct pairwise-disjoint planes, dependent global span. Three planes in F2^4.
 let dep=coordinate([{a:1n,b:2n,s:0,t:0},{a:4n,b:8n,s:0,t:0},{a:5n,b:10n,s:0,t:0}]);if(dep.status!=="NONMEMBER-DEPENDENT")throw Error("dependency");
 delete dep.B;delete dep.clauses;return {rows,bad,dep}
}
function run(compile,corpus,registry){let native=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(z=>z.id===id),r=registry.instances.find(z=>z.alias==="EB-"+id),G=compile(x),s=JSON.stringify(G.network)+"\n",m=sha(JSON.stringify(G.source_map)+"\n");if(sha(s)!==r.sha256||8*s.length!==r.N_bits||m!==r.source_map_sha256||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("authentication");let z=physical(G);native.push({id,hash:sha(s),N:r.N_bits,map:m,cnf:sha(x.dimacs),...z})}for(let r of native){let c=r.result.binary?.componentSyndrome;if(c)c.periodPilot=exactPeriodPilot(c.records,c.dependencyRank)}return {native,controls:controls()}}

const c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf('function compile'),c.indexOf('function auditLocal'))+';return compile')();console.log(JSON.stringify(run(compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8'))),(_,v)=>typeof v==='bigint'?v.toString(16):v,2));
