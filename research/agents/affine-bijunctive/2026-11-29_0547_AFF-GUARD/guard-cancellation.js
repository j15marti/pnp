function chartFromCNF(inst){
 let lines=inst.dimacs.trimEnd().split("\n").slice(1),n=inst.nvars,F=[];
 for(let l of lines){let a=l.split(/\s+/).map(Number);a.pop();if(a.length===0){let v=++n;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a.at(-1));F.push(a)}else{let prev=++n;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++n;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a.at(-2),a.at(-1)])}}
 let forms=[],bit=i=>1n<<BigInt(i),f=bit(n+F.length+1);
 for(let i=0;i<F.length;i++){let [a,b,c]=F[i].map(x=>bit(Math.abs(x))^BigInt(x<0)),z=bit(n+i+1);forms.push([a^b,a^z],[(z^1n)^c,(z^1n)^f])}
 return {n:n+F.length+1,forms};
}

function cancel(n,forms,limit=100){
 let s={reductions:0,xors:0,scans:0,rounds:0,guards:0,products:0,quadraticRows:0,quadraticXors:0,intersectionRows:0},piv=x=>x.toString(2).length-1;
 function basis(rows=[]){let M=new Map(),order=[];function reduce(x){s.reductions++;for(let p of order)if((x>>BigInt(p))&1n){x^=M.get(p);s.xors++}return x}function insert(x){x=reduce(x);if(!x)return false;let p=piv(x);M.set(p,x);order.push(p);order.sort((a,b)=>b-a);return true}for(let x of rows)insert(x);return{M,reduce,insert}}
 function close(rows){let B=basis(rows);for(;;){s.rounds++;if(B.M.has(0))return B;let changed=false;for(let [a,b] of forms){s.scans++;a=B.reduce(a);b=B.reduce(b);if(a===1n||b===1n||a===(b^1n))continue;let e=a===0n?b^1n:b===0n||a===b?a^1n:null;if(e!==null){changed=B.insert(e)||changed;if(B.M.has(0))return B}}if(!changed)return B}}
 const indices=x=>{let v=[];while(x){let j=piv(x);v.push(j);x^=1n<<BigInt(j)}return v};
 function product(a,b){let out=0n;for(let i of indices(a))for(let j of indices(b)){s.products++;let k=i===0?j:j===0||i===j?i:n+1+Math.max(i,j)*(Math.max(i,j)-1)/2+Math.min(i,j)-1;out^=1n<<BigInt(k)}return out}
 let Q=new Map(),L=basis(),root=close([]),rankRoot=root.M.size;
 function addQ(q){s.quadraticRows++;while(q){let p=piv(q);if(p<=n){L.insert(q);return}if(!Q.has(p)){Q.set(p,q);return}q^=Q.get(p);s.quadraticXors++}}
 for(let [a,b] of forms)addQ(product(a^1n,b^1n));
 const baseRank=L.M.size;
 for(let x of root.M.values())addQ(x);
 let initial=[...root.M.values()],Aall=basis(initial),candidates=[...new Set(forms.flatMap(([a,b])=>[a&~1n,b&~1n,(a^b)&~1n]).filter(x=>x>1n))].sort((a,b)=>a<b?-1:a>b?1:0);
 function inter(A,B){let q=new Map(),rows=[];for(let x of A.M.values()){let y=B.reduce(x),w=x;while(y){let k=piv(y);if(!q.has(k)){q.set(k,[y,w]);break}let [z,t]=q.get(k);y^=z;w^=t}if(!y)rows.push(w)}return rows}
 let events=[];
 for(let g of candidates.slice(0,limit)){if(root.M.has(0)||L.M.has(0))break;g=root.reduce(g);if(g<=1n)continue;s.guards++;let R=[...root.M.values()],A=close([...R,g]),B=close([...R,g^1n]);let ar=A.M.has(0),br=B.M.has(0),rows=ar&&br?[1n]:ar?[...B.M.values()]:br?[...A.M.values()]:inter(A,B);for(let e of rows){Aall.insert(e);s.intersectionRows++}
 let before=L.M.size;for(let e of A.M.values())addQ(product(g^1n,e));for(let e of B.M.values())addQ(product(g,e));for(let e of rows)addQ(e);
 if(L.M.size>before)events.push({guard:g.toString(16),oldRank:before,newRank:L.M.size,armRanks:[A.M.size,B.M.size]});
 }
 // Aall intersection only on root snapshot. L includes all same rows and base quadratic cancellations.
 const out=[...L.M.values()];
 return {rootRank:rankRoot,baseQuadraticRank:baseRank,intersectionRank:Aall.M.size,cancelRank:L.M.size,extraBeyondIntersection:out.filter(e=>Aall.reduce(e)!==0n).length,quadraticRank:Q.size,candidates:candidates.length,events,rows:out.map(x=>x.toString(16)),stats:s};
}

function dpll(inst){let clauses=inst.dimacs.trimEnd().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,checks=0;
 function run(A){nodes++;for(;;){let changed=false;for(let c of clauses){let unset=[],sat=false;for(let l of c){checks++;let x=A[Math.abs(l)];if(x===undefined)unset.push(l);else if(x===Number(l>0)){sat=true;break}}if(sat)continue;if(!unset.length)return null;if(unset.length===1){let l=unset[0];A[Math.abs(l)]=Number(l>0);changed=true}}if(!changed)break}
 let best=null;for(let c of clauses){if(c.some(l=>A[Math.abs(l)]===Number(l>0)))continue;let u=c.filter(l=>A[Math.abs(l)]===undefined);if(!best||u.length<best.length)best=u}if(!best)return A;let v=Math.abs(best[0]);for(let b of [0,1]){let B=A.slice();B[v]=b;let r=run(B);if(r)return r}return null}
 let r=run([]);return {status:r?"SAT":"UNSAT",nodes,checks}}

function controls(){
 let seed=314159265,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},cases=400,valid=0,extra=0,sat=0,unsat=0,first=null,checks=0;
 const val=(p,x)=>{let y=p&x,v=0;while(y){v^=1;y&=y-1n}return v};
 for(let k=0;k<cases;k++){let n=6,m=3+rand()%13,forms=[];for(let j=0;j<m;j++)forms.push([BigInt(rand()>>>9&127),BigInt(rand()>>>9&127)]);let r=cancel(n,forms,100),sol=0;for(let a=0;a<2**n;a++){let x=BigInt(2*a+1);if(forms.every(([p,q])=>val(p,x)||val(q,x))){sol++;for(let e of r.rows){checks++;if(val(BigInt("0x"+e),x))throw Error("unsound learned affine row")}}}if(sol)sat++;else unsat++;if(r.cancelRank>r.intersectionRank&&sol){extra++;if(!first)first={forms:forms.map(f=>f.map(x=>x.toString(16))),solutions:sol,...r}}valid++}
 return {cases,valid,sat,unsat,checks,extraOnSAT:extra,first};
}
const fs=require("node:fs"),corpus=JSON.parse(fs.readFileSync(process.argv[2]));for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let i=corpus.instances.find(x=>x.id===id),C=chartFromCNF(i);console.log(JSON.stringify({id,n:C.n,factors:C.forms.length,...cancel(C.n,C.forms,100),cnf:dpll(i)}))}console.log(JSON.stringify(controls()));
