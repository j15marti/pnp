function check(){
 let seed=0x3df124, stats={tables:0,cutChecks:0,treeRoutingChecks:0,capChecks:0,acceptedGames:0,rejectedGaps:0,intervalStateChecks:0};
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 function route(node,h,F,i,n){while(node.y!==undefined)node=node.child[F[(h<<(n-i))|node.y]];return node}
 function discover(F,n,i,W){
  const root={p:0}; let leaves=1;
  for(;;){
   let found=false;
   outer:for(let h=0;h<2**i;h++){
    let leaf=route(root,h,F,i,n);
    for(let y=0;y<2**(n-i);y++)if(F[(h<<(n-i))|y]!==F[(leaf.p<<(n-i))|y]){
     if(leaves===W)return null;
     let old=leaf.p,b=F[(old<<(n-i))|y];delete leaf.p;
     leaf.y=y;leaf.child=[];leaf.child[b]={p:old};leaf.child[1-b]={p:h};leaves++;found=true;break outer;
    }
   }
   if(!found)return {root,leaves};
  }
 }
 function reps(node){return node.y===undefined?[node.p]:reps(node.child[0]).concat(reps(node.child[1]))}
 function evalGame(F,bs,qs,j,h){
  if(j===qs.length)return F[h];
  let result=qs[j]?0:1;
  for(let u=0;u<2**(bs[j+1]-bs[j]);u++){
   const v=evalGame(F,bs,qs,j+1,(h<<(bs[j+1]-bs[j]))|u);
   result=qs[j]?(result|v):(result&v);
  }
  return result;
 }
 function one(F,n){
  stats.tables++;
  const caps=[1,2,3,4,8], banks=new Map();
  for(let i=0;i<=n;i++){
   const rows=new Set(Array.from({length:2**i},(_,h)=>F.slice(h*2**(n-i),(h+1)*2**(n-i)).join("")));
   for(const W of caps){
    const tree=discover(F,n,i,W);stats.capChecks++;
    assert(!!tree===(rows.size<=W),"cap");
    if(!tree)continue;
    stats.cutChecks++;assert(tree.leaves===rows.size,"width");
    for(let h=0;h<2**i;h++){
     const p=route(tree.root,h,F,i,n).p;
     assert(F.slice(h*2**(n-i),(h+1)*2**(n-i)).join("")===F.slice(p*2**(n-i),(p+1)*2**(n-i)).join(""),"row");stats.treeRoutingChecks++;
    }
    banks.set(`${i},${W}`,tree);
   }
  }
  for(let mask=0;mask<2**(n-1);mask++){
   let bs=[0];for(let i=1;i<n;i++)if(mask&(1<<(i-1)))bs.push(i);bs.push(n);
   const k=bs.length-1;
   for(let first=0;first<2;first++){
    let qs=Array.from({length:k},(_,j)=>first^(j&1));
    let truth=evalGame(F,bs,qs,0,0);
    for(const W of caps){
     let cuts=bs.map((b,i)=>i).filter(i=>banks.has(`${bs[i]},${W}`));
     for(let d=1;d<=k;d++){
      if(cuts.at(-1)!==k||cuts.some((j,h)=>h&&j-cuts[h-1]>d)){stats.rejectedGaps++;continue}
      let vals=new Map(reps(banks.get(`${n},${W}`).root).map(p=>[p,F[p]]));
      for(let h=cuts.length-2;h>=0;h--){
       const a=cuts[h],b=cuts[h+1],tree=banks.get(`${bs[b]},${W}`).root;
       function interval(j,p){
        if(j===b)return vals.get(route(tree,p,F,bs[b],n).p);
        let value=qs[j]?0:1;
        for(let u=0;u<2**(bs[j+1]-bs[j]);u++){
         let w=interval(j+1,(p<<(bs[j+1]-bs[j]))|u);
         value=qs[j]?(value|w):(value&w)
        }
        return value
       }
       let next=new Map();
       for(const p of reps(banks.get(`${bs[a]},${W}`).root)){
        let v=interval(a,p);assert(v===evalGame(F,bs,qs,a,p),"interval");stats.intervalStateChecks++;next.set(p,v);
       }
       vals=next;
      }
      assert(vals.get(0)===truth,"root");stats.acceptedGames++;
     }
    }
   }
  }
 }
 for(let n=1;n<=3;n++)for(let f=0;f<2**(2**n);f++)one(Array.from({length:2**n},(_,i)=>(f>>>i)&1),n);
 for(let n=4;n<=5;n++)for(let t=0;t<64;t++){let v=rng();one(Array.from({length:2**n},(_,i)=>(v>>>i)&1),n)}
 return stats
}
console.log(JSON.stringify(check(),null,2));
