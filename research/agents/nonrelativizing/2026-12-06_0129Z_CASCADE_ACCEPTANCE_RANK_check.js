const result = (function check(){
 let checks=0,matrices=0;const assert=(v)=>{checks++;if(!v)throw Error("failed "+checks)};
 const det=a=>a.length===1?a[0][0]:a[0].reduce((s,v,j)=>s+(-1)**j*v*det(a.slice(1).map(r=>r.filter((_,k)=>k!==j))),0);
 const comb=(n,k)=>{const a=[];function f(v,start){if(v.length===k){a.push(v);return}for(let i=start;i<n;i++)f([...v,i],i+1)}f([],0);return a};
 const rank=a=>{for(let k=Math.min(a.length,a[0].length);k>=1;k--)for(const i of comb(a.length,k))for(const j of comb(a[0].length,k))if(det(i.map(r=>j.map(c=>a[r][c])))!==0)return k;return 0};
 for(let v=0;v<3**9;v++){
  let z=v;const a=Array.from({length:3},()=>Array.from({length:3},()=>{let t=z%3;z=Math.floor(z/3);return t}));
  const d=[0,1,2].map(j=>a.reduce((s,r)=>s+r[j],0));if(d.includes(0))continue;
  const den=d.reduce((s,v)=>s*v,1);let numer=0;
  for(const row of a)numer+=Math.max(...row.map((v,j)=>v*(den/d[j])));
  const r=rank(a);assert(numer>=den);assert(numer<=r*den);matrices++;
  // Importance sampling: q_i=s_i/Lambda; normalized terms <=1,
  // expectation of normalized acceptance exactly 1/Lambda.
  for(let j=0;j<3;j++){let sum=0;for(const row of a){let s=Math.max(...row.map((v,k)=>v*(den/d[k])));if(s){assert(row[j]*(den/d[j])<=s);sum+=row[j]}}assert(sum===d[j])}
 }
 for(let m=4;m<=512;m+=4){for(let t=1;t<=m;t++){const num=4*(t-1),den=m+num;assert((3*num>=2*den)===(t>=1+m/2));assert((4*num>=3*den)===(t>=1+3*m/4))}}
 return {matrices,checks}
})();
console.log(JSON.stringify(result));
