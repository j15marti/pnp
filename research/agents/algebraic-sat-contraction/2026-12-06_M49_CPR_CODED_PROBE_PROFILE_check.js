function profileCheck(){
  let checks={profileDP:0,profileRelaxation:0,nonNestedWitness:0};
  function ok(x,m){if(!x)throw Error(m)}
  function wt(x){let k=0;while(x){x&=x-1;k++}return k}
  function code(basis){let a=[0];for(let v of basis)a=a.concat(a.map(x=>x^v));return a.sort((a,b)=>a-b)}
  function subspaces(C,r){let seen=new Set(),out=[];function go(U){if(U.length===1<<r){let s=U.join(",");if(!seen.has(s)){seen.add(s);out.push(U)}return}for(let x of C)if(!U.includes(x))go(U.concat(U.map(y=>y^x)).sort((a,b)=>a-b))}go([0]);return out}
  function losses(U,m){return Array.from({length:1<<m},(_,A)=>Math.log2(U.filter(x=>(x&A)===x).length))}
  function weights(U,m){let r=Math.log2(U.length),d=new Array(r+1).fill(m+1);d[0]=0;let ls=losses(U,m);for(let A=0;A<ls.length;A++)for(let l=1;l<=ls[A];l++)d[l]=Math.min(d[l],wt(A));return d}
  function dp(d,h,Q){let a=new Array(Q+1).fill(0);for(let i=0;i<h;i++){let b=new Array(Q+1).fill(0);for(let q=0;q<=Q;q++)for(let l=0;l<d.length;l++)if(d[l]<=q)b[q]=Math.max(b[q],l+a[q-d[l]]);a=b}return a}
  const inputs=[[3,[1,2,4]],[5,[7,28]],[7,[85,102,120]],[9,[7,408,480]]];
  for(let [m,basis] of inputs){
    const C=code(basis),k=basis.length,h=2,Q=h*m,global=weights(C,m);
    for(let r=1;r<=k;r++){
      let best=new Array(Q+1).fill(0),relax=dp(global.slice(0,r+1),h,Q);
      for(let U of subspaces(C,r)){
        let ls=losses(U,m),exact=new Array(Q+1).fill(0);
        for(let A=0;A<ls.length;A++)for(let B=0;B<ls.length;B++){let q=wt(A)+wt(B);exact[q]=Math.max(exact[q],ls[A]+ls[B])}
        for(let q=1;q<=Q;q++)exact[q]=Math.max(exact[q],exact[q-1]);
        let via=dp(weights(U,m),h,Q);
        for(let q=0;q<=Q;q++){ok(via[q]===exact[q],"same-U DP");checks.profileDP++;best[q]=Math.max(best[q],via[q]);}
      }
      for(let q=0;q<=Q;q++){ok(best[q]<=relax[q],"relaxation");checks.profileRelaxation++}
      if(m===9&&r===2){ok(global.join(",")==="0,3,6,9","global weights");ok(best[9]===2&&relax[9]===3,"strict relaxation");checks.nonNestedWitness++}
    }
  }
  return checks;
}
console.log(JSON.stringify(profileCheck(), null, 2));
