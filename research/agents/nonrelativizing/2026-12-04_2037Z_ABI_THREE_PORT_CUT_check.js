"use strict";
function checker(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const pc=x=>{let r=0;while(x){r+=x&1;x>>>=1}return r};
 const prism=(k)=>{const edges=[],colors=[];for(let t=0;t<2;t++)for(let i=0;i<k;i++){colors.push((t+i)%2);edges.push([t*k+i,t*k+(i+1)%k]);if(t===0)edges.push([i,k+i])}return {colors,edges}};
 const sum=(A,B,u,v)=>{assert(A.colors[u]!==B.colors[v],"colors");let a=A.edges.filter(e=>e.includes(u)).map(e=>e[0]===u?e[1]:e[0]),b=B.edges.filter(e=>e.includes(v)).map(e=>e[0]===v?e[1]:e[0]);let ca=A.colors.map((_,i)=>i).filter(i=>i!==u),cb=B.colors.map((_,i)=>i).filter(i=>i!==v),ma=new Map(ca.map((x,i)=>[x,i])),mb=new Map(cb.map((x,i)=>[x,i+ca.length]));return {colors:ca.map(x=>A.colors[x]).concat(cb.map(x=>B.colors[x])),edges:A.edges.filter(e=>!e.includes(u)).map(e=>e.map(x=>ma.get(x))).concat(B.edges.filter(e=>!e.includes(v)).map(e=>e.map(x=>mb.get(x))),a.map((x,i)=>[ma.get(x),mb.get(b[i])]))}};
 let cuts=0,tables=0,assignments=0,positive=0;
 const analyze=G=>{
  let {colors,edges}=G,n=colors.length,adj=colors.map(()=>[]);edges.forEach(([a,b],i)=>{assert(colors[a]!==colors[b],"bipartite");adj[a].push(i);adj[b].push(i)});assert(adj.every(a=>a.length===3),"cubic");
  let sets=new Set();
  for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++)for(let k=j+1;k<edges.length;k++){
   let seen=1,stack=[0];while(stack.length){let a=stack.pop();for(let e of adj[a])if(e!==i&&e!==j&&e!==k){let b=edges[e][0]===a?edges[e][1]:edges[e][0];if(!(seen&(1<<b))){seen|=1<<b;stack.push(b)}}}
   let all=(1<<n)-1;if(seen!==all){let s=all^seen;let bd=edges.filter(([a,b])=>!!(s&(1<<a))!==!!(s&(1<<b)));assert(bd.length===3,"3-edge connectivity");if(pc(s)>1&&pc(seen)>1)sets.add(s)}
  }
  let all=(1<<n)-1,S=[...sets,all].sort((a,b)=>pc(a)-pc(b));cuts+=sets.size;
  for(let a of S)for(let b of S)assert(!(a&b)||(a&b)===a||(a&b)===b,"laminar");
  let result=new Map(),bound=s=>edges.map(([a,b],i)=>!!(s&(1<<a))!==!!(s&(1<<b))?i:-1).filter(i=>i>=0);
  for(let s of S){
   let kids=S.filter(t=>t!==s&&(t&s)===t&&!S.some(u=>u!==t&&u!==s&&(t&u)===t&&(u&s)===u));
   let covered=kids.reduce((a,b)=>a|b,0),own=colors.map((_,i)=>i).filter(i=>(s&(1<<i))&&!(covered&(1<<i)));
   let factors=own.map(v=>({ports:adj[v],ok:m=>colors[v]===0?(m===0||m===7):pc(m)===1})).concat(kids.map(t=>({ports:bound(t),ok:m=>result.get(t).has(m)})));
   let ports=bound(s),local=[...new Set(factors.flatMap(f=>f.ports))],pos=new Map(local.map((e,i)=>[e,i]));assert(local.length<26,"test size");
   let read=(m,es)=>es.reduce((v,e,i)=>v|(((m>>pos.get(e))&1)<<i),0),sig=new Set();
   for(let m=0;m<(1<<local.length);m++)if(factors.every(f=>f.ok(read(m,f.ports))))sig.add(read(m,ports));
   result.set(s,sig);
   if(s!==all){let vs=0,cs=0;for(let i=0;i<n;i++)if(s&(1<<i)){if(colors[i]===0)vs++;else cs++}assert(Math.abs(vs-cs)===1,"cut orientation");
    for(let m of sig)assert(((vs>cs?pc(m)+cs:cs-pc(m))%3+3)%3===0,"mod3");
    let possible=[];for(let m=0;m<8;m++)if(((vs>cs?pc(m)+cs:cs-pc(m))%3+3)%3===0)possible.push(m);
    if(sig.size){let fixed=[0,1,2].map(i=>[...sig].every(x=>(x>>i&1)===[...sig][0]>>i%32&1)); // checked again below, avoid precedence
     fixed=[0,1,2].map(i=>[...sig].every(x=>((x>>i)&1)===(([...sig][0]>>i)&1)));
     let reconstructed=possible.filter(x=>fixed.every((v,i)=>!v||((x>>i)&1)===(([...sig][0]>>i)&1)));assert(reconstructed.length===sig.size&&reconstructed.every(x=>sig.has(x)),"pins");
    }tables++;
   }
  }
  let vars=colors.map((c,i)=>c===0?i:-1).filter(i=>i>=0),index=new Map(vars.map((v,i)=>[v,i])),clauses=colors.map((c,i)=>c===1?i:-1).filter(i=>i>=0);
  let sat=false;for(let a=0;a<(1<<vars.length);a++){assignments++;if(clauses.every(v=>adj[v].reduce((r,e)=>r+((a>>index.get(edges[e].find(x=>x!==v)))&1),0)===1))sat=true}
  assert(sat===result.get(all).has(0),"root mismatch");positive+=sat?1:0;
 };
 let graphs=[prism(4),prism(6),prism(8)];
 let G=prism(4);for(let i=0;i<3;i++){G=sum(G,prism(i===1?6:4),G.colors.indexOf(i%2),prism(i===1?6:4).colors.indexOf(1-i%2));graphs.push(G)}
 graphs.forEach(analyze);return {graphs:graphs.length,cuts,tables,assignments,positive,discrepancies:0}
}
console.log(checker());
