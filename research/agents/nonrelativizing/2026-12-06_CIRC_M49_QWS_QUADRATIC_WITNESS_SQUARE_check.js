function check(){
 const count={affinePolicies:0,cornerPolicies:0,relationRoots:0,restrictedResponses:0,fullResponses:0,uniqueRankCases:0,quadraticRankCases:0};
 const assert=(x)=>{if(!x)throw Error("assertion failed")};
 const parity=x=>{let p=0;while(x){p^=x&1;x>>=1}return p};
 const affine=(a,x)=> (a&1)^parity((a>>1)&x);
 const q=x=>(x&1)*((x>>1)&1);
 const select=a=>{let a0=a&1,a1=(a>>1)&1,a2=(a>>2)&1;return (1^a2)|((1^a0^a1^(a1*a2))<<1)};
 for(let u=0;u<16;u++)for(let v=0;v<16;v++){
  assert(!Array.from({length:8},(_,a)=>a).every(a=>{let x=affine(u,a)|(affine(v,a)<<1);return q(x)!==affine(a,x)}));count.affinePolicies++;
 }
 let choices=Array.from({length:8},(_,a)=>Array.from({length:4},(_,x)=>x).filter(x=>q(x)!==affine(a,x)));
 function enumPolicies(a,p){if(a===8){let aff=[0,1].every(b=>Array.from({length:16},(_,k)=>k).some(k=>p.every((x,i)=>((x>>b)&1)===affine(k,i))));assert(!aff);count.cornerPolicies++;return}for(let x of choices[a])enumPolicies(a+1,[...p,x])}
 enumPolicies(0,[]);
 for(let n=0;n<=2;n++)for(let m=1;m<=2;m++){if(n+m>3)continue;let I=2**n,W=2**m;
 for(let G=0;G<2**(I*W);G++){
  let valid=(i,w)=>((G>>(i*W+w))&1)===1;
  let total=Array.from({length:I},(_,i)=>i).every(i=>Array.from({length:W},(_,w)=>w).some(w=>valid(i,w)));
  let positive=false;
  for(let i=0;i<I;i++)for(let a=0;a<8;a++){
   let win=true;for(let w=0;w<W;w++)for(let x=0;x<4;x++)if(valid(i,w)&&q(x)!==affine(a,x))win=false;
   positive||=win;
  }
  assert(positive===!total);count.relationRoots++;
  if(total)for(let i=0;i<I;i++){
   let w=Array.from({length:W},(_,w)=>w).find(w=>valid(i,w));
   for(let a=0;a<8;a++){assert(valid(i,w)&&q(select(a))!==affine(a,select(a)));count.restrictedResponses++}
   for(let a=0;a<2**(m+3);a++){let x=select((a&6)|((a&1)^parity((a>>3)&w)));assert(valid(i,w)&&q(x)!==(affine(a&7,x)^parity((a>>3)&w)));count.fullResponses++}
  }
 }}
 function rank(v){let piv=new Map;for(let x of v){while(x){let b=x.toString(2).length-1;if(piv.has(b))x^=piv.get(b);else{piv.set(b,x);break}}}return piv.size}
 function vec(n,f){let x=0n;for(let i=0;i<2**n;i++)if(f(i))x|=1n<<BigInt(i);return x}
 function testRank(n,W){
  let d=n+3,base=[vec(d,()=>1),...Array.from({length:d},(_,i)=>vec(d,x=>(x>>i)&1))];
  let ww=W.map(f=>vec(d,x=>f(x>>3)));
  let ss=[0,1].map(b=>vec(d,x=>(select(x&7)>>b)&1));
  assert(rank([...base,...ww,...ss])===rank([...base,...ww])+1);
 }
 for(let code=0;code<256;code++){testRank(2,[i=>(code>>(2*i))&1,i=>(code>>(2*i+1))&1]);count.uniqueRankCases++}
 for(let n=2;n<=6;n++){let W=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)W.push(x=>((x>>i)&1)*((x>>j)&1));testRank(n,W);count.quadraticRankCases++}
 return count;
}
console.log(JSON.stringify(check(),null,2));
