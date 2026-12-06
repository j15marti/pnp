// M49-HDP finite checker. Run: node 2026-12-06_M49_HEREDITARY_DELETION_PERMUTATION_check.js
function* perms(a) { if(!a.length){yield [];return;} for(let i=0;i<a.length;i++)for(const p of perms(a.filter((_,j)=>j!==i)))yield [a[i],...p]; }
function edges(p) {return [...p.map(i=>[2*i,2*i+1]),...p.slice(1).map((j,k)=>[2*p[k]+1,2*j])];}
function connected(E,s,t){const seen=new Set([s]);let changed=true;while(changed){changed=false;for(const [u,v] of E){if(seen.has(u)&&!seen.has(v)){seen.add(v);changed=true;}if(seen.has(v)&&!seen.has(u)){seen.add(u);changed=true;}}}return seen.has(t);}
function sat(E,s,t,n){for(let x=0;x<2**n;x++){if((x>>s&1)!==0||(x>>t&1)!==1)continue;if(E.every(([u,v])=>(x>>u&1)===(x>>v&1)))return true;}return false;}
function assert(v){if(!v)throw Error("assertion failed");}
const counts={permutations:0,comparisons:0,sorting:0,sat_checks:0,semantic_pair_checks:0,current_projection_collision:0};
for(let n=1;n<=7;n++){
 const signatures=new Set();let np=0;
 for(const p of perms(Array.from({length:n},(_,i)=>i))){
  const E=edges(p),pos=Array(n);p.forEach((v,i)=>pos[v]=i);
  const cmp=(i,j)=>!connected(E.filter(([u,v])=>!(u===2*i&&v===2*i+1)),2*i,2*j);
  let sig="";
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   const actual=cmp(i,j);assert(actual===(pos[i]<pos[j]));sig+=+actual;counts.comparisons++;
   if(n<=4){assert(actual===sat(E.filter(([u,v])=>!(u===2*i&&v===2*i+1)),2*i,2*j,2*n));counts.sat_checks++;}
  }
  signatures.add(sig);
  const out=[];for(let i=0;i<n;i++){let lo=0,hi=out.length;while(lo<hi){const mid=(lo+hi)>>1;if(cmp(i,out[mid]))hi=mid;else lo=mid+1;}out.splice(lo,0,i);}
  assert(out.join(",")===p.join(","));counts.sorting++;counts.permutations++;np++;
 }
 assert(signatures.size===np);
}
// Two labelled Boolean predicates on one public and one private bit. Future conjunction G(x) arbitrary.
function projected(f,g,d,x){return [0,1].some(y=>[f,g].every((c,j)=>!(d>>j&1)||!!(c>>(2*x+y)&1)));}
const states=[];
for(let f=0;f<16;f++)for(let g=0;g<16;g++){
 let h="",answers="";for(let d=0;d<4;d++){for(let x=0;x<2;x++)h+=+projected(f,g,d,x);
 for(let G=0;G<4;G++){let yes=false;for(let x=0;x<2;x++)for(let y=0;y<2;y++){if((G>>x&1)&&[f,g].every((c,j)=>!(d>>j&1)||!!(c>>(2*x+y)&1)))yes=true;}answers+=+yes;}}
 states.push({h,answers,current:h.slice(-2)});
}
for(const a of states)for(const b of states){assert((a.h===b.h)===(a.answers===b.answers));counts.semantic_pair_checks++;if(a.current===b.current&&a.h!==b.h)counts.current_projection_collision++;}
console.log(JSON.stringify(counts));
