function check() {
  let cases=0, masks=0, gap=0, projection=0, bank=0;
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const pairs=Array.from({length:9},(_,i)=>[Math.floor(i/3),i%3]);
  for(const p0 of pairs)for(const p1 of pairs)for(let f0=0;f0<16;f0++)for(let f1=0;f1<16;f1++){
    const ps=[p0,p1], fs=[f0,f1], N=8, dummy=8;
    const good=i=>{let r=i>>2,a=i&3;return !!(fs[r]&(1<<a))&&(ps[r][0]!==ps[r][1]||((a&1)===(a>>1)))};
    const conflict=(i,j)=>{if((i>>2)===(j>>2))return true;for(let u=0;u<2;u++)for(let v=0;v<2;v++)if(ps[i>>2][u]===ps[j>>2][v]&&((i>>u)&1)!==((j>>v)&1))return true;return false};
    let best=0, minCover=9, accept=0;
    const invalid=Array.from({length:N},(_,i)=>i).filter(i=>!good(i));
    const edges=[];
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)if(good(i)&&good(j)&&conflict(i,j))edges.push((1<<i)|(1<<j));
    const badMask=invalid.reduce((x,i)=>x|(1<<i),0);
    for(let y=0;y<8;y++){let a=0;for(let r=0;r<2;r++){let ans=((y>>ps[r][0])&1)|(((y>>ps[r][1])&1)<<1);a+=(fs[r]>>ans)&1}accept=Math.max(accept,a)}
    for(let s=0;s<256;s++){
      const independent=!(s&badMask)&&edges.every(e=>(s&e)!==e);
      if(independent)best=Math.max(best,pop(s));
      const cover=(s&badMask)===badMask&&edges.every(e=>(s&e)!==0);
      if(cover)minCover=Math.min(minCover,1+pop(s));
      if(independent!==((255-s&badMask)===badMask&&edges.every(e=>((255-s)&e)!==0)))throw Error("complement");
      masks++;
    }
    if(best!==accept||minCover!==9-accept)throw Error("FGLSS");
    if(accept===2||accept<=1){if(accept===2&&!(minCover<=7)||accept<=1&&!(minCover>=8))throw Error("gap");gap++}
    for(let u=0;u<=dummy;u++)for(let v=0;v<=dummy;v++){const set=(u<dummy&&v<dummy&&u!==v&&good(u)&&good(v)&&conflict(u,v))?[u,v]:[u,dummy];if(!set.includes(u)||!set.length)throw Error("projection");projection++}
    cases++;
  }
  // Three two-bit banks; each variable has a mandatory pair and a forced-sign singleton.
  // All valid covers with <=t extra literals give at most t corrupted banks
  // for any choice of a covered sign on each pair.
  for(let target=0;target<64;target++)for(let doubleMask=0;doubleMask<64;doubleMask++){
    const t=pop(doubleMask);
    for(let choose=0;choose<64;choose++){
      if(((choose^target)&~doubleMask)!==0)continue;
      let err=0;for(let j=0;j<3;j++)if(((choose^target)>>(2*j))&3)err++;
      if(err>t)throw Error("bank recovery");
      bank++;
    }
  }
  return {cases,masks,gap,projection,bank,failures:0};
}
console.log(JSON.stringify(check(),null,2));
