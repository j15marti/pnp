const fs=require('node:fs');
const pins={
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "verifier": [
    "research/coordination/2026-11-28_2300_UCAC_review/verify-guarded-thin.js",
    "d1654a213516f82c646dab91db6bca38873d91a5"
  ],
  "peer": [
    "research/coordination/2026-11-28_2300_UCAC_review/guarded-thin-results.json",
    "a15b8fbeb24ec1a80d54a17530fbf470763276ca"
  ]
};
const run=function(compile,sha,corpus,registry){
const ck=(v,m)=>{if(!v)throw Error(m)}, enc=x=>JSON.stringify(x)+"\n"; ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
function canon(c){let a=[...new Set(c)].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);if(a.some(x=>a.includes(-x)))return null;if(a[0]<0)a=a.map(x=>-x);return a}
function native(g){let n=g.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),work=0;
function find(i){let x=i,b=0;while(p[x]!==x){b^=s[x];x=p[x];work++}let q=i,t=b;while(p[q]!==q){let z=p[q],u=s[q];p[q]=x;s[q]=t;t^=u;q=z;work++}return [x,b]}
function join(i,j,b){work++;let [x,a]=find(i),[y,c]=find(j);if(x===y){ck((a^c)===b,"sign conflict");return}if(x>y)[x,y]=[y,x];p[y]=x;s[y]=a^c^b}
for(const [i,j,b] of g.edges)join(i,j,b);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(i*4,i*4+j,0);
let map=Array.from({length:n},(_,i)=>{let [v,b]=find(i);return (v+1)*(b?-1:1)}),M=new Map();for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let c=map.slice(4*i,4*i+4).sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);if(c[0]<0)c=c.map(x=>-x).sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);let k=c.join();if(!M.has(k))M.set(k,{c,owners:[]});M.get(k).owners.push(i)}
let rows=[...M.values()],deg=new Map();for(let {c} of rows)for(let x of c)deg.set(Math.abs(x),(deg.get(Math.abs(x))||0)+1);
let lift=[],F=[];for(let {c,owners}of rows){let x=c.find(x=>deg.get(Math.abs(x))===1);ck(x!==undefined,"no private slack");let tail=c.filter(y=>Math.abs(y)!==Math.abs(x));ck(tail.length===3&&new Set(tail.map(Math.abs)).size===3,"nontriple");lift.push({x,tail,owners});F.push(canon(tail))}
return {F,lift,map,work,rows:rows.length,carriers:new Set(map.map(Math.abs)).size}}
function starProject(F,x,tick=()=>{},early=false){let L=F.filter(c=>c.some(l=>Math.abs(l)===x)),keep=F.filter(c=>!L.includes(c)),keys=new Set(keep.map(c=>c.join())),add=[],limit=L.reduce((n,c)=>n+c.length,0),newOcc=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){let a=L[i],b=L[j];tick(a.length+b.length+1);let sa=a.find(l=>Math.abs(l)===x),sb=b.find(l=>Math.abs(l)===x);let c=canon([...a.filter(l=>Math.abs(l)!==x),...b.filter(l=>Math.abs(l)!==x).map(l=>sa===sb?-l:l)]);if(c===null||keys.has(c.join()))continue;let z=new Set(c),dom=false;for(let k of keep){tick(k.length+1);if(k.every(l=>z.has(l))||k.every(l=>z.has(-l))){dom=true;break}}if(dom)continue;keys.add(c.join());add.push(c);newOcc+=c.length;if(early&&newOcc>=limit)return {L,keep,add,delta:limit-newOcc,refused:true}}return {L,keep,add,delta:L.reduce((n,c)=>n+c.length,0)-add.reduce((n,c)=>n+c.length,0)}}
function solve(F,opt,cap=4000000){let W={scan:0,nodes:0,degree1:0,degree2:0,binary:0,pairFusion:0,star:0,starRejected:0,starDrop:0,branches:0,peakOccurrences:0,feedbackRows:0,feedbackBad:[]};const tick=(n=1)=>{W.scan+=n;if(W.scan>cap)throw Error("CAP")};
function normalize(F){let M=new Map();for(let c of F){tick(c.length+1);c=canon(c);if(c!==null)M.set(c.join(),c)}let R=[...M.values()];W.peakOccurrences=Math.max(W.peakOccurrences,R.reduce((n,c)=>n+c.length,0));return R}
function subst(F,x,y,b){return F.map(c=>c.map(l=>Math.abs(l)===x?(l<0?-1:1)*(b?-y:y):l))}
function closure(F,steps){for(;;){F=normalize(F);if(F.some(c=>c.length<2))return {F,no:true};if(!F.length)return {F};let bin=F.find(c=>c.length===2);if(bin){let [a,b]=bin,x=Math.abs(b),y=Math.abs(a),v=Number((a>0)===(b>0));steps.push(["eq",x,y,v,bin]);W.binary++;F=subst(F,x,y,v);continue}
if(opt.fuse){let M=new Map(),pair=null;for(let c of F){tick(c.length);let k=c.map(Math.abs).join();for(let a of M.get(k)||[]){tick(c.length);let dif=c.filter((v,i)=>v!==a[i]);if(dif.length===1||dif.length===c.length-1){let rest=c.filter((v,i)=>(dif.length===1?v===a[i]:v!==a[i]));pair=[a,c,rest];break}}if(pair)break;if(!M.has(k))M.set(k,[]);M.get(k).push(c)}
if(pair){let [a,b,c]=pair;steps.push(["fuse",a,b,c]);W.pairFusion++;F=F.filter(r=>r!==a&&r!==b);F.push(c);continue}}
if(!opt.elim)return {F};let occ=new Map();for(let c of F)for(let l of c){tick();let v=Math.abs(l);if(!occ.has(v))occ.set(v,[]);occ.get(v).push(c)}
let e=[...occ].find(([v,L])=>L.length===1)||[...occ].find(([v,L])=>L.length===2);if(!e){if(opt.star){let hit=false;for(let [x,L] of [...occ].sort((a,b)=>a[1].length-b[1].length||a[0]-b[0])){tick();let z=starProject(F,x,tick,true);if(z.delta>0){steps.push(["star",x,z.L,z.add]);F=[...z.keep,...z.add];W.star++;W.starDrop+=z.delta;hit=true;break}W.starRejected++}if(hit)continue}return {F}}let [x,L]=e;let a=L[0],b=L[1];F=F.filter(c=>!L.includes(c));if(!b){steps.push(["drop",x,a]);W.degree1++;continue}
let sa=a.find(l=>Math.abs(l)===x),sb=b.find(l=>Math.abs(l)===x),c=a.filter(l=>Math.abs(l)!==x),tail=b.filter(l=>Math.abs(l)!==x).map(l=>sa===sb?-l:l);let join=canon([...c,...tail]);steps.push(["join",x,a,b,join]);W.degree2++;if(join!==null)F.push(join);
}}
function sat(c,A){let v=c.map(l=>((A.get(Math.abs(l))||0)^Number(l<0)));return v.some(x=>x!==v[0])}
function lift(A,steps){for(let i=steps.length-1;i>=0;i--){let [op,x,a,b]=steps[i];if(op==="eq"){A.set(x,(A.get(a)||0)^b);continue}if(op==="fuse")continue;let rows=op==="star"?a:op==="join"?[a,b]:[a];let ok=false;for(let v=0;v<2;v++){A.set(x,v);if(rows.every(c=>sat(c,A))){ok=true;break}}ck(ok,"lift")}}
function dfs(F){W.nodes++;tick();let steps=[],R=closure(F,steps);F=R.F;if(R.no)return {status:"UNSAT",tree:{steps,no:true}};if(!F.length){let A=new Map();lift(A,steps);return {status:"SAT",A,tree:{steps,yes:true}};}let deg=new Map();for(let c of F)for(let l of c){tick();let x=Math.abs(l);deg.set(x,(deg.get(x)||0)+1)}let a=[...deg].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let pairs=new Map();for(let c of F){let ids=c.map(Math.abs);for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){tick();let x=ids[i],y=ids[j],key=x+","+y; pairs.set(key,(pairs.get(key)||0)+1)}}let chosen;if(opt.relative)chosen=[...pairs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0][0].split(",").map(Number);else{let neighbors=[...deg.keys()].filter(x=>x!==a).sort((a,b)=>a-b);chosen=[a,neighbors[0]]}
let [x,y]=chosen;W.branches++;let L=dfs(subst(F,x,y,0));if(L.status==="SAT"){L.A.set(x,L.A.get(y)||0);lift(L.A,steps);return {status:"SAT",A:L.A,tree:{steps,branch:[x,y],zero:L.tree}}}let H=dfs(subst(F,x,y,1));if(H.status==="SAT"){H.A.set(x,(H.A.get(y)||0)^1);lift(H.A,steps);return {status:"SAT",A:H.A,tree:{steps,branch:[x,y],one:H.tree}}}return {status:"UNSAT",tree:{steps,branch:[x,y],zero:L.tree,one:H.tree}}}
let init;try{init=closure(F,[])}catch(e){if(e.message==="CAP")return {status:"UNKNOWN",root:null,W};throw e} // independent root metrics, counted; use actual original in solve
let U=new Map();function rr(x){if(!U.has(x))U.set(x,x);while(U.get(x)!==x)x=U.get(x);return x}for(let c of init.F){let v=c.map(Math.abs);for(let x of v){tick();U.set(rr(x),rr(v[0]))}}let periodDimension=new Set([...U.keys()].map(rr)).size;let root={periodDimension,rows:init.F.length,occurrences:init.F.reduce((n,c)=>n+c.length,0),vars:new Set(init.F.flat().map(Math.abs)).size,earlyNo:!!init.no};
for(let b=0;b<2;b++){let bad=0;for(let c of F){tick(c.length);let k=0,s=0;for(let l of c)if(b^Number(l<0)){k++;s+=l>0?1:-1}if(k===0||k===c.length)bad++;W.feedbackRows++;}W.feedbackBad.push(bad)}
try{let R=dfs(F);if(R.status==="SAT"){ck(F.every(c=>sat(c,R.A)),"root witness");R.assignment=[...R.A];delete R.A}return {...R,root,W}}catch(e){if(e.message==="CAP")return {status:"UNKNOWN",root,W};throw e}}
function verifyTree(F,T){let checked=0;
function norm(F){let M=new Map();for(let c of F){let k=canon(c);if(k!==null)M.set(k.join(),k)}return [...M.values()]}
function sub(F,x,y,b){return F.map(c=>c.map(l=>Math.abs(l)===x?(l<0?-1:1)*(b?-y:y):l))}
function go(F,t){F=norm(F);for(let st of t.steps){F=norm(F);let [op,x,a,b,j]=st;checked+=F.reduce((n,c)=>n+c.length,0);
if(op==="eq"){let row=st[4];ck(F.some(c=>c.join()===row.join())&&row.length===2&&row.map(Math.abs).includes(x)&&row.map(Math.abs).includes(a)&&b===Number((row[0]>0)===(row[1]>0)),"eq cert");F=sub(F,x,a,b)}
else if(op==="fuse"){let A=x,B=a,C=b;ck(F.some(c=>c.join()===A.join())&&F.some(c=>c.join()===B.join()),"fuse parents");let V=[...new Set([...A,...B].map(Math.abs))];ck(V.length<=20,"fuse check bound");for(let i=0;i<2**V.length;i++){let val=l=>((i>>V.indexOf(Math.abs(l)))&1)^Number(l<0),nae=c=>c.some(l=>val(l)!==val(c[0]));ck((nae(A)&&nae(B))===nae(C),"fuse relation");checked++}F=F.filter(c=>c.join()!==A.join()&&c.join()!==B.join());F.push(C)}
else if(op==="star"){let L=F.filter(c=>c.some(l=>Math.abs(l)===x)),keep=F.filter(c=>!L.includes(c));ck(JSON.stringify(L)===JSON.stringify(a),"star parents");let expected=new Map();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){let A=L[i],B=L[j],sgn=A.find(l=>Math.abs(l)===x)===B.find(l=>Math.abs(l)===x)?-1:1;let C=canon([...A.filter(l=>Math.abs(l)!==x),...B.filter(l=>Math.abs(l)!==x).map(l=>sgn*l)]);checked+=A.length+B.length;if(C!==null)expected.set(C.join(),C)}ck(b.every(c=>expected.has(c.join())),"star extra");for(let C of expected.values()){let Z=new Set(C);ck([...keep,...b].some(k=>k.every(l=>Z.has(l))||k.every(l=>Z.has(-l))),"star missing");checked+=keep.reduce((n,c)=>n+c.length,0)+b.reduce((n,c)=>n+c.length,0)}ck(L.reduce((n,c)=>n+c.length,0)>b.reduce((n,c)=>n+c.length,0),"star credit");F=[...keep,...b]}else {let L=F.filter(c=>c.some(l=>Math.abs(l)===x));ck(L.length===(op==="join"?2:1)&&L.some(c=>c.join()===a.join()),"degree");F=F.filter(c=>!L.includes(c));if(op==="join"){ck(L.some(c=>c.join()===b.join()),"join parent");let sa=a.find(l=>Math.abs(l)===x),sb=b.find(l=>Math.abs(l)===x);let out=canon([...a.filter(l=>Math.abs(l)!==x),...b.filter(l=>Math.abs(l)!==x).map(l=>sa===sb?-l:l)]);ck(JSON.stringify(out)===JSON.stringify(j),"join formula");if(j!==null)F.push(j)}}}
F=norm(F);if(t.no){ck(F.some(c=>c.length<2),"no leaf");return}ck(t.branch&&t.zero&&t.one,"coverage");let [x,y]=t.branch;ck(x!==y&&F.flat().map(Math.abs).includes(x)&&F.flat().map(Math.abs).includes(y),"branch");go(sub(F,x,y,0),t.zero);go(sub(F,x,y,1),t.one)}go(F,T);return checked}
function cnf(F,n,cap=1000000){let visits=0,nodes=0;function go(A){nodes++;while(true){let change=false,all=true;for(let c of F){let hit=false,u=[];for(let l of c){if(++visits>cap)throw Error("CAP");if(!A.has(Math.abs(l)))u.push(l);else if(A.get(Math.abs(l))===Number(l>0)){hit=true;break}}if(hit)continue;all=false;if(!u.length)return false;if(u.length===1){A.set(Math.abs(u[0]),Number(u[0]>0));change=true}}if(all)return true;if(!change)break}let v=Array.from({length:n},(_,i)=>i+1).find(v=>!A.has(v));for(let b=0;b<2;b++){let B=new Map(A);B.set(v,b);if(go(B))return true}return false}try{return {status:go(new Map())?"SAT":"UNSAT",visits,nodes}}catch(e){if(e.message==="CAP")return {status:"UNKNOWN",visits,nodes};throw e}}
function checkNative(g,ch,assignment){let A=new Map(assignment);for(let {x,tail} of ch.lift){let s=tail.reduce((n,l)=>n+((A.get(Math.abs(l))||0)^Number(l<0)),0);ck(s===1||s===2,"slack");A.set(Math.abs(x),(2-s)^Number(x<0))}let X=ch.map.map(l=>(A.get(Math.abs(l))||0)^Number(l<0));for(let [a,b,s] of g.edges)ck((X[a]^X[b])===s,"edge witness");for(let i=0;i<g.types.length;i++){let q=X.slice(4*i,4*i+4);ck(g.types[i]==="E"?q.every(x=>x===q[0]):q.reduce((n,x)=>n+x,0)===2,"vertex witness")}return X.length}
let cases=[];for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(x=>x.id===name),r=registry.instances.find(x=>x.alias==="EB-"+name),g=compile(x),raw=enc(g.network);ck(sha(raw)===r.sha256&&raw.length*8===r.N_bits&&sha(x.dimacs)===r.source_cnf.sha256&&x.dimacs.length*8===r.source_cnf.N_bits&&sha(enc(g.source_map))===r.source_map_sha256,"auth");let ch=native(g.network);let arms=[];for(let opt of [{elim:true,fuse:true,relative:true,star:true}]){let R=solve(ch.F,opt);let verification=R.status==="UNSAT"?verifyTree(ch.F,R.tree):R.status==="SAT"?checkNative(g.network,ch,R.assignment):null;arms.push({opt,...R,verification,certHash:R.tree?sha(enc(R.tree)):null})}let F=x.dimacs.trim().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1));cases.push({name,registry:r,guard:"EMPTY",residual:"ROOT",parents:[],chart:{rows:ch.rows,carriers:ch.carriers,work:ch.work,initial:ch.F.length,initialOccurrences:ch.F.flat().length,chartSHA256:sha(enc(ch.F)),mapSHA256:sha(enc(ch.map)),ownersSHA256:sha(enc(ch.lift))},arms,cnf:cnf(F,x.nvars)})}
let controls=[];for(let n of [3,4,6,10,20,40])for(let bad of [false,true]){let F=[];for(let i=1;i<=n;i++)F.push([i,i+1,100+i]);F.push(bad?[1,1]:[1,-(n+1)]);let R=solve(F,{elim:true,fuse:true,relative:true});ck(R.status===(bad?"UNSAT":"SAT"),"control");if(R.status==="UNSAT")verifyTree(F,R.tree);controls.push({n,bad,status:R.status,W:R.W})}
for(let bad of [false,true]){let x={nvars:2,dimacs:bad?"p cnf 2 4\n1 2 0\n1 -2 0\n-1 2 0\n-1 -2 0\n":"p cnf 2 1\n1 2 0\n"};let g=compile(x),ch=native(g.network),R=solve(ch.F,{elim:true,fuse:true,relative:true});ck(R.status===(bad?"UNSAT":"SAT"),"native control");controls.push({native:true,bad,status:R.status,hash:sha(enc(g.network)),N:enc(g.network).length*8,verification:R.status==="SAT"?checkNative(g.network,ch,R.assignment):verifyTree(ch.F,R.tree)})}
let starControls={tests:0,assignments:0,productive:0};let state=12345;let rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};for(let i=0;i<300;i++){let F=[];for(let j=0;j<3+rnd(6);j++){let x=1+(rnd(2)?0:1),row=[rnd(2)?x:-x];for(let k=0;k<2+rnd(3);k++){let y=3+rnd(4);row.push(rnd(2)?y:-y)}let C=canon(row);if(C&&C.length>=2)F.push(C)}F=[...new Map(F.map(c=>[c.join(),c])).values()];let x=1+rnd(2);let Q=starProject(F,x),R=[...Q.keep,...Q.add];starControls.tests++;if(Q.delta>0)starControls.productive++;for(let m=0;m<64;m++){let val=(l,b)=>((b>>(Math.abs(l)-1))&1)^Number(l<0);let sat=(F,b)=>F.every(c=>c.some(l=>val(l,b)!==val(c[0],b)));ck(sat(R,m)===(sat(F,m&~(1<<(x-1)))||sat(F,m|(1<<(x-1)))),"star truth");starControls.assignments++}}return {cases,controls,starControls,execution:"serial star arm; named scan cap, not total bit cost"};
};
const compile=function compile(instance){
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
};
const sha=function sha(s){
  const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}
  const n=s.length, a=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");a[i]=s.charCodeAt(i)}a[n]=128;let bits=n*8;for(let i=0;i<8;i++){a[a.length-1-i]=bits%256;bits=Math.floor(bits/256)}
  const w=new Int32Array(64), R=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<a.length;o+=64){for(let i=0;i<16;i++)w[i]=(a[o+4*i]<<24)|(a[o+4*i+1]<<16)|(a[o+4*i+2]<<8)|a[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}
  let [A,B,C,D,E,F,G,J]=H;for(let i=0;i<64;i++){let t=(J+(R(E,6)^R(E,11)^R(E,25))+((E&F)^(~E&G))+K[i]+w[i])|0, u=((R(A,2)^R(A,13)^R(A,22))+((A&B)^(A&C)^(B&C)))|0;[A,B,C,D,E,F,G,J]=[(t+u)|0,A,B,C,(D+t)|0,E,F,G]}[A,B,C,D,E,F,G,J].forEach((x,i)=>H[i]=(H[i]+x)|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
};
console.log(JSON.stringify(run(compile,sha,JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
