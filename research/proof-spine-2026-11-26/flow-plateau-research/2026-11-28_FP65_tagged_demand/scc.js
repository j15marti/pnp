function sccReplay(z,ins){
 const n=z.V.length,bit=(w,i)=>(w>>i)&1,range=n=>Array.from({length:n},(_,i)=>i),at=new Map(z.V.map((v,i)=>[v,i])),ct={row:0,graph:0,path:0,cnf:0},cap=6000000;let total=0;function tick(k){if(total>=cap)throw Error("cap");ct[k]++;total++}
 const F=z.regional.map(f=>{let B=f.B.filter(v=>v!==z.gauge),v=B.map(x=>at.get(x)),a=range(2**B.length).filter(w=>f.C[f.B.reduce((s,x,i)=>s|((x===z.gauge?0:bit(w,B.indexOf(x)))<<i),0)]===0);return{v,a}});
 function conflict(fs,pins){let a=Array(n).fill(3);for(let[v,b]of pins)a[v]&=1<<b;while(true){let ch=false;for(let f of fs.slice().reverse()){let m=f.v.map(()=>0),c=0;for(let w of f.a){tick("row");if(f.v.every((v,i)=>a[v]&(1<<bit(w,i)))){c++;for(let i=0;i<f.v.length;i++)m[i]|=1<<bit(w,i)}}if(!c)return true;for(let i=0;i<f.v.length;i++){let v=f.v[i],s=a[v]&m[i];if(!s)return true;if(s!==a[v]){ch=true;a[v]=s}}}if(!ch)return false}}
 function arm(learn){let adj=range(2*n).map(()=>[]),R=range(2*n).map(i=>1n<<BigInt(i)),fs=F.slice(),rankPrefix=0;
 function add(a,b,id){adj[a].push([b,id]);let q=R[b];for(let i=0;i<2*n;i++){tick("graph");if(R[i]&(1n<<BigInt(a)))R[i]|=q}}
 function path(a,b){let pred=new Map([[a,null]]),q=[a];for(let i=0;i<q.length&&!pred.has(b);i++)for(let [v,id] of adj[q[i]]){tick("path");if(!pred.has(v)){pred.set(v,[q[i],id]);q.push(v)}}if(!pred.has(b))throw Error("path");let p=[];for(let v=b;v!==a;){let [u,id]=pred.get(v);p.unshift({from:[z.V[u>>1],u&1],to:[z.V[v>>1],v&1],admission:id});v=u}return p}
 for(let i=0;i<learn.length;i++){let f=learn[i],w=range(4).find(w=>!f.a.includes(w));if(w===undefined||f.a.length!==3||f.v.length!==2||!conflict(fs,[[f.v[0],bit(w,0)],[f.v[1],bit(w,1)]]))throw Error("bad admission");fs.push(f);let a=2*f.v[0]+bit(w,0),b=2*f.v[1]+bit(w,1);add(a,b^1,i);add(b,a^1,i);for(let v=0;v<n;v++){tick("graph");if((R[2*v]&(1n<<BigInt(2*v+1)))&&(R[2*v+1]&(1n<<BigInt(2*v)))){if(!conflict(fs,[[v,0]])||!conflict(fs,[[v,1]]))throw Error("SCC replay");return {status:"UNSAT",prefix:i+1,variable:z.V[v],paths:[path(2*v,2*v+1),path(2*v+1,2*v)],opposingAssumptionsChecked:true,precedingPrefixNoSCC:true}}}}
 return {status:"UNKNOWN",prefix:learn.length}
 }
 let source=arm(z.source.learn),demand=arm(z.demand.learn);
 // Independent companion CNF exact proof, no reference proof used. Unit propagation and fixed order.
 let clauses=ins.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),N=ins.nvars;
 function unit(p,rev=false){let a=Array(N+1).fill(-1);for(let [v,b]of p){if(a[v]>=0&&a[v]!==b)return null;a[v]=b}while(true){let ch=false;for(let c of rev?clauses.slice().reverse():clauses){let free=[],sat=false;for(let l of c){tick("cnf");let v=Math.abs(l);if(a[v]<0)free.push(l);else if(a[v]===Number(l>0)){sat=true;break}}if(sat)continue;if(!free.length)return null;if(free.length===1){let l=free[0];a[Math.abs(l)]=Number(l>0);ch=true}}if(!ch)return a}}
 let degree=range(N+1).map(v=>clauses.filter(c=>c.some(l=>Math.abs(l)===v)).length),order=range(N).map(v=>v+1).sort((a,b)=>degree[b]-degree[a]||a-b),nodes=0;
 function dfs(p){nodes++;let a=unit(p);if(!a)return{status:"UNSAT",tree:null};let v=order.find(v=>a[v]<0);if(v===undefined)return{status:"SAT",a};let l=dfs([...p,[v,0]]);if(l.status!=="UNSAT")return l;let r=dfs([...p,[v,1]]);if(r.status!=="UNSAT")return r;return{status:"UNSAT",tree:[v,l.tree,r.tree]}}
 let cnf=dfs([]),checked=0;function verify(p,t){checked++;let a=unit(p,true);if(!a)return;if(!t)throw Error("cnf open leaf");for(let b=0;b<2;b++)if(a[t[0]]<0||a[t[0]]===b)verify([...p,[t[0],b]],t[1+b])}if(cnf.status==="UNSAT")verify([],cnf.tree);
 return{source,demand,cnf:{...cnf,nodes,checked},ct,total,cap}
}
if(typeof module!=="undefined")module.exports={sccReplay};
