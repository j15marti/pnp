function oddCost(cost){let t=[0,Infinity];for(const [a,b] of cost)t=[Math.min(t[0]+a,t[1]+b),Math.min(t[1]+a,t[0]+b)];return t[1]}
function verify(C,pack){
 const used=new Set(),groups=[];let cases=0,exhaustive=0,transitions=0,guardRefusals=0,local=0;
 // Verify the local bridge independently by enumerating six actual balance words per owner.
 const rows=[];for(let a=0;a<16;a++){const bits=Array.from({length:4},(_,i)=>(a>>i)&1);if(bits.reduce((s,x)=>s+x,0)===2)rows.push(bits)}
 let supported=0,wrong=0;for(const [a,b,z,w] of rows)for(const [nz,c,f,v] of rows){local++;if(nz!==1-z)continue;supported++;let k=(a^f)+(b^f)+(c^f);if(k===0||(w^v)!==(1^(k&1))||k+(w^f)+(v^f)!==3)wrong++}if(wrong)throw Error("local bridge");
 for(const g of pack){let rhs=0,coeff=new Set();for(const id of g){if(used.has(id)||!C[id-1])throw Error("disjoint");used.add(id);rhs^=1;for(const l of C[id-1]){rhs^=Number(l<0);let v=Math.abs(l);if(coeff.has(v))coeff.delete(v);else coeff.add(v)}}if(coeff.size||rhs!==1)throw Error("dependency");
 const m=g.length;for(let mode=0;mode<4;mode++){const cost=g.map((id,i)=>mode===0?[0,1]:mode===1?[0,Infinity]:mode===2?[i%3,(id%7)+1]:[i%2?Infinity:0,id%2?1:Infinity]);let dp=oddCost(cost);transitions+=4*m;let opt=Infinity;for(let x=0;x<2**m;x++){exhaustive++;let p=0,s=0;for(let i=0;i<m;i++){let b=(x>>i)&1;p^=b;s+=cost[i][b]}if(p)opt=Math.min(opt,s)}if(opt!==dp)throw Error("automaton");cases++;if(dp===Infinity)guardRefusals++}
 groups.push({originalClauseIds:g,physicalBOwnerIds:g.flatMap(id=>Array.from({length:4},(_,i)=>4*(id-1)+i)),physicalMismatchPortPairs:g.map(id=>[16*(id-1)+3,16*(id-1)+11]),rhs:1});
 }
 return {groups,covered:used.size,lower:groups.length,tests:{cases,exhaustive,transitions,guardRefusals,local,supported,wrong}};
}
const fs=require('node:fs');const [b,p]=process.argv.slice(2).map(x=>JSON.parse(fs.readFileSync(x,'utf8')));const C=b.instances.find(x=>x.id==='RANDOM-3CNF-40').dimacs.trim().split('\n').slice(1).map(s=>s.split(' ').map(Number).slice(0,-1));console.log(JSON.stringify(verify(C,p.packing.cert),null,2));
