// Node.js, no dependencies. Finite checks of M49-ABD, not formal verification.
"use strict";
function basis(rows, omit=-1){
  let piv=[0,0],out=[];
  for(let i=0;i<rows.length;i++){
    if(i===omit)continue;
    let x=rows[i];
    for(let j=1;j>=0;j--)if((x>>j)&1){
      if(piv[j])x^=piv[j];else{piv[j]=x;out.push(i);break;}
    }
  }
  return out;
}
let deletion=0,adaptive=0,sharp=0;
for(let v=0;v<256;v++){
  let rows=Array.from({length:4},(_,i)=>(v>>(2*i))&3),b=basis(rows);
  for(let h=0;h<4;h++){
    let c=basis(rows,h);
    if(!b.includes(h)&&String(b)!==String(c))throw Error("basis stability");
    deletion++;
  }
}
for(let a=0;a<256;a++)for(let b=0;b<256;b++){
  let A=Array.from({length:4},(_,i)=>(a>>(2*i))&3);
  let B=Array.from({length:4},(_,i)=>(b>>(2*i))&3);
  let ba=basis(A),bb=basis(B),S=new Set([...ba,...bb]);
  for(let h=0;h<4;h++){
    let changed=String(ba)!==String(basis(A,h));
    let changed2=!changed&&String(bb)!==String(basis(B,h));
    if((changed||changed2)&&!S.has(h))throw Error("adaptive coupling");
    adaptive++;
  }
}
for(let n=1;n<=8;n++)for(let s=0;s<=n;s++)for(let R=0;R<=(1<<(n-s));R++){
  let M=1<<n,block=1<<(n-s),good=0;
  for(let h=0;h<M;h++){if(h%block<Math.min(R+1,block))good++;}
  if(good!==Math.min(M,(1<<s)*(R+1)))throw Error("sharp");
  sharp++;
}
console.log(JSON.stringify({deletion,adaptive,sharp,total:deletion+adaptive+sharp}));
