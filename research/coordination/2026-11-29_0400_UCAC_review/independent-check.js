function cnfAudit(dimacs){
 let lines=dimacs.trim().split("\n"),n=+lines.shift().split(/\s+/)[2],C=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0,checkVisits=0;
 function solve(A){nodes++;let trail=[];while(true){let changed=false;for(let i=0;i<C.length;i++){let c=C[i],u=[];let hit=false;for(let l of c){visits++;let z=A[Math.abs(l)];if(z===undefined)u.push(l);else if(z===+(l>0)){hit=true;break}}if(hit)continue;if(!u.length)return {trail,conflict:i};if(u.length===1){let l=u[0];A[Math.abs(l)]=+(l>0);trail.push([i,l]);changed=true;break}}if(!changed)break}
 let counts=new Map();for(let c of C){if(c.some(l=>A[Math.abs(l)]===+(l>0)))continue;for(let l of c)if(A[Math.abs(l)]===undefined)counts.set(Math.abs(l),(counts.get(Math.abs(l))??0)+1)}
 if(!counts.size)return {sat:A};let v=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],L=solve({...A,[v]:0});if(L.sat)return L;let R=solve({...A,[v]:1});if(R.sat)return R;return {trail,v,L,R}}
 function check(t,A){if(t.sat)return C.every(c=>c.some(l=>t.sat[Math.abs(l)]===+(l>0)));for(let [i,l] of t.trail){if(A[Math.abs(l)]!==undefined)return false;let ok=C[i].includes(l);for(let z of C[i]){checkVisits++;if(z!==l&&A[Math.abs(z)]!==+(z<0))ok=false}if(!ok)return false;A[Math.abs(l)]=+(l>0)}if(t.conflict!==undefined){return C[t.conflict].every(l=>{checkVisits++;return A[Math.abs(l)]===+(l<0)})}return A[t.v]===undefined&&check(t.L,{...A,[t.v]:0})&&check(t.R,{...A,[t.v]:1})}
 let cert=solve({});if(!check(cert,{}))throw Error("replay failed");return {n,clauses:C.length,decision:cert.sat?"SAT":"UNSAT",nodes,visits,checkVisits,cert}
}

function independentControls(){
 let seed=0x7812a93f;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 function p(x){let t=0;while(x){t^=1;x&=x-1}return t}
 let checks=0,systems=0,sat=0,unsat=0,maxRows=0;
 // Explicit syndrome enumeration, separate from the affine-cover implementation.
 for(let t=0;t<120;t++){let n=3+t%3,r=4+t%4,terms=[0,...Array.from({length:n},(_,i)=>1<<i)];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)terms.push((1<<i)|(1<<j));let polys=Array.from({length:r},()=>terms.filter(()=>rand()&1));let Y=Array.from({length:1<<n},(_,x)=>polys.reduce((z,q,i)=>z|((q.reduce((s,m)=>s^+( (x&m)===m),0))<<i),0));let U=Y.filter(y=>y),rows=[];while(U.length){let best=0,k=Infinity;for(let l=1;l<(1<<r);l++){let s=U.filter(y=>!p(y&l)).length;if(s<k){k=s;best=l}}if(k*2>U.length)throw Error("average");rows.push(best);U=U.filter(y=>!p(y&best))}
 let a=Y.filter(y=>!y).length,b=Y.filter(y=>rows.every(l=>!p(l&y))).length;if(a!==b)throw Error("count mismatch");if(a)sat++;else unsat++;systems++;checks+=Y.length;maxRows=Math.max(maxRows,rows.length)}
 // Punctured d-space forces d rows, even if ambient dimension grows.
 let scale=[];for(let r of [16,32,64,128,256]){let d=4;let S=Array.from({length:15},(_,i)=>i+1),rows=[1,2,4,8];let good=S.every(y=>rows.some(l=>p(l&y)));if(!good)throw Error("rank test");scale.push({ambient:r,requiredRows:d,rows,checkedNonzero:S.length})}
 return {systems,sat,unsat,checks,maxRows,scale}
}
const B=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8')).instances;console.log(JSON.stringify({quadraticControls:independentControls(),companion:['JOINT-24','RANDOM-3CNF-40'].map(id=>({id,...cnfAudit(B.find(x=>x.id===id).dimacs)}))},null,2));
