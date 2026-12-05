// SRG-1/2/3 finite checks; run node <this-file>.js
function check(){
 const assert=(a)=>{counts.assertions++;if(!a)throw Error("failed assertion "+counts.assertions)};
 const counts={assertions:0,permutationCases:0,rankCertificateCases:0,rankTablesTested:0,sharpWidthCases:0,seededRankSteps:0,rankZeroCases:0};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const id=n=>range(n);
 function step(r,f){const buckets=range(r.length).map(()=>[]);f.forEach((y,x)=>buckets[y].push(r[x]));return buckets.map(b=>{b.sort((a,c)=>c-a);return !b.length?0:b.length===1?b[0]:Math.max(b[0],b[1]+1)})}
 function ranks(k,fs){let r=Array(k).fill(0),out=[r];for(let f of fs){r=step(r,f);out.push(r)}return out}
 function legal(rs,fs,b){if(rs[0].some(x=>x!==0)||rs.some(r=>r.some(x=>x<0||x>b)))return false;for(let i=0;i<fs.length;i++){const eq=Array(rs[0].length).fill(0);for(let x=0;x<eq.length;x++){let y=fs[i][x],a=rs[i][x],c=rs[i+1][y];if(a>c)return false;if(a===c&&++eq[y]>1)return false}}return true}
 function* perms(a){if(!a.length){yield [];return}for(let i=0;i<a.length;i++)for(let tail of perms(a.filter((_,j)=>j!==i)))yield [a[i],...tail]}
 function allmaps(k){return range(k**k).map(v=>range(k).map(i=>Math.floor(v/k**i)%k))}
 for(let g of perms(range(5)))for(let s=0;s<5;s++)for(let t=0;t<5;t++){
  let a=id(8);a[6]=s;a[7]=5;let p=[...g,5,6,7],b=id(8);b[t]=5;
  let rs=ranks(8,[a,p,b]),v=Math.max(...rs.flat());assert(v===(g[s]===t?2:1));assert(legal(rs,[a,p,b],v));assert(legal([Array(8).fill(0),Array(8).fill(1),Array(8).fill(1),Array(8).fill(2)],[a,p,b],2));counts.permutationCases++;
 }
 for(let k of [2,3])for(let a of allmaps(k))for(let b of allmaps(k)){
  let fs=[a,b],rs=ranks(k,fs),opt=Math.max(...rs.flat());let exists=false;
  for(let mask=0;mask<2**(2*k);mask++){let rr=[Array(k).fill(0),...range(2).map(i=>range(k).map(j=>(mask>>(i*k+j))&1))];exists=legal(rr,fs,1)||exists;counts.rankTablesTested++}
  assert(exists===(opt<=1));assert(legal(rs,fs,opt));counts.rankCertificateCases++;
 }
 function sharp(k,slots,target){if(slots.length===1)return [];let other=slots.find(x=>x!==target);let a=sharp(k,slots.filter(x=>x!==other),target),b=sharp(k,slots.filter(x=>x!==target),other),f=id(k);f[other]=target;return [...a,...b,f]}
 for(let k=1;k<=10;k++){let fs=sharp(k,range(k),0),rs=ranks(k,fs);assert(fs.length===2**(k-1)-1);assert(rs.at(-1)[0]===k-1);assert(rs.at(-1).slice(1).every(x=>x===0));assert(legal(rs,fs,k-1));counts.sharpWidthCases++}
 let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)};
 for(let z=0;z<3000;z++){let k=2+rnd(15),r=Array(k).fill(0),noninj=0;for(let i=0;i<80;i++){let f=range(k).map(()=>rnd(k));if(new Set(f).size<k)noninj++;r=step(r,f);for(let q=1;q<=k;q++)assert(r.filter(v=>v>=q).length<=k-q);assert(Math.max(...r)<=noninj);counts.seededRankSteps++}}
 for(let table=0;table<256;table++){let fs=range(8).map(i=>(table>>i)&1?[0,0]:[0,1]);assert(Math.max(...ranks(2,fs).flat())===(table?1:0));counts.rankZeroCases++}
 return counts
}
console.log(JSON.stringify(check()));
