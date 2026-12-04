// Run with node. Exhaustive finite signature check and seam rank controls.
function checker(){
 const pop=x=>x.toString(2).split("1").length-1;
 function span(bs){let s=[0];for(const b of bs)s=s.concat(s.map(x=>x^b));return s}
 function basis(xs){let b=[];for(const x of xs)if(!span(b).includes(x))b.push(x);return b}
 function* bases(d, b=[]){if(b.length===d){yield b;return}const s=span(b);for(let x=1;x<(1<<d);x++)if(!s.includes(x))yield* bases(d,b.concat(x))}
 function majority(a,b,c){return (a&b)|(a&c)|(b&c)}
 function is2(s,d){let S=new Set(s);for(let a of s)for(let b of s)for(let c of s)if(!S.has(majority(a,b,c)))return false;
 // independent check: clauses for every missing projection of 1 or 2 bits
 for(let x=0;x<(1<<d);x++){let ok=true;for(let i=0;i<d;i++)for(let j=i;j<d;j++){let m=(1<<i)|(1<<j);if(!s.some(y=>(y&m)===(x&m)))ok=false}if(ok!==S.has(x))throw Error("2CNF projection");}return true}
 let tests=0,dim={},raw=0;
 for(let c=0;c<3;c++){let P=Array.from({length:16},(_,x)=>x).filter(x=>(pop(x&3)-pop(x>>2)+c+6)%3===0);for(let mask=1;mask<(1<<P.length);mask++){let R=P.filter((_,i)=>mask>>i&1),a=R[0],b=basis(R.map(x=>x^a)),d=b.length,sp=span(b),Q=R.map(x=>sp.indexOf(x^a));let found=false;for(let B of bases(d)){let s=span(B),u=Q.map(x=>s.indexOf(x));if(is2(u,d)){found=true;break}}if(!found)throw Error("counterexample");tests++;dim[d]=(dim[d]||0)+1;if(is2(R,4))raw++;}}
 // seam rank: generate DAG of AND/OR gates with distinct input pins, each gate has 3 free local affine-hull coordinates
 let seed=7326;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 let gateTests=0;
 for(let t=0;t<200;t++){let g=2+rand(6),rows=[],parents=[];for(let i=0;i<g;i++){for(let j=0;j<2;j++)if(i&&rand(3)){let h=rand(i);rows.push((1<<(3*i+j))^(1<<(3*h+2)));parents.push([i,j,h]);}}if(basis(rows).length!==rows.length)throw Error("seam rank"); // independent random local invertible transforms
 let B=Array.from({length:g},()=>{let a=[];while(a.length<3){let v=1+rand(7);if(!span(a).includes(v))a.push(v)}return a});
 let trans=parents.map(([i,j,h])=>(B[i][j]<<(3*i))^(B[h][2]<<(3*h)));if(basis(trans).length!==rows.length)throw Error("rank transform");gateTests++}
 return {nonemptySignatures:tests,affineHullDimensionCounts:dim,originalCoordinateBijunctive:raw,gateTests}
}
console.log(JSON.stringify(checker()));
