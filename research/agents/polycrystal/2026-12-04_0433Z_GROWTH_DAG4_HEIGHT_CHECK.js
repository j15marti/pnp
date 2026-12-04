function check(){
 const C=[[1,4,8,9],[1,5,8,9],[1,2,4,5],[1,3,4,5],[1,12,8,9],[1,2,12,3],[1,2,4,3],[-1,6,10,11],[-1,7,10,11],[-1,0,6,7],[-1,1,6,7],[-1,13,10,11],[-1,0,13,1]];
 const V4=[1,2,4,3,2,2,3,3,1,1,4,4,3,2], V3=[1,1,3,3,2,2,2,2,1,1,3,3,2,2];
 const holds=([d,a,b,c],v)=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0;
 const all=(cl,v)=>cl.every(c=>holds(c,v));
 const assert=(x)=>{if(!x)throw Error("check failed");};
 const rails=i=>{const u=14+4*i,v=u+1,d=u+2,e=u+3;return [[1,u,0,1],[1,v,0,1],[-1,d,2,3],[-1,e,2,3],[1,12,d,e],[-1,0,d,e],[-1,13,u,v],[1,2,u,v],[1,u,e,4],[1,v,d,4]]};
 const U=l=>14+4*(Math.abs(l)-1)+(l<0?1:0),D=l=>U(l)+2;
 const lit=(l,a)=>((a>>(Math.abs(l)-1))&1)===Number(l>0);
 const lift=(a,n)=>V3.concat(...Array.from({length:n},(_,i)=>((a>>i)&1)?[3,2,1,2]:[2,3,2,1]));
 const A=[];let allAnchorTests=0,feasibleAnchors=0,railTests=0,validRails=0,signTests=0,projectionTests=0;
 // exhaustive anchor assignments, with no early pruning
 for(let k=0;k<3**14;k++){let p=k;for(let j=0;j<14;j++){A[j]=1+p%3;p=Math.floor(p/3)}allAnchorTests++;if(!all(C,A))continue;
  feasibleAnchors++;assert([0,1].every(i=>A[i]===1)&&[2,3].every(i=>A[i]===3)&&[4,12,13].every(i=>A[i]===2));
  let nr=0;for(let q=0;q<81;q++){let p=q,vals=[];for(let j=0;j<4;j++){vals.push(1+p%3);p=Math.floor(p/3)}railTests++;if(!all(rails(0),A.concat(vals)))continue;nr++;validRails++;assert(JSON.stringify(vals)==='[3,2,1,2]'||JSON.stringify(vals)==='[2,3,2,1]')}
  assert(nr===2);
 }
 const full=C.concat(rails(0),rails(1),rails(2));
 const topo=V4.concat([3,3,2,2],[3,3,2,2],[3,3,2,2]);
 const strict=([d,a,b,c])=>d*(topo[a]-topo[b])>0&&d*(topo[a]-topo[c])>0;
 assert(full.every(strict));
 for(let signs=0;signs<8;signs++){let s=[1,2,3].map((l,i)=>((signs>>i)&1)?-l:l),q=[1,U(s[0]),D(s[1]),D(s[2])];assert(strict(q));
  for(let a=0;a<8;a++){let v=lift(a,3);assert(all(full,v));assert(holds(q,v)===s.some(l=>lit(l,a)));signTests++;
   // Exact truth-function projection: all native threshold clauses for scaffold/rails tautological,
   // and original clause at j=2 is exactly original OR, others tautological.
   for(const [d,u,b,c] of full){for(let j=1;j<=3;j++){let good=d===1?(v[u]>=j+1||v[b]<j||v[c]<j):(v[u]<j||v[b]>=j+1||v[c]>=j+1);assert(good);projectionTests++}}
   for(let j=1;j<=3;j++){const [d,u,b,c]=q;const good=v[u]>=j+1||v[b]<j||v[c]<j;assert(good===(j===2?s.some(l=>lit(l,a)):true));projectionTests++;}
  }
 }
 // Combined DISJ source controls: each bit pair toggles one missing sign clause.
 let disjTests=0;const sc=Array.from({length:8},(_,s)=>[1,2,3].map((i,j)=>(s>>j)&1?-i:i));
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){let f=sc.slice(2).concat([a?sc[0]:sc[4],b?sc[1]:sc[5]]);let ok=false;for(let v=0;v<8;v++)ok||=f.every(c=>c.some(l=>lit(l,v)));assert(ok===!(a&&b));disjTests++}
 return {allAnchorTests,feasibleAnchors,railTests,validRails,signTests,projectionTests,disjTests};
}
console.log(JSON.stringify(check()));
