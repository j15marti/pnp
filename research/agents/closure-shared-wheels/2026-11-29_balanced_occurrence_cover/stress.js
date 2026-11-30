function stress(){
let seed=1319;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let tests=0,rejected=0,scans=0,swaps=0,hist={};for(let z=0;z<500;z++){
 const n=[30,60,120][z%3],m=4*n/3;let f;
 for(;;){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}f=Array.from({length:m},(_,i)=>a.slice(3*i,3*i+3));if(f.every(c=>new Set(c.map(Math.abs)).size===3))break;rejected++;}
 let inc=Array.from({length:n},()=>[]),b=f.map(c=>c.map(l=>l>0)),d=b.map(c=>c.filter(Boolean).length);f.forEach((c,j)=>c.forEach((l,p)=>inc[Math.abs(l)-1].push([j,p])));
 while(d.includes(0)){let u=d.filter(x=>x===0).length,q=[],prev=Array(m+n).fill(-2);for(let j=0;j<m;j++)if(d[j]===0){q.push(j);prev[j]=-1;}let end=-1;for(let h=0;h<q.length;h++){let j=q[h];if(j<m){if(d[j]>=2){end=j;break;}for(let p=0;p<3;p++){scans++;let v=m+Math.abs(f[j][p])-1;if(!b[j][p]&&prev[v]===-2){prev[v]=j;q.push(v);}}}else{for(let [i,p] of inc[j-m]){scans++;if(b[i][p]&&prev[i]===-2){prev[i]=j;q.push(i);}}}}if(end<0)throw Error("no path");let k=0;while(prev[end]>=0){let v=prev[end],j=prev[v],p=inc[v-m].find(a=>a[0]===end)[1],r=inc[v-m].find(a=>a[0]===j)[1];if(!b[end][p]||b[j][r])throw Error("invalid");b[end][p]=false;b[j][r]=true;d[end]--;d[j]++;end=j;k++;}
 if(k>Math.floor(Math.log2(m/u))+1)throw Error("bound");hist[k]=(hist[k]||0)+1;swaps+=k;
 }if(!inc.every(es=>es.filter(([j,p])=>b[j][p]).length===2))throw Error("degree");tests++;
}
return {tests,rejected,scans,swaps,hist};
}
console.log(JSON.stringify(stress()));
