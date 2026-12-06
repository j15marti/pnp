function checkRankProfiles(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 let totals={posets:0,profileMembership:0,idealAntichainBijection:0,cliqueRows:0};
 for(let n=1;n<=5;n++){
  let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
  for(let code=0;code<(1<<pairs.length);code++){
   let down=Array.from({length:n},(_,i)=>1<<i);
   for(let a=0;a<pairs.length;a++)if(code>>a&1){let [i,j]=pairs[a];down[j]|=1<<i}
   if(down.some((d,j)=>down.some((e,i)=>(d>>i&1)&&(e&~d))))continue;
   let union=new Set(), ideals=new Set(),antichains=0;
   for(let x=0;x<1<<n;x++){
    let u=0;for(let j=0;j<n;j++)if(x>>j&1)u|=down[j];union.add(u);
    if(u===x)ideals.add(x);
    if(down.every((d,j)=>!(x>>j&1)||!(d&x&~(1<<j))))antichains++;
   }
   for(let y=0;y<1<<n;y++){
    let u=0;for(let j=0;j<n;j++)if((down[j]&~y)===0)u|=down[j];
    check((u===y)===union.has(y),"profile membership");totals.profileMembership++;
   }
   check(ideals.size===union.size&&[...union].every(x=>ideals.has(x)),"ideals");totals.posets++;
   check(antichains===union.size,"antichains");totals.idealAntichainBijection++;
  }
 }
 for(let k=1;k<=8;k++){
  let rows=new Set();for(let x=0;x<1<<k;x++){let row=[1,...Array.from({length:k},(_,i)=>1-((x>>i)&1))];rows.add(row.join(","));totals.cliqueRows++}
  check(rows.size===1<<k,"clique distinct rows");
 }
 return totals;
}
console.log(checkRankProfiles());
