// CRP-1 independent seeded checker; run with node.
function check(){
 let seed=123456789; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let nodes=0,profiles=0,contexts=0,tests=0;
 function assign(S,t){return new Map(S.map((v,i)=>[v,(t>>i&1)?1:-1]));}
 function energy(J,h,S,x){let e=0;for(let i=0;i<S.length;i++){let v=S[i];e+=h[v]*x.get(v);for(let j=0;j<i;j++)e+=J[v][S[j]]*x.get(v)*x.get(S[j]);}return e}
 function field(J,S,O,x){return O.map(v=>S.reduce((sum,u)=>sum+J[v][u]*x.get(u),0))}
 function insert(tab,p,e,x){let k=p.join(",");if(!tab.has(k)||tab.get(k).e>e)tab.set(k,{p,e,x})}
 function rec(J,h,S,V){
  let O=V.filter(v=>!S.includes(v)),tab=new Map();
  if(S.length===1){for(let b=0;b<2;b++){let x=assign(S,b);insert(tab,field(J,S,O,x),energy(J,h,S,x),x)}}
  else{let cut=1+rnd(S.length-1),A=S.slice(0,cut),B=S.slice(cut),ta=rec(J,h,A,V),tb=rec(J,h,B,V);
   for(let a of ta.values())for(let b of tb.values()){
    let x=new Map([...a.x,...b.x]),cross=0;for(let u of A)for(let v of B)cross+=J[u][v]*a.x.get(u)*b.x.get(v);
    insert(tab,field(J,S,O,x),a.e+b.e+cross,x);
   }}
  let ref=new Map();for(let t=0;t<(1<<S.length);t++){let x=assign(S,t);insert(ref,field(J,S,O,x),energy(J,h,S,x),x)}
  if(tab.size!==ref.size)throw Error("size");
  for(let [k,a] of tab){if(a.e!==ref.get(k).e||a.e!==energy(J,h,S,a.x))throw Error("energy");profiles++}
  for(let t=0;t<(1<<O.length);t++){
   let y=assign(O,t),f=a=>a.e+a.p.reduce((s,p,i)=>s+p*y.get(O[i]),0);
   if(Math.min(...Array.from(tab.values(),f))!==Math.min(...Array.from(ref.values(),f)))throw Error("context");contexts++;
  }
  nodes++;return tab;
 }
 for(let i=0;i<240;i++){let n=2+rnd(7),V=Array.from({length:n},(_,i)=>i),J=V.map(()=>V.map(()=>0)),h=V.map(()=>rnd(7)-3);for(let v of V)for(let u=0;u<v;u++)J[u][v]=J[v][u]=rnd(7)-3;rec(J,h,V,V);tests++}
 // Exact (s+1)^r distinct profiles on a cut with r disjoint all-one blocks.
 let blockChecks=0;
 for(let r=1;r<=4;r++)for(let s=1;s<=4;s++){let seen=new Set();for(let x=0;x<(1<<(r*s));x++){let a=[];for(let j=0;j<r;j++){let c=0;for(let k=0;k<s;k++)c+=((x>>(j*s+k))&1)?1:-1;a.push(c)}seen.add(a.join(","))}if(seen.size!==(s+1)**r)throw Error("block count");blockChecks++}
 return {tests,nodes,profiles,contexts,blockChecks,discrepancies:0}
}
console.log(JSON.stringify(check()));
