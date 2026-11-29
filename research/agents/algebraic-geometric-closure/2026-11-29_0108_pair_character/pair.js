
function build(F){
 const pairs=[],I=new Map(),tables=[];
 function pair(a,b){if(a>b)[a,b]=[b,a];let k=a+','+b;if(!I.has(k)){I.set(k,pairs.length);pairs.push([a,b])}return I.get(k)}
 for(const L of F){const V=L.map(Math.abs),P=[],ij=[],rows=[];
 if(new Set(V).size!==V.length||V.length>10||V.length<1)throw Error("scope "+L);
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){P.push(pair(V[i],V[j]));ij.push([i,j])}
 for(let z=0;z<1<<V.length;z+=2){let b=L.map((l,i)=>((z>>i)&1)^Number(l<0));if(b.every(x=>x===b[0]))continue;rows.push(ij.map(([i,j])=>((z>>i)^(z>>j))&1))}
 tables.push({P,rows})}return {F,pairs,tables}
}
function close(B,G=[],cap=1000000){
 const p=new Map(),q=new Map(),trace=[];let work=0;
 function root(a){if(!p.has(a)){p.set(a,a);q.set(a,0)}let v=a,b=0;while(p.get(v)!==v){work++;b^=q.get(v);v=p.get(v)}return [v,b]}
 function state(i){let [a,b]=B.pairs[i],[x,u]=root(a),[y,v]=root(b);return x===y?u^v:-1}
 function add(i,t,f){let [a,b]=B.pairs[i],[x,u]=root(a),[y,v]=root(b);if(x===y){if((u^v)!==t){trace.push([i,t,f]);return false}if(f===-1)trace.push([i,t,f]);return true}
 if(x<y){p.set(y,x);q.set(y,u^v^t)}else{p.set(x,y);q.set(x,u^v^t)}trace.push([i,t,f]);return true}
 for(const [i,t] of G)if(!add(i,t,-1))return {no:true,trace,work};
 let change=true;while(change){change=false;for(let f=0;f<B.tables.length;f++){const {P,rows}=B.tables[f],s=P.map(state),live=[];for(const r of rows){work+=P.length;if(r.every((v,j)=>s[j]<0||v===s[j]))live.push(r)}
 if(!live.length){trace.push([-1,-1,f]);return {no:true,trace,work}}
 for(let j=0;j<P.length;j++)if(s[j]<0&&live.every(r=>r[j]===live[0][j])){let n=trace.length;if(!add(P[j],live[0][j],f))return {no:true,trace,work};change||=trace.length>n}
 if(work>cap)return {open:true,trace,work};
 }}return {no:false,trace,work,known:B.pairs.map((_,i)=>state(i))}
}
// Independent verifier: BFS parity graph plus all signed-spin assignments.
function verify(B,G,R){
 const A=new Map();let reads=0,ng=0,no=false;
 function val(a,b){if(a===b)return 0;let Q=[[a,0]],S=new Set([a]);for(let k=0;k<Q.length;k++){let [u,v]=Q[k];for(const [w,t] of A.get(u)||[]){reads++;if(w===b)return v^t;if(!S.has(w)){S.add(w);Q.push([w,v^t])}}}return -1}
 function put(a,b,t){let old=val(a,b);if(old>=0)return old===t;if(!A.has(a))A.set(a,[]);if(!A.has(b))A.set(b,[]);A.get(a).push([b,t]);A.get(b).push([a,t]);return true}
 for(const [i,t,f] of R.trace){if(no)return {ok:false,reads};
 if(f===-1){if(ng>=G.length||i!==G[ng][0]||t!==G[ng][1])return {ok:false,reads};ng++}
 else{if(ng!==G.length||f<0||f>=B.F.length)return {ok:false,reads};let L=B.F[f],V=L.map(Math.abs),P=i<0?null:B.pairs[i],surv=0;if(P&&!P.every(v=>V.includes(v)))return {ok:false,reads};
 for(let z=0;z<1<<V.length;z++){let b=L.map((l,j)=>((z>>j)&1)^Number(l<0));reads+=L.length;if(b.every(x=>x===b[0]))continue;let ok=true;for(let u=0;u<V.length;u++)for(let v=u+1;v<V.length;v++){let x=val(V[u],V[v]);if(x>=0&&x!==(((z>>u)^(z>>v))&1))ok=false}if(!ok)continue;surv++;if(P&&((((z>>V.indexOf(P[0]))^(z>>V.indexOf(P[1])))&1)!==t))return {ok:false,reads}}
 if(i<0){if(surv)return {ok:false,reads};no=true;continue}}
 if(!put(...B.pairs[i],t))no=true;
 }
 if(ng!==G.length||no!==!!R.no)return {ok:false,reads};
 if(R.known)for(let i=0;i<B.pairs.length;i++)if(R.known[i]!==val(...B.pairs[i]))return {ok:false,reads};
 return {ok:true,reads}
}
function run(F,cap=5000000,maxGuards=128){
 let B=build(F),root=close(B),v=verify(B,[],root);if(!v.ok)throw Error("root verification");let known=root.known||[],ledger=[],proofs=[],work=root.work,reads=v.reads,attempts=0,status=root.no?"UNSAT":"UNKNOWN",last=root;
 let freq=Array(B.pairs.length).fill(0);for(const T of B.tables)for(const i of T.P)freq[i]++;
 for(const i of freq.map((_,i)=>i).sort((a,b)=>freq[b]-freq[a]||a-b)){if(status==="UNSAT"||attempts>=maxGuards||work>=cap)break;if(known[i]>=0)continue;
 let rr=[];for(let t=0;t<2;t++){let a=close(B,[...ledger,[i,t]],Math.max(1,Math.min(1000000,cap-work)));work+=a.work;rr.push(a)}attempts++;
 if(rr.some(a=>a.no)){let vv=rr.map((a,t)=>verify(B,[...ledger,[i,t]],a));if(vv.some(a=>!a.ok))throw Error("guard verification");reads+=vv[0].reads+vv[1].reads;proofs.push({pair:i,prior:ledger.slice(),branches:rr,replay:vv});
 if(rr.every(a=>a.no)){status="UNSAT";break}ledger.push([i,rr[0].no?1:0]);last=close(B,ledger);work+=last.work;let vv0=verify(B,ledger,last);if(!vv0.ok)throw Error("reclose");reads+=vv0.reads;if(last.no){status="UNSAT";break}known=last.known||known}
 }return {status,factors:F.length,atoms:B.pairs.length,variables:new Set(F.flat().map(Math.abs)).size,attempts,work,verifyReads:reads,rootForced:root.trace.filter(a=>a[0]>=0).length,ledger:ledger.map(([i,t])=>({pair:B.pairs[i],xor:t})),known:known.filter(x=>x>=0).length,proofs,rootTrace:root.trace,lastTrace:last.trace,pairs:B.pairs}
}
function controls(){let out=[];for(let k of [1,2,4,8])for(let w of [3,4])for(let sat of [false,true]){let n=w===3?5:7,F=[];for(let g=0;g<k;g++){let V=Array.from({length:n},(_,i)=>g*(n-1)+i+1);function rec(a,start){if(a.length===w){let l=a.slice();if(sat&&l.every(v=>v%2===l[0]%2))l[0]*=-1;F.push(l);return}for(let i=start;i<V.length;i++)rec([...a,V[i]],i+1)}rec([],0)}
 if(sat&&!F.every(l=>{let a=l.map(v=>(Math.abs(v)%2)^Number(v<0));return a.some(x=>x!==a[0])}))throw Error("witness");
 out.push({k,w,sat,F,...run(F,2000000,64)})}return out}
module.exports={build,close,verify,run,controls};
