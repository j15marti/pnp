// DWG-1: exhaustive small circuit/guard checks, no external dependencies.
function test(g,bits){
 const depth=g.map(()=>0),z=[];
 for(let i=0;i<g.length;i++){let [op,a,b]=g[i];if(op==='I')z[i]=bits[a];else{depth[i]=1+Math.max(depth[a],depth[b]);z[i]=op==='A'?z[a]&z[b]:z[a]|z[b]}}
 const D=2*Math.max(...depth)+3,H=2*D-1,cs=[];
 const add=(a=[])=>{let i=cs.length;for(let [x,y] of a)if(x===y||x>=i||y>=i)throw Error('bad');cs.push(a);return i};
 const pair=(a,b)=>[add([[a,b]]),add([[a,b]])];
 let base=[add(),add()],p=base,e;
 for(let j=2;j<=H;j++){p=pair(...p);if(j===D)e=p}
 const AND=(a,b)=>add([[a,e[0]],[b,e[0]]]),OR=(a,b)=>add([[a,add([[b,e[0]]])]]);
 const r=[];
 for(let [op,a,b] of g){if(op==='I')r.push([add([bits[a]?base:e]),add([bits[a]?e:base])]);else{let [x,y]=r[a],[u,v]=r[b];r.push(op==='A'?[AND(x,u),OR(y,v)]:[OR(x,u),AND(y,v)])}}
 let q=[add(r),add(r)];for(let j=D;j<H;j++)q=pair(...q);
 const least=(pin=-1)=>{let rr=[];for(let i=0;i<cs.length;i++)rr.push(Math.max(i===pin?D:1,...cs[i].map(([a,b])=>1+Math.min(rr[a],rr[b]))));return rr};
 const rr=least();if(Math.max(...rr)!==H)throw Error('height');
 for(let i=0;i<g.length;i++){let [t,f]=z[i]?r[i]:r[i].slice().reverse();if(!(rr[t]<D&&rr[f]>=D&&Math.max(...least(t))>H))throw Error('output')}
 return r.length;
}
let cases=0,pins=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let op of ['A','O'])for(let x=0;x<3;x++)for(let y=x+1;y<3;y++)for(let op2 of ['A','O']){pins+=test([['I',0],['I',1],[op,0,1],[op2,x,y]],[a,b]);cases++}console.log({cases,pins});