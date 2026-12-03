"use strict";
function checker(){
  const counts={corePalette:0,coreAdmission:0,diamondMasks:0,diamondEdgeDeletion:0,guardedCore:0};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const vs=(n,m)=>Array.from({length:n},(_,i)=>i).filter(i=>(m>>i)&1);
  const pairs=n=>Array.from({length:n},(_,i)=>Array.from({length:i},(_,j)=>[j,i])).flat();
  const induced=(E,H)=>E.filter(([a,b])=>((H>>a)&1)&&((H>>b)&1));
  function colorable(n,E,H=(1<<n)-1){
    const V=vs(n,H),adj=Array.from({length:n},()=>[]);
    for(const [a,b] of induced(E,H)){adj[a].push(b);adj[b].push(a)}
    V.sort((a,b)=>adj[b].length-adj[a].length);
    const col=Array(n).fill(-1);
    function dfs(i){if(i===V.length)return true;const a=V[i];for(let c=0;c<3;c++)if(adj[a].every(b=>col[b]!==c)){col[a]=c;if(dfs(i+1))return true;col[a]=-1}return false}
    return dfs(0);
  }
  function dominates(n,E,H,D){return (D&~H)===0&&vs(n,H&~D).every(a=>E.some(([x,y])=>(x===a&&((D>>y)&1))||(y===a&&((D>>x)&1))))}
  function palette(n,E,H,D){
    const A=induced(E,H),P=vs(n,D),V=vs(n,H),col=Array(n).fill(-1);
    assert(dominates(n,E,H,D),"invalid domination");
    function dfs(i){if(i<P.length){for(let c=0;c<3;c++){col[P[i]]=c;if(dfs(i+1))return true}return false}
      const opts=Array.from({length:n},()=>[0,1]);
      for(const v of V){
        if((D>>v)&1)opts[v]=[col[v],col[v]];
        else {let a=A.find(([x,y])=>(x===v&&((D>>y)&1))||(y===v&&((D>>x)&1)));let nb=a[0]===v?a[1]:a[0];opts[v]=[0,1,2].filter(c=>c!==col[nb]);}
      }
      const g=Array.from({length:2*n},()=>[]);
      for(const [a,b] of A)for(let x=0;x<2;x++)for(let y=0;y<2;y++)if(opts[a][x]===opts[b][y]){g[2*a+x].push(2*b+1-y);g[2*b+y].push(2*a+1-x)}
      function reach(a,b){let stack=[a],seen=new Set([a]);while(stack.length){let x=stack.pop();if(x===b)return true;for(const y of g[x])if(!seen.has(y)){seen.add(y);stack.push(y)}}return false}
      return V.every(v=>!(reach(2*v,2*v+1)&&reach(2*v+1,2*v)));
    }
    return dfs(0);
  }
  for(let n=1;n<=5;n++){
    const P=pairs(n);
    for(let mask=0;mask<(1<<P.length);mask++){
      let E=P.filter((_,i)=>(mask>>i)&1), full=colorable(n,E);
      for(let d=1;d<=2;d++){
        let admitted=false;
        for(let H=1;H<(1<<n);H++)for(let D=1;D<(1<<n);D++)if(vs(n,D).length<=d&&dominates(n,E,H,D)){
          let a=palette(n,E,H,D),b=colorable(n,E,H);
          assert(a===b,"palette discrepancy");counts.corePalette++;
          if(!a)admitted=true;
        }
        assert(!admitted||!full,"unsound core admission");
        if(dominates(n,E,(1<<n)-1,1)&&!full)assert(admitted,"lost supplied hub");
        counts.coreAdmission++;
      }
    }
  }
  function diamond(m){let E=[];for(let i=0;i<m;i++){let a=i,b=i+1,c=m+1+2*i,d=c+1;E.push([a,c],[a,d],[b,c],[b,d],[c,d])}E.push([0,m]);return E}
  for(let m=1;m<=2;m++){let E=diamond(m),n=3*m+1;for(let mask=0;mask<(1<<E.length);mask++){let A=E.filter((_,i)=>(mask>>i)&1);assert(colorable(n,A)===(A.length!==E.length),"diamond mask");counts.diamondMasks++}}
  for(let m=1;m<=9;m++){let E=diamond(m),n=3*m+1;assert(!colorable(n,E),"diamond full");for(let i=0;i<E.length;i++){assert(colorable(n,E.filter((_,j)=>i!==j)),"diamond edge critical");counts.diamondEdgeDeletion++}}
  for(let t=1;t<=6;t++)for(let active=0;active<t;active++){
    const n=4*t,H=15<<(4*active),D=1<<(4*active),E=pairs(4).map(([a,b])=>[a+4*active,b+4*active]);
    assert(dominates(n,E,H,D)&&!palette(n,E,H,D),"active guarded K4 core");
    assert(vs(n,((1<<n)-1)&~H).every(v=>E.every(([a,b])=>a!==v&&b!==v)),"inactive isolate");counts.guardedCore++;
  }
  return counts;
}
console.log(JSON.stringify(checker(),null,2));
