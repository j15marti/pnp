const checker = function checker(){
  const assert=(b)=>{if(!b)throw Error("discrepancy")};
  let seed=7331; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  let cubeTests=0,gameTests=0,affineTests=0,affineFalsePositive=0;
  const subsets=(a,h)=>{const out=[];function rec(i,v){if(v.length)out.push(v);if(v.length===h)return;for(let j=i;j<a.length;j++)rec(j+1,[...v,a[j]])}rec(0,[]);return out};
  const cubes=[0]; for(let z=0;z<27;z++){let mask=0;for(let y=0;y<8;y++){let t=z,ok=true;for(let i=0;i<3;i++){let c=t%3;t=Math.floor(t/3);if(c&&((y>>i)&1)!==c-1)ok=false}if(ok)mask|=1<<y}cubes.push(mask)}
  for(const a of cubes)for(const b of cubes)for(const c of cubes){assert(Boolean(a&b&c)===Boolean((a&b)&&(a&c)&&(b&c)));cubeTests++}
  for(let trial=0;trial<400;trial++){
    const next=Array.from({length:4},()=>Array.from({length:2},()=>rand(2)));
    const allowed=Array.from({length:4},()=>Array.from({length:2},()=>cubes[rand(cubes.length)]));
    const rel=(I)=>{let [l,r,s,t]=I,mask=255;for(let i=l;i<r;i++){mask&=allowed[i][s];s=next[i][s]}return s===t?mask:0};
    const joint=A=>Boolean(A.reduce((m,I)=>m&rel(I),255));
    function game(A,depth){
      if(!depth)return joint(A);
      function pick(i,C){
        if(i===A.length)return subsets(C,2).every(B=>game(B,depth-1));
        let [l,r,s,t]=A[i];if(r-l<=1)return pick(i+1,[...C,A[i]]);
        let mid=(l+r)>>1;return [0,1].some(v=>pick(i+1,[...C,[l,mid,s,v],[mid,r,v,t]]))
      }return pick(0,[])
    }
    for(let s=0;s<2;s++)for(let t=0;t<2;t++){const A=[[0,4,s,t]];assert(game(A,2)===joint(A));gameTests++}
  }
  for(let m=3;m<=10;m++){
    const masks=[];for(let i=0;i<m;i++){let a=[];for(let y=0;y<1<<m;y++){let j=(i+1)%m;if((((y>>i)^(y>>j))&1)===(i===m-1?1:0))a.push(y)}masks.push(new Set(a))}
    const feasible=I=>Array.from({length:1<<m},(_,y)=>y).some(y=>I.every(i=>masks[i].has(y)));
    const I=Array.from({length:m},(_,i)=>i);assert(!feasible(I));for(const i of I){assert(feasible(I.filter(j=>i!==j)));affineTests++}
    assert(subsets(I,2).every(feasible));affineFalsePositive++;
  }
  return {cubeTests,gameTests,affineTests,affineFalsePositive};
};
console.log(checker());
