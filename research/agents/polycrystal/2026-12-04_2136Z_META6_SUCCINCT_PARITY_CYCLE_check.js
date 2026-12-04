function check(){
 let cases=0,assignments=0,pairs=0,duplicate=0;
 for(const [L,x] of [[2,1],[2,2],[2,3],[2,4],[3,1],[3,2],[3,3],[3,4],[4,3]]){
  for(let mask=0;mask<2**L;mask++){
   let parity=0, edges=[];
   for(let i=0;i<L;i++){let j=(i+1)%L,f=(mask>>i)&1;parity^=f;edges.push([2*i,2*i+1]);edges.push([2*i,2*j+(f?0:1)]);}
   let min=Infinity,count=0;
   for(let k=0;k<x**(2*L+1);k++){
    let q=k,p=q%x+1;q=Math.floor(q/x);let a=[];
    for(let i=0;i<2*L;i++){a.push(q%x+1);q=Math.floor(q/x);}
    let e=0;
    for(const [i,j] of edges){e+=Number(!(p>a[i]||p>a[j]))+Number(!(p<a[i]||p<a[j]));pairs++;}
    if(e<min)min=e;
    if(e===0)count++;
    assignments++;
   }
   let expected=x===1?4*L:x===2?2*L:parity;
   if(min!==expected || (x===3&&count!==(parity?0:2)))throw Error(JSON.stringify({L,x,mask,min,expected,count}));
   cases++;
  }
 }
 for(let mask=0;mask<256;mask++){
  let a=0, values=[0], expected=0;
  for(let y=0;y<2;y++)for(let b=0;b<2;b++)for(let i=0;i<4;i++){let f=(mask>>(4*y+i))&1;a^=f;values.push(a);}
  for(let y=0;y<2;y++){expected=0;for(let i=0;i<4;i++)expected^=(mask>>(4*y+i))&1;if((values[8*y+4]^values[8*y])!==expected||values[8*y+8]!==values[8*y])throw Error("duplicate");duplicate++;}
 }
 return {cases,assignments,pair_checks:pairs,duplicate_block_checks:duplicate,discrepancies:0}
}
console.log(JSON.stringify(check()));
