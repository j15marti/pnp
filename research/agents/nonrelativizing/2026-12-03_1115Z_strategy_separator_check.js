function checker(){
  let seed=0x6e02b4a1;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  function evalQ(q,vars,terminal,asgn=Array(q.length).fill(0),i=0){
    if(i===vars.length)return !!terminal(asgn);
    let v=vars[i];asgn[v]=0;let a=evalQ(q,vars,terminal,asgn,i+1);
    asgn[v]=1;let b=evalQ(q,vars,terminal,asgn,i+1);
    return q[v]==="E"?a||b:a&&b;
  }
  const satClause=(cl,a)=>cl.some(l=>l>0?!!a[l-1]:!a[-l-1]);
  function direct(q,clauses){return evalQ(q,q.map((_,i)=>i),a=>clauses.every(c=>satClause(c,a)));}
  function split(q,clauses,S,ignoreDeps=false){
    let sep=new Set(S), prev=S.map(s=>q.map((x,i)=>x==="A"&&i<s?i:-1).filter(i=>i>=0));
    let offsets=[],B=0;for(const u of prev){offsets.push(B);B+=2**u.length;}
    const privateSet=c=>new Set(c.map(l=>Math.abs(l)-1).filter(v=>q[v]==="E"&&!sep.has(v)));
    let sets=clauses.map(privateSet),unseen=new Set(clauses.map((_,i)=>i)),parts=[];
    while(unseen.size){let i=unseen.values().next().value;unseen.delete(i);let P=[i];for(let j=0;j<P.length;j++)for(const h of [...unseen])if([...sets[P[j]]].some(v=>sets[h].has(v))){unseen.delete(h);P.push(h);}parts.push(P);}
    let tries=0;
    for(let t=0;t<2**B;t++){
      tries++;let ok=true;
      for(const P of parts){
        let local= P.map(i=>clauses[i]),vars=new Set(local.flat().map(l=>Math.abs(l)-1).filter(v=>!sep.has(v)));
        for(let j=0;j<S.length;j++)if(local.some(c=>c.some(l=>Math.abs(l)-1===S[j])))for(const u of prev[j])if(!ignoreDeps)vars.add(u);
        let vv=[...vars].sort((a,b)=>a-b);
        if(!evalQ(q,vv,a=>{
          let z=a.slice();for(let j=0;j<S.length;j++){let ix=0;for(const u of prev[j])ix=2*ix+a[u];z[S[j]]=(t>>>(offsets[j]+ix))&1;}
          return local.every(c=>satClause(c,z));
        })){ok=false;break;}
      }
      if(ok)return {value:true,tries,parts:parts.length};
    }
    return {value:false,tries,parts:parts.length};
  }
  let games=0,tests=0,tables=0,discrepancies=0,nontrivial=0;
  function check(q,cl){
    games++;let v=direct(q,cl), E=q.map((x,i)=>x==="E"?i:-1).filter(i=>i>=0);
    let ss=[[],...E.map(x=>[x])];for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++)ss.push([E[i],E[j]]);
    for(let S of ss){let b=S.reduce((z,s)=>z+2**q.slice(0,s).filter(x=>x==="A").length,0);if(b>8)continue;let res=split(q,cl,S);tests++;tables+=res.tries;if(res.parts>1)nontrivial++;if(v!==res.value)discrepancies++;}
  }
  // Every 2-clause CNF drawn from the 3^n non-tautological clauses, including empty clause, n<=3.
  for(let n=1;n<=3;n++){
    let cs=[];for(let mask=0;mask<3**n;mask++){let k=mask,c=[];for(let j=0;j<n;j++){let x=k%3;k=Math.floor(k/3);if(x)c.push(x===1?j+1:-j-1);}cs.push(c);}
    for(let m=0;m<2**n;m++){let q=Array.from({length:n},(_,j)=>(m>>j)&1?"E":"A");
      for(let i=0;i<cs.length;i++)for(let j=i;j<cs.length;j++)check(q,[cs[i],cs[j]]);
    }
  }
  for(let t=0;t<3000;t++){let n=4+rand(4),q=Array.from({length:n},()=>rand(11)<6?"E":"A"),cl=[];
    for(let c=0,ct=1+rand(8);c<ct;c++){let row=[];for(let j=0;j<n;j++){let a=rand(7);if(a<2)row.push(a===0?j+1:-j-1);}cl.push(row);}
    check(q,cl);
  }
  // Shared existential conflicts; dropping an implicit separator dependency is unsound.
  let conflict=direct(["E"],[[1],[-1]])===false && direct(["E"],[[1]]) && direct(["E"],[[-1]]);
  // s=u, but s occurs in its own separate factor; u must be included in that factor.
  let q=["A","E"],cl=[[-1,2],[1,-2]];
  let dependency=split(q,cl,[1]).value===true;
  if(discrepancies||!conflict||!dependency)throw Error("failure");
  return {games,tests,tables,nontrivial,discrepancies,conflict,dependency};
}
console.log(JSON.stringify(checker()));
