// Usage: node occupancy.js /path/to/pinned/check.js
const fs=require('fs');const g=fs.readFileSync(process.argv[2],'utf8');const run=new Function(g.split('const fs =')[0]+'return run;')();
function occupancyAudit(run){
let checks=0,literalVisits=0,rows=[],seed=117;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>31;};
run(o=>{let a=o.target.trim().split("\n"),n=+a[0].split(" ")[2],F=a.slice(1).map(s=>s.split(" ").slice(0,3).map(Number)),m=F.length;
let words=[["allFalse",Array(n+1).fill(0)],["allTrue",Array(n+1).fill(1)],["near",[0,...o.near].map(Number)]];
if(o.witness)words.push(["SAT",[0,...o.witness].map(Number)]);
for(let j=0;j<4;j++)words.push(["random"+j,Array.from({length:n+1},rand)]);
let res={id:o.id,n,m,samples:[]};
for(let [name,x] of words){let c=[0,0,0,0],com=[0,0,0,0],D=0,P=0;
for(let q of F){let signed=q.map(l=>(l>0?x[l]:1-x[-l])?Math.sign(l):0);let k=signed.reduce((a,s)=>a+s*s,0);literalVisits+=3;c[k]++;com[3-k]++;P+=k%2;D+=+(k===0||k===3);if((signed.reduce((a,s)=>a+s*s,0)%3)!==(k%3))throw Error("mod");}
if(c.reduce((a,v,i)=>a+i*v,0)!==2*n||8*c[0]!==4*D+m-2*P||c[0]+com[0]!==D||P%2||c[2]+2*c[3]!==m/2+c[0])throw Error("identity");
checks++;if(!name.startsWith("random"))res.samples.push({name,c,D,P,U:c[0]});
}
rows.push(res);
});
return {checks,literalVisits,rows};
}
console.log(JSON.stringify(occupancyAudit(run),null,2));
