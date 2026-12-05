// TSC checker. Node.js, no dependencies.
"use strict";
function assert(ok){if(!ok)throw Error("assertion");}
function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7;}return z;}
function inv(a){for(let b=1;b<4;b++)if(mul(a,b)===1)return b;throw Error("zero");}
function parity(x){let z=0;while(x){z^=x&1;x>>=1;}return z;}
function h(v,m){return parity((v&((1<<m)-1))&(v>>m));}
let cosetTests=0,orthoTests=0,shareTests=0,shiftTests=0,chunkTests=0,hashTests=0;
for(let B=1;B<=3;B++){
 let n=1<<B;
 for(let f=0;f<(1<<n);f++){
  let rows=Array.from({length:n},(_,u)=>Array.from({length:n},(_,w)=>(f>>(u^w))&1).join(""));
  let periods=Array.from({length:n},(_,a)=>a).filter(a=>rows[a]===rows[0]);
  assert(new Set(rows).size*periods.length===n);cosetTests++;
 }
}
for(let m=1;m<=4;m++){
 let B=2*m,n=1<<B;
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let z=0;for(let w=0;w<n;w++)z+=h(a^w,m)===h(b^w,m)?1:-1;
  assert(z===(a===b?n:0));orthoTests++;
 }
 for(let u=0;u<n;u++)for(let w=0;w<n;w++){
  for(let l1=1;l1<=3;l1++)for(let l2=1;l2<=3;l2++)if(l1!==l2){
   let a=mul(l2,inv(l1^l2)),b=mul(l1,inv(l1^l2));
   let v=u^w;
   for(let i=0;i<B;i++){
    let y1=mul(inv(a),(u>>i)&1),y2=mul(inv(b),(w>>i)&1);
    let x=mul(inv(l1),y1^((v>>i)&1));
    assert(y2===(((v>>i)&1)^mul(l2,x)));
    shareTests++;
   }
  }
  for(let k=1;k<=m;k++){
   let z=0;
   for(let j=0;j<m;j+=k){let mask=((1<<Math.min(k,m-j))-1)<<j;
     let low=(u^w)&mask,high=((u^w)>>m)&mask;
     z^=parity(low&high);
   }
   assert(z===h(u^w,m));chunkTests++;
  }
 }
}
for(let m=1;m<=3;m++){
 let B=2*m;
 for(let v=0;v<(1<<B);v++)for(let x=0;x<(1<<(2*B));x++){
  let z=0;
  for(let l=1;l<4;l++){
   let p=0;
   for(let i=0;i<m;i++){
    let a=((v>>i)&1)^mul(l,(x>>(2*i))&3);
    let b=((v>>(i+m))&1)^mul(l,(x>>(2*(i+m)))&3);
    p^=mul(a,b);
   }
   z^=p;
  }
  assert(z===h(v,m));shiftTests++;
 }
}
for(let B=1;B<=8;B++)for(let d=1;d<(1<<B);d++){
 let z=0;for(let r=0;r<(1<<B);r++)if(parity(r&d)===0)z++;
 assert(z===(1<<(B-1)));hashTests++;
}
console.log(JSON.stringify({cosetTests,orthoTests,shareTests,shiftTests,chunkTests,hashTests,failures:0}));