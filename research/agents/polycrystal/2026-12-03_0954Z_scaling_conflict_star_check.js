// Independent exhaustive conflict-star checker (Node.js, no dependencies).
function check() {
  const lit=(l,x)=> ((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
  const mono=(p,x)=>p.every(l=>lit(l,x)===lit(p[0],x));
  const opposite=(a,b)=>a.some(l=>b.includes(l));
  const pairs=[];
  for(let i=1;i<=4;i++)for(let j=i+1;j<=4;j++)for(const s of [-1,1])for(const t of [-1,1])pairs.push([s*i,t*j]);
  let systems=0,decisionRows=0,admitted=0,weightedRows=0,nontrivialStars=0;
  function test(P,W){
    systems++;
    const edges=[],adj=P.map(()=>[]);
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){
      if(opposite(P[i],P[j]))continue;
      edges.push([i,j,[...P[i],...P[j].map(l=>-l)]]);
      adj[i].push(j);adj[j].push(i);
    }
    const seen=new Set();let admit=true,star=false;
    for(let i=0;i<P.length;i++){
      if(seen.has(i))continue;
      const c=[i];seen.add(i);
      for(let a=0;a<c.length;a++)for(const j of adj[c[a]])if(!seen.has(j)){seen.add(j);c.push(j)}
      if(c.length>2){
        const k=c.find(j=>adj[j].length===c.length-1);
        if(k===undefined||c.some(j=>j!==k&&adj[j].length!==1)||W[k]<c.filter(j=>j!==k).reduce((s,j)=>s+W[j],0)){admit=false;break}
        star=true;
      }
    }
    if(admit){admitted++;if(star)nontrivialStars++}
    for(let x=0;x<16;x++){
      let a=0,b=0;
      for(let i=0;i<P.length;i++)if(mono(P[i],x)){if(lit(P[i][0],x)===0)a+=W[i];else b+=W[i]}
      const best=Math.min(a,b);
      let s=0,count=0;
      for(const [i,j,r] of edges)if(mono(r,x)){count++;s+=Math.min(W[i],W[j])}
      if((best===0)!==(count===0))throw Error("decision mismatch");
      decisionRows++;
      if(admit){if(best!==s)throw Error("weighted mismatch");weightedRows++}
    }
  }
  for(let i=0;i<pairs.length;i++){
    test([pairs[i]],[1]);
    for(let j=i+1;j<pairs.length;j++){
      test([pairs[i],pairs[j]],[1,3]);
      for(let k=j+1;k<pairs.length;k++)for(const W of [[1,1,1],[3,1,1],[1,3,1],[1,1,3]])test([pairs[i],pairs[j],pairs[k]],W);
    }
  }
  // Unit-weight star counterexample: a=b=0,c=d=1.
  const P=[[1,2],[-1,3],[-1,4]], x=12;
  const original=[0,1].map(p=>P.filter(q=>mono(q,x)&&lit(q[0],x)===p).length);
  const sum=Number(mono([1,2,1,-3],x))+Number(mono([1,2,1,-4],x));
  if(Math.min(...original)!==1||sum!==2)throw Error("falsifier mismatch");
  return {systems,decisionRows,admitted,weightedRows,nontrivialStars,falsifier:[1,2]};
}
console.log(JSON.stringify(check()));
