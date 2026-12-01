// Run with node audit.js. Finite checks only; graph planarity follows from the separate splice proof.
function audit(){
  const base=[[0,1,11],[0,1,2],[1,2,3],[2,3,4],[3,4,11],[5,6,16],[5,7,9],[6,7,8],[7,8,9],[6,8,10],[4,9,10],[10,11,12],[12,13,17],[12,13,14],[13,14,15],[14,15,16],[15,16,17],[0,5,17]];
  const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const assert=(b,m)=>{if(!b)throw Error(m)};
  let baseChecked=0;const tab={};
  for(let x=0;x<(1<<18);x++){if(pc(x)!==6)continue;baseChecked++;if(!base.every(c=>c.reduce((a,v)=>a+((x>>v)&1),0)===1))continue;let a=x&1,b=(x>>6)&1;assert(!(2*a+b in tab),"unique cover");tab[2*a+b]=x;assert(((x>>2)&1)===(1-a)*b&&((x>>12)&1)===(1-(a^b)),"gate truth");}
  assert(Object.keys(tab).length===4,"four covers");
  let nativePairs=0;
  for(let m=1;m<=5;m++){
    const clauses=Array.from({length:2*m},(_,g)=>base.map(c=>c.map(v=>18*g+v))).flat();
    function splice(a,x,c,b,y,d){let i=18*a+c,j=18*b+d,v=18*a+x,w=18*b+y;assert(clauses[i].includes(v)&&clauses[j].includes(w),"splice");clauses[i][clauses[i].indexOf(v)]=w;clauses[j][clauses[j].indexOf(w)]=v}
    for(let i=0;i<m;i++){splice(2*i,12,11,2*i+1,0,0);if(i)splice(2*i-1,2,1,2*i+1,6,5)}
    const deg=Array(36*m).fill(0);for(const c of clauses){assert(new Set(c).size===3,"distinct clause");for(const x of c)deg[x]++}assert(deg.every(x=>x===3),"cubic");
    for(let x=0;x<(1<<m);x++)for(let q=0;q<(1<<m);q++){
      let carry=1,cover=new Set();
      for(let i=0;i<m;i++){let a=(x>>i)&1,b=1-((q>>i)&1),leaf=tab[2*a+b],z=(leaf>>12)&1,mul=tab[2*z+carry];for(let j=0;j<18;j++){if((leaf>>j)&1)cover.add(36*i+j);if((mul>>j)&1)cover.add(36*i+18+j)}carry=(mul>>2)&1}
      assert(clauses.every(c=>c.filter(v=>cover.has(v)).length===1),"extension");assert(carry===Number(x===q),"equality");nativePairs++;
    }
  }
  let fiberChecks=0;
  for(let m=1;m<=3;m++){
    const n=1<<m;
    for(let f=1;f<(1<<n);f++){
      let F=Array.from({length:n},(_,x)=>x).filter(x=>(f>>x)&1);
      const costs=F.map(x=>{let z=m;for(let mask=0;mask<n;mask++)if(pc(mask)<z&&F.every(y=>y===x||((x^y)&mask)!==0))z=pc(mask);return z});
      for(let p=0;p<=m;p++){let D=Array.from({length:n},(_,x)=>x).filter(x=>pc(x)<=p).length;assert(costs.filter(c=>c<=p).length<=D,"fiber bound");fiberChecks++}
    }
  }
  let coverPairs=0,coverCases=0,coverMax=[];
  for(let b=1;b<=8;b++){
    const n=1<<b;
    for(let p=0;p<=b;p++){
      let balls=Array.from({length:n},(_,c)=>Array.from({length:n},(_,x)=>x).filter(x=>pc(c^x)<=p));
      let U=new Set(Array.from({length:n},(_,x)=>x)),centers=[];
      while(U.size){let best=-1,cnt=-1;for(let c=0;c<n;c++){let z=balls[c].filter(x=>U.has(x)).length;if(z>cnt){best=c;cnt=z}}assert(cnt>0,"cover progress");centers.push(best);for(const x of balls[best])U.delete(x)}
      const D=balls[0].length;assert(centers.length<=Math.ceil(n/D*(Math.log(n)+1)),"greedy bound");
      const bits=Math.ceil(Math.log2(centers.length))+Math.ceil(Math.log2(b+1));
      coverMax.push({b,p,centers:centers.length,sketchBits:bits});coverCases++;
      for(let x=0;x<n;x++){let c=centers.find(c=>pc(c^x)<=p),r=pc(c^x);for(let q=0;q<n;q++){
        let yes=false,probes=0;
        if(pc(c^q)===r){yes=true;for(let i=0;i<b;i++)if(((c^q)>>i)&1){probes++;if(((x^q)>>i)&1){yes=false;break}}}
        assert(yes===(x===q)&&probes<=p,"decode");coverPairs++;
      }}
    }
  }
  let rows=[];
  for(let p=4;p<=100;p++){
    let ordinary=2,full=2;while(100*p+71*(ordinary-1)>=100*ordinary)ordinary++;while(100*p+11*(full-1)>=100*full)full++;
    rows.push({p,ordinary,full,eps100Numerator:p-1,eps100Denominator:99});
  }
  return {baseChecked,nativePairs,fiberChecks,coverCases,coverPairs,selectedCoverRows:coverMax.filter(x=>x.b===8),selectedHierarchyRows:rows.filter(x=>[4,10,20,50,75,99,100].includes(x.p)),exponentCases:rows.length,discrepancies:0};
}
console.log(JSON.stringify(audit(),null,2));
