/* Run with node. Exact GF(2) checks, no external dependencies. */
function check(){
 let graphChecks=0,cutChecks=0,rankChecks=0,partialChecks=0,selectorChecks=0;
 const assert=(x)=>{if(!x)throw Error("mismatch")};
 function rank(rows){const piv=new Map();for(let a of rows){while(a){let j=a.toString(2).length-1;if(piv.has(j))a^=piv.get(j);else{piv.set(j,a);break}}}return piv.size}
 const pop=x=>x.toString(2).replace(/0/g,"").length;
 function independent(x,edges){return edges.every(([a,b])=>!((x>>a&1)&&(x>>b&1)))}
 function pack(edges,left){let cross=edges.filter(([a,b])=>((left>>a&1)!=(left>>b&1))).map(([a,b])=>(left>>a&1)?[a,b]:[b,a]);let result=[];while(cross.length){let [a,b]=cross[0];result.push([a,b]);let forbidden=new Set([a,b]);for(let [v,w] of edges){if(v===a||v===b)forbidden.add(w);if(w===a||w===b)forbidden.add(v)}cross=cross.filter(([v,w])=>!forbidden.has(v)&&!forbidden.has(w))}return result}
 function graph(n,edges){graphChecks++;let C=edges.length;
  for(let x=0;x<1<<n;x++){let ok=true;for(let j=0;j<2**Math.ceil(Math.log2(Math.max(1,C)));j++){let terms=1;for(let k=0;k<C;k++){let [a,b]=edges[k];terms^=Number(k===j)*(x>>a&1)*(x>>b&1)}ok=ok&&!!terms;selectorChecks++}assert(ok===independent(x,edges))}
  for(let cut=1;cut<(1<<n)-1;cut++){if(pop(cut)!==Math.floor(n/2))continue;cutChecks++;let packE=pack(edges,cut),t=packE.length,L=1<<t,deg=Array(n).fill(0);for(let [a,b] of edges){deg[a]++;deg[b]++}let d=Math.max(1,...deg),cross=edges.filter(([a,b])=>((cut>>a&1)!=(cut>>b&1))).length;assert(t*2*d*(d+1)>=cross);
   let rows=[],comp=[];for(let i=0;i<L;i++){let row=0n,other=0n;for(let j=0;j<L;j++){let x=0;for(let k=0;k<t;k++){let [a,b]=packE[k];if(i>>k&1)x|=1<<a;if(j>>k&1)x|=1<<b}let f=independent(x,edges);assert(f===((i&j)===0));if(f)row|=1n<<BigInt(j);else other|=1n<<BigInt(j)}rows.push(row);comp.push(other)}assert(rank(rows)===L);assert(rank(comp)>=L-1);rankChecks+=2;
  }
 }
 for(let n=2;n<=5;n++){let all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);for(let mask=0;mask<1<<all.length;mask++)graph(n,all.filter((_,i)=>mask>>i&1))}
 let seed=123456789;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 for(let t=1;t<=7;t++){let L=1<<t;let order=Array.from({length:L},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);for(let test=0;test<100;test++){let rows=[],covered=0;for(let i=0;i<L;i++){let a=order[i],row=0n;for(let j=0;j<L;j++){let b=order[j];if((a&b)===a&&(rand()>>>30)!==0){row|=1n<<BigInt(j);if(i===j)covered++}}rows.push(row)}assert(rank(rows)>=covered);partialChecks++}}
 return {graphChecks,cutChecks,rankChecks,partialChecks,selectorChecks,failures:0}
}
console.log(JSON.stringify(check()));
