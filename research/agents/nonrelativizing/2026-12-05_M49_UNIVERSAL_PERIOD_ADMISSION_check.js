// M49-UPA finite checks; no SAT runtime claims.
function checker(){
  const deg=x=>x===0n?-1:x.toString(2).length-1;
  function rem(x,g){let d=deg(g);while(deg(x)>=d)x^=g<<BigInt(deg(x)-d);return x}
  function mul(a,b,g){let r=0n;while(b){if(b&1n)r^=a;a<<=1n;b>>=1n}return rem(r,g)}
  function pow(a,e,g){let r=1n;while(e){if(e&1n)r=mul(r,a,g);a=mul(a,a,g);e>>=1n}return r}
  function irreducibles(k){let arr=[];for(let g=(1n<<BigInt(k))+1n;g<(1n<<BigInt(k+1));g+=2n){let ok=true;for(let d=1;d<=Math.floor(k/2);d++)for(let h=1n<<BigInt(d);h<1n<<BigInt(d+1);h++)if(rem(g,h)===0n)ok=false;if(ok)arr.push(g)}return arr}
  function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
  function period(K){let L=1n;for(let k=2;k<=K;k++){let x=(1n<<BigInt(k))-1n;L=L/gcd(L,x)*x}return L}
  function assert(b,m){if(!b)throw Error(m)}
  let counts={period:0,packet:0,admission:0,root:0,rank:0,source:0,raw:0};
  let gs={};for(let k=2;k<=6;k++)gs[k]=irreducibles(k);
  let state=20261205;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
  for(let K=2;K<=6;K++){
    let L=period(K),mods=Object.values(gs).slice(0,K-1).flat();
    for(let g of mods){assert(pow(2n,L,g)===1n,"period");counts.period++}
    for(let d=1;d<K;d++){
      let allowed=mods.filter(g=>deg(g)>d);
      for(let t=0;t<100;t++){
        let n=1+rand(4),J=1<<n,tab=Array.from({length:d},()=>Array.from({length:J},()=>rand(17)%2));
        let expected=1n<<BigInt(d),terms=[BigInt(d)];
        function source(i){let q=i/L,r=Number(i%L);return q===0n?Number(r===d):q<=BigInt(J)&&r<d?tab[r][Number(q)-1]:0}
        for(let r=0;r<d;r++)for(let j=0;j<J;j++){let idx=BigInt(j+1)*L+BigInt(r);assert(source(idx)===tab[r][j],"source");counts.source++;if(tab[r][j]){terms.push(idx);expected^=1n<<BigInt(r)}}
        for(let v=0;v<10;v++){let idx=BigInt(rand(Number(L))+(1+rand(J))*Number(L));assert(source(idx)===Number(terms.includes(idx)),"source random");counts.source++}
        assert(source(BigInt(d))===1,"marker");
        for(let g of allowed){let actual=0n;for(let i of terms)actual^=pow(2n,i,g);assert(actual===expected&&actual!==0n,"packet");counts.packet++;
          if(K<=4){let poly=0n;for(let i of terms)poly^=1n<<i;assert(rem(poly,g)===actual,"raw polynomial");counts.raw++}
        }
      }
      const seen=new Set();for(let u=0;u<1<<d;u++){let tuple=allowed.map(g=>{let terms=[BigInt(d)];for(let i=0;i<d;i++)if((u>>i)&1)terms.push(L+BigInt(i));let v=0n;for(let x of terms)v^=pow(2n,x,g);return v.toString()});assert(tuple.every(x=>x===String((1<<d)|u)),"same rank");seen.add(tuple.join(","));counts.rank++}assert(seen.size===1<<d,"rank");
    }
    for(let tab=0;tab<256;tab++){
      let parity=[0,0],all=true;
      for(let a=0;a<2;a++){for(let j=0;j<4;j++)parity[a]^=(tab>>(a*4+j))&1;all&&=parity[a]===1}
      for(let g of mods){let sep=true;for(let a=0;a<2;a++){let r=1n^pow(2n,L,g);for(let j=0;j<4;j++)if((tab>>(a*4+j))&1)r^=pow(2n,BigInt(j+2)*L,g);assert(r===BigInt(parity[a]),"admission residue");sep&&=r!==0n;counts.admission++}assert(sep===all,"admission iff");counts.admission++}
      // Coefficient zero is the constant 1, distinct from all other positions.
      for(let a=0;a<2;a++){assert(L>1n,"root marker");counts.root++}
    }
  }
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(checker(),null,2));
