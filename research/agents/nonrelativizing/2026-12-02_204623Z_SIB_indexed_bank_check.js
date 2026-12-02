function check(){
  const stats={tables:0,contexts:0,banks:0,claimed_polarities:0,covered_banks:0,mixed_valid_invalid_banks:0,rank_checks:0};
  function bit(n,j){return (n>>j)&1;}
  function rank(rows){const piv=new Map();let d=0;for(let v of rows){while(v){let j=31-Math.clz32(v);if(piv.has(j))v^=piv.get(j);else{piv.set(j,v);d++;break;}}}return d;}
  for(let f=0;f<16;f++){
    stats.tables++;
    const rows=[];
    for(let y=0;y<4;y++){
      stats.contexts++;
      // z = two copied input bits, one forced output bit, one free junk bit.
      function clause(z,j){
        if(j<2)return bit(z,j)===bit(y,j);
        const v=j-2;
        return ((z&3)!==v)||bit(z,2)===bit(f,v);
      }
      const valid=Array.from({length:16},(_,z)=>Array.from({length:6},(_,j)=>clause(z,j)).every(Boolean));
      if(valid.filter(Boolean).length!==2)throw Error("witness count");
      if(valid.some((ok,z)=>ok&&bit(z,2)!==bit(f,y)))throw Error("forced output");
      const mask=valid.reduce((a,b,z)=>a|(b?1<<z:0),0);rows.push(mask);
      if(rank([0,mask])!==1)throw Error("fiber rank");stats.rank_checks++;
      for(let z0=0;z0<16;z0++)for(let z1=0;z1<16;z1++){
        const bank=[z0,z1];stats.banks++;
        const E=[0,1].map(b=>bank.some(z=>Array.from({length:6},(_,j)=>clause(z,j)&&bit(z,2)===b).every(Boolean)));
        for(let b=0;b<2;b++){stats.claimed_polarities++;if(E[b]&&b!==bit(f,y))throw Error("soundness");}
        const covered=bank.some(z=>valid[z]);
        if(covered!==E.some(Boolean))throw Error("coverage");
        if(covered)stats.covered_banks++;
        if(covered&&bank.some(z=>!valid[z]&&bit(z,2)!==bit(f,y)))stats.mixed_valid_invalid_banks++;
        // For R(u,y,z)=u AND valid(y,z), bilateral bank requires a valid and an invalid candidate.
        const full=[0,1].map(u=>[u===1,false]);
        for(let u=0;u<2;u++){
          const ex=bank.some(z=>u===1&&valid[z]),all=bank.every(z=>u===1&&valid[z]);
          if((ex===full[u][0]&&all===full[u][1])!==(u===0||bank.some(z=>valid[z])&&bank.some(z=>!valid[z])))throw Error("bilateral criterion");
        }
      }
    }
    if(rank(rows)!==4)throw Error("global context rank");stats.rank_checks++;
  }
  return stats;
}
console.log(JSON.stringify(check(),null,2));
