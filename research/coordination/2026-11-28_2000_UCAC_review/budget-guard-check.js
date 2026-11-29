// node budget-guard-check.js benchmarks.json defect-packing.json
const fs=require('node:fs');
const checker=function checker(deps){
 const X=JSON.parse(deps.corpus).instances.find(x=>x.id==="RANDOM-3CNF-40");
 const C=X.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 const G=JSON.parse(deps.packing).packing.cert;let owned=new Set();
 for(let ids of G){let a=0n,b=0;for(let id of ids){if(owned.has(id))throw Error("duplicate");owned.add(id);for(let l of C[id-1]){a^=1n<<BigInt(Math.abs(l)-1);b^=Number(l<0)}b^=1}if(a||b!==1)throw Error("parity")}
 const blocks=G.concat(C.map((_,i)=>i+1).filter(i=>!owned.has(i)).map(i=>[i]));
 const tables=[];let enumerated=0,literals=0;
 for(let ids of blocks){const V=[...new Set(ids.flatMap(i=>C[i-1].map(Math.abs)))].sort((a,b)=>a-b),M=V.reduce((a,v)=>a|(1n<<BigInt(v-1)),0n),rows=[];
  for(let z=0;z<2**V.length;z++){enumerated++;const x=V.reduce((a,v,i)=>a|(BigInt((z>>i)&1)<<BigInt(v-1)),0n);let cost=0,ok=true;for(let i of ids){let k=0;for(let l of C[i-1]){literals++;k+=Number((x>>BigInt(Math.abs(l)-1))&1n)^Number(l<0)}if(k===0){ok=false;break}cost+=1-k%2}if(ok)rows.push({x,cost})}
  tables.push({ids,M,rows});
 }
 function check(B,pins,cap=40000000){let R=tables.map(t=>t.rows.filter(r=>pins.every(([v,b])=>!(t.M&(1n<<BigInt(v-1)))||Number((r.x>>BigInt(v-1))&1n)===b))),vis=0,rounds=0,deleted=0;
  while(true){rounds++;if(R.some(t=>!t.length))return {pins,B,ok:true,vis,rounds,deleted};let m=R.map(t=>t.reduce((a,r)=>Math.min(a,r.cost),Infinity)),sum=m.reduce((a,b)=>a+b,0);if(sum>B)return {pins,B,ok:true,vis,rounds,deleted};
   let change=0;
   for(let i=R.length-1;i>=0;i--){let bounds=R[i].map(r=>r.cost+sum-m[i]);for(let j=R.length-1;j>=0;j--){if(i===j)continue;let mask=tables[i].M&tables[j].M;if(!mask)continue;
     let support=new Map();for(let r of R[j]){if(++vis>cap)return {pins,B,ok:false,cap:true,vis,rounds,deleted};let p=r.x&mask;support.set(p,Math.min(support.get(p)??Infinity,r.cost));}
     for(let k=0;k<bounds.length;k++){if(++vis>cap)return {pins,B,ok:false,cap:true,vis,rounds,deleted};if(bounds[k]<=B)bounds[k]+=(support.get(R[i][k].x&mask)??Infinity)-m[j]}
    }
    let keep=R[i].filter((r,k)=>bounds[k]<=B);change+=R[i].length-keep.length;R[i]=keep;if(!keep.length)return {pins,B,ok:true,vis,rounds,deleted:deleted+change,empty:tables[i].ids};
   }
   deleted+=change;if(!change)return {pins,B,ok:false,vis,rounds,deleted};
  }
 }
 // Reverse asynchronous deletion is sound because the old minimum is a lower bound on all current minima.
 const cases=[[[32,0]],[[32,1],[6,0]],[[32,1],[6,1],[9,0]],[[32,1],[6,1],[9,1]]];
 const verified=cases.map(p=>check(33,p));return {enumerated,literals,rows:tables.reduce((a,t)=>a+t.rows.length,0),verified,allVerified:verified.every(q=>q.ok)};
};
console.log(JSON.stringify(checker({corpus:fs.readFileSync(process.argv[2],'utf8'),packing:fs.readFileSync(process.argv[3],'utf8')}),null,2));
