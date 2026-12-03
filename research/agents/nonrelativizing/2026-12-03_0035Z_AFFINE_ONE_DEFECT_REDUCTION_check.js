"use strict";
function run(){
 let seed=487331; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const truth=(l,a)=>a[Math.abs(l)]^(l<0?1:0);
 const sat=(c,a)=>c.some(l=>truth(l,a));
 const nae=(c,a)=>{let v=c.map(l=>truth(l,a));return v.some(x=>x===0)&&v.some(x=>x===1)};
 function build(F,n){
  let k=n;const s=++k;let cnf=[[s,s,s]],split=[];
  for(const [a,b,c] of F){let t=++k;split.push(t);cnf.push([-s,a,t],[-t,b,c]);}
  const z=++k;let na=[],aux=[];
  for(const [a,b,c] of cnf){let t=++k;aux.push(t);na.push([a,b,t],[-t,c,z]);}
  let counts=Array(k+1).fill(0);for(const c of na)for(const l of c)counts[Math.abs(l)]++;
  for(let i=1;i<=k;i++)if(counts[i]===1)na.push([i,-i,i]);
  if(na.length%2)na.push([z,-z,z]);
  let ids=Array.from({length:k+1},()=>[]),out=[],v=0;
  for(const c of na){let d=c.map(l=>{let j=++v;ids[Math.abs(l)].push(j);return l<0?-j:j});out.push(d,d.map(l=>-l));}
  let links=[];for(const list of ids)if(list.length){if(list.length<2)throw Error("singleton");for(let j=0;j<list.length;j++)links.push([list[j],list[(j+1)%list.length]]);}
  let blocks=[];
  function S(l){let a=++v,b=++v,c=++v;let cs=[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];out.push(...cs);return {a,b,c,cs};}
  for(let i=0;i<links.length;i+=2){let a=++v,y=++v;for(const [x,w] of links.slice(i,i+2))out.push([-x,w,-a]);blocks.push({a,y,g:[S([a,y,y]),S([a,-y,-y])]});}
  function lift(x,active){
   let b=Array(k+1).fill(0);for(let i=1;i<=n;i++)b[i]=x[i];b[s]=active;
   for(let i=0;i<F.length;i++){let [a,B,c]=F[i];b[split[i]]=active&&!truth(a,b)?1:0;}
   for(let i=0;i<cnf.length;i++){let best=-1,t=aux[i];for(let bit=0;bit<2;bit++){b[t]=bit;let score=+nae(na[2*i],b)+ +nae(na[2*i+1],b);if(score>best){best=score;}else continue;if(bit===0&&score===2)break;} // choose best explicitly
    b[t]=0;let score0=+nae(na[2*i],b)+ +nae(na[2*i+1],b);b[t]=1;let score1=+nae(na[2*i],b)+ +nae(na[2*i+1],b);b[t]=score1>score0?1:0;
   }
   let a=Array(v+1).fill(0);for(let i=1;i<ids.length;i++)for(let j of ids[i])a[j]=b[i];
   for(let B of blocks){a[B.a]=1;a[B.y]=0;for(let g of B.g){let found=false;for(let mask=0;mask<8;mask++){a[g.a]=mask&1;a[g.b]=(mask>>1)&1;a[g.c]=(mask>>2)&1;if(g.cs.every(c=>sat(c,a))){found=true;break;}}if(!found)throw Error("enforcer extension");}}
   return a;
  }
  let pos=Array(v+1).fill(0),neg=pos.slice();for(let c of out){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("distinctness");for(let l of c)(l>0?pos:neg)[Math.abs(l)]++;}
  for(let i=1;i<=v;i++)if(pos[i]!==2||neg[i]!==2)throw Error("balance");
  return {out,v,lift,na,cnf};
 }
 let cases=0,checks=0,base=0,maxvars=0,local=0;
 for(let mask=0;mask<16;mask++){let [a,b,c,z]=[0,1,2,3].map(i=>(mask>>i)&1);let scores=[0,1].map(t=>+(a!==b||b!==t)+ +((1-t)!==c||c!==z));if(Math.max(...scores)!==(a===b&&b===c&&c===z?1:2))throw Error("NAE split");local++;}
 for(let mask=0;mask<8;mask++){let [l0,l1,l2]=[0,1,2].map(i=>(mask>>i)&1);let yes=false;for(let j=0;j<8;j++){let [a,b,c]=[0,1,2].map(i=>(j>>i)&1);yes||=!!((l0||!a||b)&&(l1||!b||c)&&(l2||a||!c)&&(a||b||c)&&(!a||!b||!c));}if(yes!==!!(l0||l1||l2))throw Error("S");local++;}
 for(let trial=0;trial<160;trial++){let n=1+rnd(6),m=1+rnd(9),F=Array.from({length:m},()=>Array.from({length:3},()=> (rnd(2)?1:-1)*(1+rnd(n))));let R=build(F,n);maxvars=Math.max(maxvars,R.v);cases++;let a=R.lift(Array(n+1).fill(0),0);if(R.out.filter(c=>!sat(c,a)).length!==1)throw Error("baseline");base++;for(let mask=0;mask<(1<<n);mask++){let x=Array.from({length:n+1},(_,i)=>i?(mask>>(i-1))&1:0);let y=R.lift(x,1);if(R.out.every(c=>sat(c,y))!==F.every(c=>sat(c,x)))throw Error("pointwise lift");checks++;}}
 return {cases,base,checks,local,maxvars};
}
console.log(JSON.stringify(run()));
