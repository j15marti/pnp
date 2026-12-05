/* Deterministic finite checks, no asymptotic inference. */
console.log((function check(){
 let seed=23117; function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 function sat(F,n,a){return F.every(c=>c.some(l=>Boolean(a&(1<<(Math.abs(l)-1)))===(l>0)))}
 function brute(F,n){for(let a=0;a<(1<<n);a++)if(sat(F,n,a))return true;return false}
 function two(F,n){if(F.some(c=>!c.length))return false;let R=Array.from({length:2*n},(_,i)=>Array.from({length:2*n},(_,j)=>i===j));let id=l=>2*(Math.abs(l)-1)+(l<0?1:0);
 for(let c of F){if(c.length>2)throw Error('wide');let a=id(c[0]),b=id(c[c.length-1]);R[a^1][b]=R[b^1][a]=true}
 for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++)if(R[i][k])for(let j=0;j<2*n;j++)R[i][j] ||=R[k][j];return !Array.from({length:n},(_,i)=>R[2*i][2*i+1]&&R[2*i+1][2*i]).some(Boolean)}
 function bd(F,b,S=[]){let s=new Set(S),w=F.find(c=>c.filter(l=>!s.has(Math.abs(l))).length>2);if(!w)return S;if(!b)return null;for(let l of w.filter(l=>!s.has(Math.abs(l))).slice(0,3)){let r=bd(F,b-1,[...S,Math.abs(l)]);if(r)return r}return null}
 function solve(F,n){let S;for(let b=0;b<=n;b++){S=bd(F,b);if(S)break}for(let a=0;a<(1<<S.length);a++){let v=new Map(S.map((x,i)=>[x,Boolean(a&(1<<i))]));let G=F.filter(c=>!c.some(l=>v.has(Math.abs(l))&&v.get(Math.abs(l))===(l>0))).map(c=>c.filter(l=>!v.has(Math.abs(l))));if(two(G,n))return true}return false}
 let counts={local:0,requests:0,nonzeroBackdoor:0,theta:0,thetaRankAssignments:0,thetaBoundaryPatterns:0};
 for(let trial=0;trial<500;trial++){
  let d=2+rnd(3), n=2*d, exact=[];for(let t=0;t<3**d;t++){if(rnd(3)===0)continue;let q=t,m=0;for(let i=0;i<d;i++){let z=q%3;q=Math.floor(q/3);if(z)m|=1<<(2*i+z-1)}exact.push(m)}
  let allow=a=>exact.some(e=>(e&a)===a);let F=[];for(let a=0;a<(1<<n);a++)if(!allow(a)&&Array.from({length:n},(_,i)=>i).filter(i=>a&(1<<i)).every(i=>allow(a^(1<<i))))F.push(Array.from({length:n},(_,i)=>i).filter(i=>a&(1<<i)).map(i=>-i-1));
  for(let a=0;a<(1<<n);a++){if(allow(a)!==sat(F,n,a))throw Error('request mismatch');counts.requests++}
  for(let j=0;j<8;j++){let a=1+rnd(n),b=1+rnd(n-1);if(b>=a)b++; F.push([a,b])} if(brute(F,n)!==solve(F,n))throw Error('backdoor mismatch');counts.local++;
  let b=0;while(!bd(F,b))b++;if(b)counts.nonzeroBackdoor++;
 }
 for(let trial=0;trial<180;trial++){
  let paths=[],n=2;for(let j=0;j<3;j++){let p=[0];for(let l=0,L=1+rnd(2);l<L;l++)p.push(n++);p.push(1);paths.push(p)}
  let adj=Array.from({length:n},()=>[]);for(let p of paths)for(let j=1;j<p.length;j++){adj[p[j-1]].push(p[j]);adj[p[j]].push(p[j-1])}
  let X=2+rnd(2), tables=adj.map(a=>Array.from({length:X},()=>Array.from({length:3**a.length},()=>rnd(5)!==0)));
  let code=s=>s.reduce((v,x,i)=>v+(x+1)*3**i,0), sg=Math.sign;
  let exact=new Set();for(let m=0;m<X**n;m++){counts.thetaRankAssignments++;let q=m,a=[];for(let i=0;i<n;i++){a.push(q%X);q=Math.floor(q/X)}if(adj.slice(1).every((ls,j)=>tables[j+1][a[j+1]][code(ls.map(u=>sg(a[u]-a[j+1])))]))exact.add(a[0]+':'+code(adj[0].map(u=>sg(a[u]-a[0]))))}
  let got=new Set();
  for(let A=0;A<X;A++)for(let B=0;B<X;B++)for(let i=0;i<27;i++)for(let j=0;j<27;j++){
   counts.thetaBoundaryPatterns++;let decode=z=>Array.from({length:3},(_,k)=>Math.floor(z/3**k)%3-1),f=decode(i),g=decode(j);if(!tables[1][B][j])continue;
   let good=paths.every((p,k)=>{
    let row=[];for(let v=0;v<X;v++)if(sg(v-A)===f[k])row.push([v,-f[k]]);
    for(let l=1;l<p.length-1;l++){let u=p[l],next=[];for(let [v,prev] of row)for(let c=0;c<X;c++){if(l===p.length-2&&(c!==B||sg(v-B)!==g[k]))continue;let signs=adj[u].map(w=>w===p[l-1]?prev:sg(c-v));if(tables[u][v][code(signs)])next.push([c,sg(v-c)])}row=next}
    return row.length>0
   });if(good)got.add(A+':'+i)
  }
  if(exact.size!==got.size||[...exact].some(v=>!got.has(v)))throw Error('theta mismatch');counts.theta++;
 }
 return counts
})());
