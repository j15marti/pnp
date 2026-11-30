function connected(){
 function maxmatch(adj){const m=Array(adj.length).fill(-1);function aug(i,s){for(let j of adj[i])if(!s[j]){s[j]=true;if(m[j]<0||aug(m[j],s)){m[j]=i;return true;}}return false;}let size=0;for(let i=0;i<adj.length;i++)size+=Number(aug(i,Array(adj.length).fill(false)));return {size,m};}
 let cases=0,yes=0,no=0;
 for(let b=1;b<=4;b++)for(let w=0;w<(1<<(3*b));w++){
  let adj=Array.from({length:4*b},()=>[]),ok=true;for(let j=0;j<b;j++){let base=4*j,mask=(w>>(3*j))&7;ok&&=mask!==0;for(let i=1;i<=3;i++){if(mask&(1<<(i-1)))adj[base].push(base+i);adj[base+i].push(base,base+i);}if(j+1<b)adj[base+1].push(base+4);}
  const a=maxmatch(adj);if((a.size===4*b)!==ok)throw Error("connected mismatch");if(ok&&a.m.some((i,j)=>Math.floor(i/4)!==Math.floor(j/4)))throw Error("cross-edge used");cases++;ok?yes++:no++;
 }
 return {cases,yes,no};
}
console.log(JSON.stringify(connected()));
