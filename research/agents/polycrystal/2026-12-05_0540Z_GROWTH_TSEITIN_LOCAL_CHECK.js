/* TLC-1 independent exhaustive JS checker. Node: node this_file.js */
function verify(){
  const graphs=[
    [4,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]],
    [6,Array.from({length:9},(_,i)=>[Math.floor(i/3),3+i%3])],
    [8,Array.from({length:8},(_,i)=>[1,2,4].filter(b=>(i&b)===0).map(b=>[i,i|b])).flat()],
    [10,[...Array.from({length:5},(_,i)=>[i,(i+1)%5]),...Array.from({length:5},(_,i)=>[i,5+i]),...Array.from({length:5},(_,i)=>[5+i,5+(i+2)%5])]]
  ];
  const pop=x=>{let s=0;while(x){s++;x&=x-1}return s};
  function giant(n,E,S){let seen=0,best=0;for(let v=0;v<n;v++)if(!(seen>>v&1)){let stack=[v],a=1<<v;seen|=a;while(stack.length){const u=stack.pop();for(let j=0;j<E.length;j++){if(S>>j&1)continue;let [x,y]=E[j];let w=x===u?y:y===u?x:-1;if(w>=0&&!(seen>>w&1)){seen|=1<<w;a|=1<<w;stack.push(w)}}}if(pop(a)>pop(best))best=a}return pop(best)*2>n?best:0}
  const assert=x=>{if(!x)throw Error("discrepancy")};
  let results=[];
  for(const [n,E] of graphs){
    const m=E.length,all=1<<m,solutions=Array.from({length:n},()=>[]);
    for(let a=0;a<all;a++){let parity=0;for(let j=0;j<m;j++)if(a>>j&1)parity^=(1<<E[j][0])^(1<<E[j][1]);const defect=parity^1;if(pop(defect)===1)solutions[Math.log2(defect)].push(a)}
    assert(solutions.every(s=>s.length===2**(m-n+1)));
    let h=m,giantScans=0;
    for(let S=0;S<all;S++){let size=pop(S);if(size>h)continue;giantScans++;if(!giant(n,E,S))h=size-1}
    let maps=new Map(),projections=0,marginals=0,clauseChecks=0;
    for(let S=0;S<all;S++)if(pop(S)<=h){const G=giant(n,E,S);assert(G);let expected=null;for(let v=0;v<n;v++)if(G>>v&1){const dist=new Map();for(const a of solutions[v]){let x=a&S;dist.set(x,(dist.get(x)||0)+1)}const key=[...dist].sort((a,b)=>a[0]-b[0]).map(x=>x.join(":")).join(",");if(expected===null){expected=key;maps.set(S,dist)}else assert(key===expected);projections++}}
    for(const [S,dist] of maps){for(let U=S;;U=(U-1)&S){const small=maps.get(U),actual=new Map();for(const [a,k] of dist)actual.set(a&U,(actual.get(a&U)||0)+k);assert(actual.size===small.size&&[...actual].every(([a,k])=>small.get(a)===k));marginals++;if(!U)break}}
    for(let v=0;v<n;v++){let S=0;for(let j=0;j<m;j++)if(E[j].includes(v))S|=1<<j;if(maps.has(S))for(const a of maps.get(S).keys()){assert((pop(a)%2)===(v===0?1:0));clauseChecks++}}
    results.push({n,m,h,giantScans,scopes:maps.size,projections,marginals,clauseChecks})
  }
  return results;
}
console.log(JSON.stringify(verify(),null,2));
