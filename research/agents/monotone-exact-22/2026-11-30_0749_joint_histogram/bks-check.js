function bksCheck(){
 function bks(){let F=[],next=2;function S(a,b,c){let u=next++,v=next++,w=next++;F.push([a,-u,v],[b,-v,w],[c,u,-w],[u,v,w],[-u,-v,-w])}let y=next++;S(1,y,y);S(1,-y,-y);y=next++;S(-1,y,y);S(-1,-y,-y);return F}
 const no=bks(),yes=no.map(c=>c.slice());yes[0][0]*=-1;yes[10][0]*=-1;
 const key=(e,t)=>e+","+t, ok=(b)=>{if(!b)throw Error("verification")};
 function con(a,b){let c=new Map();for(let [x,v] of a){let [e,t]=x.split(",").map(Number);for(let [y,w] of b){let [f,s]=y.split(",").map(Number),k=key(e+f,t+s);c.set(k,(c.get(k)||0n)+v*w)}}return c}
 let rows=[],roots=[];
 for(let [label,F] of [["UNSAT",no],["SAT",yes]]){
  const occ=Array.from({length:15},()=>[0,0]),unique=new Set();for(let c of F){ok(c.length===3&&new Set(c.map(Math.abs)).size===3);unique.add(c.slice().sort((a,b)=>a-b).join(","));for(let l of c)occ[Math.abs(l)-1][+(l<0)]++}ok(unique.size===20&&occ.every(a=>a[0]===2&&a[1]===2));
  let H=new Map();for(let x=0;x<32768;x++){let e=0,t=0;for(let c of F){let j=0;for(let l of c)j+=+(((x>>(Math.abs(l)-1))&1)==+(l>0));e+=+(j===0);t+=+(j%2===0)}let k=key(e,t);H.set(k,(H.get(k)||0n)+1n)}
  let sat=[...H.entries()].filter(([k])=>k.startsWith("0,")).reduce((a,[,b])=>a+b,0n);ok(sat===(label==="SAT"?128n:0n));
  roots.push({label,clauses:F,counts:[...H].map(([k,v])=>[k,String(v)]),sat:String(sat)});
  let G=H;for(let g=1;g<=32;g++){if(g>1)G=con(G,H);if((g&(g-1))===0){let n=15*g,K=BigInt(n)**2n,me=Math.min(...[...G.keys()].map(x=>+x.split(",")[0])),s=[...G.values()].reduce((a,b)=>a+b,0n);ok(s===2n**BigInt(n));ok(me===(label==="SAT"?0:g));rows.push({label,n,bins:G.size,rare:[...G.values()].filter(x=>x<K).length,minE:me,cap:String(K)})}}
 }
 return {roots,rows,sourceWords:65536,literalVisits:3932160};
}

console.log(JSON.stringify(bksCheck(),null,2));
