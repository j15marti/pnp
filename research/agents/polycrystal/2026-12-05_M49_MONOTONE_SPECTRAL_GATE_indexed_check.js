"use strict";
function checker(){
 function pop(x){let n=0;for(;x;x&=x-1)n++;return n}
 function f(k,h,X,Z){let r=1<<k,x=X>>k,y=X&(r-1),u=Z>>k,v=Z&(r-1);return (pop((x^v)&(y^u))&1)|((x===v)?((h>>v)&1):0)}
 let tables=0,entries=0,pairs=0,decoder=0,sums=0;
 for(let k=1;k<=3;k++){let r=1<<k,D=r*r;for(let h=0;h<(1<<r);h++){tables++;let a=Array.from({length:D},(_,z)=>Array.from({length:D},(_,x)=>f(k,h,x,z)));let changes=0;for(let X=0;X<D;X++){let hbit=(h>>(X>>k))&1,cs=0,rs=0;for(let Z=0;Z<D;Z++){let base=f(k,0,X,Z);let decoded=base|(((X>>k)===(Z&(r-1)))?hbit:0);if(decoded!==a[Z][X])throw Error("decoder");decoder++;changes+=a[Z][X]!==base;cs+=1-2*a[Z][X];rs+=1-2*a[X][Z];entries++}if(cs!==(hbit?-r:r)||rs!==(((h>>(X&(r-1)))&1)?-r:r))throw Error("sum");sums+=2}
 if(changes!==pop(h)*D)throw Error("sensitivity");
 for(let i=0;i<D;i++)for(let j=i;j<D;j++){let d=0;for(let x=0;x<D;x++)d+=(a[i][x]^a[j][x]);if(d!==(i===j?0:D/2))throw Error("orthogonal");pairs++}
 }}
 return {tables,entries,pairs,decoder,sums};
}
console.log(JSON.stringify(checker(),null,2));
