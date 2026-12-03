function check(){
 const range=n=>Array.from({length:n},(_,i)=>i), bit=i=>1<<i, has=(s,i)=>Boolean(s&bit(i));
 function perms(a){return a.length?a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p])):[[]]}
 function graph(n,scopes){let a=range(n).map(()=>0);for(const s of scopes)for(let i=0;i<n;i++)if(has(s,i))a[i]|=s&~bit(i);return a}
 function dep(n,a,E,P){let seen=0, R=range(n).map(()=>0), B=R.slice(), need=R.slice();for(const u of P){if(!has(E,u)){let later=E&~seen, reach=0, add=a[u]&later;while(add&~reach){reach|=add;let next=0;for(let x=0;x<n;x++)if(has(reach,x))next|=a[x];add=next&later}R[u]=reach;let near=a[u];for(let x=0;x<n;x++)if(has(reach,x)){near|=a[x];need[x]|=bit(u)}B[u]=near&E&seen;need[u]=B[u]}seen|=bit(u)}return {R,need}}
 function close(G,need){let old=-1;while(old!==G){old=G;for(let x=0;x<need.length;x++)if(has(G,x))G|=need[x]}return G}
 function move(P,G){return P.filter(x=>has(G,x)).concat(P.filter(x=>!has(G,x)))}
 function val(n,E,P,F){function rec(j,x){if(j===n)return has(F,x);let v=P[j],a=rec(j+1,x);return has(E,v)?a||rec(j+1,x|bit(v)):a&&rec(j+1,x|bit(v))}return rec(0,0)}
 function tables(n,scopes){let all=(1<<(1<<n))-1, out=new Set([all]);for(const s of scopes){let vs=range(n).filter(x=>has(s,x)), fs=[];for(let f=0;f<(1<<(1<<vs.length));f++){let b=0;for(let x=0;x<(1<<n);x++){let y=vs.reduce((z,v,i)=>z+(has(x,v)?bit(i):0),0);if(has(f,y))b|=bit(x)}fs.push(b)}out=new Set([...out].flatMap(x=>fs.map(f=>x&f)))}return [...out]}
 let scopeSystems=0,orderPairs=0,gameEvals=0,guardTests=0,closureChecks=0,randomSystems=0;
 for(let sys=0;sys<128;sys++){let n=3,S=range(7).filter(j=>has(sys,j)).map(j=>j+1),a=graph(n,S),P=perms(range(n)),F=tables(n,S);scopeSystems++;
  for(let E=0;E<8;E++){let ds=P.map(p=>dep(n,a,E,p).R.join(",")),vals=P.map(p=>F.map(f=>val(n,E,p,f)?1:0).join(""));gameEvals+=P.length*F.length;
   for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){if((ds[i]===ds[j])!==(vals[i]===vals[j]))throw Error("signature");orderPairs++}
  }
 }
 function guards(n,a,E,P){let base=dep(n,a,E,P),safe=[];for(let G=0;G<(1<<n);G++){let good=dep(n,a,E,move(P,G)).R.join(",")===base.R.join(",");if(good!==(close(G,base.need)===G))throw Error("guard");if(good)safe.push(G);guardTests++}
  for(let G=0;G<(1<<n);G++){let intersection=safe.filter(H=>(H&G)===G).reduce((x,y)=>x&y,(1<<n)-1);if(intersection!==close(G,base.need))throw Error("closure");closureChecks++}}
 let n=4,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push(bit(i)|bit(j));for(let mask=0;mask<64;mask++){let a=graph(n,edges.filter((_,j)=>has(mask,j)));for(let E=0;E<16;E++)guards(n,a,E,range(n))}
 let seed=0x3d2a8f67;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 for(let k=0;k<500;k++){let n=5+rnd(3),a=graph(n,range(2*n).map(()=>1+rnd((1<<n)-1))),P=range(n);for(let i=n-1;i>0;i--){let j=rnd(i+1);[P[i],P[j]]=[P[j],P[i]]}guards(n,a,rnd(1<<n),P);randomSystems++}
 return {scopeSystems,orderPairs,gameEvals,guardTests,closureChecks,randomSystems};
}
console.log(check());
