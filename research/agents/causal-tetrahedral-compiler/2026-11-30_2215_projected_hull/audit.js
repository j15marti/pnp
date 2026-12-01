// Run with node audit.js. No third party dependencies.
function audit(){
 const R=[[0,6,11],[0,1,7],[1,2,8],[2,3,9],[3,4,10],[5,9,11],[0,6,7],[1,5,7],[2,4,8],[3,9,10],[4,8,10],[5,6,11]];
 const rot=[[12,13,18],[13,14,19],[14,15,20],[15,21,16],[16,22,20],[23,19,17],[12,18,23],[18,13,19],[20,22,14],[21,15,17],[22,16,21],[17,12,23],[0,6,11],[7,0,1],[1,2,8],[2,9,3],[3,10,4],[9,11,5],[6,0,7],[5,7,1],[4,8,2],[10,3,9],[8,4,10],[11,6,5]];
 const assert=(x)=>{if(!x)throw Error("audit failure")};
 const A=Array.from({length:24},()=>[]);R.forEach((r,j)=>r.forEach(i=>{A[i].push(j+12);A[j+12].push(i)}));assert(A.every((r,i)=>r.length===3&&[...r].sort((a,b)=>a-b).join()===[...rot[i]].sort((a,b)=>a-b).join()));
 const reach=new Set([0]);for(const i of reach)for(const j of A[i])reach.add(j);assert(reach.size===24);
 const used=new Set();let faces=0;for(let a=0;a<24;a++)for(let b of rot[a]){if(used.has(`${a},${b}`))continue;faces++;let i=a,j=b;do{const key=`${i},${j}`;assert(!used.has(key));used.add(key);let k=rot[j][(rot[j].indexOf(i)+1)%3];i=j;j=k}while(i!==a||j!==b)}assert(used.size===72&&24-36+faces===2);
 const bits=(i,n)=>Array.from({length:n},(_,j)=>(i>>j)&1);
 const sols=[];for(let i=0;i<4096;i++){const x=bits(i,12);if(R.every(r=>r.reduce((s,j)=>s+x[j],0)===1))sols.push(x)}
 const mask=sols.reduce((m,x)=>m|(1<<(x[0]+2*x[2]+4*x[3])),0);assert(sols.length===5&&mask===((1<<0)|(1<<2)|(1<<4)|(1<<3)|(1<<5)));
 function hull(m){const pts=Array.from({length:8},(_,i)=>i).filter(i=>m>>i&1);if(!pts.length)return 0;const normals=[];for(const p of [2,3])for(let a=0;a<p**3;a++){const v=[a%p,Math.floor(a/p)%p,Math.floor(a/p**2)%p];const f=i=>bits(i,3).reduce((s,b,j)=>s+b*v[j],0)%p;const c=f(pts[0]);if(pts.every(i=>f(i)===c))normals.push(i=>f(i)===c)}let out=0;for(let i=0;i<8;i++){const x=bits(i,3);let pair=true;for(let j=0;j<3;j++)for(let k=j;k<3;k++)if(!pts.some(t=>{const y=bits(t,3);return y[j]===x[j]&&y[k]===x[k]}))pair=false;if(pair&&normals.every(f=>f(i)))out|=1<<i}return out}
 const H=Array.from({length:256},(_,i)=>hull(i));assert(H.every((h,i)=>(h&i)===i));assert((H[mask]&2)!==0&&(mask&2)===0);
 let exact=0,complete=0,yes=0,no=0,decline=0;for(let i=0;i<256;i++){if(H[i]===i)exact++;for(let j=0;j<256;j++){const trueJoin=i&j,h=H[i]&H[j];if(!h){no++;assert(!trueJoin)}else{const w=h&-h;if(w&trueJoin){yes++;assert(trueJoin)}else decline++}if(H[i]===i&&H[j]===j){complete++;assert(!h||((h&-h)&trueJoin))}}}
 return {native_assignments_checked:4096,faces,solutions:sols.map(x=>x.join("")),projection:bits(mask,8),native_mask:mask,native_hull:H[mask],relations:256,exact,region_pairs:65536,complete_class_pairs:complete,yes,no,decline,errors:0};
}
console.log(JSON.stringify(audit(),null,2));
