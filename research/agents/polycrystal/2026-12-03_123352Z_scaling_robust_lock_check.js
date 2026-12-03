function check(){
  let state=123352,rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
  const bit=(s,i)=>(s>>i)&1,spin=(s,i)=>1-2*bit(s,i);
  let maps=0,strict=0,systems=0,obstruction=0;
  const assert=(x)=>{if(!x)throw Error("verification failed")};
  for(let t=0;t<240;t++){
    let n=3+rand(5), E=[], q=rand(1<<n), A=1|rand(1<<n);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(5)<3)E.push([i,j,[-5,-2,-1,1,2,6][rand(6)]]);
    let best=Infinity,lo=A,hi=0;
    for(let U=0;U<1<<n;U++){
      if(!(U&1)||(U&~A))continue;
      let v=0;
      for(let [i,j,w] of E){
        let a=bit(U,i),b=bit(U,j);
        if(a!==b)v+=Math.abs(w);
        if(a&&b&&w*spin(q,i)*spin(q,j)>0)v+=2*Math.abs(w);
      }
      if(v<best){best=v;lo=hi=U;}else if(v===best){lo&=U;hi|=U;}
    }
    let energy=x=>E.reduce((s,[i,j,w])=>s+w*spin(x,i)*spin(x,j),0);
    for(let x=0;x<1<<n;x++){
      for(let [U,isStrict] of [[lo,true],[hi,false]]){
        let y=x;const z=bit(x,0)^bit(q,0);
        for(let i=0;i<n;i++)if(bit(U,i)){let b=z^bit(q,i);y=(y&~(1<<i))|(b<<i);}
        assert(energy(y)<=energy(x)); maps++;
        if(isStrict&&x!==y){assert(energy(y)<energy(x));strict++;}
      }
    }
    systems++;
  }
  for(let n of [4,5,6])for(let q=0;q<1<<n;q++)for(let r=0;r<n;r++)for(let U=1;U<1<<n;U++){
    if(!bit(U,r)||U===(1<<r))continue;
    let v=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      let a=bit(U,i),b=bit(U,j); if(a!==b)v++; if(a&&b&&bit(q,i)===bit(q,j))v+=2;
    }
    assert(v>n-1);obstruction++;
  }
  for(let a of [0,1])for(let b of [0,1])for(let c of [0,1]){
    let E=u=>+(a===b&&b===u)+ +((1-u)===c&&c===0);
    assert(Math.min(E(0),E(1))===+(a===0&&b===0&&c===0));
  }
  return {systems,maps,strict,obstruction,adapter:8};
}
console.log(JSON.stringify(check()));
