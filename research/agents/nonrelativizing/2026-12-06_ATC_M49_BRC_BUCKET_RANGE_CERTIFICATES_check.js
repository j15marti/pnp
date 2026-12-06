function check(){
  let checks={rank:0,overflow:0,independence:0,params:0,odd:0,adapter:0,mixed:0};
  const assert=(v,k)=>{if(!v)throw Error(k);checks[k]++};
  const parity=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
  for(let mask=1;mask<256;mask++){
    const S=Array.from({length:8},(_,i)=>i).filter(i=>mask>>i&1);
    for(let r=0;r<=2;r++)for(let bits=0;bits<1<<(3*r);bits++){
      const h=y=>{let a=0;for(let j=0;j<r;j++)a|=parity(y&(bits>>(3*j)&7))<<j;return a};
      const buckets=Array.from({length:1<<r},()=>[]);
      for(let y of S)buckets[h(y)].push(y);
      const L=Math.max(...buckets.map(b=>b.length)), cap=(1<<r)*L;
      const codes=S.map(y=>h(y)*L+buckets[h(y)].indexOf(y));
      assert(new Set(codes).size===S.length&&codes.every((v,i)=>v<cap&&buckets[Math.floor(v/L)][v%L]===S[i]),"rank");
      for(let c=1;c<=8;c++){
        const witness=buckets.find(b=>b.length>c)?.slice(0,c+1);
        assert(!!witness===(L>c)&&(!witness||new Set(witness).size===c+1&&witness.every(y=>h(y)===h(witness[0]))),"overflow");
      }
    }
    const F=x=>mask>>x&1;
    const img=new Set(Array.from({length:16},(_,a)=>a>=8&&F(a-8)?8+(a-8):0));
    assert(img.size===1+S.length,"adapter");
  }
  const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&8)x^=11}return z};
  for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++){
    const seen=new Set();
    for(let u=0;u<8;u++)for(let v=0;v<8;v++)for(let w=0;w<8;w++){
      const P=x=>mul(mul(w,x)^v,x)^u;
      seen.add(P(a)+8*P(b)+64*P(c));
    }
    assert(seen.size===512,"independence");
  }
  for(let w of [8,16,24,32,64,100])for(let e of [2,3,4,8,16]){
    const h=16*e*(w+1), A=BigInt(4*e*h), max=1n<<BigInt(w);
    assert(max*BigInt(4*e)**BigInt(h)<BigInt(4*e+1)**BigInt(h),"params");
    for(const M of [1n,A-1n,A,A+1n,max/3n,max/2n,max-1n,max]){
      if(M<1n||M>max)continue;
      let T=1n;
      if(M>=A)while(2n*T*A<=M)T*=2n;
      const L=T===1n&&M<A?M:((BigInt(2*e+1)*M+BigInt(2*e)*T-1n)/(BigInt(2*e)*T));
      assert(L<=3n*A&&T*L>=M&&BigInt(e)*T*L<=BigInt(e+1)*M,"params");
      if(T>1n)assert(BigInt(4*e)*(L-BigInt(h)+1n)*T>=BigInt(4*e+1)*M,"params");
    }
    if(3n*A+1n<max){
      const M=(3n*A+1n)|1n;
      assert(M>3n*A&&M%2n===1n,"odd");
      for(let r=1;r<=w;r++)assert(M%(1n<<BigInt(r))!==0n,"odd");
    }
  }
  for(let a=1;a<=8;a++)for(let b=1;b<=8;b++)for(let c=1;c<=8;c++)for(let x=0;x<a;x++)for(let y=0;y<b;y++)for(let z=0;z<c;z++){
    const I=(x*b+y)*c+z;
    assert(I<a*b*c&&I%c===z&&Math.floor(I/c)%b===y&&Math.floor(I/(b*c))===x,"mixed");
  }
  return checks;
}
console.log(JSON.stringify(check()));
