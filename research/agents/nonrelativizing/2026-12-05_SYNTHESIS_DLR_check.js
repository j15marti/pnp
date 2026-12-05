function check(){
let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let profiles=0,maps=0,repairs=0,treeControls=0;
function verifyCounts(c,k){const M=1<<k,C=c.reduce((x,y)=>x+y,0);let W=0,D=0;for(let i=0;i<k;i++)for(let a=0;a<M;a++)if(!(a&(1<<i))){let b=a^(1<<i),d=c[b]-c[a];D+=Math.abs(d);if(b<(1<<(i+1)))W+=(1<<(k-i-1))*d;}if(W!==C-M*c[0])throw Error('tree sum');if(C%M===0 && c.reduce((s,v)=>s+Math.abs(v-C/M),0)>D)throw Error('balance');profiles++}
for(let k=1;k<=3;k++){const M=1<<k;for(let z=0;z<3**M;z++){let c=[],v=z;for(let a=0;a<M;a++){c.push(v%3);v=Math.floor(v/3)}verifyCounts(c,k)}}
for(let k=1;k<=5;k++){const M=1<<k;for(let j=0;j<120;j++){let C= j%2===0?M*(1+rand(3)):1+rand(3*M), L=Array.from({length:C},()=>rand(M)),T=Array.from({length:k},()=>Array.from({length:C},()=>rand(C+1)));let bad=Array.from({length:k},()=>[]),W=0,D=0;
for(let i=0;i<k;i++)for(let x=0;x<C;x++){let y=T[i][x],good=y<C&&T[i][y]===x&&L[y]===(L[x]^(1<<i));if(!good){bad[i].push(x);D++;let a=L[x];if(a<(1<<(i+1)))W+=((a&(1<<i))?1:-1)*(1<<(k-i-1));}}
if((W-C)%M!==0)throw Error('defect residue');maps++;
if(C%M!==0)continue;let q=C/M, counts=Array(M).fill(0);L.forEach(a=>counts[a]++);let L2=L.slice(), moved=new Set(),def=[];for(let a=0;a<M;a++)for(let j=counts[a];j<q;j++)def.push(a);for(let x=0;x<C;x++)if(counts[L[x]]>q){counts[L[x]]--;L2[x]=def.pop();moved.add(x)}if(def.length||2*moved.size>D)throw Error('move bound');let edits=0;for(let i=0;i<k;i++){let t2=T[i].slice(),free=Array.from({length:M},()=>[]),badset=new Set(bad[i]);for(let x=0;x<C;x++){let y=T[i][x];if(badset.has(x)||moved.has(x)||moved.has(y))free[L2[x]].push(x)}for(let a=0;a<M;a++)if(!(a&(1<<i))){let b=a^(1<<i);if(free[a].length!==free[b].length)throw Error('free balance');for(let j=0;j<free[a].length;j++){let x=free[a][j],y=free[b][j];t2[x]=y;t2[y]=x;edits+=2}}for(let x=0;x<C;x++)if(t2[t2[x]]!==x||L2[t2[x]]!==(L2[x]^(1<<i)))throw Error('repair')}if(edits>D+2*k*moved.size)throw Error('edit bound');repairs++}}
for(let k=2;k<=12;k++){let M=1<<k,c=Array.from({length:M},(_,a)=>a&1?0:a&2?3:1),D=0;for(let a=1;a<M;a++){let i=Math.floor(Math.log2(a)),b=a^(1<<i);D+=Math.abs(c[a]-c[b])}if(D!==3||c.reduce((s,v)=>s+v,0)!==M||c.reduce((s,v)=>s+Math.abs(v-1),0)!==M)throw Error('tree control');treeControls++}
return {profiles,maps,repairs,treeControls,failures:0};
}
console.log(JSON.stringify(check()));
