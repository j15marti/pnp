// RLB-ATC-SOI-SBG: finite selector/override plumbing check.
// Does not test universal simulation, asymptotic lower bounds or P=NP.
let checks=0, cases=0,maxGateRatio=0;
for(const k of [1,2]){
 const n=3,L=1<<k,B=1<<(n-k);
 for(let table=0;table<256;table++)for(let bad=0;bad<(1<<B);bad++)for(let anchor=0;anchor<4;anchor++){
  const blocks=Array.from({length:B},(_,i)=>Array.from({length:L},(_,j)=>(table>>(i*L+j))&1));
  const codes=blocks.map((v,i)=>v.map((b,j)=>(bad>>i)&1?0:b^((anchor>>(j%2))&1)));
  const pop=x=>x.toString(2).split("1").length-1;
  for(let x=0;x<8;x++){
   let gates=0;
   const and=(a,b)=>{gates++;return a&b}, or=(a,b)=>{gates++;return a|b}, not=a=>{gates++;return a^1}, xor=(a,b)=>{gates++;return a^b};
   const mux=(a,b,c)=>or(and(not(c),a),and(c,b));
   const select=(arr,index)=>{let cur=arr.slice(),j=0;while(cur.length>1){let bit=(index>>j++)&1;cur=Array.from({length:cur.length/2},(_,r)=>mux(cur[2*r],cur[2*r+1],bit))}return cur[0]};
   const i=x>>k,j=x&(L-1);
   const payload=Array.from({length:L},(_,h)=>select(codes.map(c=>c[h]),i));
   let answer=xor(select(payload,j),(anchor>>(j%2))&1), override=0, flag=0;
   for(let r=0;r<B;r++)if((bad>>r)&1){
     let eq=1;
     for(let bit=0;bit<n-k;bit++){let v=(i>>bit)&1;eq=and(eq,(r>>bit)&1?v:not(v))}
     override=or(override,and(eq,select(blocks[r],j)));flag=or(flag,eq);
   }
   answer=mux(answer,override,flag);
   if(answer!==((table>>x)&1))throw Error("mismatch");
   const upper=4*(B-1)*L+4*(L-1)+1+pop(bad)*(2*(n-k)+4*(L-1)+3)+4;
   if(gates>upper)throw Error("gate bound");
   checks++;maxGateRatio=Math.max(maxGateRatio,gates/upper);
  }
  cases++;
 }
}
console.log({cases,checks,maxGateRatio});
