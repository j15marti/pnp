function hit(C,limit=250000){
 let T=[...new Map(C.filter(c=>c.length===3).map(c=>{let a=c.map(Math.abs).sort((a,b)=>a-b);return [a.join(","),a]})).values()];let R=T.slice(),H=[],events=0;
 while(R.length){let d=new Map();for(const t of R)for(const v of t){events++;d.set(v,(d.get(v)||0)+1)}let v=[...d].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];H.push(v);R=R.filter(t=>!t.includes(v))}
 for(let v of H.slice())if(T.every(t=>t.some(u=>u!==v&&H.includes(u))))H=H.filter(x=>x!==v);
 let best=H.slice(),calls=0,aborted=false,packing=[];function pack(Q){let S=new Set(),P=[];for(const t of Q)if(t.every(v=>!S.has(v))){P.push(t);t.forEach(v=>S.add(v))}return P}packing=pack(T);
 function dfs(Q,A){if(++calls>limit){aborted=true;return}if(A.length>=best.length||A.length+pack(Q).length>=best.length)return;if(!Q.length){best=A.slice();return}let d=new Map();for(let t of Q)for(let v of t){events++;d.set(v,(d.get(v)||0)+1)}let t=Q.reduce((a,b)=>b.reduce((s,v)=>s+d.get(v),0)>a.reduce((s,v)=>s+d.get(v),0)?b:a);for(let v of t.slice().sort((a,b)=>d.get(b)-d.get(a)||a-b)){dfs(Q.filter(t=>!t.includes(v)),[...A,v]);if(aborted)break}}
 dfs(T,[]);if(!T.every(t=>t.some(v=>best.includes(v))))throw Error("hit");return {greedy:H,best,packing,calls,complete:!aborted,events,triples:T.length};
}

function terminal(C,H,cap=300000){
 let V=[...new Set(C.flat().map(Math.abs))].sort((a,b)=>a-b),vi=new Map(V.map((v,i)=>[v,i])),nodes=0,reads=0,arcs=0,visits=0,closedBinary=0,closedUnit=0,unknown=false;let idx=l=>2*vi.get(Math.abs(l))+(l<0?1:0);
 function binary(B){let n=2*V.length,G=Array.from({length:n},()=>[]),R=Array.from({length:n},()=>[]);const add=(a,b)=>{G[a].push(b);R[b].push(a);arcs++};for(let c of B){if(c.length>2)continue;let a=idx(c[0]),b=idx(c[c.length-1]);add(a^1,b);add(b^1,a)}let S=new Uint8Array(n),order=[];function dfs(u){S[u]=1;for(let v of G[u]){visits++;if(!S[v])dfs(v)}order.push(u)}for(let u=0;u<n;u++)if(!S[u])dfs(u);let comp=new Int32Array(n);comp.fill(-1);function fill(u,k){comp[u]=k;for(let v of R[u]){visits++;if(comp[v]<0)fill(v,k)}}let k=0;for(let u of order.reverse())if(comp[u]<0)fill(u,k++);for(let i=0;i<n;i+=2)if(comp[i]===comp[i+1])return {no:true,variable:V[i/2]};return {assignment:V.map((v,i)=>comp[2*i]>comp[2*i+1]?v:-v)}}
 function rec(A){if(++nodes>cap){unknown=true;return {open:true}}let D=new Map(A),B;
 while(true){B=[];let u=0;for(let c of C){let sat=false,r=[];for(let l of c){reads++;let b=D.get(Math.abs(l));if(b===Math.sign(l)){sat=true;break}if(!b)r.push(l)}if(sat)continue;if(!r.length){closedUnit++;return {no:"unit"}}if(r.length===1){u=r[0];break}B.push(r)}if(u){D.set(Math.abs(u),Math.sign(u));continue}break}
 let b=binary(B);if(b.no){closedBinary++;return {no:"binary",variable:b.variable}}if(B.every(c=>c.length<=2)){let W=new Map(b.assignment.map(l=>[Math.abs(l),Math.sign(l)]));for(let [v,s] of D)W.set(v,s);if(!C.every(c=>c.some(l=>W.get(Math.abs(l))===Math.sign(l))))throw Error("bad witness");return {sat:[...W].map(([v,s])=>v*s)}}
 let deg=new Map();for(let c of B)if(c.length>2)for(let l of c)if(H.includes(Math.abs(l))&&!D.has(Math.abs(l)))deg.set(Math.abs(l),(deg.get(Math.abs(l))||0)+1);if(!deg.size)throw Error("invalid H");let v=[...deg].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let T=[];for(let s of [-1,1]){let W=new Map(D);W.set(v,s);let t=rec(W);if(t.sat)return t;T.push(t);if(unknown)return {open:true}}return {v,children:T}}
 let tree=rec(new Map());return {status:tree.sat?"SAT":unknown?"UNKNOWN":"UNSAT",nodes,reads,arcs,visits,closedBinary,closedUnit,tree};
}

function check(C,T){
 // separate replay: simultaneous unit propagation and transitive reachability of binary clauses
 let nodes=0,reads=0,reach=0;
 function go(S,t){nodes++;let A=new Set(S),B;for(;;){B=[];let U=[];for(let c of C){let sat=false,r=[];for(let l of c){reads++;if(A.has(l)){sat=true;break}if(!A.has(-l))r.push(l)}if(sat)continue;if(!r.length)return true;if(r.length===1)U.push(r[0]);else B.push(r)}let changed=false;for(let l of U){if(A.has(-l))return true;if(!A.has(l)){changed=true;A.add(l)}}if(!changed)break}
 if(t.no==="binary"){let G=new Map();const add=(a,b)=>{if(!G.has(a))G.set(a,[]);G.get(a).push(b)};for(let c of B)if(c.length===2){add(-c[0],c[1]);add(-c[1],c[0])}let v=t.variable;function path(a,b){let Q=[a],S=new Set(Q);for(let i=0;i<Q.length;i++)for(let u of G.get(Q[i])||[]){reach++;if(u===b)return true;if(!S.has(u)){S.add(u);Q.push(u)}}return false}return path(v,-v)&&path(-v,v)}
 if(t.sat){let S=new Set(t.sat);return S.size===new Set(t.sat.map(Math.abs)).size&&C.every(c=>c.some(l=>S.has(l)))}
 if(!t.children||A.has(t.v)||A.has(-t.v))return false;return go([...A,-t.v],t.children[0])&&go([...A,t.v],t.children[1]);}
 let ok=go([],T);return {ok,nodes,reads,reach};
}

function wheel(m,bad){
 // H=1, wheel primal support; both hub assignments enforce same ring parity, one sign reversed in NO.
 let C=[];for(let i=0;i<m;i++){let a=2+i,b=2+(i+1)%m,op=bad&&i===0;for(let h of [1,-1])if(op){C.push([h,a,b],[h,-a,-b])}else{C.push([h,-a,b],[h,a,-b])}}return C;
}
module.exports={hit,terminal,check,wheel};
