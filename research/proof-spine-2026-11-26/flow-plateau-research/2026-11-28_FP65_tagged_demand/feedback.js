function feedback(ins){
 const n=ins.nvars,raw=ins.dimacs,C0=raw.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),sort=c=>[...new Set(c)].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b),range=n=>Array.from({length:n},(_,i)=>i);
 const arms=[];for(let width of [2,4])for(let mode of ["baseline","flips","deductions","table","residue"]){
  let C=C0.map(sort),records=[],counts={early:0,score:0,residue:0,index:0,pairs:0,resolve:0,check:0,search:0,audit:0},cap=350000,total=0,fliplog=[],ties=0,started=Date.now(),peakRows=C.length,peakEntries=C.reduce((s,c)=>s+c.length,0),nodes=0,verifiedNodes=0,stage="after closure",why=null,status="UNKNOWN",tree=null,assignment=null,initials=null;
  function tick(k,m=1){if(total+m>cap)throw Error("cap");counts[k]+=m;total+=m}
  function unit(p,kind,rev=false){let A=Array(n+1).fill(-1);for(let[v,b]of p){if(A[v]>=0&&A[v]!==b)return null;A[v]=b}while(true){let ch=false;for(let c of rev?C.slice().reverse():C){let u=[],sat=false;for(let l of c){tick(kind);let b=A[Math.abs(l)];if(b<0)u.push(l);else if(b===Number(l>0)){sat=true;break}}if(sat)continue;if(!u.length)return null;if(u.length===1){let l=u[0];A[Math.abs(l)]=Number(l>0);ch=true}}if(!ch)return A}}
  let root=null;
  try{
   root=unit([],"early");if(!root){if(unit([],"audit",true))throw Error("root check");status="UNSAT";stage="unreachable: early closure";throw Error("done")}
   // The source companion clause relations have no additional affine identities when all variables are distinct
   // and at least two literals survive; unary rows are handled by propagation.
   let free=range(n).map(i=>i+1).filter(v=>root[v]<0),A=Array(n+1).fill(0);for(let v=1;v<=n;v++)A[v]=root[v]>=0?root[v]:1;
   function row(c,A){let k=0,s=0;for(let l of c){tick("score");let x=A[Math.abs(l)],t=l>0?x:x-1;k+=t*t;s+=t}tick("residue",2);return{k,kr:k%3,sr:((s%3)+3)%3,s}}
   function totals(T){return [T.reduce((s,t)=>s+Number(t.k===0),0),T.reduce((s,t)=>s+Number(t.k>0&&t.sr===0),0)]}
   let T=C.map(c=>row(c,A)),Af=A.map((b,v)=>v&&root[v]<0?0:b);initials={allTrue:totals(T),allFalse:totals(C.map(c=>row(c,Af)))};
   function optimize(useResidue,label){
    let idx=Array.from({length:n+1},()=>[]);for(let i=0;i<C.length;i++)for(let v of new Set(C[i].map(Math.abs))){tick("index");idx[v].push(i)}
    let T=C.map(c=>row(c,A)),[u,r]=totals(T);
    for(let step=0;step<2*n;step++){
     let cand=[];for(let v of free){let du=0,dr=0;A[v]^=1;for(let i of idx[v]){let old=T[i],z=row(C[i],A);du+=Number(z.k===0)-Number(old.k===0);dr+=Number(z.k>0&&z.sr===0)-Number(old.k>0&&old.sr===0)}A[v]^=1;if(du<0)cand.push({v,du,dr})}
     if(!cand.length)break;let x=cand.slice().sort((a,b)=>a.du-b.du||a.v-b.v)[0],y=cand.slice().sort((a,b)=>a.du-b.du||a.dr-b.dr||a.v-b.v)[0],q=useResidue?y:x;if(useResidue&&x.v!==y.v)ties++;A[q.v]^=1;for(let i of idx[q.v])T[i]=row(C[i],A);u+=q.du;r+=q.dr;if(totals(T).join()!==[u,r].join())throw Error("score update");fliplog.push({label,v:q.v,unsat:u,signedResidueZero:r,changedTie:useResidue&&x.v!==y.v})
    }
   }
   if(["flips","table","residue"].includes(mode))optimize(mode==="residue","pre");
   if(["deductions","table","residue"].includes(mode)){
    let seen=new Set(C.map(c=>c.join())),stop=false;
    // Fair, fixed deterministic prefix of cross-scope resolution; 96 new-row cap.
    for(let i=0;i<C.length&&!stop;i++)for(let j=0;j<i&&!stop;j++){
     tick("pairs");let a=C[i],b=C[j];for(let pivot of a){tick("resolve");if(!b.includes(-pivot))continue;let q=sort([...a.filter(l=>l!==pivot),...b.filter(l=>l!==-pivot)]);if(q.length>width||q.some(l=>q.includes(-l))||seen.has(q.join()))continue;
      // Independently reconstruct exact resolvent via set deletion and compare.
      let chk=new Set();for(let l of a){tick("check");if(l!==pivot)chk.add(l)}for(let l of b){tick("check");if(l!==-pivot)chk.add(l)}if(chk.size!==q.length||q.some(l=>!chk.has(l)))throw Error("resolution audit");
      records.push({id:C.length+1,parents:[i+1,j+1],pivot,clause:q});C.push(q);seen.add(q.join());peakRows=Math.max(peakRows,C.length);peakEntries=Math.max(peakEntries,C.reduce((s,c)=>s+c.length,0));if(records.length>=96||!q.length){stop=true;break}
     }
    }
    if(["table","residue"].includes(mode))optimize(mode==="residue","post");
   }
   let degree=range(n+1).map(v=>C0.reduce((s,c)=>s+Number(c.some(l=>Math.abs(l)===v)),0)),order=range(n).map(i=>i+1).sort((a,b)=>degree[b]-degree[a]||a-b),pref=["flips","table","residue"].includes(mode)?A:Array(n+1).fill(0);
   function dfs(p){nodes++;let a=unit(p,"search");if(!a)return {s:"UNSAT",t:null};let v=order.find(v=>a[v]<0);if(v===undefined)return{s:"SAT",a};let b=pref[v];let x=dfs([...p,[v,b]]);if(x.s!=="UNSAT")return x;let y=dfs([...p,[v,b^1]]);if(y.s!=="UNSAT")return y;return{s:"UNSAT",t:[v,b,x.t,y.t]}}
   function verify(p,t){verifiedNodes++;let a=unit(p,"audit",true);if(!a)return;if(!t)throw Error("unclosed leaf");for(let k=0;k<2;k++){let v=t[0],b=t[1]^k;if(a[v]<0||a[v]===b)verify([...p,[v,b]],t[2+k])}}
   let q=dfs([]);if(q.s==="UNSAT"){verify([],q.t);tree=q.t;status="UNSAT"}else{if(!C0.every(c=>c.some(l=>q.a[Math.abs(l)]===Number(l>0))))throw Error("bad SAT witness");assignment=q.a;status="SAT"}
  }catch(e){if(String(e)!=="Error: done"){why=String(e);status="UNKNOWN"}}
  arms.push({width,mode,status,stage,earlyForced:root?.slice(1).filter(v=>v>=0).length,initials,fliplog,ties,learned:records.length,records,nodes,verifiedNodes,tree,assignment,counts,total,cap,why,elapsedMs:Date.now()-started,peakRows,peakLiteralEntries:peakEntries})
 }
 return {problem_id:"DIMACS-CNF-v1",instance:ins.id,original_N_bits:raw.length*8,guard_id:"EMPTY",residual_id:"ROOT",original_ids:{variables:[1,n],clauses:[1,C0.length]},source_pin:"pinned corpus e315349cd6c1fe3fa696504859f28312f6aab69a for primary cases; explicit control DIMACS otherwise",parents:[],arms,dimacs:raw}
}
if(typeof module!=="undefined")module.exports={feedback};
