const result = (function mixedChecker(){
  const assert=(x,m)=>{if(!x)throw Error(m)};
  const lits=Array.from({length:8},(_,s)=>[0,1,2].map(i=>({v:i,pos:!!(s&(1<<i))})));
  function satAt(F,x){return F.every(c=>c.some(l=>!!(x&(1<<l.v))===l.pos))}
  function localWitness(c,x){let count=0;for(let s=0;s<8;s++){let p=0,ok=true;for(let j=0;j<3;j++){if(s&(1<<j)){p^=1;ok&&=(!!(x&(1<<c[j].v))===c[j].pos)}}if(p&&ok)count++}return count}
  function forestSolve(F,n){
    const V=n+F.length, E=F.flatMap((c,i)=>c.map(l=>({u:l.v,v:n+i,pos:l.pos})));
    const par=Array.from({length:V},(_,i)=>i), find=i=>{while(i!==par[i])i=par[i];return i};
    const adj=Array.from({length:V},()=>[]), fixed=Array.from({length:V},()=>[]), cut=[];
    E.forEach((e,i)=>{let a=find(e.u),b=find(e.v);if(a===b){cut.push(i);fixed[e.u].push(i);fixed[e.v].push(i)}else{par[a]=b;adj[e.u].push(i);adj[e.v].push(i)}});
    const val=Array(E.length).fill(0),other=(e,v)=>E[e].u===v?E[e].v:E[e].u;
    let trials=0; const roots=[]; const seen=new Set();
    for(let v=0;v<V;v++){let q=find(v);if(!seen.has(q)){seen.add(q);roots.push(v)}}
    assert(cut.length===E.length-V+roots.length,"cycle rank");
    function rec(v,pe){
      const kids=adj[v].filter(e=>e!==pe).map(e=>[e,rec(other(e,v),e)]);
      const permit=(pv)=>{
        if(v<n){
          for(let x=0;x<=1;x++){
            const good=(e,b)=>!b||!!x===E[e].pos;
            if(pe>=0&&!good(pe,pv))continue;
            if(!fixed[v].every(e=>good(e,val[e])))continue;
            if(kids.every(([e,mask])=>[0,1].some(b=>(mask&(1<<b))&&good(e,b))))return true;
          }return false;
        }
        let parity=pe<0?0:pv;for(const e of fixed[v])parity^=val[e];
        let mask=1<<parity;for(const [,km] of kids){let nm=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)if((mask&(1<<a))&&(km&(1<<b)))nm|=1<<(a^b);mask=nm}
        return !!(mask&2);
      }
      return pe<0?(permit(0)?1:0):(+permit(0)|(+permit(1)<<1));
    }
    for(let g=0;g<2**cut.length;g++){trials++;cut.forEach((e,i)=>val[e]=(g>>i)&1);if(roots.every(v=>rec(v,-1)))return {sat:true,b:cut.length,trials}}
    return {sat:false,b:cut.length,trials};
  }
  function quantify(prefix,leaf,i=0,x=0){if(i===prefix.length)return leaf(x);const a=quantify(prefix,leaf,i+1,x),b=quantify(prefix,leaf,i+1,x|(1<<i));return prefix[i]?a&&b:a||b}
  let local=0,forms=0,quant=0,trials=0,unsat=0;
  for(let f=0;f<256;f++){
    const F=lits.filter((_,i)=>f&(1<<i));forms++;
    for(let x=0;x<8;x++)for(const c of F){const t=c.filter(l=>!!(x&(1<<l.v))===l.pos).length;assert(localWitness(c,x)===(t?2**(t-1):0),"gadget count");local++}
    const P=x=>F.every(c=>localWitness(c,x)>0), expected=Array.from({length:8},(_,x)=>satAt(F,x)).some(Boolean);
    const out=forestSolve(F,3);assert(out.sat===expected,"forest solver");trials+=out.trials;if(!expected)unsat++;
    for(let a=0;a<8;a++){const pre=Array.from({length:3},(_,i)=>!!(a&(1<<i)));assert(quantify(pre,x=>satAt(F,x))===quantify(pre,P),"quantified positive");assert(quantify(pre,x=>!satAt(F,x))===quantify(pre,x=>!P(x)),"quantified negative");quant+=2}
  }
  assert(unsat===1,"eight-clause control");
  return {forms,local,quant,trials,unsat,discrepancies:0};
})();
console.log(JSON.stringify(result,null,2));
