function check() {
  let maps=0,rounds=0,hashes=0,bankchecks=0,heavy=0;
  const assert=(x)=>{if(!x)throw Error("assertion failed");};
  for(let n=1;n<=2;n++){
    let Q=2**n;
    for(let M=0;M<=5;M++)for(let code=0;code<(Q+1)**M;code++){
      let a=Array.from({length:M},(_,i)=>Math.floor(code/(Q+1)**i)%(Q+1));
      for(let mask=0;mask<2**Q;mask++){
        let S=new Set(Array.from({length:Q},(_,i)=>i).filter(i=>(mask>>i)&1));
        let seen=new Set(),D=0;
        for(let x of a){if(!S.has(x)||seen.has(x))D++;else seen.add(x);}
        let L=[...S].filter(x=>!seen.has(x)).length,E=D+L;
        assert(M-S.size===D-L);assert(Math.abs(M-S.size)<=E);maps++;
      }
    }
  }
  for(let n=1;n<=8;n++)for(let r=1;r<=10;r++)for(let s=0;s<=2**n;s++){
    let R=2**r;
    for(let e of [...new Set([0,1,-1,Math.floor(R/2)-1,1-Math.floor(R/2)])]){
      if(Math.abs(e)>=R/2||R*s+e<0)continue;
      assert(Math.floor((R*s+e+R/2)/R)===s);rounds++;
    }
  }
  const parity=x=>{let z=0;while(x){z^=x&1;x>>=1;}return z;};
  for(let d=1;d<=3;d++)for(let h=1;h<=d;h++){
    let Q=2**d, K=2**(d*h);
    let all=Array.from({length:K},(_,a)=>Array.from({length:Q},(_,x)=>{
      let z=0;for(let j=0;j<h;j++)z|=parity(x&((a>>(j*d))&(Q-1)))<<j;return z;
    }));
    for(let mask=1;mask<2**Q;mask++){
      let S=Array.from({length:Q},(_,x)=>x).filter(x=>(mask>>x)&1);
      let bank=[];
      for(let x of S){
        let isolating=all.filter(v=>S.every(y=>y===x||v[y]!==v[x]));
        assert((K-isolating.length)*2**h<=(S.length-1)*K);hashes++;
        if(isolating.length)bank.push(isolating[0]);
      }
      if(S.length<=2**(h-1)){assert(bank.length===S.length);assert(S.every(x=>bank.some(v=>S.every(y=>y===x||v[y]!==v[x]))));}
      if(S.every(x=>bank.some(v=>S.every(y=>y===x||v[y]!==v[x])))){assert(S.length<=bank.length*2**h);bankchecks++;}
    }
  }
  for(let m=1;m<=1024;m++)for(let j=0;j<=Math.floor(Math.log2(m));j++){
    let r=Math.floor(Math.log2(m))-j, short=2**r-1;
    assert(short/m<=2**(-j));heavy++;
  }
  return {maps,rounds,hashes,bankchecks,heavy,total:maps+rounds+hashes+bankchecks+heavy};
}
console.log(JSON.stringify(check()));
