// node syndrome.js results.json hybrid-results.json > syndrome-results.json
const fs=require('fs');
function syndrome(chart,trace,arm,cap=300000){
 const t0=Date.now(),C={rankXors:0,rankInsert:0,greedyCandidates:0,transitions:0,pruneXors:0,backtrack:0},B=new Map(),vars=chart.vars,n=vars.length,bit=i=>1n<<BigInt(i),top=x=>x.toString(2).length-1;
 let T=chart.tables.map(t=>({S:t.S.map(v=>vars.indexOf(v)),W:t.W.slice(),ids:t.ids}));
 function reduce(x,A,c="rankXors"){while(x){let p=top(x);if(!A.has(p))break;x^=A.get(p);C[c]++}return x}
 function add(x,A){C.rankInsert++;x=reduce(x,A);if(!x)return 0;A.set(top(x),x);return 1}
 function basis(V){let A=new Map();for(let v of V)add(v,A);return A}
 for(const c of trace){if(arm==="raw")break;if(arm==="semijoin"&&c.kind==="affine"&&c.why.quadraticCombination)break;if(c.kind==="affine"){let a=BigInt("0x"+c.eq);B.set(top(a),a)}if(c.kind==="semijoin"){T[c.i].W=T[c.i].W.filter(w=>!c.removedA.includes(w));T[c.j].W=T[c.j].W.filter(w=>!c.removedB.includes(w))}if(c.kind==="affine-image")T[c.i].W=T[c.i].W.filter(w=>!c.removed.includes(w))}
 if(B.has(0)||T.some(t=>!t.W.length))return {arm,status:"UNSAT preclosure",C};
 // Exact affine coordinate map with offsets.
 const forms=[],offs=[],free=[];for(let i=0;i<n;i++){if(!B.has(i+1)){forms[i]=bit(free.length);offs[i]=0;free.push(i)}else{let e=B.get(i+1),a=0n,b=Number(e&1n);for(let j=0;j<i;j++)if(e&bit(j+1)){a^=forms[j];b^=offs[j]}forms[i]=a;offs[i]=b}}
 // H is a parity-check matrix for the entire ordered list of coordinate occurrences.
 // Each row relates one dependent occurrence to a combination of earlier independent occurrences.
 let rows=[],columns=[],obs=[],offsets=[],E=new Map(),dep=0,target=0n;
 T.forEach((t,i)=>{t.indices=t.S.map(v=>{let j=obs.length;obs.push(forms[v]);offsets.push(offs[v]);columns.push(0n);let f=forms[v],comb=bit(j);while(f){let k=top(f);if(!E.has(k)){E.set(k,[f,comb]);break}let [a,b]=E.get(k);f^=a;comb^=b;C.rankXors++}if(!f){let h=bit(dep++),rhs=0;for(let k=0;k<=j;k++)if(comb&bit(k)){columns[k]^=h;rhs^=offsets[k]}if(rhs)target^=h;rows.push(comb)}return j})});
 // Verify rank-nullity and every check row annihilates the observation linear map.
 if(dep!==obs.length-E.size)throw Error("rank-nullity");for(let row of rows){let f=0n;for(let j=0;j<obs.length;j++)if(row&bit(j))f^=obs[j];if(f)throw Error("check row")}
 const P=T.map((t,i)=>{let m=new Map();for(let w of t.W){let s=0n;for(let j=0;j<t.S.length;j++)if(w>>j&1)s^=columns[t.indices[j]];if(!m.has(s))m.set(s,w)}let a=[...m],base=a[0][0];target^=base;let opts=a.map(([s,w])=>[s^base,w]),D=basis(opts.map(x=>x[0]));return {i,opts,D,base}});
 // Fixed original order or greedy based on ranks of affine difference spans.
 const full=basis(P.flatMap(p=>[...p.D.values()])),fullRank=full.size;
 function width(prefix,suffix){return prefix.size+suffix.size-fullRank}
 function orderGreedy(){let I=P.map((_,i)=>i),O=[],A=new Map();while(I.length){let best=null;for(let j of I){C.greedyCandidates++;let X=new Map(A);for(let d of P[j].D.values())add(d,X);let Y=basis(I.filter(i=>i!==j).flatMap(i=>[...P[i].D.values()]));let score=width(X,Y);if(!best||score<best.score||score===best.score&&j<best.j)best={j,score,X}}A=best.X;O.push(best.j);I=I.filter(i=>i!==best.j)}return O}
 function profile(order){let s=Array(order.length+1);s[order.length]=new Map();for(let i=order.length-1;i>=0;i--){s[i]=new Map(s[i+1]);for(let d of P[order[i]].D.values())add(d,s[i])}let A=new Map(),w=[];for(let i=0;i<order.length;i++){for(let d of P[order[i]].D.values())add(d,A);w.push(width(A,s[i+1]))}return {suffix:s,width:w,max:Math.max(0,...w)}}
 const original=P.map((_,i)=>i),o0=profile(original),O=orderGreedy(),o=profile(O);
 let F=new Map([[0n,null]]),history=[F],sizes=[1],peak=1,stored=1,decision="UNKNOWN",steps=0;
 if(reduce(target,full)!==0n){decision="UNSAT difference-span"}else{
  outer:for(let i=0;i<O.length;i++){let j=O[i],next=new Map();for(let s of F.keys())for(let [d,w] of P[j].opts){if(++C.transitions>cap){decision="UNKNOWN cap";break outer}let a=s^d;if(next.has(a))continue;if(reduce(target^a,o.suffix[i+1],"pruneXors")!==0n)continue;next.set(a,[s,w])}F=next;history.push(F);sizes.push(F.size);stored+=F.size;peak=Math.max(peak,F.size);steps++;if(!F.size){decision="UNSAT exact DP";break}if(i===O.length-1)decision=F.has(target)?"SAT":"UNSAT exact DP"}
 }
 let witness=null;if(decision==="SAT"){let values=new Map(),s=target;for(let i=O.length-1;i>=0;i--){let [prev,w]=history[i+1].get(s),t=T[O[i]];for(let j=0;j<t.S.length;j++){C.backtrack++;let v=t.S[j],a=w>>j&1;if(values.has(v)&&values.get(v)!==a)throw Error("witness conflict");values.set(v,a)}s=prev}for(let a of B.values()){let k=Number(a&1n);for(let j=0;j<n;j++)if(a&bit(j+1))k^=values.get(j)||0;if(k)throw Error("affine witness")}
  // Lift projected coordinates through exact recorded local elimination sections.
  let x=new Map(vars.map((v,j)=>[v,values.get(j)||0]));for(let i=chart.elim.length-1;i>=0;i--){let e=chart.elim[i],w=e.S.reduce((a,v,j)=>a|((x.get(v)||0)<<j),0),z=e.lift.find(q=>q[0]===w);if(!z)throw Error("lift");x.set(e.v,z[1])}witness=[...x].sort((a,b)=>a[0]-b[0])
 }
 return {arm,n,affineRank:B.size,observationRank:E.size,occurrences:obs.length,codim:dep,differenceSpanRank:fullRank,originalMax:o0.max,greedyMax:o.max,cutRanks:o.width,order:O,steps,peak,stored,sizes,decision,witness,C,elapsedMs:Date.now()-t0}
}
const dat=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),hy=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let out=[];for(let r of dat){if(r.id==='UNSAT3')continue;let h=hy.find(x=>x.id===r.id);for(let arm of ['raw','semijoin','hybrid'])out.push({id:r.id,residual:r.native.summary.chart.hash,...syndrome(r.native.chart,h.cert,arm)})}console.log(JSON.stringify(out,null,2));
