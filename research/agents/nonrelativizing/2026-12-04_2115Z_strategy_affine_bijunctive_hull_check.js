// Reduced coordinates: copies are identified with their source variables.
// Exhaustive finite checks, not a complexity benchmark.
function check(){
const assert=(x)=>{if(!x)throw Error("failed")}, pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
let qbfChecks=0, satUnsat=0, hullSystems=0, hullModels=0, pairChecks=0;
const lit=(x,c,i)=>((x>>i)&1)^((c>>i)&1);
function evalQ(mask,terminal,i=0,x=0){if(i===3)return terminal(x);const a=evalQ(mask,terminal,i+1,x),b=evalQ(mask,terminal,i+1,x|(1<<i));return (mask>>i)&1?a||b:a&&b}
for(let f=0;f<256;f++){
 const cs=Array.from({length:8},(_,i)=>i).filter(i=>(f>>i)&1);
 const original=x=>cs.every(c=>[0,1,2].some(i=>lit(x,c,i)));
 const mixed=x=>cs.every(c=>Array.from({length:8},(_,y)=>y).some(y=>pop(y)%2===1&&[0,1,2].every(i=>!((y>>i)&1)||lit(x,c,i))));
 for(let x=0;x<8;x++)assert(original(x)===mixed(x));
 for(let q=0;q<8;q++){assert(evalQ(q,original)===evalQ(q,mixed));qbfChecks++}
 if(!evalQ(7,original))satUnsat++;
 if(cs.length>3)continue;
 const d=3+3*cs.length, total=1<<d, basis=Array(d).fill(0), support=Array.from({length:d},()=>Array(d).fill(0));
 let rank=0;
 for(let z=0;z<total;z++){
  const x=z&7;
  let a=true,b=true;
  for(let j=0;j<cs.length;j++){
   const y=(z>>(3+3*j))&7;
   if(pop(y)%2!==1)a=false;
   if(![0,1,2].every(i=>!((y>>i)&1)||lit(x,cs[j],i)))b=false;
  }
  if(a)for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)support[i][j]|=1<<(((z>>i)&1)*2+((z>>j)&1));
  if(b){hullModels++;let v=z;for(let i=d-1;i>=0;i--)if((v>>i)&1){if(basis[i])v^=basis[i];else{basis[i]=v;rank++;break}}}
 }
 assert(rank===d);for(let i=0;i<d;i++)for(let j=i+1;j<d;j++){assert(support[i][j]===15);pairChecks++}hullSystems++;
}
assert(satUnsat===1);
return {qbfChecks,assignmentChecks:256*8,satUnsat,hullSystems,hullModels,pairChecks};
}
console.log(JSON.stringify(check(),null,2));
