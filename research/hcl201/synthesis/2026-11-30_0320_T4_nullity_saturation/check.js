function audit() {
 const out={formulas:0,words:0,checks:0}, pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const rank=rows=>{let piv={};for(let x of rows){while(x){let j=31-Math.clz32(x);if(piv[j]===undefined){piv[j]=x;break;}x^=piv[j]}}return Object.keys(piv).length};
 const bit=v=>1<<(v-1);
 let seed=123456;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let n of [6,9,12])for(let trial=0;trial<5;trial++){
  let F;
  do {F=[];for(let sign of [1,-1])for(let k=0;k<2;k++){let a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<n;i+=3)F.push(a.slice(i,i+3).map(x=>x*sign))}}while(new Set(F.map(c=>[...c].sort((a,b)=>a-b).join(","))).size!==F.length);
  const rows=F.map(c=>c.reduce((a,l)=>a|bit(Math.abs(l)),0));
  const occ=x=>F.map(c=>c.filter(l=>Boolean(x&bit(Math.abs(l)))===(l>0)).map(Math.abs));
  const energies=Array.from({length:1<<n},(_,x)=>occ(x).filter(a=>!a.length).length);out.words+=energies.length;out.formulas++;
  for(let trial=0;trial<4;trial++){let guard=0;while(pop(guard)<trial)guard|=bit(rng(n)+1);let val=rng(1<<n)&guard;let pins=Array.from({length:n},(_,j)=>1<<j).filter(b=>guard&b);let f=n-rank([...rows,...pins]);let hist=Array(F.length+1).fill(0);
  for(let x=0;x<1<<n;x++)if((x&guard)===val)hist[energies[x]]++;
  for(let e=0;e<hist.length;e++)if(hist[e]){
    const x=energies.findIndex((v,i)=>v===e&&(i&guard)===val),a=occ(x),t=a.filter(c=>c.length%2===0).length;
    for(let exact of [true,false]){
      let blocked=guard,freeze=guard;
      for(let i=0;i<a.length;i++){let c=a[i];if(c.length===1)blocked|=bit(c[0]);if(exact&&!c.length){blocked|=rows[i];freeze|=bit(Math.abs(F[i][0]))|bit(Math.abs(F[i][1]))}if(c.length===2)freeze|=bit(c[0]);}
      let edges=[],free=((1<<n)-1)^blocked;
      for(let c of a)if(c.length>=2&&c.every(v=>free&bit(v)))edges.push(bit(c[0])|bit(c[1]));
      let count=0;for(let s=free;;s=(s-1)&free){if(edges.every(q=>(q&s)!==q)){let ee=energies[x^s];if(exact?ee!==e:ee>e)throw Error("unsafe");count++}if(s===0)break;}
      let dim=n-rank([...rows,...Array.from({length:n},(_,j)=>1<<j).filter(b=>freeze&b)]);
      for(let y=0;y<1<<n;y++)if(((x^y)&freeze)===0&&rows.every(q=>pop(q&(x^y))%2===0)){let ee=energies[y];if(exact?ee!==e:ee>e)throw Error("bad affine");}
      const z=exact?hist[e]:hist.slice(0,e+1).reduce((s,z)=>s+z,0),floor=Math.max(count,2**dim),exp=f+(exact?-5:3)*e-2*trial;
      if(z<floor||floor**4<2**exp)throw Error("count bound");out.checks++;
    }
  }}
 }
 return out;
}
console.log(JSON.stringify(audit(),null,2));
