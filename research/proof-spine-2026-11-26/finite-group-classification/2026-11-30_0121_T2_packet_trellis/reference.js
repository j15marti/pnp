function gadget() {
  const F=[[-8,4,-9],[-6,8,-4],[6,9,8],[5,7,-3],[-7,-2,-1],[4,-7,5],[11,-2,-5],[-1,-4,2],[-9,10,6],[3,-8,9],[1,2,7],[-5,3,1],[-6,-3,12]];
  const truth=(x,l)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
  const rows=[];
  for(let u=0;u<8;u++){
    let min=99,count=0,witness=-1;
    for(let y=0;y<512;y++){
      let x=y|(u<<9), t=0,e=0;
      for(const C of F){const a=C.reduce((s,l)=>s+truth(x,l),0);t+=+(a%2===0);e+=+(a===0);}
      if(y===33&&e!==0)throw Error("universal SAT lift failed");
      if(t<min){min=t;count=1;witness=y;}else if(t===min)count++;
    }
    const wt=(u&1)+((u>>1)&1)+((u>>2)&1);
    if(min!==1+wt+2*(u===0))throw Error("gap profile");
    rows.push([u,min,count,witness]);
  }
  return rows;
}

function rareGraph(){
  const v=(x,i)=>1-((x>>(i-1))&1), sat=(a,b,c)=>a||!b||!c;
  const internal=x=>sat(v(x,1),v(x,2),v(x,6))&&sat(v(x,4),v(x,6),v(x,1))&&sat(v(x,6),v(x,5),v(x,2))&&(v(x,1)||v(x,2)||v(x,3))&&(v(x,4)||v(x,5)||v(x,6));
  const adj=Array.from({length:64},()=>[]),deg=Array(64).fill(0),loops=[];let edges=0;
  for(let a=0;a<64;a++)for(let b=0;b<64;b++){
    if(!(internal(a)&&internal(b)&&sat(v(b,2),v(b,3),v(a,5))&&sat(v(b,3),v(b,1),v(a,4))&&sat(v(a,5),v(a,4),v(b,3))))continue;
    edges++;if(a===b){loops.push(a);const x=i=>v(a,i);const vals=[x(1)+1-x(2)+1-x(6),x(2)+1-x(3)+1-x(5),x(3)+1-x(1)+1-x(4),x(4)+1-x(6)+1-x(1),x(5)+1-x(4)+1-x(3),x(6)+1-x(5)+1-x(2),x(1)+x(2)+x(3),x(4)+x(5)+x(6)];if(vals.some(i=>i%2===0))throw Error("nonzero syndrome");}
    else {adj[a].push(b);deg[b]++;}
  }
  const q=deg.flatMap((d,i)=>d===0?[i]:[]);let visited=0;
  while(q.length){const a=q.pop();visited++;for(const b of adj[a])if(--deg[b]===0)q.push(b);}
  if(visited!==64||JSON.stringify(loops)!=="[0,27,46,53]")throw Error("cyclic rare states");
  return {loops,edges,visited};
}

function rank(vs){const piv=new Map();for(let v of vs){while(v){const p=v.toString(2).length-1;if(!piv.has(p)){piv.set(p,v);break;}v^=piv.get(p);}}return piv.size;}

function cutCheck(){
 const H=[1n,2n,3n,1n,2n], k=2;
 const keys=(A)=>{const S=new Set([0n]);for(const v of A)for(const x of [...S])S.add(x^v);return S;};
 const L=keys(H.slice(0,k)),R=keys(H.slice(k));const exact=[...L].filter(x=>R.has(x)).length;
 const w=rank(H.slice(0,k))+rank(H.slice(k))-rank(H);
 if(exact!==2**w)throw Error("cut rank identity");return {w,exact};
}
console.log(JSON.stringify({gadget:gadget(),rareGraph:rareGraph(),cutCheck:cutCheck()},null,2));
