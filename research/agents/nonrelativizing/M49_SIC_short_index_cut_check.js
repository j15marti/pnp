// M49-SIC finite controls. Run: node M49_SIC_short_index_cut_check.js
function check(){
 const n=4,F=8;
 function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11;}return c;}
 function inv(a){for(let b=1;b<F;b++)if(mul(a,b)===1)return b;throw Error("inverse");}
 const A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>inv(i^(j+4))));
 const U=Array.from({length:F**n},(_,u)=>Array.from({length:n},(_,j)=>(u>>(3*j))&7));
 const Y=U.map(u=>A.map(row=>row.reduce((v,c,j)=>v^mul(c,u[j]),0)&1));
 const subset=mask=>Array.from({length:n},(_,i)=>i).filter(i=>mask>>i&1);
 const bits=(y,ix)=>ix.reduce((v,i,j)=>v|(y[i]<<j),0);
 let posterior=0, adaptive=0, extension=0, variableAdvice=0, checks=0;
 function ok(x){checks++;if(!x)throw Error("assertion "+checks);}
 // Joint uniformity of every row subset conditioned on every admissible raw-coordinate set.
 for(let hm=0;hm<16;hm++)for(let km=1;km<16;km++)if(!(hm&km)){
  let H=subset(hm),K=subset(km);
  for(let rm=0;rm<16;rm++){
   let R=subset(rm);if(H.length+K.length+R.length>n)continue;
   let counts=new Map();
   for(let u=0;u<U.length;u++){
    let key=bits(Y[u],H)+"|"+R.map(i=>U[u][i]).join(",");
    let a=counts.get(key);if(!a){a=new Array(1<<K.length).fill(0);counts.set(key,a);}
    a[bits(Y[u],K)]++;
   }
   for(const a of counts.values()){ok(a.every(v=>v===a[0]));posterior++;}
  }
 }
 // Fixed guessed-state adaptive replay; q symbol reads per query. Do not constrain source by guessed state.
 function answer(u,i,z,q){let h=(i+3*z+1)&7;for(let r=0;r<q;r++){let j=(h+i+r+z)%n;h=(mul(h^u[j],3)^((r+z)&7));}return (h^(h>>1))&1;}
 for(let hm=0;hm<16;hm++)for(let km=1;km<16;km++)if(!(hm&km)){
  const H=subset(hm),K=subset(km);
  for(let q=0;q<=2;q++)if(H.length+K.length*(q+1)<=n){
   const total=new Array(1<<H.length).fill(0);
   for(let u=0;u<U.length;u++)total[bits(Y[u],H)]++;
   for(let z=0;z<4;z++){
    const hit=new Array(total.length).fill(0);
    for(let u=0;u<U.length;u++)if(K.every(i=>answer(U[u],i,z,q)===Y[u][i]))hit[bits(Y[u],H)]++;
    for(let h=0;h<hit.length;h++){ok(hit[h]*(1<<K.length)<=total[h]);adaptive++;}
   }
   // State selected nonlinearly from source: union over at most 2^s possible states.
   for(let s=0;s<=2;s++){
    const hit=new Array(total.length).fill(0);
    for(let u=0;u<U.length;u++){let z=(U[u][0]*U[u][1]+U[u][2]+U[u][3])&((1<<s)-1);if(K.every(i=>answer(U[u],i,z,q)===Y[u][i]))hit[bits(Y[u],H)]++;}
    for(let h=0;h<hit.length;h++){ok(hit[h]*(1<<K.length)<=total[h]*(1<<s));variableAdvice++;}
   }
  }
 }
 // Univariate interpolation escape on additive coset column points 4,5,6,7.
 function product(a){return a.reduce(mul,1);}
 const ys=[4,5,6,7];
 const derivatives=ys.map(y=>product(ys.filter(z=>z!==y).map(z=>y^z)));
 ok(derivatives.every(v=>v===derivatives[0]));
 for(let u=0;u<U.length;u++)for(let x=0;x<n;x++){
  const value=ys.reduce((v,y,j)=>v^mul(U[u][j],mul(product(ys.filter(z=>z!==y).map(z=>x^z)),inv(derivatives[j]))),0);
  const actual=mul(value,mul(derivatives[0],inv(product(ys.map(y=>x^y)))))&1;
  ok(actual===Y[u][x]);extension++;
 }
 return {n,field:F,sources:U.length,posterior,adaptive,variableAdvice,extension,checks};
}
console.log(check());
