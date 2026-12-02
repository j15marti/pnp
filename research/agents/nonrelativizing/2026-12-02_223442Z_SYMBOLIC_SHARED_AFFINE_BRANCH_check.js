function check(){
 let seed=1729;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let programs=0,rows=0,branches=0,acceptingBranches=0,assignments=0,flatChecks=0;
 const assert=(x)=>{if(!x)throw Error("discrepancy")};
 function evalc(g,U,A,u,a){let v=[0,1];for(let i=0;i<U;i++)v.push(u>>i&1);for(let i=0;i<A;i++)v.push(a>>i&1);for(let [op,i,j] of g)v.push(op===0?v[i]^v[j]:op===1?v[i]&v[j]:1^v[i]);return v.at(-1);}
 function prep(g,U,A,u){
  let dep=[false,false,...Array(U).fill(false),...Array(A).fill(true)],r=0,kind=[];
  for(let [op,i,j] of g){let b=op===1&&dep[i]&&dep[j];kind.push(b?r++:-1);dep.push(dep[i]||(op!==2&&dep[j]));}
  let W=A+r,C=1<<W,v=[0,C];for(let i=0;i<U;i++)v.push((u>>i&1)*C);for(let i=0;i<A;i++)v.push(1<<i);
  let pairs=[];
  for(let z=0;z<g.length;z++){let [op,i,j]=g[z],x=v[i],y=v[j],n=kind[z];if(n>=0){pairs.push([x,y]);v.push(1<<(A+n));}else if(op===0)v.push(x^y);else if(op===2)v.push(x^C);else if(!dep[i])v.push(x?y:0);else v.push(y?x:0);}
  return {r,W,C,pairs,out:v.at(-1)};
 }
 function solve(eq,W,C){let a=eq.slice(),p=[];for(let i=0;i<a.length;i++){let coeff=a[i]&(C-1);if(!coeff){if(a[i]&C)return null; p.push(0);continue;}let bit=coeff&-coeff;p.push(bit);for(let j=0;j<a.length;j++)if(j!==i&&(a[j]&bit))a[j]^=a[i];}let val=0;for(let i=0;i<a.length;i++)if(a[i]&C)val|=p[i];for(let e of eq){let b=e&val,par=0;while(b){par^=1;b&=b-1;}assert(par===+(!!(e&C)));}return val;}
 for(let trial=0;trial<1800;trial++){
  let U=1+rnd(3),A=1+rnd(5),g=[],n=2+U+A;
  for(let i=0;i<6+trial%13;i++){let op=rnd(3),x=rnd(n),y=rnd(n);g.push([op,x,y]);n++;}
  programs++;
  for(let u=0;u<1<<U;u++){
   rows++;let P=prep(g,U,A,u),found=false;
   for(let z=0;z<1<<P.r;z++){let eq=[P.out^P.C];for(let i=0;i<P.r;i++){let [x,y]=P.pairs[i],b=z>>i&1;eq.push(x^(b*P.C),(1<<(A+i))^(b*y));}let sol=solve(eq,P.W,P.C);branches++;if(sol!==null){acceptingBranches++;found=true;assert(evalc(g,U,A,u,sol&((1<<A)-1))===1);}}
   let brute=false;for(let a=0;a<1<<A;a++){assignments++;if(evalc(g,U,A,u,a))brute=true;}assert(brute===found);
  }
 }
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
 let flats=[];
 for(let r=1;r<=3;r++){
  let n=1<<(2*r),mask=(1<<r)-1,one=0n;for(let v=0;v<n;v++)if(parity((v&mask)&(v>>r)))one|=1n<<BigInt(v);
  let level=new Set([1n]),all=new Set(level);
  const shift=(S,x)=>{let v=0n;for(let y=0;y<n;y++)if((S>>BigInt(y))&1n)v|=1n<<BigInt(x^y);return v;};
  for(let d=0;d<2*r;d++){let next=new Set();for(let S of level)for(let x=1;x<n;x++)if(!((S>>BigInt(x))&1n)){let T=S|shift(S,x);next.add(T);all.add(T);}level=next;}
  let max=0,cosets=0;for(let S of all){let seen=0n;for(let x=0;x<n;x++)if(!((seen>>BigInt(x))&1n)){let T=shift(S,x);seen|=T;cosets++;flatChecks++;if((T&one)===T){let ct=0,b=T;while(b){ct++;b&=b-1n;}max=Math.max(max,ct);}}}
  assert(max===1<<(r-1));let cover=0n,coverCount=0;for(let x=1;x<=mask;x++){let T=0n;for(let y=0;y<=mask;y++)if(parity(x&y))T|=1n<<BigInt(x|(y<<r));assert((cover&T)===0n);cover|=T;coverCount++;}assert(cover===one&&coverCount===mask);flats.push({r,subspaces:all.size,cosets,max,minimumCover:coverCount});
 }
 return {programs,rows,branches,acceptingBranches,assignments,flatChecks,flats,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
