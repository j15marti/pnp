function growing(){
const out=[];
for(let n of [4,16,64,256,1024]){
 // h0..h(n-1) Horn variables, q,r binary core. h0 forced true; implications h_i -> h_(i+1) for first n/2.
 // threshold sum h <= n/2. Coupling (~h0 or q or r), then binary clauses.
 let L=Array.from({length:n},(_,i)=>[2*i,1]),B=n/2,rows=[{L,B},{L:[[1,1]],B:0}];
 for(let i=0;i<n/2-1;i++)rows.push({L:[[2*i,1],[2*(i+1)+1,1]],B:1});
 rows.push({L:[[0,1],[2*n+1,1],[2*n+3,1]],B:2});
 // q,r both forced-half via three pairwise types, SAT for q=1,r=0, or q=0,r=1.
 let binary=[[[2*n+1,1],[2*n+3,1]],[[2*n,1],[2*n+2,1]]];
 rows.push(...binary.map(L=>({L,B:1})));
 let res=[];
 for(let bad of [false,true]){
 let R=bad?[...rows,{L:[[2*n+1,1],[2*n+2,1]],B:1},{L:[[2*n,1],[2*n+3,1]],B:1}]:rows;
 let a=Array.from({length:2*(n+2)},(_,i)=>i<2*n?(i%2?2:0):1),x=Array(n+2).fill(0),scans=0,forces=0,checks=0;
 // independently validate supplied q-Horn weights for these forms: every min cover cardinality B+1, uniform w;
 // largest possible alpha sum is sum of largest B+1 weights.
 for(let r of R){let z=r.L.map(([l])=>a[l]).sort((x,y)=>y-x).slice(0,r.B+1).reduce((s,v)=>s+v,0);if(z>2)throw Error("weight certificate");}
 let pure=R.map(r=>({L:r.L.filter(([l])=>a[l]!==1),B:r.B}));
 let contradiction=false;for(;;){let change=false;for(let r of pure){scans+=r.L.length;let C=r.L.filter(([l])=>x[l>>1]!== (l&1)),s=C.length;if(s<=r.B)continue;while(C.length>r.B+1)C.pop();let p=C.filter(([l])=>a[l]===2);if(p.length>1)throw Error("Horn");if(!p.length){contradiction=true;break;}x[p[0][0]>>1]=p[0][0]&1;change=true;forces++;}if(contradiction||!change)break;}
 let sat=false;
 if(!contradiction)for(let q=0;q<4;q++){x[n]=q&1;x[n+1]=q>>1;let ok=true;for(let r of R){checks+=r.L.length;if(r.L.reduce((s,[l])=>s+Number(x[l>>1]!== (l&1)),0)>r.B){ok=false;break;}}if(ok){sat=true;break;}}
 if(sat===bad)throw Error("pair decision");
 res.push({bad,sat,scans,forces,checks,rows:R.length});
 }
 out.push({n,totalVariables:n+2,results:res});
}
return out;}
console.log(JSON.stringify(growing(),null,2));
