// Minimum irreducible degree gap controls for M49-UPA.
function gapCheck(){
  const deg=x=>x===0n?-1:x.toString(2).length-1;
  function rem(x,g){while(deg(x)>=deg(g))x^=g<<BigInt(deg(x)-deg(g));return x}
  function irreducibles(k){let arr=[];for(let g=(1n<<BigInt(k))+1n;g<(1n<<BigInt(k+1));g+=2n){let ok=true;for(let d=1;d<=Math.floor(k/2)&&ok;d++)for(let h=1n<<BigInt(d);h<1n<<BigInt(d+1);h++)if(rem(g,h)===0n){ok=false;break}if(ok)arr.push(g)}return arr}
  function gcd(a,b){while(b){[a,b]=[b,a%b]}return a}
  const ir={};let counts={minima:0,root:0,yes:0,no:0};
  for(let K=2;K<=4;K++){
    let L=1n;for(let k=2;k<=K;k++){let v=(1n<<BigInt(k))-1n;L=L/gcd(L,v)*v}
    let maxExp=3n*L,m=deg(maxExp)+1,cap=1+m+2;
    for(let table=0;table<16;table++){
      let polys=[],good=true;
      for(let a=0;a<2;a++){let P=1n^(1n<<L),p=0;for(let j=0;j<2;j++){let f=(table>>(a*2+j))&1;p^=f;if(f)P^=1n<<(BigInt(j+2)*L)}if((P&1n)!==1n)throw Error("root");counts.root++;polys.push(P);good&&=p===1}
      let best=null;
      for(let k=2;k<=cap;k++){ir[k]??=irreducibles(k);if(ir[k].some(g=>polys.every(P=>rem(P,g)!==0n))){best=k;break}}
      if(best===null||(good?best!==2:best<=K))throw Error("gap");
      counts.minima++;counts[good?"yes":"no"]++;
    }
  }return counts;
}
console.log(JSON.stringify(gapCheck(),null,2));
