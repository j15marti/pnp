function check(){
  let seed=92136;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
  const lit=(l,a)=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0);
  function compile(nu,nv,rows){
    let n=nu, clauses=[];const fresh=()=>++n, add=(...c)=>clauses.push(c);
    const mode=fresh(); // true=paths; false=active empty core
    const empties=[], edges=[];
    for(const [g,e] of rows){
      if(e.length===0){let x=fresh();empties.push(x);for(const l of g)add(-x,-l)}
      else if(e.length===1)edges.push([-e[0],e[0],g]);
      else {edges.push([-e[0],e[1],g]);edges.push([-e[1],e[0],g])}
    }
    add(mode,...empties);
    const pAdd=(...c)=>add(-mode,...c);
    function oneOr(xs){const z=fresh();pAdd(-z,...xs);for(const x of xs)pAdd(-x,z);return z}
    function amo(xs){let prev=0;for(let i=0;i<xs.length;i++){let x=xs[i];if(prev)pAdd(-prev,-x);if(i+1<xs.length){let z=fresh();pAdd(-x,z);if(prev)pAdd(-prev,z);prev=z}}}
    const piv=Array.from({length:nv},fresh);pAdd(...piv);amo(piv);
    for(let dir=0;dir<2;dir++){
      const inA=Array.from({length:2*nv},()=>[]),outA=Array.from({length:2*nv},()=>[]);
      const ix=l=>2*(Math.abs(l)-1)+(l<0?1:0);
      for(const [a,b,g] of edges){let x=fresh();outA[ix(a)].push(x);inA[ix(b)].push(x);for(const l of g)pAdd(-x,-l)}
      for(let j=0;j<2*nv;j++){
        const incoming=oneOr(inA[j]),outgoing=oneOr(outA[j]);amo(inA[j]);amo(outA[j]);
        const p=piv[j>>1],source=(j%2===dir);
        if(source){pAdd(-p,-incoming);pAdd(-p,outgoing)}
        else {pAdd(-p,incoming);pAdd(-p,-outgoing)}
        pAdd(p,-incoming,outgoing);pAdd(p,incoming,-outgoing);
      }
    }
    return {n,clauses}
  }
  function sat(cs,assign=[]){
    const a=assign.slice();
    while(true){let changed=false, best=null;
      for(const c of cs){let ok=false,open=[];for(const l of c){let x=a[Math.abs(l)];if(x===undefined)open.push(l);else if(x===(l>0)){ok=true;break}}
        if(ok)continue;if(!open.length)return false;if(open.length===1){a[Math.abs(open[0])]=open[0]>0;changed=true;break}
        if(best===null||open.length<best.length)best=open;
      }
      if(changed)continue;if(best===null)return true;let v=Math.abs(best[0]);a[v]=true;if(sat(cs,a))return true;a[v]=false;return sat(cs,a)
    }
  }
  function residualUnsat(nv,rows,u){for(let v=0;v<(1<<nv);v++)if(rows.every(([g,e])=>g.some(l=>lit(l,u))||e.some(l=>lit(l,v))))return false;return true}
  let pointwise=0,global=0,chain=0,maxRatio=0;
  function trial(nu,nv,rows){let {clauses}=compile(nu,nv,rows);let any=false;
    for(let u=0;u<(1<<nu);u++){let a=[];for(let i=1;i<=nu;i++)a[i]=lit(i,u);let expected=residualUnsat(nv,rows,u);if(sat(clauses,a)!==expected)throw Error("pointwise mismatch");pointwise++;any||=expected}
    if(sat(clauses)!==any)throw Error("global mismatch");global++;
    const src=1+nu+nv+rows.reduce((s,[g,e])=>s+1+g.length+e.length,0);maxRatio=Math.max(maxRatio,clauses.reduce((s,c)=>s+c.length,0)/src)
  }
  for(let t=0;t<450;t++){let nu=rand(3),nv=rand(4),rows=[];for(let j=rand(8);j>0;j--){let g=[],e=[];for(let k=nu?rand(4):0;k>0;k--)g.push((rand(nu)+1)*(rand(2)?1:-1));for(let k=nv?rand(3):0;k>0;k--)e.push((rand(nv)+1)*(rand(2)?1:-1));rows.push([g,e])}trial(nu,nv,rows)}
  for(let t=0;t<150;t++){let nu=3,m=1+rand(5),cnf=Array.from({length:m},()=>Array.from({length:1+rand(3)},()=> (1+rand(nu))*(rand(2)?1:-1)));let rows=[[[],[1]],[[],[-(m+1)]]];for(let i=0;i<m;i++)for(const l of cnf[i])rows.push([[-l],[-(i+1),i+2]]);
    for(let u=0;u<8;u++){if(residualUnsat(m+1,rows,u)!==cnf.every(c=>c.some(l=>lit(l,u))))throw Error("chain mismatch");chain++}trial(nu,m+1,rows)}
  return {pointwise,global,chain,maxRatio,discrepancies:0}
}
console.log(JSON.stringify(check()));
