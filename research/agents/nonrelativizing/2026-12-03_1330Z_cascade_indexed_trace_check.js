function check(){
  let oracle=0, accepted=0, ca=0, caAccepted=0, prefix=0;
  const bit=(a,i)=>(a>>>i)&1;
  function ok(x,msg){if(!x)throw Error(msg)}
  for(let U=0;U<16;U++)for(let V=0;V<16;V++)for(let init=0;init<2;init++){
    const F=(s,w)=>bit(V,2*s+w),step=(s,a)=>bit(U,2*s+a);
    let s=init, trace=s;
    for(let i=0;i<3;i++){
      const a=F(s,0)|F(s,1);s=step(s,a);trace|=(a<<(4+i))|(s<<(i+1));
    }
    for(let c=0;c<128;c++){
      let valid=bit(c,0)===init;
      for(let i=0;i<3;i++){
        const s=bit(c,i), a=bit(c,4+i);
        let all=true;
        for(let v=0;v<2;v++){
          let some=false;
          for(let w=0;w<2;w++)some ||= Boolean((a||!F(s,v))&&(!a||F(s,w)));
          all &&= some;
        }
        valid &&= all&&bit(c,i+1)===step(s,a);
      }
      ok(valid===(trace===c),"oracle local constraints");
      oracle++;accepted+=Number(valid);
    }
  }
  for(let rule=0;rule<256;rule++){
    const step=(row,j)=>bit(rule,4*bit(row,(j+3)%4)+2*bit(row,j)+bit(row,(j+1)%4));
    const next=row=>Array.from({length:4},(_,j)=>step(row,j)<<j).reduce((a,b)=>a|b,0);
    for(let c=0;c<4096;c++){
      const rows=[c&15,(c>>>4)&15,(c>>>8)&15];
      let valid=true;
      for(let t=0;t<2;t++)for(let j=0;j<4;j++)valid&&=step(rows[t],j)===bit(rows[t+1],j);
      const expected=rows[1]===next(rows[0])&&rows[2]===next(next(rows[0]));
      ok(valid===expected,"indexed local CA");
      ca++;caAccepted+=Number(valid);
    }
  }
  // earliest violation predicate is monotone in prefix length, and binary localization exact.
  for(let bad=0;bad<256;bad++){
    const truth=Array.from({length:8},(_,i)=>bit(bad,i));
    let l=0,r=8;
    while(l<r){const mid=(l+r)>>>1;if(truth.slice(0,mid+1).some(Boolean))r=mid;else l=mid+1}
    ok(l===(truth.indexOf(1)<0?8:truth.indexOf(1)),"first defect");
    prefix++;
  }
  return {oracle,accepted,ca,caAccepted,prefix,total:oracle+ca+prefix};
}
console.log(JSON.stringify(check()));
