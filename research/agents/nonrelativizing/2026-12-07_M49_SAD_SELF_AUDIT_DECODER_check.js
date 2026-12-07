// Finite checks of exact local trace, defect extraction, diagonal truth cases and checkpoint sampling.
// Run: node this_file.js
function check() {
  const counts={localUniqueness:0,identityDefects:0,diagonalTruth:0,checkpointLedger:0};
  function ok(condition,k){if(!condition)throw Error(k+" failed");counts[k]++;}
  // Three cells, two time steps, every radius-one binary rule and initial row.
  for(let rule=0;rule<256;rule++)for(let init=0;init<8;init++){
    const next=(row)=>{let out=0;for(let j=0;j<3;j++){const pat=(((row>>((j+2)%3))&1)<<2)|(((row>>j)&1)<<1)|((row>>((j+1)%3))&1);out|=((rule>>pat)&1)<<j;}return out;};
    const mid=next(init),end=next(mid),auth=init|(mid<<3)|(end<<6);
    for(let table=0;table<512;table++){
      const a=table&7,b=(table>>3)&7,c=(table>>6)&7;
      const valid=a===init&&b===next(a)&&c===next(b);
      ok(valid===(table===auth),"localUniqueness");
      for(let bit=0;bit<2;bit++)ok((valid&&(c&1)===bit)===(table===auth&&(end&1)===bit),"localUniqueness");
    }
  }
  // Identity dynamics, candidate row 0 all zero, row 1 arbitrary F, row 2 zero.
  for(let m=1;m<=4;m++){
    const width=2**m;
    for(let mask=0;mask<2**width;mask++){
      let defects=0;
      for(let j=0;j<width;j++){
        const f=(mask>>j)&1;
        defects+=Number(0!==f)+Number(f!==0);
        ok((0!==f)===(f===1),"identityDefects");
      }
      ok((defects===0)===(mask===0),"identityDefects");
    }
  }
  // Sound admitted output polarities and self-negation of accept admission.
  let feasible=0;
  for(let y=0;y<2;y++)for(let a0=0;a0<2;a0++)for(let a1=0;a1<2;a1++){
    const sound=(!a0||y===0)&&(!a1||y===1);
    if(sound&&y===1-a1){feasible++;ok(y===1&&a0===0&&a1===0,"diagonalTruth");}
  }
  ok(feasible===1,"diagonalTruth");
  // Positive memory occupancies at actual times 1..t, complete intervals h.
  for(let t=1;t<=8;t++)for(let code=0;code<4**t;code++){
    let v=code;const mem=[];for(let i=0;i<t;i++){mem.push(1+v%4);v=Math.floor(v/4);}
    const cm=mem.reduce((s,x)=>s+x,0);
    for(let h=1;h<=t+1;h++){
      let times=[0],sum=0;
      for(let l=0;l+h<=t;l+=h){let j=l;for(let k=l+1;k<l+h;k++)if(mem[k]<mem[j])j=k;times.push(j+1);sum+=mem[j];}
      ok(h*sum<=cm,"checkpointLedger");
      let maxGap=t-times[times.length-1];
      for(let j=1;j<times.length;j++)maxGap=Math.max(maxGap,times[j]-times[j-1]);
      ok(maxGap<=2*h,"checkpointLedger");
    }
  }
  return counts;
}
const counts=check(); console.log(JSON.stringify({counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}));
