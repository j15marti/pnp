"use strict";
function sortedRegression(){
  let seed=482719;function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)%n;}
  let tests=0,valid=0,invalid=0;
  for(let t=0;t<10000;t++){let n=1+rand(12),roles=Array.from({length:n},()=>["U","E","Z"][rand(3)]),cut=rand(n+1),size=1+rand(18);
    let u=roles.map((x,i)=>x==="U"?i:-1).filter(x=>x>=0);
    let rows=Array.from({length:size},()=>Array.from({length:n},()=>rand(2)));
    if(t%2===0){let f=new Map(),first=rows[0];for(const row of rows){for(let i=0;i<cut;i++)if(roles[i]!=="E")row[i]=first[i];for(let i=0;i<n;i++)if(roles[i]==="E"){let key=i+":"+u.filter(j=>j<i).map(j=>row[j]).join("");if(!f.has(key))f.set(key,rand(2));row[i]=f.get(key);}}if(t%4===2){let v=rand(n);rows[rand(size)][v]^=1;}}
    function pairwise(){for(let a=0;a<size;a++)for(let b=0;b<a;b++){for(let i=0;i<n;i++){if(i<cut&&roles[i]!=="E"&&rows[a][i]!==rows[b][i])return false;if(roles[i]==="E"&&u.filter(j=>j<i).every(j=>rows[a][j]===rows[b][j])&&rows[a][i]!==rows[b][i])return false;}}return true;}
    function adjacent(){if(rows.some(row=>row.some((x,i)=>i<cut&&roles[i]!=="E"&&x!==rows[0][i])))return false;let s=[...rows].sort((a,b)=>{for(const j of u){if(a[j]!==b[j])return a[j]-b[j];}return 0;});for(let i=1;i<s.length;i++){let a=s[i-1],b=s[i],same=true;for(let j=0;j<n;j++){if(roles[j]==="U"&&a[j]!==b[j])same=false;if(roles[j]==="E"&&same&&a[j]!==b[j])return false;}}return true;}
    let x=pairwise(),y=adjacent();if(x!==y)throw Error("mismatch");tests++;if(x)valid++;else invalid++;
  }return {tests,valid,invalid,discrepancies:0};
}
console.log(JSON.stringify(sortedRegression(),null,2));
