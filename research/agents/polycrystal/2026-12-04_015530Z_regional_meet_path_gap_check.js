console.log(JSON.stringify((function check2(){
 const assert=(a,m)=>{if(!a)throw Error(m)},all=(n,x)=>{let out=[];function f(a){if(a.length===n){out.push(a);return}for(let k=1;k<=x;k++)f(a.concat(k))}f([]);return out};
 const sat=(c,a)=>c[0]===1?(a[c[1]]>a[c[2]]||a[c[1]]>a[c[3]]):(a[c[1]]<a[c[2]]||a[c[1]]<a[c[3]]);
 let S={meetOrientationCases:0,meetTuplePairs:0,gapCases:0,localPolarityChecks:0,equalityBoundaryPairs:0,pathFixtures:0,pathBoundaryChecks:0,pathCycles:0};
 for(let x=3;x<=5;x++)for(let d of [1,-1])for(let mask=0;mask<8;mask++){let tuples=all(3,x).filter(a=>sat([d,0,1,2],a)),f=[0,1,2].map(i=>!!(mask>>i&1)),count=[d===1,d===-1,d===-1].filter((p,i)=>p!==f[i]).length,closed=true;
 for(let a of tuples)for(let b of tuples){let c=a.map((v,i)=>f[i]?Math.max(v,b[i]):Math.min(v,b[i]));if(!sat([d,0,1,2],c))closed=false;S.meetTuplePairs++}assert(closed===(count<=1),"oriented meet iff");S.meetOrientationCases++}
 const gadget=[[1,6,0,1],[-1,7,2,1],[-1,8,2,1],[-1,0,7,3],[-1,0,8,4],[1,2,6,5],[1,6,7,8]];
 for(let x of [1,3])for(let y of [1,3])for(let z of [1,3]){assert(gadget.every(c=>sat(c,[1,2,4,x,y,4-z,3,2,2])),"height four universal extension");S.gapCases++}
 let flips={3:true,4:true,5:false,6:false,7:false,8:false};for(let c of gadget){let d=c[0];let pos=c.slice(1).map((v,i)=>[v,i===0?d===1:d===-1]).filter(([v])=>v>=3).filter(([v,p])=>p!==flips[v]);assert(pos.length<=1,"local polarity");S.localPolarityChecks++}
 // Equality message: pins M=2, X,Y in {1,3}; private Z in {1,3}.
 for(let b=1;b<=6;b++)for(let X=0;X<2**b;X++)for(let Y=0;Y<2**b;Y++){
 let ok=true;for(let i=0;i<b;i++){let x=1+2*(X>>i&1),y=1+2*(Y>>i&1);if(![1,2,3].some(z=>[[1,0,2,3],[-1,0,2,3],[1,0,1,3],[-1,0,1,3]].every(c=>sat(c,[2,x,y,z]))))ok=false}
 assert(ok===(X===Y),"equality matrix");S.equalityBoundaryPairs++}
 let seed=0x8e27de31;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 function projection(n,edges,B){let s=n,t=n+1,V=n+2,d=Array.from({length:V},(_,i)=>Array.from({length:V},(_,j)=>i===j?0:-Infinity));for(let [u,v] of edges)d[u][v]=1;for(let i=0;i<n;i++){d[s][i]=1;d[i][t]=1}for(let k=0;k<V;k++)for(let i=0;i<V;i++)for(let j=0;j<V;j++)d[i][j]=Math.max(d[i][j],d[i][k]+d[k][j]);if(d.some((r,i)=>r[i]>0))return null;let b=[...B,s,t];return b.map(i=>b.map(j=>d[i][j]))}
 for(let f=0;f<240;f++){let n=3+rnd(4),x=2+rnd(3),b=1+rnd(Math.min(3,n)),B=Array.from({length:b},(_,i)=>i),E=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&rnd(9)===0)E.push([i,j]);let D=projection(n,E,B),answers=new Set(all(n,x).filter(a=>E.every(([u,v])=>a[u]<a[v])).map(a=>a.slice(0,b).join(",")));S.pathFixtures++;if(!D)S.pathCycles++;for(let y of all(b,x)){let p=[...y,0,x+1],v=!!D&&D.every((r,i)=>r.every((w,j)=>p[j]>=p[i]+w));assert(v===answers.has(y.join(",")),"path matrix projection");S.pathBoundaryChecks++}}
 return S
})(),null,2));
