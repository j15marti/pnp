function run(){
 const ok=(c,m)=>{if(!c)throw Error(m||"assert")},gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),det=(a,b)=>a[0]*b[1]-a[1]*b[0];
 let D=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)D.push([x,y]);
 const id=(x,y)=>(x+2)*5+y+2;
 let P=[[[id(0,0),1]]];
 for(let i=0;i<25;i++)for(let j=i+1;j<25;j++){
  let a=D[i],b=D[j];
  if(det(a,b)===0&&a[0]*b[0]+a[1]*b[1]<0){let t=a[0]?0:1,g=gcd(Math.abs(a[t]),Math.abs(b[t]));P.push([[i,Math.abs(b[t])/g],[j,Math.abs(a[t])/g]])}
  for(let k=j+1;k<25;k++){let c=D[k],w=[det(b,c),det(c,a),det(a,b)];if(w.every(x=>x>0)||w.every(x=>x<0)){w=w.map(Math.abs);let g=gcd(gcd(w[0],w[1]),w[2]);P.push([[i,w[0]/g],[j,w[1]/g],[k,w[2]/g]])}}
 }
 const size=p=>p.reduce((s,x)=>s+x[1],0);P.sort((a,b)=>size(a)-size(b));
 ok(P.length===381&&Math.max(...P.map(size))===13,"circuits");
 for(let p of P)for(let i=0;i<2;i++)ok(p.reduce((s,[v,q])=>s+D[v][i]*q,0)===0,"zero");
 const W=[];for(let a of [-1,1])for(let b of [-1,1])for(let [u,v] of [[3,1],[3,2],[2,3],[1,3]])W.push([a*u,b*v]);
 function validate(F,n){let occ=Array.from({length:n},()=>[0,0]),adj=Array.from({length:n},()=>new Set()),unique=new Set();for(let c of F){ok(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");ok(!unique.has(key),"duplicate");unique.add(key);for(let l of c){let i=Math.abs(l)-1;occ[i][+(l<0)]++;for(let z of c)if(Math.abs(z)!==Math.abs(l))adj[i].add(Math.abs(z)-1)}}ok(3*F.length===4*n&&occ.every(a=>a[0]===2&&a[1]===2)&&adj.every(a=>a.size<=8),"balance");return adj}
 function stat(F,x,deriv=false){
  let e=0,t=0,dx=deriv?new Int8Array(x.length):null,dy=deriv?new Int8Array(x.length):null;
  for(let c of F){let z=c.map(l=>+(x[Math.abs(l)-1]===+(l>0))),a=z[0]+z[1]+z[2];e+=+(a===0);t+=+(a%2===0);if(deriv)for(let k=0;k<3;k++){let i=Math.abs(c[k])-1;dx[i]+=+(a===1&&z[k]===1)-+(a===0);dy[i]+=(a%2?1:-1)}}
  if(!deriv)return [e,t];
  let sx=0,sy=0;for(let i=0;i<x.length;i++){ok(dx[i]>=-2&&dx[i]<=2&&dy[i]%2===0,"delta");dy[i]/=2;ok(dy[i]>=-2&&dy[i]<=2,"delta");sx+=dx[i];sy+=dy[i]}
  ok(sx===x.length-t/2-4*e&&sy===2*x.length-3*t,"drift");return {e,t,dx,dy,sx,sy};
 }
 function pack(F,adj,x,pins,fullReplay=false){
  let n=x.length,z=stat(F,x,true),B=Array.from({length:25},()=>new Set()),kind=new Int8Array(n),blocked=new Uint8Array(n);
  for(let i=0;i<n;i++){kind[i]=id(z.dx[i],z.dy[i]);if(!pins.has(i))B[kind[i]].add(i)}
  let packets=[],trials=0;
  while(true){
   let got=null;
   for(let p of P){if(p.some(([v,c])=>B[v].size<c))continue;trials++;let bad=new Set(),ls=[];
    for(let [v,c] of p){for(let j=0;j<c;j++){let chosen=-1;for(let i of B[v])if(!bad.has(i)){chosen=i;break}if(chosen<0)break;ls.push(chosen);bad.add(chosen);for(let a of adj[chosen])bad.add(a)}if(ls.length===0)break}
    if(ls.length===size(p)){got={ls,bad};break}
   }
   if(!got)break;
   let sum=[0,0];for(let i of got.ls){ok(!blocked[i]&&!pins.has(i),"packet disjoint");sum[0]+=z.dx[i];sum[1]+=z.dy[i];}ok(sum[0]===0&&sum[1]===0,"packet sum");
   for(let i of got.bad){blocked[i]=1;B[kind[i]].delete(i)}
   packets.push(got.ls);
  }
  let ab=D.filter((_,i)=>B[i].size>=117),w=W.find(([a,b])=>ab.every(([u,v])=>a*u+b*v>0));ok(!!w,"separation");
  let H=Math.max(...W.map(([a,b])=>a*z.sx+b*z.sy)),q=packets.length;
  let floor=Math.max(0,Math.ceil((n-H-11*(pins.size+2900))/1287));ok(q>=floor,"bound");
  let y=x.slice();for(let p of packets)for(let i of p)y[i]^=1;let zz=stat(F,y);ok(zz[0]===z.e&&zz[1]===z.t,"union replay");
  let checked=0;if(fullReplay&&q<=16){for(let mask=0;mask<2**q;mask++){let y=x.slice();for(let j=0;j<q;j++)if((mask>>j)&1)for(let i of packets[j])y[i]^=1;let a=stat(F,y);ok(a[0]===z.e&&a[1]===z.t,"subset replay");checked++}}
  return {e:z.e,t:z.t,drift:[z.sx,z.sy],H,q,floor,trials,checked,maxPacket:Math.max(0,...packets.map(p=>p.length)),normal:w};
 }
 function bks(){let F=[],next=2;function S(a,b,c){let u=next++,v=next++,w=next++;F.push([a,-u,v],[b,-v,w],[c,u,-w],[u,v,w],[-u,-v,-w])}let y=next++;S(1,y,y);S(1,-y,-y);y=next++;S(-1,y,y);S(-1,-y,-y);return F}
 function product(F,g){let G=[];for(let j=0;j<g;j++)for(let c of F)G.push(c.map(l=>Math.sign(l)*(Math.abs(l)+15*j)));return G}
 function ring(n){let F=[];for(let i=0;i<n;i++)F.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);for(let i=0;i<n;i+=3)F.push([i+1,i+2,i+3]);return F}
 let seed=309230;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function randomWord(n){return Uint8Array.from({length:n},()=>+(rnd()<.5))}
 let no=bks(),yes=no.map(c=>c.slice());yes[0][0]*=-1;yes[10][0]*=-1;
 let exhaustive=0,samples=0,subsetReplay=0,exactComparisons=0,seedStats=[],growing=[];
 for(let [label,F] of [["UNSAT",no],["SAT",yes]]){
  let n=15,adj=validate(F,n),H=new Map(),HG=new Map();
  for(let m=0;m<2**n;m++){let x=Uint8Array.from({length:n},(_,i)=>(m>>i)&1),key=stat(F,x).join(",");H.set(key,(H.get(key)||0)+1);if(x[0]===1)HG.set(key,(HG.get(key)||0)+1);exhaustive++}
  let sat=[...H].filter(([k])=>k.startsWith("0,")).reduce((s,[,v])=>s+v,0);ok(sat===(label==="SAT"?128:0),"label");
  for(let j=0;j<320;j++){let x=randomWord(n),pins=j%2?new Set([0]):new Set();if(pins.size)x[0]=1;let a=pack(F,adj,x,pins,true),C=(pins.size?HG:H).get(a.e+","+a.t);ok(2**a.q<=C,"count comparison");samples++;exactComparisons++;subsetReplay+=a.checked;}
  seedStats.push({label,sat,bins:H.size,centralPositive:[...H].filter(([key])=>{let [e,t]=key.split(",").map(Number),u=n-4*e-t/2,v=2*n-3*t;return Math.max(...W.map(([a,b])=>a*u+b*v))<=n/2}).length});
  for(let g of [20,200,2000]){
   let n=15*g,G=product(F,g),adj=validate(G,n),x=randomWord(n),a=pack(G,adj,x,new Set([0,1,2]));
   growing.push({label,n,m:G.length,N:8*("p cnf "+n+" "+G.length+"\n"+G.map(c=>c.join(" ")+" 0\n").join("")).length,...a,capN2:a.q>=Math.ceil(2*Math.log2(n))})
  }
 }
 for(let n of [300,3000,30000]){
  let F=ring(n),adj=validate(F,n),x=randomWord(n),a=pack(F,adj,x,new Set());growing.push({label:"connected ring SAT random anchor",n,m:F.length,N:8*("p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("")).length,...a,capN2:a.q>=Math.ceil(2*Math.log2(n))});
  let y=new Uint8Array(n).fill(1);y[0]=0;let b=pack(F,adj,y,new Set([0,1,2]));ok(b.e===1,"guarded minimum witness");growing.push({label:"connected ring guarded NO min=1",n,m:F.length,...b,capN2:b.q>=Math.ceil(2*Math.log2(n))});
 }
 return {circuits:P.length,maxCircuit:13,normals:W,exhaustive,samples,subsetReplay,exactComparisons,seedStats,growing};
}
console.log(JSON.stringify(run(),null,2));
