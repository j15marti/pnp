
function independentSemijoin(F,h){
 let A=F.map(f=>({v:f.v.slice(),a:f.a.slice()})),rounds=0,W={pairs:0,keys:0,removed:0};for(;;){let changed=false;rounds++;for(let i=A.length-1;i>=0;i--)for(let j=i-1;j>=0;j--){let f=A[i],g=A[j],v=f.v.filter(x=>g.v.includes(x));W.pairs++;if(!v.length)continue;let key=(w,t)=>{W.keys+=v.length;return v.map(x=>w>>t.v.indexOf(x)&1).join("")},u=new Set(f.a.map(w=>key(w,f))),z=new Set(g.a.map(w=>key(w,g))),a=f.a.filter(w=>z.has(key(w,f))),b=g.a.filter(w=>u.has(key(w,g)));if(!a.length||!b.length)return {A:null,W,rounds};if(a.length!==f.a.length||b.length!==g.a.length){W.removed+=f.a.length+g.a.length-a.length-b.length;f.a=a;g.a=b;changed=true}}
 if(!changed)return {A,W,rounds}}
}
function verifyAffine(X,expected){
 let h=X.vars.length,F=fused(X.chart,[]),S=independentSemijoin(F,h);if(!S.A)throw Error("earlier contradiction");let R=S.A,root=expected.affine;let W={equationWordChecks:0,rowXors:0,candidates:0,factorVisits:0};let rows=root.rows.map(([x,b])=>{let k=BigInt("0x"+x),v=Array.from({length:h},(_,j)=>Number(k>>BigInt(j)&1n)),support=v.map((b,j)=>b?j:-1).filter(j=>j>=0);if(!support.length)throw Error("zero");
 // Check every proposed affine equation against at least one exact surviving source factor; do not trust producer hull.
 let proof=R.find(f=>support.every(j=>f.v.includes(j))&&f.a.every(w=>{W.equationWordChecks++;return support.reduce((a,j)=>a^(w>>f.v.indexOf(j)&1),0)===b}));if(!proof)throw Error("not entailed by a factor");return [...v,b]});
 let a=rows.map(v=>v.slice()),rank=0,pivots=[];for(let j=0;j<h;j++){let k=a.findIndex((v,i)=>i>=rank&&v[j]);if(k<0)continue;[a[k],a[rank]]=[a[rank],a[k]];for(let i=0;i<a.length;i++)if(i!==rank&&a[i][j]){for(let c=0;c<=h;c++){a[i][c]^=a[rank][c];W.rowXors++}}pivots.push(j);rank++}
 if(a.some(v=>!v.slice(0,h).some(Boolean)&&v[h]))return {status:"UNSAT-GE",rank,W,S};
 let free=Array.from({length:h},(_,i)=>i).filter(i=>!pivots.includes(i));if(free.length>20)throw Error("cap");
 let failures=[],z=Array(h).fill(0);for(let k=0;k<2**free.length;k++){W.candidates++;free.forEach((v,j)=>z[v]=k>>j&1);pivots.forEach((v,i)=>{let b=a[i][h];for(let u of free)b^=a[i][u]&z[u];z[v]=b});if(!rows.every(r=>r.slice(0,h).reduce((s,b,i)=>s^(b&z[i]),0)===r[h]))throw Error("lift");let fail=F.findIndex(f=>{W.factorVisits++;return !f.a.includes(f.v.reduce((s,v,j)=>s|(z[v]<<j),0))});if(fail<0)throw Error("SAT");failures.push(fail)}
 return {status:"UNSAT",rank,free,pivots,W,semijoin:{rounds:S.rounds,W:S.W,words:R.reduce((s,f)=>s+f.a.length,0),hash:sha(J(R))},equations:root.rows,rref:a.slice(0,rank),failures}
}
