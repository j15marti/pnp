const audit = function audit(){
 let seed=20261201;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 // row encoded with rhs in bit 0, variable j in bit j+1
 function normal(rows,n){let a=rows.slice(),r=0;for(let k=n;k>=1;k--){let i=a.findIndex((v,i)=>i>=r&&((v>>k)&1));if(i<0)continue;[a[i],a[r]]=[a[r],a[i]];for(let j=0;j<a.length;j++)if(j!==r&&((a[j]>>k)&1))a[j]^=a[r];r++}return a.includes(1)?null:a.slice(0,r)}
 const holds=(a,x)=>a!==null&&a.every(r=>parity((r>>1)&x)===(r&1));
 const payoff=(as,x)=>as.some(a=>holds(a,x));
 function eliminate(as,n,univ){let full=[],single=[];for(const a of as){if(a===null)continue;let p=a.find(r=>(r>>n)&1);if(p===undefined)full.push(a);else single.push([a.filter(r=>r!==p),p^(1<<n)])}
 if(!univ)return [...full,...single.map(s=>s[0])];let out=full.slice();for(let i=0;i<single.length;i++)for(let j=i+1;j<single.length;j++){let a=normal([...single[i][0],...single[j][0],single[i][1]^single[j][1]^1],n-1);if(a!==null)out.push(a)}return out}
 let games=0,checks=0,steps=0,maxSmall=0;
 function compare(as,n,q){let k=as.length;let cur=as;for(let i=n;i>0;i--){let next=eliminate(cur,i,q[i-1]);if(k<=3&&next.length>k)throw Error("width");if(k<=3)maxSmall=Math.max(maxSmall,next.length);for(let x=0;x<1<<(i-1);x++){let a=payoff(cur,x),b=payoff(cur,x|(1<<(i-1)));if(payoff(next,x)!==(q[i-1]?a&&b:a||b))throw Error("residual");checks++}steps++;cur=next}games++}
 // all distinct affine relations on F2^2; each via subset of all nontrivial equations
 let uniq=new Map();for(let s=0;s<64;s++){let a=normal(Array.from({length:6},(_,i)=>i+2).filter((_,i)=>(s>>i)&1),2);let key=Array.from({length:4},(_,x)=>+holds(a,x)).join("");uniq.set(key,a)}
 let spaces=[...uniq.values()];for(let a of spaces)for(let b of spaces)for(let c of spaces)for(let p=0;p<4;p++)compare([a,b,c],2,[p&1,p>>1]);
 for(let t=0;t<3000;t++){let n=1+rnd(8),k=1+rnd(5),as=[];for(let j=0;j<k;j++)as.push(normal(Array.from({length:rnd(n+2)},()=>rnd(1<<(n+1))),n));let q=Array.from({length:n},()=>rnd(2));compare(as,n,q)}
 // K4 witness: each edge has a label bit and 3 private bits. Projected affine hull of incident edge cosets.
 let edges=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push([i,j]);let C=edges.map((_,e)=>Array.from({length:8},(_,v)=>(1+2*v)<<(4*e)));
 function affineHull(points){let a=points[0],S=new Set([0]);for(let p of points){let d=p^a;if(!S.has(d))for(let v of [...S])S.add(v^d)}return new Set([...S].map(v=>v^a))}
 let sec0=new Set(),sec1=new Set(),pairChecks=0;let P=[];for(let i=0;i<4;i++){let ids=edges.map((e,k)=>e.includes(i)?k:-1).filter(e=>e>=0);let p=affineHull(ids.flatMap(e=>C[e]));P.push(p);for(let x of p){let z=0;for(let e of ids)if(edges[e][1]===i)z^=(x>>(4*e))&1;(z?sec1:sec0).add(x)}}
 for(let e=0;e<edges.length;e++){let [i,j]=edges[e],int=[...P[i]].filter(x=>P[j].has(x));if(int.length!==8||int.some(x=>!C[e].includes(x)))throw Error("edge intersection");pairChecks++}
 let result=[...sec0].filter(x=>sec1.has(x)),R=new Set(C.flat());if(result.length!==R.size||result.some(x=>!R.has(x)))throw Error("K4 projection");
 let label=new Map(C.flatMap((c,i)=>c.map(x=>[x,i]))),mixedPlanes=0,planeChecks=0;let pts=[...R];for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(let k=j+1;k<pts.length;k++){let d=pts[i]^pts[j]^pts[k];if(R.has(d)&&new Set([label.get(pts[i]),label.get(pts[j]),label.get(pts[k]),label.get(d)]).size>1)mixedPlanes++;planeChecks++}if(mixedPlanes)throw Error("mixed affine plane");
 // Native source-exact discovery on small controls; symbolic constraints represented as affine equations.
 const ct12=[[0,6,11],[0,1,7],[1,2,8],[2,3,9],[3,4,10],[5,9,11],[0,6,7],[1,5,7],[2,4,8],[3,9,10],[4,8,10],[5,6,11]];
 const g9=[[0,1,3],[1,3,4],[2,6,8],[0,3,5],[0,1,4],[4,5,7],[2,6,7],[6,7,8],[2,5,8]];
 let native=[];
 for(let [name,clauses] of [["CTCC12",ct12],["KCR09-G9",g9],...([4,6,8].map(n=>["P"+n,Array.from({length:n},(_,i)=>[(i+n-1)%n,i,(i+1)%n])]))]){
 let n=clauses.length;let chart=normal(clauses.map(c=>c.reduce((r,v)=>r^(1<<(v+1)),1)),n);
 let localTests=0,candidates=0;
 // Independent finite enumerator for local projections. This is NOT the low-space/asymptotic implementation.
 function inspect(A){if(A===null)return {terminal:true,space:null};let xs=Array.from({length:1<<n},(_,x)=>x).filter(x=>holds(A,x));let rows=A.slice(),ok=true;for(let c of clauses){let words=[...new Set(xs.map(x=>c.reduce((v,j,k)=>v|(((x>>j)&1)<<k),0)))].filter(w=>[1,2,4].includes(w));localTests++;if(!words.length)return {terminal:true,space:null};let h=affineHull(words);if(h.size!==words.length){ok=false;continue}for(let l=1;l<8;l++){let b=parity(l&words[0]);if(words.every(w=>parity(l&w)===b))rows.push(c.reduce((r,j,k)=>r^(((l>>k)&1)<<(j+1)),b))}}
 return ok?{terminal:true,space:normal(rows,n)}:{terminal:false}}
 function search(A,b){let s=inspect(A);if(s.terminal)return {spaces:s.space===null?[]:[s.space],tree:"leaf"};if(b===1)return null;let masks=[...new Set(clauses.flatMap(c=>Array.from({length:7},(_,i)=>c.reduce((r,j,k)=>r^((((i+1)>>k)&1)<<(j+1)),0))))];for(let g of masks){let a0=normal([...A,g],n),a1=normal([...A,g|1],n);if(a0===null||a1===null)continue;candidates++;for(let l=1;l<b;l++){let u=search(a0,l);if(!u)continue;let v=search(a1,b-l);if(v)return {spaces:[...u.spaces,...v.spaces],tree:[g>>1,u.tree,v.tree]}}}return null}
 let s=search(chart,3),sat=0;for(let x=0;x<1<<n;x++){let f=clauses.every(c=>c.reduce((r,j)=>r+((x>>j)&1),0)===1);sat+=+f;if(s&&payoff(s.spaces,x)!==f)throw Error("native relation");}
 let qchecks=0;if(s)for(let j=0;j<24;j++){let q=Array.from({length:n},()=>rnd(2));compare(s.spaces,n,q);qchecks++}
 native.push({name,n,sat,success:!!s,spaces:s?.spaces.length??null,tree:s?.tree??null,localTests,candidates,qchecks})
 }
 return {seed:20261201,affineSpacesF2_2:spaces.length,games,checks,steps,maxSmall,sharp:{edges:edges.length,intersectionChecks:pairChecks,outputPoints:R.size,planeChecks,mixedPlanes},native}
};
console.log(JSON.stringify(audit(), null, 2));
