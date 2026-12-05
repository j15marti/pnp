function check() {
  let state=20261205; const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
  const assert=(v,m)=>{if(!v)throw Error(m)};
  const bit=(s,i)=>(s>>i)&1;
  const restrict=(s,B,C)=>C.reduce((r,z,i)=>r|(bit(s,B.indexOf(z))<<i),0);
  let trees=0,rows=0,assignmentChecks=0,joinNodes=0,gates=0,maxWitness=0,certificates=0;
  for(let trial=0;trial<500;trial++){
    const b=1+rnd(4), nodes=[];let zcount=0;
    const newNode=(B,kind,children=[],clause=null)=>{let id=nodes.length; nodes.push({B,kind,children,clause});return id};
    function build(B,d){
      if(d===0) {
        if(!B.length)return newNode(B,"leaf");
        return newNode(B,"intro",[build(B.slice(0,-1),0)]);
      }
      let k=rnd(5);
      if(k===0 && zcount<7 && B.length<4) return newNode(B,"forget",[build([...B,zcount++],d-1)]);
      if(k===1 && B.length){let C=B.filter((_,i)=>i!==B.length-1);return newNode(B,"intro",[build(C,d-1)])}
      if(k===2) {joinNodes++;return newNode(B,"join",[build(B,d-1),build(B,d-1)])}
      let cl={a:[],z:[]};
      for(let i=0;i<b;i++)if(rnd(3)===0)cl.a.push([i,rnd(2)]);
      for(const z of B)if(rnd(2)===0)cl.z.push([z,rnd(2)]);
      return newNode(B,"test",[build(B,d-1)],cl);
    }
    const root=build([],6);maxWitness=Math.max(maxWitness,zcount);
    const G=[["const",0],["const",1]];
    const gate=(op,x,y)=>{G.push([op,x,y]);return G.length-1};
    const AND=(x,y)=>gate("and",x,y),OR=(x,y)=>gate("or",x,y),NOT=x=>gate("not",x);
    const inputs=Array.from({length:b},(_,i)=>gate("in",i));
    const fold=(xs,op,init)=>xs.reduce(op,init);
    const F=[],H=[],output=Array(zcount).fill(null);
    for(let id=0;id<nodes.length;id++){
      let {B,kind,children,clause}=nodes[id];let c=children[0],D=c===undefined?[]:nodes[c].B;
      let guard=clause?fold(clause.a.map(([i,v])=>v?inputs[i]:NOT(inputs[i])),OR,0):0;
      F[id]=Array.from({length:1<<B.length},(_,s)=>{
        if(kind==="leaf")return 1;
        if(kind==="intro")return F[c][restrict(s,B,D)];
        if(kind==="forget")return OR(F[c][s],F[c][s|(1<<B.length)]);
        if(kind==="join")return AND(F[c][s],F[children[1]][s]);
        const hidden=clause.z.some(([i,v])=>bit(s,B.indexOf(i))===v);
        return AND(F[c][s],hidden?1:guard);
      });
    }
    function descend(id,signals){
      const {B,kind,children}=nodes[id];H[id]=signals;
      for(let j=0;j<B.length;j++)if(output[B[j]]===null)
        output[B[j]]=fold(signals.filter((_,s)=>bit(s,j)),OR,0);
      if(kind==="leaf")return;
      const c=children[0],D=nodes[c].B;
      if(kind==="forget"){
        let cs=Array(1<<D.length);
        for(let s=0;s<signals.length;s++){
          const lo=F[c][s];
          cs[s]=AND(signals[s],lo);cs[s|(1<<B.length)]=AND(signals[s],NOT(lo));
        }descend(c,cs);
      }else if(kind==="intro"){
        let cs=Array(1<<D.length).fill(0);
        for(let s=0;s<signals.length;s++){let j=restrict(s,B,D);cs[j]=OR(cs[j],signals[s])}
        descend(c,cs);
      }else if(kind==="join"){descend(c,signals);descend(children[1],signals)}
      else descend(c,signals);
    }
    descend(root,[F[root][0]]);
    assert(output.every(x=>x!==null),"missing witness bit");
    const clauses=nodes.filter(x=>x.clause).map(x=>x.clause);
    const sat=(a,z)=>clauses.every(cl=>cl.a.some(([i,v])=>bit(a,i)===v)||cl.z.some(([i,v])=>bit(z,i)===v));
    for(let a=0;a<(1<<b);a++){
      let expected=false;
      for(let z=0;z<(1<<zcount);z++){expected||=sat(a,z);assignmentChecks++}
      let val=[];for(const [op,x,y] of G){val.push(op==="const"?x:op==="in"?bit(a,x):op==="not"?1-val[x]:op==="and"?val[x]&val[y]:val[x]|val[y])}
      const actual=val[F[root][0]], witness=output.reduce((acc,g,i)=>acc|(val[g]<<i),0);
      assert(Boolean(actual)===expected,"projection mismatch");
      if(actual){assert(sat(a,witness),"invalid witness");certificates++}
      else assert(witness===0,"nonzero default");
      for(const h of H)assert(h.reduce((r,g)=>r+val[g],0)===actual,"one-hot failure");
      rows++;
    }
    gates+=G.length;trees++;
  }
  let audits=0,accepted=0,unknown=0,exactAccepted=0;
  for(let r=0;r<16;r++)for(let B=0;B<4;B++)for(let C=0;C<4;C++){
    const W=(a,z)=>bit(r,2*a+z);
    const rootSat=[0,1].some(a=>!W(a,0)&&!W(a,1));
    const candidateSat=B!==3;
    const error=candidateSat?[0,1].some(a=>!bit(B,a)&&(W(a,0)||W(a,1))):[0,1].some(a=>bit(B,a)&&!W(a,bit(C,a)));
    const exact=[0,1].every(a=>bit(B,a)===(W(a,0)||W(a,1))&&(!bit(B,a)||W(a,bit(C,a))));
    if(!error){assert(candidateSat===rootSat,"unsound admission");accepted++}else unknown++;
    if(exact){assert(!error,"exact candidate rejected");exactAccepted++}
    audits++;
  }
  return {trees,rows,assignmentChecks,joinNodes,gates,maxWitness,certificates,audits,accepted,unknown,exactAccepted,failures:0};
}
console.log(JSON.stringify(check(),null,2));
