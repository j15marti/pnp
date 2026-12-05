// SCB finite checker: exact coloring counts and block-mask bridge detection.
function check(){
 const edges=n=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
 let masks=0,colorChecks=0,bridgeChecks=0,blockQueries=0;
 const n=6,E=edges(n);
 for(let mask=0;mask<2**E.length;mask++){
   const es=E.filter((_,j)=>(mask>>j)&1),active=new Set(es.flat()), parent=Array.from({length:n},(_,i)=>i);
   const root=x=>parent[x]===x?x:(parent[x]=root(parent[x]));
   for(const [i,j] of es)parent[root(i)]=root(j);
   const c=new Set([...active].map(root)).size;
   let count=0;
   for(let x=0;x<2**n;x++){if(es.every(([i,j])=>((x>>i)&1)!==((x>>j)&1)))count++;colorChecks++}
   if(count!==0&&count!==2**(n-active.size+c))throw Error("color count");
   if(count&&count>2**(n-active.size/2))throw Error("probability bound");
   masks++;
 }
 const d=8, all=edges(d);
 for(let x=0;x<2**d;x++){
   const col=i=>i===d||i===d+1?0:i===d+2||i===d+3?1:(x>>i)&1;
   const cross=all.filter(([i,j])=>col(i)!==col(j));
   for(const extra of [null,...cross]){
     const query=es=>es.some(([i,j])=>col(i)===col(j)||(extra&&i===extra[0]&&j===extra[1]));
     const learned=Array.from({length:d},(_,i)=>query([[i,d]])?0:1);
     for(const b of [1,2,3,4,8]){
       let result=false;
       for(let a=0;a<d;a+=b)for(let z=a;z<d;z+=b){
         const mask=all.filter(([i,j])=>i>=a&&i<Math.min(a+b,d)&&j>=z&&j<Math.min(z+b,d)&&learned[i]!==learned[j]);
         result ||= query(mask);blockQueries++;
       }
       if(result!==Boolean(extra))throw Error("block bridge");
       bridgeChecks++;
     }
   }
 }
 return {masks,colorChecks,bridgeChecks,blockQueries};
}
console.log(JSON.stringify(check()));
