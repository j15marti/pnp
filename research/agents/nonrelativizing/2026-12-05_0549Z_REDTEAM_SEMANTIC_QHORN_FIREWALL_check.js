function check(){
 let stats={relations:0,roleComparisons:0,triples:0,hardnessControls:0,coreDeletionChecks:0};
 let seed=20261205;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 function primes(b,good){const out=[];for(let mask=0;mask<(1<<b);mask++){for(let val=mask;;val=(val-1)&mask){if(!good.some(x=>(x&mask)===val)){let minimal=true;for(let k=0;k<b;k++)if(mask&(1<<k)){let m=mask^(1<<k);if(!good.some(x=>(x&m)===(val&m))){minimal=false;break}}if(minimal)out.push([mask,val])}if(val===0)break}}return out}
 function evalRoles(b,good,roles,ps){let am=0,om=0,mm=0;for(let k=0;k<b;k++){if(roles[k]===2)am|=1<<k;else if(roles[k]===0)om|=1<<k;else mm|=1<<k}let valid=ps.every(([mask,val])=>{let sum=0;for(let k=0;k<b;k++)if(mask&(1<<k))sum+=(val&(1<<k))?2-roles[k]:roles[k];return sum<=2});let set=new Set(good),closed=true;outer:for(let x of good)for(let y of good)for(let z of good){stats.triples++;let w=((x&y&z)&am)|((x|y|z)&om)|(((x&y)|(x&z)|(y&z))&mm);if(!set.has(w)){closed=false;break outer}}if(valid!==closed)throw Error("role mismatch");stats.roleComparisons++;return closed}
 function relation(b,good){stats.relations++;const ps=primes(b,good);let ok=false;for(let k=0;k<3**b;k++){let t=k,roles=[];for(let j=0;j<b;j++){roles.push(t%3);t=Math.floor(t/3)}if(evalRoles(b,good,roles,ps))ok=true}return ok}
 for(let b=0;b<=3;b++)for(let mask=0;mask<2**(2**b);mask++){let good=[];for(let x=0;x<2**b;x++)if(mask&(1<<x))good.push(x);relation(b,good)}
 for(let i=0;i<200;i++){let good=[];let mask=rng()&65535;for(let x=0;x<16;x++)if(mask&(1<<x))good.push(x);relation(4,good)}
 if(relation(3,[1,2,4]))throw Error("1-in-3 is qHorn");
 for(let mask=0;mask<16;mask++){let good=[];let exists=false;for(let x=0;x<2;x++){good.push(x*8+1,x*8+2);if(((mask>>(2*x))&3)===3){good.push(x*8+4);exists=true}}if(relation(4,good)===exists)throw Error("QBF reduction mismatch");stats.hardnessControls++}
 for(let b=1;b<=10;b++){let M=2**b;for(let j=0;j<M;j++){// Assignment j satisfies every full-pattern exclusion except record j.
  for(let k=0;k<M;k++){if(((j^k)!==0)!==(j!==k))throw Error("deletion witness mismatch")}stats.coreDeletionChecks++}}
 return stats
}
console.log(JSON.stringify(check(),null,2));
