function check(){
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const rows=[];
  for(const [m,q] of [[1,4],[2,2],[2,3],[2,4],[3,2],[3,3]]){
    // 3x3 has 27 one-hot assignments; skip exhaustive subsets, use deterministic sample.
    const n=m*q, hot=[], bad=[];
    for(let x=0;x<(1<<n);x++){
      const sizes=Array.from({length:m},(_,i)=>pop((x>>(i*q))&((1<<q)-1)));
      if(sizes.every(v=>v===1))hot.push(x);
      if(sizes.some(v=>v===0))bad.push(x);
    }
    const full=(1<<hot.length)-1;
    for(let t=1;t<=q;t++){
      const masks=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)<=t);
      // For each bad input, a clause false there is specified by its set of variables.
      const allowable=bad.map(x=>Array.from(new Set(masks.map(v=>{
        let a=0;for(let i=0;i<hot.length;i++)if((x^hot[i])&v)a|=1<<i;
        return a;
      }))));
      const sound=s=>allowable.every(list=>list.some(a=>(s&~a)===0));
      let max=0, count=0, tested=0;
      if(hot.length<=16){
        // Exact downward closure for each bad input.
        const good=new Uint8Array(full+1);good.fill(1);
        for(const list of allowable){
          if(list.includes(full))continue;
          const possible=new Uint8Array(full+1);
          for(const a of list)possible[a]=1;
          for(let b=0;b<hot.length;b++)for(let s=0;s<=full;s++)if(!(s&(1<<b)))possible[s]|=possible[s|(1<<b)];
          for(let s=0;s<=full;s++)good[s]&=possible[s];
        }
        for(let s=1;s<=full;s++){tested++;if(good[s]){count++;max=Math.max(max,pop(s));if(pop(s)>t**m)throw Error("bound");}}
        if(max!==t**m)throw Error("sharpness");
      }else{
        let state=137;
        for(let z=0;z<2000;z++){
          state=(Math.imul(1664525,state)+1013904223)>>>0;
          const s=state&full;tested++;
          if(sound(s)){count++;max=Math.max(max,pop(s));if(pop(s)>t**m)throw Error("bound sample");}
        }
      }
      // Explicit product construction attains t^m, including sampled dimensions.
      let product=0;
      for(let i=0;i<hot.length;i++){
        if(Array.from({length:m},(_,j)=>((hot[i]>>(j*q))&((1<<q)-1))<(1<<t)).every(Boolean))product|=1<<i;
      }
      if(pop(product)!==t**m||!sound(product))throw Error("product construction");
      rows.push({m,q,t,tested,sound:count,maxObserved:max,attained:pop(product),exhaustive:hot.length<=16});
    }
  }
  return rows;
}
console.log(JSON.stringify(check(),null,2));
