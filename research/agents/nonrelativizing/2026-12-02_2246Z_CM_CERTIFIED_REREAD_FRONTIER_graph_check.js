// CRF-1 complete-graph control; run with Node.js, no packages.
console.log(JSON.stringify((function checkGraph(){
const assert=(p,m)=>{if(!p)throw Error(m)},pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const rank=(cols,mask)=>{let piv=[],r=0;for(let i=0;i<cols.length;i++)if((mask>>>i)&1){let x=cols[i];while(x){let p=31-Math.clz32(x);if(piv[p])x^=piv[p];else{piv[p]=x;r++;break}}}return r};
let out={graphs:0,all_cuts:0,edge_rank_inequalities:0,conditional_rank_comparisons:0,exact_reread_solver_inputs:0,accepted:0,rejected:0,discrepancies:0};
for(let n=3;n<=6;n++){
 let edges=[],idx={};for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){idx[`${i},${j}`]=edges.length;edges.push([i,j])}
 let m=edges.length,all=(1<<m)-1,H=Array(m).fill(0),row=0;
 for(let i=1;i<n;i++)for(let j=i+1;j<n;j++){for(const e of [[0,i],[0,j],[i,j]])H[idx[e.join(",")]]|=1<<row;row++}
 const inc=edges.map(([i,j])=>(1<<i)|(1<<j));
 const rankAll=rank(H,all);
 for(let A=0;A<=all;A++){
  let B=all^A,a=rank(inc,A),b=rank(inc,B),r=rank(H,A)+rank(H,B)-rankAll;
  assert(r===a+b-(n-1),"dual connectivity");assert(2*pc(A)<=a*(a+1),"component edge cap A");assert(2*pc(B)<=b*(b+1),"component edge cap B");out.all_cuts++;out.edge_rank_inequalities+=2;
  if(n<=5){for(let U=B;;U=(U-1)&B){let R=B^U,ru=rank(H,A)+rank(H,R)-rank(H,all^U);assert(ru>=r-pc(U),"reread rank loss");out.conditional_rank_comparisons++;if(!U)break}}
 }
 for(let x=0;x<=all;x++){
  let good=true;for(let i=1;i<n;i++)for(let j=i+1;j<n;j++){let a=(x>>>idx[`0,${i}`])&1,b=(x>>>idx[`0,${j}`])&1,c=(x>>>idx[`${i},${j}`])&1;if(a^b^c)good=false}
  let s=0;for(let i=0;i<m;i++)if((x>>>i)&1)s^=H[i];assert(good===(s===0),"exact triangle escape");out.exact_reread_solver_inputs++;if(good)out.accepted++;else out.rejected++;
 }
 out.graphs++;
}
return out;
})(),null,2));
