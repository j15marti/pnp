const crypto=require('crypto');
function experiment(sha) {
  const assert=(x,m)=>{if(!x)throw Error(m)};
  let seed=0x7290431; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
  function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  let attempts=0, words=0, literalReads=0, subsetChecks=0, rowXors=0, guardChecks=0;
  function build(n,kind){
    let D, pairs=[];
    if(kind==="matching"){
      let b=n/2,p,q;do{attempts++;p=perm(b);q=perm(b)}while(p.some((x,i)=>x===i||q[i]===i||q[i]===x));
      let qi=Array(b);q.forEach((v,i)=>qi[v]=i);
      D=Array.from({length:n},(_,i)=>i<b?[i+b,p[i]+b]:[i-b,qi[i-b]]);
      pairs=Array.from({length:b},(_,i)=>[i,i+b]);
    }else{
      for(;;){attempts++;let p=perm(n),q=perm(n);if(p.some((x,i)=>x===i||q[i]===i||q[i]===x))continue;
        D=p.map((x,i)=>[x,q[i]]);
        if(D.some((a,i)=>a.some(j=>D[j].includes(i))))continue;
        break;
      }
    }
    let order=perm(n),triples=[];for(let i=0;i<n;i+=3)triples.push(order.slice(i,i+3));
    let F=D.map((a,i)=>[-(i+1),a[0]+1,a[1]+1]).concat(triples.map(t=>t.map(i=>-(i+1))));
    let occ=Array.from({length:n},()=>[0,0]);for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");for(let l of c)occ[Math.abs(l)-1][+(l<0)]++}
    assert(occ.every(a=>a[0]===2&&a[1]===2)&&F.length*3===4*n,"balance");
    let seen=new Set([0]),todo=[0],und=Array.from({length:n},()=>[]);
    D.forEach((a,i)=>a.forEach(j=>{und[i].push(j);und[j].push(i)}));
    while(todo.length)for(let j of und[todo.pop()])if(!seen.has(j)){seen.add(j);todo.push(j)}
    let base=Array(n).fill(0), dimacs=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
    let basis=new Map();for(let c of F){let x=c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n);while(x){let j=x.toString(2).length-1;if(!basis.has(j)){basis.set(j,x);break}x^=basis.get(j);rowXors++}}
    return {D,pairs,triples,F,n,N:8*dimacs.length,hash:sha(dimacs),rank:basis.size,connected:seen.size===n};
  }
  function energy(F,z){let e=0;for(let c of F){let v=0;for(let l of c){literalReads++;v|=l>0?z[l-1]:1-z[-l-1]}e+=1-v}return e}
  function allowed(G,z){return G.D.every((a,i)=>!z[i]||a.some(j=>z[j]))&&G.triples.every(t=>!t.every(j=>z[j]))}
  function extractCycle(G,z){let seen=new Map(),seq=[],i=z.findIndex(Boolean);assert(i>=0,"nonempty");while(!seen.has(i)){seen.set(i,seq.length);seq.push(i);i=G.D[i].find(j=>z[j]);assert(i!==undefined,"successor")}return seq.slice(seen.get(i))}
  function select(G,pins){let {n,pairs,triples}=G, pid=Array(n);pairs.forEach((p,i)=>p.forEach(v=>pid[v]=i));let excluded=new Set(pins.map(v=>pid[v]));for(let t of triples)if(!t.some(v=>excluded.has(pid[v])))excluded.add(pid[t[0]]);let keep=pairs.filter((p,i)=>!excluded.has(i));assert(keep.length>=Math.max(0,n/6-pins.length),"packing");return keep}
  let rows=[];
  for(let [kind,sizes,reps] of [["matching",[6,12,18],2]]){
    for(let n of sizes)for(let rep=0;rep<reps;rep++){
      let G=build(n,kind),pins=[0,1,2], row={kind,n,N:G.N,sha256:G.hash,rank:G.rank,connected:G.connected};
      assert(energy(G.F,Array(n).fill(0))===0,"anchor");
      if(kind==="matching"){
        let packs=[[],pins].map(P=>select(G,P));row.freePairs=packs.map(a=>a.length);
        for(let b=0;b<packs.length;b++){
          let p=packs[b],M=p.length<=12?2**p.length:256;
          for(let j=0;j<M;j++){
            let z=Array(n).fill(0);
            p.forEach((a,i)=>{let on=p.length<=12?(j>>i)&1:rnd()<0.5;if(on)a.forEach(v=>z[v]=1)});
            assert(!energy(G.F,z)&&(!b||pins.every(i=>z[i]===0)),"pack");subsetChecks++;
          }
        }
      }
      if(n<=18){
        let satWords=[];let count=0,countPin=0,min=n+1,minPin=n+1,shortCycle=n+1,shortPinCycle=n+1;
        for(let j=0;j<2**n;j++){
          let z=Array.from({length:n},(_,i)=>(j>>i)&1),sat=energy(G.F,z)===0;words++;
          assert(sat===allowed(G,z),"normal form");
          if(sat){
            let w=z.reduce((a,b)=>a+b,0);count++;satWords.push(j);let pinned=pins.every(i=>!z[i]);guardChecks++;if(pinned)countPin++;
            if(w){min=Math.min(min,w);let C=extractCycle(G,z);let y=Array(n).fill(0);C.forEach(i=>y[i]=1);assert(allowed(G,y),"cycle witness");shortCycle=Math.min(shortCycle,C.length);
              if(pinned){minPin=Math.min(minPin,w);shortPinCycle=Math.min(shortPinCycle,C.length)}}
          }
        }
        assert(min===shortCycle&&minPin===shortPinCycle,"cycle equality");
        if(kind==="matching"){assert(count>=2**row.freePairs[0]&&countPin>=2**row.freePairs[1]&&min===2,"count floor")}
        
        if(kind==="matching"){
          let pid=Array(n);G.pairs.forEach((p,i)=>p.forEach(v=>pid[v]=i));
          let touch=G.pairs.map((p,i)=>G.triples.map((t,j)=>t.some(v=>pid[v]===i)?j:-1).filter(j=>j>=0));
          let conflict=(u,v)=>pid[u]===pid[v]||touch[pid[u]].some(j=>touch[pid[v]].includes(j));
          let stats={guards:0,sectorAdmitted:0,independent:0,rejectedButSat:0,minimumAdmittedSlack:null};
          function check(g){
            for(let w=0;w<2**g.length;w++){
              stats.guards++;
              let on=new Set(),off=new Set();g.forEach((v,i)=>((w>>i)&1?on:off).add(pid[v]));
              let independent=g.every((u,i)=>g.slice(i+1).every(v=>!conflict(u,v)));
              if(independent)stats.independent++;
              let admit=![...on].some(p=>off.has(p))&&!G.triples.some(t=>t.every(v=>on.has(pid[v])));
              assert(!independent||admit,"conflict-free admission");
              let mask=g.reduce((z,v)=>z|(1<<v),0),value=g.reduce((z,v,i)=>z|(((w>>i)&1)<<v),0);
              let count=satWords.filter(z=>(z&mask)===value).length;
              if(!admit){if(count)stats.rejectedButSat++;continue}
              stats.sectorAdmitted++;
              for(let t of G.triples)if(!t.some(v=>off.has(pid[v]))){let v=t.find(v=>!on.has(pid[v]));assert(v!==undefined,"guard");off.add(pid[v])}
              let q=G.pairs.length-on.size-off.size;
              assert(q>=n/6-g.length&&count>=2**q,"mixed guard floor");
              stats.minimumAdmittedSlack=stats.minimumAdmittedSlack===null?count-2**q:Math.min(stats.minimumAdmittedSlack,count-2**q);
            }
          }
          for(let i=0;i<n;i++){check([i]);for(let j=i+1;j<n;j++){check([i,j]);for(let k=j+1;k<n;k++)check([i,j,k])}}
          row.mixed=stats;
        }
        row.count=count;row.countPin=countPin;row.minDistance=min===n+1?null:min;row.minPinDistance=minPin===n+1?null:minPin;
        // exact directed edge expansion on small graphs, using all nonempty <= n/2 sets
        let h=Infinity;for(let j=1;j<2**n;j++){let w=0,out=0;for(let i=0;i<n;i++)if((j>>i)&1){w++;for(let v of G.D[i])if(!((j>>v)&1))out++}if(w<=n/2)h=Math.min(h,out/w)}row.directedExpansion=h;
      }
      rows.push(row)
    }
  }
  return {seed:"0x7290431",attempts,words,literalReads,subsetChecks,rowXors,guardChecks,rows};
}
console.log(JSON.stringify(experiment(s=>crypto.createHash('sha256').update(s,'ascii').digest('hex')),null,2));
