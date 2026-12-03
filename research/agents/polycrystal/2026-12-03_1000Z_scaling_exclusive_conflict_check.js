// Exclusive conflict admission checker, Node.js, no dependencies.
function checkExclusive(){
 const lit=(l,x)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
 const mono=(A,x)=>A.every(l=>lit(l,x)===lit(A[0],x));
 const compatible=A=>!A.some(l=>A.includes(-l));
 const P=[];
 for(let a=1;a<=4;a++)for(let b=a+1;b<=4;b++)for(const s of [-1,1])for(const t of [-1,1])P.push([s*a,t*b]);
 let systems=0,exclusive=0,nonmatching=0,admittedNoGrowth=0,rows=0;
 function test(A){
   systems++;
   const E=[],adj=A.map(()=>[]);
   for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if(compatible([...A[i],...A[j].map(l=>-l)])){E.push([i,j]);adj[i].push(j);adj[j].push(i)}
   let ex=true;
   for(let i=0;i<A.length;i++)for(let u=0;u<adj[i].length;u++)for(let v=u+1;v<adj[i].length;v++){
      if(compatible([...A[i],...A[adj[i][u]].map(l=>-l),...A[adj[i][v]].map(l=>-l)]))ex=false;
   }
   if(ex){exclusive++;if(adj.some(a=>a.length>1))nonmatching++;if(E.length<=A.length)admittedNoGrowth++}
   let exByBrute=true;
   for(let x=0;x<16;x++){
     let a=0,b=0;
     for(let i=0;i<A.length;i++)if(mono(A[i],x)){if(lit(A[i][0],x)===0)a++;else b++}
     const act=a*b;
     if(act>1)exByBrute=false;
     if(ex&&act!==Math.min(a,b))throw Error("unit weighted exclusive failure");
     rows++;
   }
   if(ex!==exByBrute)throw Error("recognition failure");
 }
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){test([P[i],P[j],P[k]]);for(let l=k+1;l<P.length;l++)test([P[i],P[j],P[k],P[l]])}
 const cyc=[[1,2],[-1,3],[-2,-3]];
 test(cyc);
 return {systems,exclusive,nonmatching,admittedNoGrowth,rows};
}
console.log(JSON.stringify(checkExclusive()));
