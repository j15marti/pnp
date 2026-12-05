function checkM49(){
  let counts={randomPrograms:0,gradientBits:0,aliasOps:0,toeplitzCases:0,gf4TruthTables:0,gf4Assignments:0};let seed=912831;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const assert=x=>{if(!x)throw Error("assertion")};
  function step(st,o,U,Y){const [k,d,a,b]=o;if(k==="y")st[d]=Y[a];else if(k==="u")st[d]=U[a];else if(k==="c")st[d]=a;else if(k==="+")st[d]=st[a]^st[b];else st[d]=st[a]&st[b]}
  function rev(P,U,Y,R,out,base){let st=Array(R).fill(0),adj=Array(R).fill(0),cache=Array(Y.length).fill(0),first=Array(Y.length).fill(-1),emit=Array(Y.length).fill(-1);
    P.forEach((o,i)=>{if(o[0]==="y"&&first[o[2]]<0)first[o[2]]=i});adj[out]=1;
    function go(l,h,start){if(h-l<=base){let x=start.slice(),log=[];for(let i=l;i<h;i++){let o=P[i];log.push([x[o[2]]||0,x[o[3]]||0]);step(x,o,U,Y)}for(let i=h-1;i>=l;i--){let [k,d,a,b]=P[i],v=adj[d];adj[d]=0;let [A,B]=log[i-l];if(k==="y"){cache[a]^=v;if(first[a]===i){assert(emit[a]===-1);emit[a]=cache[a];cache[a]=0}}else if(k==="+"){adj[a]^=v;adj[b]^=v}else if(k==="*"){adj[a]^=v&B;adj[b]^=v&A}}return}let mid=(l+h)>>1,x=start.slice();for(let i=l;i<mid;i++)step(x,P[i],U,Y);go(mid,h,x);go(l,mid,start)}
    go(0,P.length,st);return emit;
  }
  function dual(P,U,Y,R,out,j){let st=Array(R).fill(0),d=Array(R).fill(0);for(let o of P){let [k,z,a,b]=o;let v=k==="y"?+(a===j):k==="+"?d[a]^d[b]:k==="*"?((d[a]&st[b])^(st[a]&d[b])):0;step(st,o,U,Y);d[z]=v}return d[out]}
  for(let t=0;t<1000;t++){let R=5,m=4,U=Array(7).fill(0).map(()=>rng(2)),Y=Array(m).fill(0).map(()=>rng(2)),P=Array.from({length:m},(_,i)=>["y",i,i]);for(let k=0;k<31;k++){let op=["y","u","c","+","*"][rng(5)],z=rng(R),a=rng(R),b=rng(R);if(op==="y")a=rng(m);else if(op==="u")a=rng(U.length);else if(op==="c")a=rng(2);else if(a===z||b===z||a===b)counts.aliasOps++;P.push([op,z,a,b])}let out=rng(R),r=rev(P,U,Y,R,out,1+rng(8));for(let j=0;j<m;j++){assert(r[j]===dual(P,U,Y,R,out,j));counts.gradientBits++}counts.randomPrograms++}
  for(let t=0;t<256;t++){let n=8,m=4,G=Array(n+m-1).fill(0).map(()=>rng(2)),U=Array(n).fill(0).map(()=>rng(2)),P=[["c",0,0]];for(let i=0;i<m;i++){P.push(["c",1,0]);for(let j=0;j<n;j++)if(G[j-i+m-1])P.push(["u",2,j],["+",1,1,2]);P.push(["y",3,i],["*",1,1,3],["+",0,0,1])}let out=rev(P,U,Array(m).fill(0),4,0,4);for(let i=0;i<m;i++){let e=0;for(let j=0;j<n;j++)e^=U[j]&G[j-i+m-1];assert(out[i]===e);counts.gradientBits++}counts.toeplitzCases++}
  function mul(a,b){let z=0;for(let i=0;i<2;i++){if((b>>i)&1)z^=a<<i}if(z&4)z^=7;return z}
  for(let F=0;F<256;F++){let parity=0,val=0;for(let a=0;a<64;a++){let x=a&7,v=a>>3;if(v!==(x^7)||!((F>>x)&1))continue;let wt=1;for(let j=0;j<6;j++)wt=mul(wt,((a>>j)&1)?2:3);val^=wt;parity^=1;counts.gf4Assignments++}assert(val===parity);counts.gf4TruthTables++}
  // Frobenius control: y^2 agrees on the cube but has zero formal derivative.
  let P=[["y",0,0],["*",0,0,0]];assert(rev(P,[],[0],1,0,1)[0]===0);let x=[0];step(x,P[0],[],[1]);step(x,P[1],[],[1]);assert(x[0]===1);
  return counts;
}
console.log(JSON.stringify(checkM49(),null,2));
