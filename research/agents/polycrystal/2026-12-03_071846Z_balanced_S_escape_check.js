/* BHT-1 peer S-gadget replay. Source: T4 balanced MU, 2026-11-29. */
const checkS = function checkS(){
  const sat=(f,bits)=>f.every(c=>c.some(l=>Boolean(bits&(1<<(Math.abs(l)-1)))===(l>0)));
  const S=(u,v,w,a,b,c)=>[[u,-a,b],[v,-b,c],[w,a,-c],[a,b,c],[-a,-b,-c]];
  let localChecks=0;
  const gadget=S(1,2,3,4,5,6);
  for(let z=0;z<8;z++){let possible=false;for(let x=0;x<8;x++)possible=possible||sat(gadget,z|(x<<3));if(possible!==(z!==0))throw Error("projection");localChecks++;}
  const F=[...S(1,2,2,4,5,6),...S(1,-2,-2,7,8,9),...S(-1,3,3,10,11,12),...S(-1,-3,-3,13,14,15)];
  let witnessCount=0;for(let x=0;x<32768;x++)if(sat(F,x))witnessCount++;
  if(witnessCount)throw Error("expected UNSAT");
  function stats(f,ids){
    const counts=new Map(),signs=new Map();
    for(const c of f){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("proper");for(const l of c)signs.set(l,(signs.get(l)||0)+1);}
    for(const l of signs.keys())if(signs.get(l)!==2||signs.get(-l)!==2)throw Error("balance");
    for(const i of ids)for(const l of f[i])counts.set(Math.abs(l),(counts.get(Math.abs(l))||0)+1);
    const p=[...counts.values()].filter(x=>x===4).length,b=3*ids.length-4*p;
    return {m:ids.length,p,b,d:ids.length-p};
  }
  const rows=[];let f=F;
  for(let k=0;k<=64;k++){
    if([0,1,4,16,64].includes(k))rows.push({expansions:k,...stats(f,f.map((_,i)=>i))});
    if(k===64)break;
    const n=15+3*k,[u,v,w]=f[0];f=[...S(u,v,w,n+1,n+2,n+3),...f.slice(1)];
  }
  return {localChecks,seedAssignments:32768,witnessCount,rows};
}
console.log(JSON.stringify(checkS(),null,2));
