// TNG finite identity checks. Does not test asymptotic hardness.
let pair=0,guard=0,models=0,instances=0;
const check=x=>{if(!x)throw Error("failed")};
for(let s=0;s<2;s++)for(let v=0;v<2;v++)for(let w=0;w<2;w++){
 const ok=(!v||!w)&&(!v||s)&&(!w||s)&&(!s||v||w);
 check(Boolean(ok)===(v+w===s));pair++;
}
for(let s=0;s<2;s++)for(let l=0;l<8;l++)for(let z=0;z<2;z++){
 const a=l&1,b=(l>>1)&1,c=(l>>2)&1;
 const ok=(!z||s)&&(!z||!a)&&(!s||a||z)&&(!z||b||c);
 check(Boolean(ok)===(z===(s&(1-a))&&(!s||a||b||c)?true:false));guard++;
}
for(let f=0;f<16;f++){
 const forbidden=[0,1,2,3].filter(i=>!(f>>i&1)),n=2,k=forbidden.length,L=1+n+k,H=4*L;
 let counts={0:0,[L]:0,[H]:0};
 for(let s=0;s<2;s++)for(let t=0;t<2;t++)for(let a=0;a<4;a++)for(let z=0;z<2**k;z++){
  const v=[a&1,a>>1,...forbidden.map((_,i)=>z>>i&1)];
  if(s&&t||v.some(x=>x>s))continue;
  const ok=forbidden.every((bad,i)=>{const l1=(a&1)!==(bad&1),l2=(a>>1)!==(bad>>1),u=z>>i&1;return (!u||s)&&(!u||!l1)&&(!s||l1||u)&&(!u||l2)});
  if(!ok)continue;
  const weight=s+t+v.reduce((r,x)=>r+x+(s-x),0)+(H-1)*t;
  check(weight===s*L+t*H);counts[weight]++;models++;
 }
 check(counts[0]===1&&counts[H]===1&&counts[L]===[0,1,2,3].filter(i=>f>>i&1).length);instances++;
}
console.log({pair,guard,models,instances});
