function check(){
 let checked=0, pins=0, myc=0, block=0;
 const pairs=(n)=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
 const product=(n,k,fn)=>{for(let i=0;i<k**n;i++){let v=i,a=[];for(let j=0;j<n;j++){a.push(v%k);v=Math.floor(v/k);}if(fn(a))return true;}return false};
 function build(g,edges,drop){
  let s=[],C=[],A=[],groups=[];
  function add(t,ext=false){let id=s.length;s.push(t);C.push(null);A.push(ext?2+t:2);return id;}
  function put(a,b,c){if(new Set([a,b,c]).size!==3||C[a])throw Error("clause");C[a]=[s[a],a,b,c];}
  let e={},n={},p={},k={};for(let t of [1,-1]){e[t]=add(t,true);n[t]=add(t);p[t]=add(t);k[t]=add(t,true);}
  for(let t of [1,-1]){put(e[t],n[t],p[t]);put(k[t],n[t],e[t]);put(n[t],e[t],e[-t]);put(p[t],e[t],e[-t]);}
  for(let i=0;i<g;i++){let d=add(-1),u=add(1),v=add(1);groups.push([d,u,v]);put(d,u,v);put(u,e[1],e[-1]);put(v,e[1],e[-1]);if(drop)put(add(-1,true),d,e[-1]);}
  for(let [i,j] of edges){let u=groups[Math.floor(i/3)][i%3],v=groups[Math.floor(j/3)][j%3];if(s[u]!==s[v])throw Error("direction");put(add(s[u],true),u,v);}
  function valid(w){return C.every(([t,a,b,c])=>t*(w[a]-w[b])>0||t*(w[a]-w[c])>0);}
  const height4=A.map((v,i)=>v===2?(s[i]===1?3:2):(s[i]===1?4:1));if(!valid(height4))throw Error("height4");
  return {groups,s,A,valid};
 }
 for(let mask=0;mask<64;mask++){
  let E=pairs(4).filter((_,i)=>mask>>i&1),F=E.flatMap(([u,v])=>[0,1,2].map(c=>[3*u+c,3*v+c]));
  let q=build(4,F,false);
  let color=product(4,3,a=>E.every(([u,v])=>a[u]!==a[v]));
  let actual=product(12,2,a=>{let w=q.A.slice();q.groups.flat().forEach((v,i)=>w[v]=2+q.s[v]*a[i]);let result=q.valid(w);if(result){let choice=q.groups.map((G,i)=>G.findIndex(v=>w[v]!==2));if(choice.some(v=>v<0)||E.some(([u,v])=>choice[u]===choice[v]))throw Error("projection");pins++;}return result;});
  if(color!==actual)throw Error("graph adapter");checked++;
 }
 const e=[];for(let i=0;i<5;i++){let j=(i+1)%5;e.push([i,j],[i,5+j],[j,5+i],[5+i,10]);}
 if(pairs(11).some(([i,j])=>false))throw Error("unused");
 if(product(11,3,a=>e.every(([u,v])=>a[u]!==a[v])))throw Error("Mycielski");
 for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)for(let k=j+1;k<11;k++){const has=(a,b)=>e.some(([u,v])=>(u===a&&v===b)||(u===b&&v===a));if(has(i,j)&&has(i,k)&&has(j,k))throw Error("triangle");myc++;}
 for(let g=1;g<=6;g++)for(let bad of [false,true]){
  const E=[];for(let i=0;i<g;i++){let a=6*i,L=bad?[a+1,a+2]:[a+1,a+4],R=bad?[a+4,a+5]:[a+2,a+5];for(let u of L)for(let v of R)E.push([u,v]);if(i)E.push([a-1,a+1]);}
  let q=build(2*g,E,true), found=product(2*g,2,a=>{let w=q.A.slice();for(let i=0;i<a.length;i++){let G=q.groups[i];w[G[1+a[i]]]=3;}return q.valid(w);});if(found===bad)throw Error("block");block++;
 }
 return {four_vertex_graphs:checked,valid_first_witnesses:pins,mycielski_triangle_tests:myc,block_pairs:block};
}
console.log(JSON.stringify(check()));
