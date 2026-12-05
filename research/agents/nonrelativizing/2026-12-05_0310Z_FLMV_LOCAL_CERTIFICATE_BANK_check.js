function check(){
  const assert=(x)=>{if(!x)throw Error("mismatch")};
  let horn=0, rankCandidates=0, acceptedRanks=0, addressChecks=0, two=0, posAssignments=0, pathEdges=0;
  const subset=(a,b)=>(a&b)===a;
  const rules=[]; for(let body=0;body<4;body++)for(let head=0;head<3;head++)rules.push({body,head});
  for(let bits=0;bits<(1<<rules.length);bits++){
    const R=rules.filter((_,i)=>bits>>i&1);horn++;
    let L=0;
    for(;;){let next=L;for(const {body,head} of R)if(subset(body,L))next|=1<<head;if(next===L)break;L=next}
    let sat=false;for(let a=0;a<4;a++)if(R.every(({body,head})=>!subset(body,a)||Boolean(a>>head&1)))sat=true;
    assert(sat===!(L&4));
    let count=0;
    for(let code=0;code<64;code++){
      rankCandidates++;const ranks=[code&3,code>>2&3,code>>4&3];
      let B=0;for(let u=0;u<3;u++)if(ranks[u])B|=1<<u;
      if(!R.every(({body,head})=>!subset(body,B)||Boolean(B>>head&1)))continue;
      let good=true;
      for(let u=0;u<3;u++)if(ranks[u]){
        let witness=false;
        for(const {body,head} of R){addressChecks++;
          if(head===u&&[0,1].every(j=>!(body>>j&1)||(ranks[j]>0&&ranks[j]<ranks[u])))witness=true;
        }
        if(!witness){good=false;break}
      }
      if(good){acceptedRanks++;count++;assert(B===L)}
    }
    assert(count>0)
  }
  const clauses=[[]];for(let u=0;u<4;u++)clauses.push([u]);for(let u=0;u<4;u++)for(let v=u+1;v<4;v++)clauses.push([u,v]);
  const val=(a,u)=>Boolean(a>>(u>>1)&1)===Boolean(u&1);
  for(let bits=0;bits<(1<<clauses.length);bits++){
    const C=clauses.filter((_,i)=>bits>>i&1);two++;let sat=false;
    for(let a=0;a<4;a++){posAssignments++;if(C.every(c=>c.some(u=>val(a,u))))sat=true}
    if(C.some(c=>c.length===0)){assert(!sat);continue}
    const adj=Array.from({length:4},()=>[]);
    C.forEach((c,j)=>{const [u,v=u]=c;adj[u^1].push([v,j]);adj[v^1].push([u,j])});
    function path(start,end){const q=[start],prev=new Map([[start,null]]);for(let i=0;i<q.length;i++){let u=q[i];for(const [v,j] of adj[u])if(!prev.has(v)){prev.set(v,[u,j]);q.push(v)}}if(!prev.has(end))return null;const P=[];let v=end;while(v!==start){const [u,j]=prev.get(v);P.push([u,v,j]);v=u}return P.reverse()}
    let neg=false;for(let x=0;x<4;x+=2){const a=path(x,x^1),b=path(x^1,x);if(a&&b){neg=true;for(const [u,v,j] of [...a,...b]){pathEdges++;const [l,r=l]=C[j];assert((u===(l^1)&&v===r)||(u===(r^1)&&v===l))}}}
    assert(sat===!neg);
  }
  return {horn,rankCandidates,acceptedRanks,addressChecks,two,posAssignments,pathEdges,discrepancies:0}
}
console.log(JSON.stringify(check()));
