// Exact finite controls: half-integral hitting weights, permutation forcing, integer certificates, block labels.
function run(){
 const pop=x=>{let a=0;for(;x;x&=x-1)a++;return a};
 function perms(a){if(!a.length)return [[]];return a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[v,...p]));}
 let counts={classes:0,weightedWitnesses:0,integerWitnesses:0,forcedChecks:0,cardinality:0,blockChecks:0};
 function ok(x){if(!x)throw Error("assertion failed "+JSON.stringify(counts));}
 for(let r=1;r<=4;r++){
  const n=1<<r, ps=perms(Array.from({length:r},(_,i)=>i));
  const weights=Array.from({length:3**r},(_,a)=>{let w=[];for(let i=0;i<r;i++){w.push(a%3);a=Math.floor(a/3)}return {w,sum:w.reduce((a,b)=>a+b,0)}}).sort((a,b)=>a.sum-b.sum);
  for(let sign=0;sign<2;sign++){
   const P=Array.from({length:n},(_,i)=>i).filter(x=>pop(x)%2===sign);
   for(let bits=1;bits<(1<<P.length);bits++){
    const C=P.filter((_,i)=>(bits>>i)&1);let maxW=0,maxT=0;const W={},T={};
    for(let y=0;y<n;y++)if(pop(y)%2!==sign){
      const wt=weights.find(({w})=>C.every(x=>w.reduce((s,v,i)=>s+(((x^y)>>i)&1)*v,0)>=2));
      ok(wt);W[y]=wt;maxW=Math.max(maxW,wt.sum);counts.weightedWitnesses++;
      let min=n;for(let m=1;m<n;m++)if(C.every(x=>((x^y)&m)!==0)&&pop(m)<pop(min===n?n-1:min))min=m;
      // In a tie at full size, explicitly allow full mask.
      if(min===n)min=n-1;
      T[y]=min;maxT=Math.max(maxT,pop(min));counts.integerWitnesses++;
    }
    for(const x of C)for(let i=0;i<r;i++){
      const y=x^(1<<i);let forced=0;
      for(const p of ps){let mask=0;for(const j of p){if(j===i)break;mask|=1<<j;}
        if(!C.some(z=>((z^x)&mask)===0&&((z^x)&(1<<i))!==0))forced++;
      }
      ok(forced*W[y].sum>=ps.length);ok(forced*pop(T[y])>=ps.length);counts.forcedChecks+=2;
    }
    ok(BigInt(C.length)**BigInt(maxW)<=2n**BigInt(r*(maxW-1)));
    ok(BigInt(C.length)**BigInt(maxT)<=2n**BigInt(r*(maxT-1)));
    counts.cardinality+=2;counts.classes++;
   }
  }
 }
 for(let r=1;r<=10;r++)for(let t=1;t<=r;t++){
  let groups=Math.ceil(r/t);const labels=new Set();
  for(let x=0;x<(1<<r);x++){
   let z=0;for(let j=0;j<groups;j++)z|=(pop((x>>(j*t))&((1<<t)-1))%2)<<j;
   ok(pop(z)%2===pop(x)%2);labels.add(z);counts.blockChecks++;
  }
  ok(labels.size===1<<groups);
 }
 return counts;
}
console.log(JSON.stringify(run()));
