function check(){
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 let checks=0,out=[];
 for(let g=1;g<=3;g++){
  let n=6*g,clauses=[];
  for(let i=0;i<2*g;i++){let a=3*i+1,b=a+1,c=a+2;clauses.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}
  for(let j=1;j<=n;j++)if(clauses.flat().filter(x=>x===j).length!==2||clauses.flat().filter(x=>x===-j).length!==2)throw Error("balance");
  let count=[0,0],no=[0,0],synd=new Set();
  for(let x=0;x<2**n;x++){let e=0;for(let c of clauses){if(c.every(l=>Boolean(x&(1<<(Math.abs(l)-1)))!==(l>0)))e++}if(e>1)continue;
   let good=true,s=0;
   for(let i=0;i<g;i++){let a=(x>>(3*i))&1,b=(x>>(3*(g+i)))&1;if(a!==b)good=false;s|=a<<i}
   if(!good)continue;
   count[e]++; if(pop(x&7)%2===0)no[e]++;if(e===0)synd.add(s);checks++;
  }
  if(count[0]!==8**g||count[1]!==2*g*8**g||no[0]!==0||no[1]!==8**g||synd.size!==2**g)throw Error("count");
  out.push({g,count,no,syndromes:synd.size});
 }
 return {checks,out}
}
console.log(JSON.stringify(check()));
