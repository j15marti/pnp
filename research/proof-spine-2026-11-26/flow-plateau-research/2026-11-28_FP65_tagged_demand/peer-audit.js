function audit(z,p,sha){
 if(z.instance_id!==p.instance_id||z.original_N_bits!==p.original_N_bits||p.guard_id!=="EMPTY"||p.residual_id!=="ROOT"||z.gauge!==p.gauge_root||z.peerRegionHash!==p.regional_support_sha256)throw Error("peer adapter mismatch");
 const cmp=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length},bit=(w,i)=>(w>>i)&1,range=n=>Array.from({length:n},(_,i)=>i),ct={prime:0,table:0,rup:0,rank:0,closure:0,seed:0,seedVerify:0};const cap=6000000;let total=0;function tick(k,n=1){if(total+n>cap)throw Error("audit cap");total+=n;ct[k]+=n}
 const dict=new Map();let unsafe=[],feasibleCollisions=0;
 for(let f of z.regional){let M=new Map();for(let s of f.signatures){if(s.e!==0)continue;let k=s.d.join(",");if(M.has(k)&&M.get(k).tag!==s.tag){feasibleCollisions++;if(unsafe.length<2)unsafe.push({region:f.id,owners:f.owners,B:f.B,external:f.external,d:s.d,words:[M.get(k).w,s.w],tags:[M.get(k).tag,s.tag]})}else if(!M.has(k))M.set(k,s)}
 let local=[];for(let k=0;k<=f.B.length;k++){for(let m=0;m<2**f.B.length;m++){let idx=range(f.B.length).filter(i=>bit(m,i));if(idx.length!==k)continue;let vals=new Set(f.A.map(w=>{tick("prime");return idx.reduce((a,i,j)=>a|(bit(w,i)<<j),0)}));for(let b=0;b<2**k;b++){tick("prime");if(vals.has(b))continue;let q=idx.map((i,j)=>(f.B[i]+1)*(bit(b,j)?-1:1));if(local.some(p=>p.every(l=>q.includes(l))))continue;local.push(q);dict.set(q.join(","),q)}}}
 for(let w=0;w<f.C.length;w++){let good=true;for(let q of local){tick("table");if(!q.some(l=>bit(w,f.B.indexOf(Math.abs(l)-1))===Number(l>0))){good=false;break}}if(good!==f.A.includes(w))throw Error("CNF table equivalence")}
 }
 const clauses=[...dict.values()].sort((a,b)=>a.length-b.length||cmp(a,b)),hash=sha(JSON.stringify(clauses)+"\n");if(hash!==p.projected_cnf_sha256)throw Error("CNF SHA mismatch "+hash);
 const C=[...clauses,[-(z.gauge+1)]];
 function up(db,pins){let h=new Map();function set(l){let v=Math.abs(l),b=l>0;if(h.has(v))return h.get(v)===b;h.set(v,b);return true}for(let l of pins)if(!set(l))return true;while(true){let n=h.size;for(let q of db.slice().reverse()){let open=[],sat=false;for(let l of q){tick("rup");if(!h.has(Math.abs(l)))open.push(l);else if(h.get(Math.abs(l))===(l>0)){sat=true;break}}if(sat)continue;if(!open.length)return true;if(open.length===1&&!set(open[0]))return true}if(n===h.size)return false}}
 let verified=0;for(let q of p.proof){if(!up(C,q.map(l=>-l)))throw Error("peer RUP failure "+verified);C.push(q);verified++}if(p.proof.at(-1).length)throw Error("not terminal");
 // Parent-removal control: first peer clause must not be admitted unless it RUP checks.
 // Test an exact source-only tree with and without the first independently replayed nonempty clause.
 const V=z.V,n=V.length,at=new Map(V.map((v,i)=>[v,i]));let F=z.regional.map(f=>{let v=f.B.filter(v=>v!==z.gauge),a=[];for(let w=0;w<2**v.length;w++){let b=f.B.reduce((s,x,i)=>s|((x===z.gauge?0:bit(w,v.indexOf(x)))<<i),0);if(f.C[b]===0)a.push(w)}return {v:v.map(x=>at.get(x)),a}});
 function toRelation(q){if(q.includes(-(z.gauge+1)))return null;let lits=q.filter(l=>Math.abs(l)-1!==z.gauge),v=[...new Set(lits.map(l=>at.get(Math.abs(l)-1)))];if(v.some(x=>x===undefined))throw Error("unknown root");return {v,a:range(2**v.length).filter(w=>lits.some(l=>bit(w,v.indexOf(at.get(Math.abs(l)-1)))===Number(l>0)))}}
 let seed=toRelation(p.proof[0]),degree=range(n).map(i=>F.reduce((s,f)=>s+Number(f.v.includes(i)),0)),ord=range(n).sort((a,b)=>degree[b]-degree[a]||V[a]-V[b]);
 function close(fs,pins,rev,kind){let d=Array(n).fill(3);for(let [v,b] of pins)d[v]&=1<<b;let change=true;while(change){change=false;for(let f of rev?fs.slice().reverse():fs){let m=f.v.map(()=>0),n=0;for(let w of f.a){tick(kind);if(f.v.every((v,i)=>d[v]&(1<<bit(w,i)))){n++;f.v.forEach((v,i)=>m[i]|=1<<bit(w,i))}}if(!n)return null;for(let i=0;i<f.v.length;i++){let v=f.v[i],x=d[v]&m[i];if(!x)return null;if(x!==d[v]){d[v]=x;change=true}}}}return d}
 function solve(fs){let st=total,nodes=0;function rec(p){nodes++;if(total-st>800000)throw Error("seed arm cap");let d=close(fs,p,false,"seed");if(!d)return null;let v=ord.find(v=>d[v]===3);if(v===undefined)throw Error("unexpected SAT");return [v,rec([...p,[v,0]]),rec([...p,[v,1]])]}let t=rec([]),cost=total-st;function check(p,t){let d=close(fs,p,true,"seedVerify");if(!d)return;if(!t)throw Error("open seeded leaf");for(let b=0;b<2;b++)if(d[t[0]]&(1<<b))check([...p,[t[0],b]],t[1+b])}check([],t);return {nodes,cost,verify:total-st-cost,tree:t}}
 let base=solve(F),seeded=solve(seed?[...F,seed]:F);
 // Actual cross-scope activation: use learned binary graph reachability under exact source guard.
 // SCC aliases and one-sided paths are checked using the full factor constraints with admitted parents.
 function activate(learn){let fs=[...F,...learn],M=range(2*n).map(i=>1n<<BigInt(i));
 for(let f of learn)if(f.v.length===2&&f.a.length===3){let w=range(4).find(w=>!f.a.includes(w));let a=2*f.v[0]+bit(w,0),b=2*f.v[1]+bit(w,1);M[a]|=1n<<BigInt(b^1);M[b]|=1n<<BigInt(a^1)}
 for(let k=0;k<2*n;k++)for(let j=0;j<2*n;j++){tick("rank");if(M[j]&(1n<<BigInt(k)))M[j]|=M[k]}
 const reach=(a,b)=>!!(M[a]&(1n<<BigInt(b))),eq=[],basis=new Map(),rhsBad=false;
 function insert(x,b,e){while(x){tick("rank");let p=x&-x;if(!basis.has(p)){basis.set(p,[x,b]);eq.push(e);return}let q=basis.get(p);x^=q[0];b^=q[1]}if(b)throw Error("inconsistent affine snapshot")}
 let bad=false;for(let i=0;i<n;i++)if(reach(2*i,2*i+1)&&reach(2*i+1,2*i)){bad=true;break}
 if(!bad){for(let i=0;i<n;i++){for(let b of [0,1])if(reach(2*i+(b^1),2*i+b)){if(close(fs,[[i,b^1]],true,"closure"))throw Error("unit not replayed");insert(1n<<BigInt(i),b,[V[i],null,b])}
 for(let j=i+1;j<n;j++)for(let b of [0,1])if(reach(2*i,2*j+b)&&reach(2*j+b,2*i)){for(let k of [0,1])if(close(fs,[[i,k],[j,k^b^1]],true,"closure"))throw Error("alias not replayed");insert((1n<<BigInt(i))|(1n<<BigInt(j)),b,[V[i],V[j],b])}}}
 return {rank:basis.size,bad,eq}}
 let activation=activate(z.demand.learn);
 return {instance_id:z.instance_id,original_N_bits:z.original_N_bits,peerRegionHash:z.peerRegionHash,projectedCnfHash:hash,verifiedRUP:verified,primeClauses:clauses.length,feasibleCollisions,unsafe,seed:p.proof[0],base,seeded,activation,ct,total,cap}
}
if(typeof module!=="undefined")module.exports={audit};
