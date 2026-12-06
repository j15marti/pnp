// CIRC-M49-ACD finite controls. Node.js, no dependencies.
const assert=require('node:assert/strict');
let counts={classes:0,greedy:0,point:0,flat:0,game:0};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
const bit=(h,x)=>(h>>x)&1;
// Every class on 2-bit domain and every excluded target.
for(let h=0;h<16;h++)for(let mask=1;mask<65536;mask++){
 if(mask&(1<<h))continue;
 let V=[];for(let c=0;c<16;c++)if(mask&(1<<c))V.push(c);
 const M=V.length,S=[];counts.classes++;
 while(V.length){
  let j=-1;
  for(let x=0;x<4;x++){let n=V.filter(c=>bit(c,x)===bit(h,x)).length;if(3*n<=2*V.length){j=x;break;}}
  if(j<0){for(let x=0;x<4;x++)assert(3*V.filter(c=>bit(c,x)===bit(h,x)).length>2*V.length);break;}
  S.push(j);let old=V.length;V=V.filter(c=>bit(c,j)===bit(h,j));assert(3*V.length<=2*old);counts.greedy++;
 }
 assert(S.length<=Math.floor(Math.log(M)/Math.log(1.5)+1e-10)+1);
 if(!V.length)for(let c=0;c<16;c++)if(mask&(1<<c))assert(S.some(x=>bit(c,x)!==bit(h,x)));
}
// Each pair of distinct points lies on a 1-dimensional affine flat;
// its indicator is a conjunction of m-1 independent affine equations.
for(let m=2;m<=6;m++)for(let a=0;a<(1<<m);a++)for(let x=0;x<(1<<m);x++){
 if(x===a)continue;
 const d=a^x;const rows=[];
 function rank(v){let b=[];for(let z of v){for(let w of b)z=Math.min(z,z^w);if(z)b.push(z);}return b.length;}
 for(let r=1;r<(1<<m);r++)if(!parity(r&d)&&rank([...rows,r])>rows.length)rows.push(r);
 assert.equal(rows.length,m-1);
 for(let y=0;y<(1<<m);y++){assert.equal(rows.every(r=>!parity(r&(y^a))),y===a||y===x);counts.point++;}
}
// One AND on 3 bits: fix first operand at a. Restriction is affine.
for(let a=0;a<8;a++)for(let u=0;u<16;u++)for(let v=0;v<16;v++){
 const af=(f,x)=>parity((f&7)&x)^((f>>3)&1);
 const C=x=>af(u,x)&af(v,x);
 const A=[];for(let x=0;x<8;x++)if(af(u,x)===af(u,a))A.push(x);
 assert(A.length>=4);
 if(C(a)===1)assert(A.some(x=>x!==a&&C(x)===1));
 else assert(C(a)===0);counts.flat++;
}
// Truth-table controls for H(z,x)=z F(x); affine refuter (1-c,w).
for(let F=0;F<256;F++){let w=0;while(w<8&&!bit(F,w))w++;
 if(w===8){for(let x=0;x<8;x++)for(let z=0;z<2;z++){assert.equal(z*bit(F,x),0);counts.game++;}}
 else for(let c=0;c<2;c++){assert.notEqual((1-c)*bit(F,w),c);counts.game++;}
}
console.log(counts);
