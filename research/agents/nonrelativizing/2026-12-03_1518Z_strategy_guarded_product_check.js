"use strict";
function check(){
 const assert=(p,m)=>{if(!p)throw Error(m)}; let seed=0x95d43e21;
 function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
 const stats={mixedRadixTables:0,directGameChecks:0,leafEndpointChecks:0,allDeletionChecks:0,generalSystems:0,generalMinimaxChecks:0,dualChecks:0,maximumObservedSupport:0};
 function linear(rows){
  const basis=new Map();
  for(let [mask,b] of rows){
   while(mask){const j=mask.toString(2).length-1;if(basis.has(j)){const [v,z]=basis.get(j);mask^=v;b^=z;}else{basis.set(j,[mask,b]);break;}}
   if(!mask&&b)return [false,basis.size];
  }return [true,basis.size];
 }
 function mixed(ds,C){
  const L=ds.reduce((a,b)=>a*b,1);const p=C.reduce((a,b)=>a^b,0);stats.mixedRadixTables++;
  function rec(j,h,left,right){
   if(j===ds.length)return (left^right)===C[h];
   const d=ds[j];for(let a=0;a<(1<<(d-1));a++){
    let v=[left];for(let i=0;i<d-1;i++)v.push((a>>i)&1);v.push(right);
    let good=true;for(let u=0;u<d;u++)if(!rec(j+1,h*d+u,v[u],v[u+1])){good=false;break;}
    if(good)return true;
   }return false;
  }
  for(let b=0;b<2;b++){assert(rec(0,0,0,b)===(b===p),"mixed minimax");stats.directGameChecks++;}
  const rows=[];
  for(let h=0;h<L;h++){let a=0,z=L,x=h;
   for(let j=0;j<ds.length;j++){const step=(z-a)/ds[j],u=Math.floor(x/step);x%=step;a+=u*step;z=a+step;}
   assert(a===h&&z===h+1,"mixed endpoints");stats.leafEndpointChecks++;
   rows.push([(a?1n<<BigInt(a-1):0n)^(z<L?1n<<BigInt(z-1):0n),C[h]^(z===L?(p^1):0)]);
  }
  assert(!linear(rows)[0],"wrong parity");
  for(let i=0;i<L;i++){const [v,r]=linear(rows.filter((_,j)=>j!==i));assert(v&&r===L-1,"wrong deletion");stats.allDeletionChecks++;}
 }
 for(const ds of [[2],[4],[2,4],[4,2],[4,4],[2,2,4],[4,2,2]])for(let t=0;t<40;t++){const L=ds.reduce((a,b)=>a*b,1);mixed(ds,Array.from({length:L},()=>rnd()&1));}
 // General affine systems: each E block has 1-3 vars; every following U block has 2 branches.
 // Assign a unique global column to each causal variable; terminal rows are random affine equations on ancestors.
 function general(es){
  let nextVar=0;const rows=[];
  function build(j,anc){
   if(j===es.length){
    const ids=[];for(let t=0,n=1+rnd()%3;t<n;t++){let mask=0n;for(const col of anc)if(rnd()&1)mask|=1n<<BigInt(col);ids.push(rows.length);rows.push({mask,b:rnd()&1});}
    return {ids};
   }
   const local=Array.from({length:es[j]},()=>nextVar++);return {local,children:[build(j+1,[...anc,...local]),build(j+1,[...anc,...local])]};
  }
  const root=build(0,[]);
  function val(node,assign){
   if(node.ids)return node.ids.every(i=>{let x=rows[i].mask&assign,p=0;while(x){p^=1;x&=x-1n;}return p===rows[i].b});
   for(let a=0;a<(1<<node.local.length);a++){let y=assign;for(let i=0;i<node.local.length;i++)if((a>>i)&1)y|=1n<<BigInt(node.local[i]);if(node.children.every(c=>val(c,y)))return true;}return false;
  }
  function xor(a,b){return {mask:a.mask^b.mask,b:a.b^b.b,s:a.s^b.s};}
  function elim(node){
   if(node.ids)return node.ids.map(i=>({...rows[i],s:1n<<BigInt(i)}));
   const inp=node.children.flatMap(elim);const bas=new Map(),out=[];
   for(let row of inp){
    // Elimination via original independent rows rather than reduced pivots:
    // enumerate span of the <=e original basis rows, find matching local coefficients if any.
    const loc=r=>node.local.reduce((a,c,i)=>a|Number((r.mask>>BigInt(c))&1n)<<i,0);
    const basis=[...bas.values()];let hit=false;
    for(let t=0;t<(1<<basis.length);t++){let r=row;for(let i=0;i<basis.length;i++)if((t>>i)&1)r=xor(r,basis[i]);if(!loc(r)){out.push(r);hit=true;break;}}
    if(!hit)bas.set(bas.size,row);
   }return out;
  }
  const residual=elim(root);assert(residual.every(r=>!r.mask),"nonzero root mask");
  const dual=residual.find(r=>r.b);const truth=val(root,0n);
  assert(truth===!dual,"general minimax mismatch");stats.generalSystems++;stats.generalMinimaxChecks++;
  if(dual){let mask=0n,b=0,count=0;for(let i=0;i<rows.length;i++)if((dual.s>>BigInt(i))&1n){mask^=rows[i].mask;b^=rows[i].b;count++;}
   assert(mask===0n&&b===1,"bad dual");assert(count<=es.reduce((a,e)=>a*(e+1),1),"product support");stats.dualChecks++;stats.maximumObservedSupport=Math.max(stats.maximumObservedSupport,count);}
 }
 for(let i=0;i<1200;i++){const q=1+rnd()%3;general(Array.from({length:q},()=>1+rnd()%3));}
 return stats;
}
console.log(JSON.stringify(check(),null,2));
