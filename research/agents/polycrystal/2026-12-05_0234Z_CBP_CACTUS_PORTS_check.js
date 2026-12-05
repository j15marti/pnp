// CBP-1 finite checker, supplied rooted cactus supergraph (fresh child IDs). Run with node.
function check(){
let seed=927461;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const pick=n=>Math.floor(rnd()*n);
let cases=0,trials=0,calls=0,cycleRows=0,yes=0,no=0;
function sat2(n,clauses){
 calls++;let g=Array.from({length:2*n},()=>[]),h=Array.from({length:2*n},()=>[]);
 for(let [a,b] of clauses){g[a^1].push(b);h[b].push(a^1);g[b^1].push(a);h[a].push(b^1)}
 let seen=new Set(),ord=[];function dfs(i){if(seen.has(i))return;seen.add(i);for(let j of g[i])dfs(j);ord.push(i)}
 for(let i=0;i<2*n;i++)dfs(i);let comp=Array(2*n).fill(-1);
 function rev(i,c){if(comp[i]>=0)return;comp[i]=c;for(let j of h[i])rev(j,c)}
 for(let i=ord.length-1;i>=0;i--)rev(ord[i],i);
 for(let i=0;i<n;i++)if(comp[2*i]===comp[2*i+1])return false;return true;
}
function solve(n,blocks,cs,X){
 let child=Array.from({length:n},()=>[]),parent=Array.from({length:n},()=>[]),ns=Array.from({length:n},()=>new Set()),by=Array.from({length:n},()=>[]);
 function ports(b){return b.length===2?[b[1]]:[b[1],b[b.length-1]]}
 for(let b of blocks){child[b[0]].push(b);for(let j=1;j<b.length;j++)parent[b[j]]=b.length===2?[b[0]]:[b[j-1],b[(j+1)%b.length]];
 for(let j=0;j<(b.length===2?1:b.length);j++){let u=b[j],v=b[(j+1)%b.length];ns[u].add(v);ns[v].add(u)}}
 for(let c of cs)by[c[0]].push(c);
 let table=Array(n),msgs=new Map();const idx=s=>s+1;
 function local(v,a,sg){
  let nei=[...ns[v]], id=new Map(nei.map((u,i)=>[u,i]));let cnf=[];
  const lit=(u,s)=>4*id.get(u)+(s===1?2:0);
  const negunit=z=>cnf.push([z^1,z^1]);
  for(let u of nei)cnf.push([lit(u,-1)^1,lit(u,1)^1]);
  for(let [_,u,w,s] of by[v])cnf.push([lit(u,s),lit(w,s)]);
  for(let j=0;j<sg.length;j++)for(let s of [-1,1]){let z=lit(parent[v][j],s);if(s!==sg[j])negunit(z);else cnf.push([z,z])}
  for(let b of child[v]){let ps=ports(b),allowed=msgs.get(b)[a];
   if(!allowed.has(Array(ps.length).fill(0).join(',')))return false;
   for(let j=0;j<ps.length;j++)for(let s of [-1,1]){let q=Array(ps.length).fill(0);q[j]=s;if(!allowed.has(q.join(',')))negunit(lit(ps[j],s))}
   if(ps.length===2)for(let s of [-1,1])for(let t of [-1,1])if(!allowed.has([s,t].join(',')))cnf.push([lit(ps[0],s)^1,lit(ps[1],t)^1]);
  }
  return sat2(2*nei.length,cnf)
 }
 function msg(b,a){
  let out=new Set();const add=ss=>{for(let mask=0;mask<(1<<ss.length);mask++)out.add(ss.map((s,i)=>mask>>i&1?s:0).join(','))};
  if(b.length===2){for(let y=1;y<=X;y++){let s=Math.sign(y-a);if(table[b[1]][y][idx(-s)])add([s])}return out}
  for(let first of [-1,0,1]){
   let dp=Array.from({length:X+1},()=>[false,false,false]);
   for(let y=1;y<=X;y++)if(Math.sign(y-a)===first)dp[y][idx(-first)]=true;
   for(let j=1;j<b.length-1;j++){
    let nxt=Array.from({length:X+1},()=>[false,false,false]);
    for(let s of [-1,0,1]){
      let good=Array(X+1).fill(false);
      for(let y=1;y<=X;y++)for(let r of [-1,0,1])if(dp[y][idx(r)]&&table[b[j]][y][3*idx(r)+idx(s)])good[y]=true;
      let carry=false;
      if(s===1){for(let z=1;z<=X;z++){nxt[z][idx(-s)]=carry;carry=carry||good[z]}}
      else if(s===-1){for(let z=X;z>=1;z--){nxt[z][idx(-s)]=carry;carry=carry||good[z]}}
      else for(let z=1;z<=X;z++)nxt[z][idx(-s)]=good[z];
    }dp=nxt;cycleRows+=X;
   }
   let v=b[b.length-1];for(let y=1;y<=X;y++){let s=Math.sign(a-y);for(let r of [-1,0,1])if(dp[y][idx(r)]&&table[v][y][3*idx(r)+idx(s)])add([first,-s])}
  }return out;
 }
 for(let v=n-1;v>=0;v--){
  for(let b of child[v]){let arr=[];for(let a=1;a<=X;a++)arr[a]=msg(b,a);msgs.set(b,arr)}
  table[v]=[];for(let a=1;a<=X;a++){let r=[];if(!parent[v].length)r.push(local(v,a,[]));else if(parent[v].length===1){for(let s of [-1,0,1])r.push(local(v,a,[s]))}else for(let s of [-1,0,1])for(let t of [-1,0,1])r.push(local(v,a,[s,t]));table[v][a]=r}
 }return table[0].slice(1).map(r=>r[0])
}
function brute(n,cs,X){let a=Array(n).fill(1),out=Array(X).fill(false);function rec(i){if(i===n){trials++;if(cs.every(([v,u,w,s])=>Math.sign(a[u]-a[v])===s||Math.sign(a[w]-a[v])===s))out[a[0]-1]=true;return}for(let k=1;k<=X;k++){a[i]=k;rec(i+1)}}rec(0);return out}
function test(n,b,c,X){let a=solve(n,b,c,X),d=brute(n,c,X);cases++;if(d.some(Boolean))yes++;else no++;if(String(a)!==String(d))throw Error(JSON.stringify({n,b,c,X,a,d}))}
function possible(n,blocks){let ns=Array.from({length:n},()=>new Set());for(let b of blocks)for(let j=0;j<(b.length===2?1:b.length);j++){let u=b[j],v=b[(j+1)%b.length];ns[u].add(v);ns[v].add(u)}let c=[];for(let v=0;v<n;v++){let a=[...ns[v]];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let s of [-1,1])c.push([v,a[i],a[j],s])}return c}
let tri=[[0,1,2]],p=possible(3,tri);for(let m=0;m<64;m++)for(let X=1;X<=4;X++)test(3,tri,p.filter((_,i)=>m>>i&1),X);
for(let t=0;t<600;t++){let n=1,b=[];while(n<8){let r=pick(n),l=Math.min(8-n,1+pick(3));let a=[r];for(let j=0;j<l;j++)a.push(n++);b.push(a);if(n>=3&&rnd()<.25)break}let c=possible(n,b).filter(()=>rnd()<.45);for(let X=1;X<=3;X++)test(n,b,c,X)}
return {cases,trials,calls,cycleRows,yes,no,discrepancies:0}
}
console.log(JSON.stringify(check()));
