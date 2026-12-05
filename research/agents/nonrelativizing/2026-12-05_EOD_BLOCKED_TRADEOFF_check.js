// EOD-3 blocked parity guard exact Walsh checker, Node.js.
function blockedCheck(){
 let seed=847199;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
 let stats={graphs:0,depthCases:0,odd:0,even:0,guards:0,maxSupport:0,checks:0};
 for(let n=2;n<=10;n++)for(let rep=0;rep<6;rep++){
  let edges=[],deg=Array(n).fill(0),seen=new Set();
  const add=(a,b)=>{if(a>b)[a,b]=[b,a];if(a===b||deg[a]>=3||deg[b]>=3||seen.has(`${a},${b}`))return;seen.add(`${a},${b}`);edges.push([a,b]);deg[a]++;deg[b]++;};
  for(let i=1;i<n;i++)add(i-1,i);for(let j=0;j<3*n;j++)add(rand(n),rand(n));
  const m=edges.length,D=Math.max(...deg),adj=Array.from({length:n},()=>[]);edges.forEach(([a,b],i)=>{adj[a].push(i);adj[b].push(i);});
  const charges=Array.from({length:n},()=>rand(2)?-1:1),prod=charges.reduce((a,b)=>a*b,1);
  stats.graphs++;
  for(let d=0;d<=Math.ceil(Math.log2(m));d++){
   let b=Math.ceil(m/2**d),next=m+1, gates=new Map(), poly=new Map(), scale=2**(Math.max(5,D)+1);
   function node(a,b){if(!a)return b;if(!b)return a;let z=next++;gates.set(z,[a,b]);return z;}
   function tree(l,r){if(r-l===1)return {z:0};let mid=(l+r)>>1;return {z:0,a:tree(l,mid),b:tree(mid,r)};}
   function change(t,l,r,e,L){if(r-l===1)return {z:t.z?0:e+1};let mid=(l+r)>>1,a=t.a,b=t.b,oc,nc,c;if(e<mid){oc=a.z;a=change(a,l,mid,e,L);nc=a.z;c=b.z;}else{oc=b.z;b=change(b,mid,r,e,L);nc=b.z;c=a.z;}let z=node(a.z,b.z);L.push([t.z,z,oc,nc,c]);return {z,a,b};}
   const roots=Array.from({length:b},(_,i)=>tree(i*2**d,(i+1)*2**d));
   const bit=z=>z?1n<<BigInt(z-1):0n;
   function plus(k,v){let a=(poly.get(k)||0)+v;if(a)poly.set(k,a);else poly.delete(k);}
   function emit(local,tail,calc,bad,w){
    let V=[...new Set(local.filter(Boolean))], mask=tail.reduce((p,z)=>p^bit(z),0n);
    for(let a=0;a<2**V.length;a++){
     let val=z=>z?((a>>V.indexOf(z))&1?-1:1):1, c=w*calc(val)/2;
     if(!c)continue;if(Math.abs(c)!==1||!bad(val))throw Error("local soundness");
     let rem=mask, phase=1;for(let z of V){if(rem&bit(z)){phase*=val(z);rem^=bit(z);}}
     let count=V.length;for(let x=rem;x;x&=x-1n)count++;
     if(count>b+D+4)throw Error("support bound");stats.maxSupport=Math.max(stats.maxSupport,count);
     // Explicitly split parity sign; aggregate each sparse guard independently.
     for(let target of (rem?[1,-1]:[1])){
      stats.guards++;
      let coeff=c*phase*target;
      for(let s=0;s<2**V.length;s++){
       let key=0n,v=coeff*scale/(2**V.length*(rem?2:1));
       for(let j=0;j<V.length;j++)if((s>>j)&1){key^=bit(V[j]);v*=val(V[j]);}
       plus(key,v);if(rem)plus(key^rem,v*target);
      }
     }
    }
   }
   function bad(z,a,b,val){if(!gates.has(z))return false;const [u,v]=gates.get(z);return ((u===a&&v===b)||(u===b&&v===a))&&val(z)!==val(a)*val(b);}
   let future=prod;
   for(let i=0;i<n;i++){
    future*=charges[i];let initial=roots.map(t=>t.z),es=adj[i];
    for(let j=0;j<es.length;j++){
     let e=es[j],q=Math.floor(e/2**d),old=roots[q].z,other=roots.filter((_,k)=>k!==q).map(t=>t.z),L=[];
     roots[q]=change(roots[q],q*2**d,(q+1)*2**d,e,L);
     for(let [u,v,a,c,h] of L)emit([u,v,a,c,h],[old,...other,...es.slice(j+1).map(x=>x+1)],val=>val(u)*val(v)-val(a)*val(c),val=>bad(u,a,h,val)||bad(v,c,h,val),future);
    }
    const local=es.map(x=>x+1);
    emit(local,initial,val=>local.reduce((p,z)=>p*val(z),1)-charges[i],val=>local.reduce((p,z)=>p*val(z),1)!==charges[i],future);
   }
   if(roots.some(t=>t.z))throw Error("final root");
   if((poly.get(0n)||0)!==(1-prod)/2*scale||[...poly.keys()].some(k=>k!==0n))throw Error("identity");
   stats.depthCases++;stats[prod===1?"even":"odd"]++;stats.checks++;
  }
 }
 return stats;
}
console.log(JSON.stringify(blockedCheck(),null,2));
