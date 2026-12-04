function check(){
let graphs=0,coreGraphs=0,pairs=0,truthChecks=0,unsat=0;
for(let n=3;n<=5;n++){let all=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)all.push([i,j]);for(let mask=0;mask<(1<<all.length);mask++){let edges=all.filter((_,i)=>mask>>i&1),deg=Array(n).fill(0);for(let [u,v] of edges){deg[u]++;deg[v]++}graphs++;if(deg.some(d=>d<2))continue;coreGraphs++;
let U=Array.from({length:n},()=>[0n,0n]);for(let e=0;e<edges.length;e++){let [u,v]=edges[e],x=1n<<BigInt(2*e),y=x<<1n;for(let a of [u,v]){U[a][0]^=x;U[a][1]^=y}U.push([x,y])}
let imgs=U.map(([a,b])=>[a,b,a^b]);for(let i=0;i<imgs.length;i++)for(let j=i+1;j<imgs.length;j++){if(imgs[i].some(x=>imgs[j].includes(x)))throw Error("intersection");pairs++}
let ok=false;for(let a=0;a<3**n;a++){let q=a,c=[];for(let i=0;i<n;i++){c.push(1+q%3);q=Math.floor(q/3)}let proper=edges.every(([u,v])=>c[u]!==c[v]);let sum=0n;for(let i=0;i<n;i++)sum^=imgs[i][c[i]===3?2:c[i]-1];let valid=true;for(let e=0;e<edges.length;e++){let d=Number((sum>>BigInt(2*e))&3n);if(!d){valid=false;break}}if(valid!==proper)throw Error("color equivalence");truthChecks++;ok||=proper}if(!ok)unsat++}}
return {graphs,coreGraphs,pairs,truthChecks,unsat}
}
console.log(JSON.stringify(check(),null,2));
