function check(){
 const S=([l,m,n],a,b,c)=>[[l,-a,b],[m,-b,c],[n,a,-c],[a,b,c],[-a,-b,-c]];
 const P=([l,m,n],a,b,c)=>[[l,a,-b],[m,b,c],[n,-a,c],[a,-b,-c],[-a,b,-c]];
 const en=(F,x)=>F.reduce((v,C)=>v+Number(C.every(l=>((x>>(Math.abs(l)-1))&1)===Number(l<0))),0);
 let sigS=[],sigP=[];
 for(let i=0;i<8;i++){
  let s=0,p=0;
  for(let j=0;j<8;j++){s+=Number(en(S([1,2,3],4,5,6),i+8*j)===0);p+=Number(en(P([1,2,3],4,5,6),i+8*j)===0)}
  let a=i&1,b=(i>>1)&1,c=(i>>2)&1;
  if(s!==2*(a+b+c)||p!==2+a+b+c+b*c)throw Error("signature");
  sigS.push(s);sigP.push(p)
 }
 let U=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8),...S([-1,9,9],10,11,12),...S([-1,-9,-9],13,14,15)];
 let hist=Array(21).fill(0);for(let x=0;x<32768;x++)hist[en(U,x)]++;
 if(hist[0]!==0||hist[1]!==3072||hist[2]!==13312||hist[3]!==13312||hist[4]!==3072)throw Error("U histogram");
 let L=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)], count=0;
 for(let x=0;x<256;x++)if(en(L,x)===0){if(!(x&1))throw Error("enforcer");count++}
 if(count!==24)throw Error("enforcer count");
 const q=(a,b,c)=>(a||b||c)?2+(1-a)+(1-b)+(1-c)+(1-b)*(1-c):0;
 const R=(a,b,c)=>q(0,a,0)*q(1,b,c)+q(0,a,1)*q(0,b,c);
 let r=[];for(let i=0;i<8;i++){let x=[(i>>2)&1,(i>>1)&1,i&1];r.push(R(...x));let d=1;for(let j=0;j<3;j++){let y=x.slice(j).concat(x.slice(0,j));d*=R(...y)*R(...y.map(v=>1-v))}
 if(d!==((i===0||i===7)?0:35389440))throw Error("NAE symmetrization")}
 return {sigS,sigP,hist:hist.slice(0,5),count,r}
}
console.log(JSON.stringify(check(),null,2));
