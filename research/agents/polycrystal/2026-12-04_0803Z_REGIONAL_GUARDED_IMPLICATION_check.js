console.log((function checker(){
  let seed=0x16433183;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
  function ok(b,msg){if(!b)throw Error(msg)}
  const neg=a=>typeof a==="boolean"?!a:-a;
  function compile(n,x,clauses){
    const P=(v,k)=>k<=1?true:k>x?false:1+v*(x-1)+k-2;
    let out=[];const add=(...a)=>{if(a.includes(true))return;a=[...new Set(a.filter(v=>v!==false))];if(a.some(v=>a.includes(-v)))return;out.push(a)};
    for(let v=0;v<n;v++)for(let k=2;k<x;k++)add(neg(P(v,k+1)),P(v,k));
    for(let [s,a,b,c] of clauses)for(let k=1;k<=x;k++)if(s===1)add(P(a,k+1),neg(P(b,k)),neg(P(c,k)));else add(neg(P(a,k)),P(b,k+1),P(c,k+1));
    return {out,P,d:n*(x-1)}
  }
  function prepare(C,x,B){let bs=new Set(B),a=[];for(let cl of C.out){let g=[],p=[];for(let l of cl)(bs.has(Math.floor((Math.abs(l)-1)/(x-1)))?g:p).push(l);ok(p.length<=2,"not guarded");a.push([g,p])}return a}
  function evalGraph(pre,d,pins,extra=[]){
    const idx=l=>2*(Math.abs(l)-1)+(l<0?1:0),g=Array.from({length:2*d},()=>[]);
    const add=(p)=>{if(!p.length)return false;if(p.length===1)g[idx(-p[0])].push(idx(p[0]));else{g[idx(-p[0])].push(idx(p[1]));g[idx(-p[1])].push(idx(p[0]))}return true}
    for(let [guard,p] of pre){if(guard.some(l=>pins[Math.abs(l)]===(l>0)))continue;if(!add(p))return false}
    for(let l of extra)add([l]);
    // Bitset-like reach via independent graph DFS from every literal, exact circuit semantics.
    function reach(a,b){let todo=[a],seen=new Uint8Array(2*d);seen[a]=1;for(let i=0;i<todo.length;i++){let u=todo[i];if(u===b)return true;for(let v of g[u])if(!seen[v]){seen[v]=1;todo.push(v)}}return false}
    for(let v=0;v<d;v++)if(reach(2*v,2*v+1)&&reach(2*v+1,2*v))return false;
    return true
  }
  function pinsFor(C,x,B,vals){let p={};for(let v of B)for(let k=2;k<=x;k++)p[C.P(v,k)]=vals[v]>=k;return p}
  function native(clauses,a){return clauses.every(([s,v,b,c])=>s*(a[v]-a[b])>0||s*(a[v]-a[c])>0)}
  function brute(clauses,n,x,vals){let a=vals.slice(),count=0;function dfs(v){if(v===n){count++;return native(clauses,a)}if(a[v])return dfs(v+1);for(let k=1;k<=x;k++){a[v]=k;if(dfs(v+1))return true}a[v]=0;return false}let sat=dfs(0);return [sat,count]}
  function lift(pre,C,x,B,vals,n){let pin=pinsFor(C,x,B,vals),extra=[],ans=vals.slice();for(let v=0;v<n;v++)if(!B.includes(v)){for(let k=2;k<=x;k++){let l=C.P(v,k);extra.push(evalGraph(pre,C.d,pin,[...extra,-l])?-l:l)}ans[v]=1+extra.filter(l=>l>0&&Math.floor((l-1)/(x-1))===v).length}ok(evalGraph(pre,C.d,pin,extra),"lift graph");return ans}
  let tests=0,raw=0,lifts=0;
  for(let i=0;i<180;i++){let n=3+rnd(4),x=2+rnd(3),B=[0,1],clauses=[];for(let j=0;j<2+rnd(7);j++){let v=[B[rnd(B.length)]];while(v.length<3){let q=rnd(n);if(!v.includes(q))v.push(q)}if(rnd(2))v.reverse();clauses.push([rnd(2)?1:-1,...v])}let C=compile(n,x,clauses),pre=prepare(C,x,B);for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){let vals=Array(n).fill(0);vals[0]=a;vals[1]=b;let [want,c]=brute(clauses,n,x,vals);raw+=c;let got=evalGraph(pre,C.d,pinsFor(C,x,B,vals));ok(got===want,"random guarded projection");tests++;if(got){let sol=lift(pre,C,x,B,vals,n);ok(native(clauses,sol),"random lift");lifts++}}}
  function chain(m){const L=0,M=1,H=2;let next=3,C=[[1,M,L,H],[-1,M,L,H],[1,H,M,L]],guards=[],rails=[];for(let i=0;i<m;i++){let pair=[next++,next++];guards.push(pair);for(let g of pair)C.push([1,g,L,M])}for(let i=0;i<=m;i++){let p=next++,q=next++;rails.push([p,q]);C.push([-1,p,H,M],[-1,q,H,M],[1,M,p,q],[-1,L,p,q])}C.push([1,M,rails[0][0],H],[1,M,rails[m][1],H]);for(let i=0;i<m;i++)for(let g of guards[i])C.push([1,g,rails[i][1],rails[i+1][0]]);let outside=guards.flatMap(([a,b])=>[[-1,M,a,b],[1,H,a,b]]);return{C,outside,guards,rails,n:next}}
  let nativeContexts=0,nativeRaw=0,nativeLifts=0,joined=0,escape4=0,primePairs=0;
  for(let m=1;m<=4;m++){let {C,outside,guards,rails,n}=chain(m),B=[0,1,2,...guards.flat()],co=compile(n,3,C),pre=prepare(co,3,B);
    for(let mask=0;mask<2**(2*m);mask++){let vals=Array(n).fill(0);[vals[0],vals[1],vals[2]]=[1,2,3];for(let j=0;j<2*m;j++)vals[guards.flat()[j]]=2+((mask>>j)&1);let expected=guards.some(([a,b])=>vals[a]===3&&vals[b]===3);let got=evalGraph(pre,co.d,pinsFor(co,3,B,vals));ok(got===expected,"chain projection");nativeContexts++;if(m<=3){let [want,c]=brute(C,n,3,vals);nativeRaw+=c;ok(want===got,"raw chain")}if(got){let sol=lift(pre,co,3,B,vals,n);ok(native(C,sol),"chain lift");nativeLifts++}if(native(outside,vals)){ok(!got,"joined height3");joined++}}
    let sol=Array(n).fill(0);[sol[0],sol[1],sol[2]]=[1,2,4];for(let g of guards.flat())sol[g]=3;for(let i=0;i<=m;i++){let truth=i===0;sol[rails[i][0]]=truth?1:2;sol[rails[i][1]]=truth?2:1}ok(native([...C,...outside],sol),"height4 escape");escape4++;
  }
  for(let m=1;m<=8;m++){let fals=[];for(let mask=0;mask<2**m;mask++){let a=0;for(let i=0;i<m;i++)a|=1<<(2*i+((mask>>i)&1));fals.push(a)}for(let i=0;i<fals.length;i++)for(let j=i+1;j<fals.length;j++){let u=fals[i]|fals[j];ok(Array.from({length:m},(_,k)=>((u>>(2*k))&3)===3).some(Boolean),"distinct false contexts OR");primePairs++}}
  return {tests,raw,lifts,nativeContexts,nativeRaw,nativeLifts,joined,escape4,primePairs,failures:0};
})());
