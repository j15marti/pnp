function fusedTrellis(F,order,gac=false,cap=4096,workCap=10000000){
 if(F.some(f=>!f.rows.length))return {status:"UNSAT",stage:0};
 const pos=new Map(order.map((x,i)=>[x,i])),info=F.map(f=>({p:f.v.map(x=>pos.get(x)),rows:f.rows}));
 let states=[0n],trans=0,lookups=0,intersections=0,gacOps=0,gacRounds=0,prep=0,merges=0,peak=1,groupRejects=0,gacRejects=0,levels=[];
 const stats=(status,stage,reason)=>({status,stage,reason,trans,lookups,intersections,gacOps,gacRounds,prep,merges,peak,groupRejects,gacRejects,levels,witness:status==="SAT"?states[0].toString(16):undefined});
 for(let j=0;j<order.length;j++){
  const groups=[],byKey=new Map(),ends=[];
  for(const f of info){let pre=[],suf=[];f.p.forEach((p,k)=>(p<=j?pre:suf).push(k));if(!suf.length&&Math.max(...f.p)!==j)continue;
   // f.v is originally sorted, so a suffix scope always uses the same coordinate order.
   const ps=pre.map(k=>f.p[k]),vs=suf.map(k=>f.p[k]),key=vs.join(","),t=Array(2**ps.length).fill(0n);
   for(const r of f.rows){let a=pre.reduce((z,k,i)=>z|(((r>>k)&1)<<i),0),b=suf.reduce((z,k,i)=>z|(((r>>k)&1)<<i),0);t[a]|=1n<<BigInt(b);prep++}
   if(!vs.length){ends.push({ps,t});continue}
   if(!byKey.has(key)){let masks=vs.map((p,k)=>{let a=0n,b=0n;for(let x=0;x<2**vs.length;x++){if((x>>k)&1)b|=1n<<BigInt(x);else a|=1n<<BigInt(x);prep++}return [a,b]});let q={vs,desc:[],full:(1n<<BigInt(2**vs.length))-1n,masks};byKey.set(key,q);groups.push(q)}
   byKey.get(key).desc.push({ps,t});
  }
  const read=(d,w)=>{let a=0;for(let i=0;i<d.ps.length;i++)a|=Number((w>>BigInt(d.ps[i]))&1n)<<i;lookups++;return d.t[a]};
  const next=new Map();
  for(const p of states)for(let b=0;b<2;b++){
   trans++;let w=p|(BigInt(b)<<BigInt(j)),ok=true;
   for(const f of ends)if(!read(f,w)){ok=false;break}if(!ok)continue;
   let masks=[];for(const group of groups){let m=group.full;for(const d of group.desc){m&=read(d,w);intersections++;if(!m)break}if(!m){ok=false;groupRejects++;break}masks.push(m)}if(!ok)continue;
   if(gac){let change=true;while(change&&ok){change=false;gacRounds++;let domains=new Uint8Array(order.length).fill(3);
    for(let i=0;i<groups.length&&ok;i++){let g=groups[i],m=masks[i];for(let k=0;k<g.vs.length;k++){let d=Number(Boolean(m&g.masks[k][0]))+2*Number(Boolean(m&g.masks[k][1]));gacOps++;domains[g.vs[k]]&=d;if(!domains[g.vs[k]]){ok=false;break}}}
    if(!ok)break;
    for(let i=0;i<groups.length;i++){let g=groups[i],m=masks[i];for(let k=0;k<g.vs.length;k++){let d=domains[g.vs[k]];gacOps++;if(d===1)m&=g.masks[k][0];else if(d===2)m&=g.masks[k][1]}if(!m){ok=false;break}if(m!==masks[i]){masks[i]=m;change=true}}
    if(lookups+intersections+gacOps>workCap)return stats("UNKNOWN",j+1,"operation cap");
   }if(!ok){gacRejects++;continue}}
   let key=masks.map(a=>a.toString(16)).join(",");if(next.has(key))merges++;else next.set(key,w);
   if(next.size>cap)return stats("UNKNOWN",j+1,"live cap");
   if(lookups+intersections+gacOps>workCap)return stats("UNKNOWN",j+1,"operation cap");
  }
  states=[...next.values()];peak=Math.max(peak,states.length);levels.push(states.length);if(!states.length)return stats("UNSAT",j+1);
 }
 return stats(states.length?"SAT":"UNSAT",order.length);
}
module.exports={fusedTrellis};
