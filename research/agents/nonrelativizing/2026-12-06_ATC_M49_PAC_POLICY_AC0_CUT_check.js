function run(){
  let counts={gate:0,gadget:0,tree:0,game:0,cutoff:0,majority:0};
  function ok(v,k){if(!v)throw Error(k);counts[k]++}
  // Every XOR gate encoded by four clauses excluding the four invalid triples.
  const bad=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)if((a^b)!==c)bad.push([a,b,c]);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)ok(bad.every(t=>t[0]!==a||t[1]!==b||t[2]!==c)===((a^b)===c),'gate');
  // Formula with fixed-false z, padded units and prefix XOR wires.
  for(let m=2;m<=5;m++)for(let x=0;x<(1<<m);x++){
    const cls=[]; const z=2*m-1,u=z+1,v=z+2;
    for(const su of [-1,1])for(const sv of [-1,1])cls.push([-(z+1),su*(u+1),sv*(v+1)]);
    // force a literal by using four choices of two shared padding variables u,v.
    function force(l){for(const su of [-1,1])for(const sv of [-1,1])cls.push([l,su*(u+1),sv*(v+1)])}
    for(let i=0;i<m;i++)force(((x>>i)&1?1:-1)*(i+1));
    for(let i=1;i<m;i++){const a=i===1?0:m+i-2,b=i,c=m+i-1;for(const t of bad)cls.push([a,b,c].map((j,k)=>(t[k]?-1:1)*(j+1)))}
    force(2*m-1);
    let sat=false;for(let y=0;y<(1<<(2*m+2));y++){if(cls.every(cl=>cl.some(l=>Boolean((y>>(Math.abs(l)-1))&1)===(l>0)))){sat=true;break}}
    let par=0;for(let i=0;i<m;i++)par^=(x>>i)&1;
    ok(sat===Boolean(par),'gadget');
  }
  // All depth-two binary decision trees with query indices in {0,1,2}, all leaf labels.
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(let lab=0;lab<16;lab++)for(let x=0;x<8;x++){
    const bit=i=>(x>>i)&1;const v=bit(a),j=v?c:b;const truth=(lab>>(2*v+bit(j)))&1;
    let dnf=0,cnf=1;for(let i=0;i<4;i++){const f=i>>1,g=i&1,jj=f?c:b;const match=bit(a)===f&&bit(jj)===g;if((lab>>i)&1)dnf|=Number(match);else cnf&=Number(!match)}
    ok(dnf===truth&&cnf===truth,'tree')
  }
  // Exhaust all 2x2 matrices with entries 0,1/4,...,1. Exact max-min on line intersections.
  for(let t=0;t<625;t++){let z=t,M=[];for(let i=0;i<4;i++){M.push((z%5)/4);z=Math.floor(z/5)}
    const payoff=(p,b)=>p*M[b]+(1-p)*M[2+b];let ps=[0,1];let d=M[0]-M[2]-M[1]+M[3];if(d){let p=(M[3]-M[2])/d;if(p>=0&&p<=1)ps.push(p)}
    const val=Math.max(...ps.map(p=>Math.min(payoff(p,0),payoff(p,1))));
    let grid=-1;for(let i=0;i<=48;i++)grid=Math.max(grid,Math.min(payoff(i/48,0),payoff(i/48,1)));
    ok(grid<=val+1e-12&&grid>=val-1/48-1e-12,'game');
    // Replace a long row with a fixed short row. Payoff loss <= mass of long row.
    for(let i=0;i<=48;i++)for(let b=0;b<2;b++){let p=i/48;ok(M[b]>=payoff(p,b)-(1-p)-1e-12,'cutoff')}
  }
  for(let M=1;M<=2048;M++){
    const hi=13/24,lo=11/24,t=Math.ceil(Math.log(24*M)/Math.log(hi/lo)),K=Math.ceil(4*M/hi**t);
    ok(K*hi**t>=4*M-1e-8&&K*lo**t<.25,'majority');
    // union bound across all 2^M Boolean strings, in log-safe form
    ok(4*M*Math.exp(M*Math.log(2)-4*M)+Math.exp(M*Math.log(2)+4*M*Math.log(.25))<1,'majority')
  }
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
const result=run();
if(typeof console!=="undefined")console.log(JSON.stringify(result));