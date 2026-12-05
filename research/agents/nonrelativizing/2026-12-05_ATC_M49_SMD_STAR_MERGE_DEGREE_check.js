console.log((function checker(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 let checks=0;
 function edges(n){let e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)e.push([i,j]);return e}
 function rankLabels(n,d){
  const E=edges(n),M=E.length,rows=new Map(),zero=[],one=[];
  for(let y=0;y<n;y++){zero[y]=0;one[y]=0;E.forEach(([u,v],i)=>{if(v===y)zero[y]|=1<<i;if(u===y)one[y]|=1<<i})}
  let j=0;
  function put(t){let col=1n<<BigInt(j++);for(let y=0;y<n;y++){if(t&zero[y])continue;let k=y*(1<<M)+(t&~one[y]);rows.set(k,(rows.get(k)||0n)^col)}}
  function gen(t,start,left){put(t);if(left)for(let i=start;i<M;i++)gen(t|(1<<i),i+1,left-1)}
  gen(0,0,d);
  const basis=new Map();
  function add(v){while(v){let p=v.toString(2).length-1;if(!basis.has(p)){basis.set(p,v);return}v^=basis.get(p)}}
  for(const [k,v] of rows)if(k%(1<<M))add(v);
  let r=basis.size;
  for(let y=0;y<n;y++)add(rows.get(y*(1<<M))||0n);
  return basis.size-r;
 }
 const rankCases=[];
 for(let n=2;n<=6;n++)for(let d=0;d<n;d++){
   let r=rankLabels(n,d);assert(r===(d<n-1?1:n),"label rank");checks++;rankCases.push([n,d,r]);
 }
 let seed=20261205;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 let contractions=0, sparse=0, games=0;
 for(let n=3;n<=5;n++){
  let E=edges(n),M=E.length;
  const idx=(u,v)=>E.findIndex(([a,b])=>a===Math.min(u,v)&&b===Math.max(u,v));
  const wins=(t,y)=>E.every(([u,v],i)=>y===u?((t>>i)&1)===1:y===v?((t>>i)&1)===0:true);
  const champion=t=>{for(let y=0;y<n;y++)if(wins(t,y))return y;return -1};
  for(let test=0;test<80;test++){
   let D=1+rand(Math.min(4,M)), terms=[];
   for(let j=0;j<15;j++){let s=0;for(let k=0;k<D;k++)if(rand(2))s|=1<<rand(M);terms.push(s)}
   const f=t=>terms.reduce((a,s)=>a^Number((t&s)===s),0);
   let y=rand(n),base=0,free=[];
   E.forEach(([u,v],i)=>{if(y===u)base|=1<<i;else if(y!==v)free.push(i)});
   let all=true,small=true,nonzero=0;
   for(let mask=0;mask<(1<<free.length);mask++){
     let t=base,wt=0;free.forEach((i,j)=>{if(mask>>j&1){t|=1<<i;wt++}});
     let bad=f(t)!==f(base);if(bad){all=false;nonzero++;if(wt<=D)small=false}
   }
   assert(all===small,"sparse identity");if(nonzero)assert(nonzero*Math.pow(2,D)>=Math.pow(2,free.length),"support");sparse++;
   let labels=Array.from({length:n},()=>rand(3)),a=rand(n),b=(a+1+rand(n-1))%n;if(a>b)[a,b]=[b,a];
   let outside=Array.from({length:n},(_,i)=>i).filter(i=>i!==a&&i!==b);
   // merge a,b into vertex 0; other vertices retain order.
   let J=edges(n-1);
   const lab=t=>{let y=champion(t);return y<0?0:labels[y]};
   for(let x=0;x<(1<<J.length);x++){
    let t=0;
    function setwin(u,v,w){let i=idx(u,v);if(w===Math.min(u,v))t|=1<<i}
    for(let i=0;i<J.length;i++){let [u,v]=J[i],w=(x>>i&1)?u:v;
     if(u===0){let z=outside[v-1];setwin(a,z,w===0?a:z);setwin(b,z,w===0?b:z)}
     else{let l=outside[u-1],r=outside[v-1];setwin(l,r,w===u?l:r)}
    }
    let c=-1;for(let y=0;y<n-1;y++)if(J.every(([u,v],i)=>y===u?(x>>i&1)===1:y===v?(x>>i&1)===0:true)){c=y;break}
    if(c>=0){let diff=(lab(t|(1<<idx(a,b)))-lab(t)+3)%3;assert(diff===(c===0?(labels[a]-labels[b]+3)%3:0),"contraction");contractions++}
   }
  }
  for(let t=0;t<(1<<M);t++){let c=champion(t);if(c<0)continue;let survivor=0;for(let v=1;v<n;v++){let i=idx(survivor,v);if(!(t>>i&1))survivor=v}assert(survivor===c,"elimination");games++}
 }
 return {rankCases,rankChecks:checks,contractions,sparse,games};
})());
