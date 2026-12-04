function check(){
const assert=(b,m)=>{if(!b)throw Error(m)};
const cnt={unique:0,booleanModels:0,faults:0,nativeAssignments:0,nativeClauses:0,partialPatterns:0,tableComparisons:0};
function native(F,v,bits){
 const a=[1,2,3], clauses=[[1,0,2,1],[1,0,2,-1],[2,0,1,1]];
 const U=(x,y,z)=>clauses.push([x,y,z,1]),D=(x,y,z)=>clauses.push([x,y,z,-1]);
 const T=[],R=[];
 for(let i=0;i<v;i++){T.push(a.length);a.push(1+2*bits[i]);R.push(a.length);a.push(3-2*bits[i]);U(1,T[i],R[i]);D(1,T[i],R[i]);}
 const rail=(l,lower)=>{const i=Math.abs(l)-1,b=l>0?bits[i]:1-bits[i],t=l>0?T[i]:R[i],f=l>0?R[i]:T[i],j=a.length;a.push((lower?1:2)+b);if(lower){D(j,2,1);D(j,t,1);D(0,j,f)}else{U(j,0,1);U(2,j,f);U(j,1,t)}return j};
 const terms=[];
 for(const raw of F){const c=[...raw];while(c.length<3)c.push(c[c.length-1]);const l=rail(-c[0],true),h1=rail(c[1],false),h2=rail(c[2],false);terms.push(clauses.length);D(l,h1,h2)}
 const bad=[];for(let i=0;i<clauses.length;i++){const [x,y,z,d]=clauses[i];assert(new Set([x,y,z]).size===3,"distinct");if(!(d*(a[x]-a[y])>0||d*(a[x]-a[z])>0))bad.push(i);}
 cnt.nativeAssignments++;cnt.nativeClauses+=clauses.length;return {a,bad,terms};
}
const sat=(c,b)=>c.some(l=>l>0?b[l-1]:!b[-l-1]);
for(let f=0;f<16;f++)for(let g=0;g<16;g++)for(let inputs=0;inputs<4;inputs++){
 const L=3,v=8+L,s=i=>9+i,rail=(i,b)=>2*i+b+1,truth=(f,a,b)=>(f>>(2*a+b))&1;
 const F=[[s(0)],[-s(0),s(1)],[-s(1),s(2)]];
 for(let i=0;i<4;i++)F.push([-rail(i,0),-rail(i,1)]);
 F.push([-s(L-1),rail(0,inputs&1)],[-s(L-1),rail(1,(inputs>>1)&1)]);
 for(const [j,u,w,h] of [[2,0,1,f],[3,2,1,g]])for(let a=0;a<2;a++)for(let b=0;b<2;b++)F.push([-rail(u,a),-rail(w,b),rail(j,truth(h,a,b))]);
 const vals=[inputs&1,(inputs>>1)&1];vals.push(truth(f,...vals));vals.push(truth(g,vals[2],vals[1]));
 const good=Array(v).fill(0);for(let i=0;i<4;i++)good[rail(i,vals[i])-1]=1;for(let j=0;j<L;j++)good[s(j)-1]=1;
 let models=0;for(let z=0;z<2**v;z++){const b=Array.from({length:v},(_,i)=>(z>>i)&1);if(F.every(c=>sat(c,b))){models++;assert(b.every((x,i)=>x===good[i]),"unique actual");}cnt.booleanModels++;}
 assert(models===1,"one model");cnt.unique++;const A=native(F,v,good);assert(A.bad.length===0,"native actual");
 for(let j=0;j<L;j++){const b=Array(v).fill(0);for(let k=0;k<j;k++)b[s(k)-1]=1;const bad=F.map((c,i)=>sat(c,b)?-1:i).filter(i=>i>=0);assert(bad.length===1&&bad[0]===j,"singleton Boolean fault");const B=native(F,v,b);assert(B.bad.length===1&&B.bad[0]===B.terms[j],"singleton native fault");assert(A.a.filter((x,i)=>x!==B.a[i]).length>=8,"distance");cnt.faults++;}
}
function choose(n,k){let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return z;}
const m=8;
for(let p=0;p<3**m;p++){let z=p;const a=[];for(let i=0;i<m;i++){a.push(z%3);z=Math.floor(z/3)}const r=a.filter(x=>x!==2).length;if(!r)continue;let bad=0;for(let t=0;t<2**m;t++){let c=0;for(let i=0;i<m;i++)if(a[i]!==2&&a[i]===((t>>i)&1))c++;if(4*c>=3*r)bad++;cnt.tableComparisons++;}let tail=0;for(let j=Math.ceil(3*r/4);j<=r;j++)tail+=choose(r,j);assert(bad===tail*2**(m-r),"exact binomial count");assert(bad/2**m<=Math.exp(-r/8)+1e-12,"Hoeffding bound");cnt.partialPatterns++;}
return cnt;
}
console.log(JSON.stringify(check()));
