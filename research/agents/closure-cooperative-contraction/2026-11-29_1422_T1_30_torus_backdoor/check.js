/* T1-30 finite cross and parity-branch checker, not a lower-bound proof. */
function check(){
 let cuts=0,branches=0,clauses=0;
 function checkK(k){
  const n=k*k,E=[],rings=[];
  for(let h=0;h<2;h++)for(let a=0;a<k;a++){let ring=[];for(let b=0;b<k;b++){ring.push(E.length);E.push(h===0?[a*k+b,a*k+(b+1)%k]:[b*k+a,((b+1)%k)*k+a]);}rings.push(ring);}
  function components(rem){let adj=Array.from({length:n},()=>[]);E.forEach(([u,v],i)=>{if(!rem.has(i)){adj[u].push(v);adj[v].push(u);}});let lab=Array(n).fill(-1),id=0;for(let u=0;u<n;u++)if(lab[u]<0){let q=[u];lab[u]=id++;for(let x of q)for(let y of adj[x])if(lab[y]<0){lab[y]=lab[u];q.push(y);}}return lab;}
  function assert(x){if(!x)throw Error("mismatch")}
  function test(rem){
   let h=rings.slice(0,k).filter(r=>r.every(i=>!rem.has(i))),v=rings.slice(k).filter(r=>r.every(i=>!rem.has(i)));assert(h.length&&v.length);
   let lab=components(rem),cross=[...h,...v].flat().flatMap(i=>E[i]),id=lab[cross[0]];assert(cross.every(x=>lab[x]===id));let deg=Array(n).fill(0);for(let i of [...new Set([...h,...v].flat())])for(let u of E[i])deg[u]++;assert(Math.max(...deg)===4);cuts++;
   if(rem.size+1>=k)return;
   for(let i=0;i<E.length;i++)if(!rem.has(i)&&lab[E[i][0]]===id){
    let r=new Set(rem);r.add(i);let next=components(r),newcross=rings.filter(z=>z.every(j=>!r.has(j))).flat().flatMap(j=>E[j]);let nid=next[newcross[0]];assert(newcross.every(x=>next[x]===nid));
    let odd=Array(n).fill(0);odd[next[cross[0]]]^=1;let [u,w]=E[i],cnt=0;
    for(let b=0;b<2;b++){let p=odd.slice();p[next[u]]^=b;p[next[w]]^=b;if(p[nid]===1&&p.reduce((s,x)=>s+x,0)===1)cnt++;branches++;}
    assert(cnt===(next[u]===next[w]?2:1));
   }
  }
  // Both parity packet signs contain non-Horn and non-dual-Horn length-four clauses
  // under every renaming, and all clauses have width four.
  for(let c=0;c<2;c++)for(let s=0;s<16;s++){
   let pos=[],pop=x=>x.toString(2).replace(/0/g,"").length;
   for(let a=0;a<16;a++)if(pop(a)%2!==c)pos.push(4-pop(a^s));
   assert(pos.some(x=>x>1)&&pos.some(x=>x<3));clauses++;
  }
  if(k===3){test(new Set());for(let i=0;i<E.length;i++){test(new Set([i]));for(let j=i+1;j<E.length;j++)test(new Set([i,j]));}}
  else{for(let r=0;r<k;r++){let rem=new Set();for(let i=0;i<r;i++)rem.add(i*k);test(rem);}}
 }
 for(let k of [3,4,5,8,12])checkK(k);
 return {cuts,branches,packetRenamings:clauses};
}
console.log(JSON.stringify(check()));
