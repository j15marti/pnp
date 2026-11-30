function paired(){
 let next=1,F=[];const fresh=()=>++next;
 const add=(l0,l1,l2)=>{let a=fresh(),b=fresh(),c=fresh();F.push([l0,-a,b],[l1,-b,c],[l2,a,-c],[a,b,c],[-a,-b,-c])};
 for(const x of [1,-1]){let y=fresh();add(x,y,y);add(x,-y,-y)}
 const G=F.map(c=>c.slice()),a=G.findIndex(c=>c.includes(1)),b=G.findIndex(c=>c.includes(-1));G[a][G[a].indexOf(1)]=-1;G[b][G[b].indexOf(-1)]=1;
 let out=[];
 for(const [label,f] of [["UNSAT",F],["SAT",G]]){
 const patterns=new Map();let source=Array(21).fill(0),literalChecks=0;
 for(let x=0;x<32768;x++){let c=[0,0,0,0];for(const row of f){let j=0;for(const l of row){literalChecks++;j+=+(((x>>>(Math.abs(l)-1))&1)===+(l>0))}c[j]++}if(c[1]+2*c[2]+3*c[3]!==30)throw Error("conservation");source[c[0]]++;let key=c.join(",");patterns.set(key,(patterns.get(key)||0)+1)}
 let target=Array(21).fill(0n),mul=0;
 for(const [key,multiplicity] of patterns){let c=key.split(",").map(Number),p=[BigInt(multiplicity)];for(let j=0;j<4;j++)for(let k=0;k<c[j];k++){let q=Array(p.length+1).fill(0n);p.forEach((v,i)=>{q[i]+=v*BigInt(2*j);q[i+1]+=v*BigInt(8-2*j);mul+=2});p=q}p.forEach((v,i)=>target[i]+=v)}
 const min=source.findIndex(v=>v>0),tmin=target.findIndex(v=>v>0n);if(min!==tmin||min!==(label==="SAT"?0:1)||target.slice(min).some(v=>v<2n**20n)||target.reduce((x,y)=>x+y,0n)!==2n**75n)throw Error("pair");
 out.push({label,sourceVariables:15,sourceClauses:20,targetVariables:75,targetClauses:100,sourceHistogram:source,targetHistogram:target.map(String),patterns:patterns.size,min,literalChecks,mul});
 }
 return out;
}
console.log(JSON.stringify(paired(),null,2));
