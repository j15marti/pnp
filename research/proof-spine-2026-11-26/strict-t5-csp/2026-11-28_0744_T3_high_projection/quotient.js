// Usage: node quotient.js results.json
const E=JSON.parse(require("fs").readFileSync(process.argv[2],"utf8")).results;
function quotientTest(e){
 const n=e.H.length,arm=e.arms.find(x=>x.order==="incidence"),I=l=>2*(Math.abs(l)-1)+ +(l<0),L=i=>(i%2?-1:1)*((i>>1)+1);let graphEvents=0;
 function chart(db){let R=Array.from({length:2*n},(_,i)=>1n<<BigInt(i));for(let c of db)if(c.length===1)R[I(-c[0])]|=1n<<BigInt(I(c[0]));else if(c.length===2){R[I(-c[0])]|=1n<<BigInt(I(c[1]));R[I(-c[1])]|=1n<<BigInt(I(c[0]))}for(let k=0;k<R.length;k++)for(let i=0;i<R.length;i++){graphEvents++;if(R[i]>>BigInt(k)&1n)R[i]|=R[k]}
  let has=(a,b)=>Boolean(R[I(a)]>>BigInt(I(b))&1n),m=[],free=[];
  for(let i=1;i<=n;i++){let a=has(i,-i),b=has(-i,i);if(a&&b)return null;if(a||b){m.push({constant:+b});continue}let done=false;for(let j=1;j<i;j++){if(has(i,j)&&has(j,i)){m.push({rep:j,sign:0});done=true;break}if(has(i,-j)&&has(-j,i)){m.push({rep:j,sign:1});done=true;break}}if(!done){m.push({rep:i,sign:0});free.push(i)}}
  // Flatten aliases, check directly using the computed reachability.
  for(let i=1;i<=n;i++){let z=m[i-1];if(z.rep!==undefined&&z.rep!==i){let y=m[z.rep-1];if(y.constant!==undefined)throw Error("forced alias");z.sign^=y.sign;z.rep=y.rep;let lit=z.sign?-z.rep:z.rep;if(!has(i,lit)||!has(lit,i))throw Error("map")}}
  return {m,free,rank:n-free.length}
 }
 let charts=[],db=e.F.map(c=>c.slice());let q=chart(db);if(q)charts.push({prefix:0,...q});for(let i=0;i<arm.learn.length;i++){db.push(arm.learn[i]);q=chart(db);if(!q)break;if(!charts.length||q.rank>charts[charts.length-1].rank)charts.push({prefix:i+1,...q})}
 function convert(q){let id=new Map(q.free.map((x,i)=>[x,i+1])),F=[];for(let c of e.F){let d=[],sat=false;for(let l of c){let z=q.m[Math.abs(l)-1];if(z.constant!==undefined){if(z.constant===+(l>0)){sat=true;break}continue}let v=id.get(z.rep)*(Boolean(z.sign)!==(l<0)?-1:1);if(d.includes(-v)){sat=true;break}if(!d.includes(v))d.push(v)}if(!sat)F.push(d)}return [...new Map(F.map(c=>[c.join(","),c])).values()]}
 function solve(F,n,cap=350000){let visits=0,nodes=0;function node(a){nodes++;for(;;){let change=false;for(let c of F){let sat=false,u=0,last=0;for(let l of c){if(++visits>cap)throw Error("cap");let x=a[Math.abs(l)];if(x===+(l>0)){sat=true;break}if(x<0){u++;last=l}}if(sat)continue;if(!u)return {conflict:true};if(u===1){a[Math.abs(last)]=+(last>0);change=true}}if(!change)break}let v=0,best=0;let score=Array(n+1).fill(0);for(let c of F){if(c.some(l=>a[Math.abs(l)]===+(l>0)))continue;for(let l of c)if(a[Math.abs(l)]<0)score[Math.abs(l)]++}for(let i=1;i<=n;i++)if(score[i]>best){best=score[i];v=i}if(!v)return {sat:Array.from(a)};let b=a.slice();b[v]=0;let l=node(b);if(l.sat)return l;b=a.slice();b[v]=1;let h=node(b);if(h.sat)return h;return {v,l,h}}
  try{let proof=node(new Int8Array(n+1).fill(-1));return {verdict:proof.sat?"SAT":"UNSAT",nodes,visits,proof}}catch(err){if(err.message!=="cap")throw err;return {verdict:"UNKNOWN",nodes,visits}}}
 function check(F,n,P){let visits=0;function go(a,t){for(;;){let pending=[];for(let c of F){let sat=false,unk=[];for(let l of c){visits++;if(a.has(Math.abs(l))&&a.get(Math.abs(l))===(l>0)){sat=true;break}if(!a.has(Math.abs(l)))unk.push(l)}if(sat)continue;if(!unk.length)return !!t.conflict;if(unk.length===1)pending.push(unk[0])}let change=false;for(let l of pending){let x=Math.abs(l),v=l>0;if(a.has(x)&&a.get(x)!==v)return !!t.conflict;if(!a.has(x)){a.set(x,v);change=true}}if(!change)break}if(t.conflict||!t.v||a.has(t.v))return false;let l=new Map(a),h=new Map(a);l.set(t.v,false);h.set(t.v,true);return go(l,t.l)&&go(h,t.h)}
 let ok=P.verdict!=="UNSAT"||go(new Map(),P.proof);if(!ok)throw Error("tree");return visits}
 let choices=charts.length>1?[charts[0],charts[Math.max(0,charts.length-2)],charts[charts.length-1]]:charts;let out=[];for(let q of choices){let F=convert(q),P=solve(F,q.free.length),replay=check(F,q.free.length,P);out.push({chart:q,clauses:F.length,proof:P,replay})}
 return {graphEvents,charts:charts.map(c=>({prefix:c.prefix,rank:c.rank,dimension:c.free.length})),arms:out}
}
for(let e of E)console.log(JSON.stringify({name:e.name,...quotientTest(e)}));
