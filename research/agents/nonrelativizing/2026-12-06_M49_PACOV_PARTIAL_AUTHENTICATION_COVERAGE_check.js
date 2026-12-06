function check(){
 let seed=123456789;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
 const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const vol=(k,e)=>{let c=1,s=1;for(let i=1;i<=e;i++){c=c*(k-i+1)/i;s+=c}return Math.round(s)};
 let count={tails:0,codebook:0,word:0,mixtures:0,controls:0};
 function ok(v,key){if(!v)throw Error(key+" failed");count[key]++}
 for(let k=0;k<=12;k++)for(let d=0;d<=15;d++){
  let actual=0;for(let x=0;x<2**k;x++){let e=pc(x);if(2**k>2**d*vol(k,e))actual++}
  ok(actual<=2**(k-d),"tails");
 }
 for(let M of [6,8,10,12])for(let trial=0;trial<6;trial++){
  let L=Math.min(M,7),B=Math.ceil(Math.log2(L+1))+1,all=2**M-1;
  let union=new Uint8Array(2**M);
  for(let l=0;l<=L;l++)for(let desc=0;desc<2**l;desc++){
   let mask=rnd()&all,label=(rnd()>>>7)&mask,k=pc(mask),bad=0;
   for(let w=0;w<=all;w++){let e=pc((w^label)&mask);if(2**k>2**(l+B)*vol(k,e)){union[w]=1;bad++}}
   ok(bad<=2**(M-l-B),"codebook");
  }
  let survivors=0;for(let w=0;w<=all;w++)survivors+=1-union[w];
  ok(survivors>=2**M*(1-(L+1)*2**(-B)),"word");
 }
 const score=(k,e)=>{if(k===0||2*e>=k)return 0;let x=e/k;let h=x===0?0:-x*Math.log2(x)-(1-x)*Math.log2(1-x);return k*(1-h)};
 for(let i=0;i<10000;i++){let k1=rnd()%101,k2=rnd()%101,e1=rnd()%(k1+1),e2=rnd()%(k2+1),a=(rnd()%101)/100;
 ok(score(a*k1+(1-a)*k2,a*e1+(1-a)*e2)<=a*score(k1,e1)+(1-a)*score(k2,e2)+1e-9,"mixtures")}
 // Variable verifier per coordinate: each singleton can be correctly labelled.
 for(let w=0;w<256;w++){for(let i=0;i<8;i++){let label=(w>>i)&1;ok(pc(((label<<i)^w)&(1<<i))===0,"controls")}}
 return count;
}
console.log(JSON.stringify(check()));
