'use strict';
function check(){
  let games=0,certificates=0,dagModels=0,traceChecks=0,errors=0;
  function quant(table,k,neg,at,prefix){
    if(at===k)return Boolean((table>>>prefix)&1)!==neg;
    const l=quant(table,k,neg,at+1,prefix*2);
    const r=quant(table,k,neg,at+1,prefix*2+1);
    const existential=(at%2===0)!==neg;
    return existential?l||r:l&&r;
  }
  for(let k=2;k<=4;k++) for(let table=0;table<2**(2**k);table++){
    games++;const truth=quant(table,k,false,0,0);
    let plus=false,minus=false;
    for(let w=0;w<2;w++){
      certificates++;if(quant(table,k,false,1,w))plus=true;
    }
    for(let map=0;map<4;map++){
      certificates++;let ok=true;
      for(let z=0;z<2;z++)ok=ok&&quant(table,k,true,2,2*z+((map>>>z)&1));
      if(ok)minus=true;
    }
    if(plus!==truth||minus===truth)errors++;
  }
  const options=i=>{const a=[];for(let j=0;j<i;j++)for(let k=0;k<i;k++)for(let op=0;op<3;op++)a.push([j,k,op]);return a;};
  function gate(a,b,op){return op===0?(a&b):op===1?(a^b):(a|b);}
  function dfs(gates){
    if(gates.length<3){for(const g of options(gates.length+2))dfs([...gates,g]);return;}
    dagModels++;
    const actual=[0,1];for(const [j,k,op] of gates)actual.push(gate(actual[j],actual[k],op));
    let valid=0;
    for(let a=0;a<8;a++){
      traceChecks++;const values=[0,1,a&1,(a>>>1)&1,(a>>>2)&1];
      const ok=gates.every(([j,k,op],i)=>values[i+2]===gate(values[j],values[k],op));
      if(ok){valid++;if(values.some((v,i)=>v!==actual[i]))errors++;}
    }
    if(valid!==1)errors++;
  }
  dfs([]);
  if(errors)throw new Error("discrepancies: "+errors);
  return {games,certificates,dagModels,traceChecks,errors};
}
console.log(JSON.stringify(check()));
