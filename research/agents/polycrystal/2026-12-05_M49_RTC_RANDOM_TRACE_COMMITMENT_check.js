const result=(function check(){
 const counts={matrices:0,rankSymmetry:0,hashBounds:0,traceBijections:0,degreeChecks:0,sharedSeedChecks:0,mixedSeedCounterexamples:0};
 function assert(b){if(!b)throw Error("assertion failed")}
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 function span(rows){let a=new Set([0]);for(const r of rows)for(const x of [...a])a.add(x^r);return a}
 for(let k=1;k<=4;k++)for(let r=1;r<=Math.min(k,3);r++){
   const totals=Array(k+1).fill(0),inspan=Array(k+1).fill(0),fixed=Array(1<<k).fill(0);
   for(let m=0;m<2**(k*r);m++){
     const rows=Array.from({length:r},(_,j)=>(m>>>(k*j))&((1<<k)-1));
     const S=span(rows),t=Math.log2(S.size);totals[t]++;inspan[t]+=Number(S.has(1));
     let attack=false;
     for(let e=1;e<(1<<k);e++)if(rows.every(a=>parity(a&e)===0)){fixed[e]++;if(e&1)attack=true}
     assert(attack===!S.has(1));counts.matrices++;
   }
   for(let t=0;t<=k;t++){assert(inspan[t]*((1<<k)-1)===totals[t]*((1<<t)-1));counts.rankSymmetry++}
   for(let e=1;e<(1<<k);e++){assert(fixed[e]===2**(r*(k-1)));counts.hashBounds++}
 }
 function mul(a,b,m,mod){let out=0;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&(1<<m))a^=mod}return out}
 function degree(table,n){let a=table.slice();for(let j=0;j<n;j++)for(let i=0;i<a.length;i++)if(i&(1<<j))a[i]^=a[i^(1<<j)];let d=-1;for(let i=0;i<a.length;i++)if(a[i]){let q=i,h=0;while(q){h++;q&=q-1}d=Math.max(d,h)}return d}
 for(const [b,mod] of [[2,7],[3,11],[4,19]])for(let k=1;k<=Math.min(6,1<<b);k++){
   const tables=[];
   for(let rho=0;rho<(1<<b);rho++){
      const vals=[];
      for(let e=0;e<(1<<k);e++){let x=0;for(let j=k-1;j>=0;j--)x=mul(x,rho,b,mod)^((e>>j)&1);vals.push(Number(x===0))}
      assert(degree(vals,k)<=b);counts.degreeChecks++;tables.push(vals)
   }
   for(let e=1;e<(1<<k);e++){assert(tables.reduce((s,t)=>s+t[e],0)<=k-1);counts.hashBounds++}
   for(let a=0;a<(1<<k);a++)for(let c=0;c<(1<<k);c++){let bad=tables.filter(t=>(t[a]===1 && a!==0)||(t[c]===1 && c!==0)).length;assert(bad<=2*(k-1));counts.sharedSeedChecks++}
 }
 for(let x=0;x<4;x++){
   const set=new Set();
   for(let y=0;y<64;y++){
     const a=x&1,b=x>>1,z=i=>(y>>i)&1;
     const f=[a&b,a^b,z(0)^1,z(1)&z(2),z(3)^z(0),z(4)&z(2)];
     let e=0;for(let j=0;j<6;j++)e|=(z(j)^f[j])<<j;set.add(e);
   }
   assert(set.size===64);counts.traceBijections+=64
 }
 assert((mul(2,2,2,7)^2)!==0);counts.mixedSeedCounterexamples++;
 return counts;
})();
console.log(JSON.stringify(result));
