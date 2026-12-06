// Finite semantic controls, not asymptotic proof verification.
function check() {
  const counts={regions:0,arena:0,payoffs:0,shift:0,truncation:0};
  function assert(x){if(!x)throw Error("assertion failed")}
  function visit(gates,values){
    let i=gates.length;
    if(i===4){
      counts.arena++;
      for(let b=0;b<2;b++){
        let found=false;
        for(let m=0;m<16;m++){
          let inW=j=>(m>>j)&1;
          let ok=!!inW(3);
          for(let j=0;j<4&&ok;j++)if(inW(j)){
            let [op,a,c]=gates[j];
            if(op<2)ok=op===b;
            else if((op===2&&b===1)||(op===3&&b===0))ok=!!(inW(a)&&inW(c));
            else ok=!!(inW(a)||inW(c));
          }
          if(ok){found=true;assert(values[3]===b)}
          counts.regions++;
        }
        assert(found===(values[3]===b));
      }
      return;
    }
    for(let b=0;b<2;b++)visit([...gates,[b]],[...values,b]);
    for(let a=0;a<i;a++)for(let c=0;c<i;c++)for(let op=2;op<=3;op++)visit([...gates,[op,a,c]],[...values,op===2?values[a]&values[c]:values[a]|values[c]]);
  }
  visit([],[]);
  const levels=[0,2,3,4,6]; // denominator six: low <=2/5, high >=3/5
  for(let p of levels)for(let q of levels)for(let r of levels)for(let s of levels){
    let P=[p,q,r,s];
    for(let z=0;z<16;z++){
      let G=P.map((v,i)=>v*5>=18?true:v*5<=12?false:!!((z>>i)&1));
      let admit=(G[0]&&G[1])||(G[2]&&G[3]);
      let label=admit?1:0;
      let robust0=(p>=4&&q>=4)||(r>=4&&s>=4);
      let robust1=(p<=2&&r<=2)||(q<=2&&s<=2);
      assert(label===0?!robust0:!robust1);
      counts.payoffs++;
    }
  }
  for(let R=1;R<=3;R++){
    let n=1<<R, all=(1<<n)-1;
    for(let A=0;A<=all;A++){
      let sz=0;for(let i=0;i<n;i++)sz+=(A>>i)&1;
      let shifts=Array.from({length:n},(_,s)=>{let x=0;for(let i=0;i<n;i++)if((A>>i)&1)x|=1<<(i^s);return x});
      let reach=new Set([0]);
      for(let k=1;k<=R+1;k++){
        reach=new Set([...reach].flatMap(x=>shifts.map(y=>x|y)));
        if(BigInt(n)*BigInt(n-sz)**BigInt(k)<BigInt(n)**BigInt(k))assert(reach.has(all));
        if(k*sz<n)assert(!reach.has(all));
        counts.shift++;
      }
    }
  }
  for(let n=1;n<=100;n++)for(let wins=0;wins<=n;wins++)for(let bad=0;bad<=n;bad++){
    if(3*wins>=2*n&&20*bad<=n){assert(5*(wins-bad)>=3*n);counts.truncation++}
  }
  return counts;
}
console.log(JSON.stringify(check()));
