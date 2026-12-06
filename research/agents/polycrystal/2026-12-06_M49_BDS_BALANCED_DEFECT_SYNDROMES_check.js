function checkBalancedDefect(){
 const count={balanced:0,moments:0,pinned:0,parity:0,hybrid:0};
 const ck=(k,x)=>{if(!x)throw new Error(k+" assertion "+count[k]);count[k]++};
 const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19}return c};
 const pow=(a,i)=>{let z=1;while(i-- >0)z=mul(z,a);return z};
 const sum=(a,j)=>a.reduce((v,x)=>v^pow(x,j),0);
 function recover(M,d){
  if(!d)return [];
  let A=Array.from({length:d},(_,i)=>Array.from({length:d+1},(_,j)=>j===d?M[i+d]:M[i+j]));
  for(let j=0;j<d;j++){
   let k=j;while(k<d&&!A[k][j])k++;
   if(k===d)throw Error("singular");
   [A[k],A[j]]=[A[j],A[k]];
   let a=pow(A[j][j],14);A[j]=A[j].map(x=>mul(x,a));
   for(let i=0;i<d;i++)if(i!==j){let b=A[i][j];A[i]=A[i].map((x,l)=>x^mul(b,A[j][l]))}
  }
  let c=A.map(x=>x[d]);
  return Array.from({length:16},(_,x)=>x).filter(x=>c.reduce((a,v,i)=>a^mul(v,pow(x,i)),pow(x,d))===0)
 }
 for(let table=0;table<256;table++){
  let F=Array.from({length:4},(_,i)=>(table>>(2*i))&3), seen=new Set(), extra=[];
  F.forEach(y=>{if(seen.has(y))extra.push(y);seen.add(y)});
  let H=[0,1,2,3].filter(y=>!seen.has(y)), d=H.length;
  ck("balanced",d===extra.length);
  ck("balanced",(d>0)===(seen.size<4));
  let pairs=0;for(let i=0;i<4;i++)for(let j=0;j<i;j++)if(F[i]===F[j])pairs++;
  ck("balanced",(pairs>0)===(d>0));
  if(d){
   let M=Array.from({length:2*d},(_,j)=>sum(F,j)^sum([0,1,2,3],j)^sum(extra,j));
   ck("moments",M.every((v,j)=>v===sum(H,j)));
   ck("moments",JSON.stringify(recover(M,d))===JSON.stringify(H));
  }
 }
 for(let mask=0;mask<65536;mask++){
  let H=Array.from({length:16},(_,x)=>x).filter(x=>(mask>>x)&1),d=H.length;
  if(d<1||d>4)continue;
  let M=Array.from({length:2*d},(_,j)=>j%2?sum(H,j):0);
  M[0]=d%2;
  for(let j=2;j<2*d;j+=2)M[j]=mul(M[j/2],M[j/2]);
  ck("moments",M.every((v,j)=>v===sum(H,j)));
  ck("moments",JSON.stringify(recover(M,d))===JSON.stringify(H));
 }
 for(let R=0;R<65536;R++){
  const outputs=new Set();
  for(let i=0;i<64;i++){
   let x=i&3,b=(i>>2)&3,t=(i>>4)&1,q=(i>>5)&1;
   let j=i;
   if(q){if((i&31)===1)j=32;}
   else if(t&&b===0)j=x;
   else if(!t&&!((R>>(4*x+b))&1))j=16+x;
   outputs.add(j);
  }
  let win=false;
  for(let x=0;x<4;x++){
   let w=((R>>(4*x))&15)===15;
   ck("pinned",!outputs.has(16+x)===w);win||=w;
  }
  ck("pinned",[16,17,18,19].some(y=>!outputs.has(y))===win);
  ck("pinned",!outputs.has(33));
 }
 for(let C=0;C<256;C++){
  let parity=0, sat=0, seen=new Set(), multiplicity=new Array(16).fill(0);
  for(let x=0;x<8;x++){
   let a=(C>>x)&1;sat+=a;
   for(let t=0;t<2;t++){let y=2*x+(t& (1-a));parity^=y&1;seen.add(y);multiplicity[y]++}
  }
  ck("parity",parity===sat%2);ck("parity",16-seen.size===sat);ck("parity",Math.max(...multiplicity)<=2);
 }
 for(let h=2;h<16;h++){
  let F=Array.from({length:16},(_,i)=>i===1?0:i===h?1:i);
  let H=Array.from({length:16},(_,i)=>i).filter(i=>!F.includes(i));
  ck("hybrid",H.length===1&&H[0]===h&&F[0]===F[1]);
  ck("hybrid",F.reduce((a,b)=>a^b,0)===h);
 }
 // Dense-bit transcript partitions and arbitrary two-label tests per transcript.
 for(let part=0;part<64;part++)for(let A=0;A<64;A++)for(let B=0;B<64;B++){
  let pop=x=>{let v=0;while(x){v+=x&1;x>>=1}return v};
  if(pop(A)>2||pop(B)>2)continue;
  let a=part&A,b=(63^part)&B;
  let succ=pop(a)+pop(b)+Number(!!(part&~A))+Number(!!((63^part)&~B));
  ck("hybrid",succ<=2*(2+1)&&succ<=6);
 }
 return {count,total:Object.values(count).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(checkBalancedDefect(),null,2));
