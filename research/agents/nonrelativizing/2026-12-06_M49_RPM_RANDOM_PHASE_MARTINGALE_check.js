function main() {
  let seed=0x6a09e667, assertions=0, runs=0, leavesTested=0, successes=0, nonlinear=0;
  function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function ck(b){assertions++;if(!b)throw Error("assertion "+assertions)}
  function rank(rows,m){let basis=Array(m).fill(0),r=0;for(let [u] of rows){for(let j=m-1;j>=0&&u;j--)if(u&(1<<j)){if(basis[j])u^=basis[j];else{basis[j]=u;r++;break;}}}return r}
  function parity(u){let x=0;while(u){x^=1;u&=u-1}return x}
  function good(rows,y){return rows.every(([u,b])=>parity(u&y)===b)}
  const pow=n=>1n<<BigInt(n);
  for(let trial=0;trial<160;trial++){
    const m=2+rng(3),D=5+rng(4),y=rng(1<<m),t=1+rng(5);
    let nodes=[], leaves=[];
    function tree(depth,history,rows){
      const n={depth,history,rows,edges:[],L:0};nodes.push(n);
      if(depth===D || (depth>=m && rng(8)===0)){leaves.push(n);return n}
      for(let b=0;b<2;b++){
        let out=[];
        const count=1+rng(3);
        for(let j=0;j<count;j++){
          const u=1+rng((1<<m)-1), correct=parity(u&y);
          out.push([u,rng(5)===0?1-correct:correct]);
        }
        const c=tree(depth+1,history.concat([{n,out}]),rows.concat(out));
        n.edges.push({c,out});
      }
      return n;
    }
    const root=tree(0,[],[]);
    function numerator(n,k,rows=[]){
      if(k===0 || n.edges.length===0)return good(rows,y)?pow(k+rank(rows,m)):0n;
      return n.edges.reduce((a,e)=>a+numerator(e.c,k-1,rows.concat(e.out)),0n);
    }
    // numerator / 2^k = E[1_correct 2^rank] with padding at stop.
    for(let n of nodes){
      let num=numerator(n,t),den=pow(t);
      while(num>den*pow(n.L))n.L++;
      ck(num<=den*pow(n.L));
    }
    let pre=0n;
    for(let s=0;s<t;s++)pre+=numerator(root,s)*pow(t-s);
    while(pre>BigInt(t)*pow(t+root.L))root.L++;
    ck(pre<=BigInt(t)*pow(t+root.L));
    let terms=[],allTerms=[],successTerms=[];
    for(let leaf of leaves){
      const h=leaf.history,T=h.length,CM=h.reduce((a,x)=>a+x.n.L,0);
      const C=good(leaf.rows,y)&&rank(leaf.rows,m)===m;
      if(C)successes++;
      let exps=[],rankSum=0,chargeSum=0;
      for(let s=0;s<t;s++){
        const pref=h.slice(0,s).flatMap(x=>x.out);
        let R=rank(pref,m),L=root.L;
        for(let i=s;i<T;i+=t){R+=rank(h.slice(i,i+t).flatMap(x=>x.out),m);L+=h[i].n.L;}
        ck(!C||R>=m);
        rankSum+=R;chargeSum+=L;
        exps.push(R-L);
        if(good(leaf.rows,y))allTerms.push(R-L-leaf.depth);
        if(C)successTerms.push(R-L-leaf.depth);
      }
      ck(chargeSum===t*root.L+CM);
      if(C){
        const minimum=Math.min(...exps),sum=exps.reduce((a,e)=>a+pow(e-minimum),0n);
        const target=m*t-t*root.L-CM-t*minimum;
        ck(target<0 || sum**BigInt(t)>=BigInt(t)**BigInt(t)*pow(target));
        for(let x=0;x<=m+1;x++)if(t*(m-root.L-x)>=CM)terms.push({x,depth:leaf.depth});
      }
      leavesTested++;
    }
    function checkMass(es){const base=Math.min(0,...es);const num=es.reduce((a,e)=>a+pow(e-base),0n);ck(num<=BigInt(t)*pow(-base))}
    checkMass(allTerms);checkMass(successTerms);
    for(let x=0;x<=m+1;x++){
      const num=terms.filter(v=>v.x===x).reduce((a,v)=>a+pow(D-v.depth),0n);
      ck(num*pow(x)<=pow(D));
    }
    runs++;
  }
  // Two large Boolean solution sets can have a singleton intersection.
  for(let m=3;m<=16;m++){
    const n=1<<m; let a=0,b=0,ab=0;
    for(let x=0;x<n;x++){
      const A=(x&1)===0, B=(x&1)===1||x===0;
      a+=+A;b+=+B;ab+=+(A&&B);
    }
    ck(a===n/2);ck(b===n/2+1);ck(ab===1);ck(a*b>n*ab);nonlinear++;
  }
  return {runs,leavesTested,successes,nonlinear,assertions};
}
console.log(JSON.stringify(main(),null,2));
