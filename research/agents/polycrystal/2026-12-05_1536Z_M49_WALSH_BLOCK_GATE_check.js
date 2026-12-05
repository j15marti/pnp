// M49-WBG deterministic exact checker. Run: node this_file.js
function check(){
 const parity=n=>{let p=0;while(n){p^=1;n&=n-1}return p};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 let seed=491536; const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 let masks=0,coeffs=0,decodes=0,endpoint=0,nonmonotone=0,orth=0;
 // Unnormalized 2D block Walsh: transformed entries divided by r^2.
 function test(r,H,mode,full){
  const D=r*r, C=Array.from({length:r},(_,v)=>Array.from({length:r},(_,x)=>v===x?(H[v*r+x]?-1:1):mode==="or"&&H[v*r+x]?-1:0));
  const A=(v,u,x,y)=>{const p=parity((x^v)&(y^u));return (mode==="or"?p|H[v*r+x]:p^H[v*r+x])?-1:1};
  for(let v=0;v<r;v++)for(let x=0;x<r;x++){
   const s=v^x;
   const pairs=full?Array.from({length:D},(_,i)=>[i/r|0,i%r]):[[0,0],[s,s],[rng()%r,rng()%r],[rng()%r,rng()%r]];
   for(const [f,g] of pairs){
    let sum=0;for(let u=0;u<r;u++)for(let y=0;y<r;y++)sum+=A(v,u,x,y)*(parity((u&f)^(y&g))?-1:1);
    const expect= f===0&&g===0?C[v][x]:(s!==0&&f===s&&g===s?(mode==="or"?(H[v*r+x]?0:1):(H[v*r+x]?-1:1)):0);
    assert(sum===D*expect,"block coefficient");coeffs++;
   }
   for(let y=0;y<r;y++){assert((A(v,y,x,y)<0?1:0)===H[v*r+x],"pinned hard decode");decodes++}
  }
  if(mode==="xor"){nonmonotone++;for(let i=0;i<Math.min(D,16);i++)for(let j=0;j<Math.min(D,16);j++){let sum=0;for(let x=0;x<r;x++)for(let y=0;y<r;y++)sum+=A(i/r|0,i%r,x,y)*A(j/r|0,j%r,x,y);assert(sum===(i===j?D:0),"xor gram");orth++}}
  masks++;
 }
 for(let h=0;h<16;h++)for(const mode of ["or","xor"])test(2,Array.from({length:4},(_,i)=>(h>>i)&1),mode,true);
 for(let i=0;i<256;i++){const H=Array.from({length:16},()=>rng()>>>31);test(4,H,"or",true);test(4,H,"xor",true)}
 let growth=[];
 for(const r of [4,8,16,32]){
  for(const d of [0,1,Math.min(3,r-1),r-1]){
   const H=Array.from({length:r*r},(_,i)=>(((i%r)^(i/r|0))<=d?1:0)); // XOR-shift regular graph, d off-diagonal
   let changed=0;for(let v=0;v<r;v++)for(let x=0;x<r;x++)for(let u=0;u<r;u++)for(let y=0;y<r;y++)if(H[v*r+x]&&parity((x^v)&(y^u))===0)changed++;
   assert(changed===r*r*r*(d+2)/2,"sensitivity count");
   for(let v=0;v<r;v++){let rows=0,cols=0;for(let x=0;x<r;x++){rows+=H[v*r+x];cols+=H[x*r+v]}assert(rows===d+1&&cols===d+1,"regular")}
   endpoint++;growth.push({r,d,slack:(d+1)**2,changed,hard_bits:d+1});
   if(r<=16)test(r,H,"or",false);
  }
 }
 return {masks,coeffs,decodes,endpoint,nonmonotone,orth,growth};
}
console.log(JSON.stringify(check(),null,2));
