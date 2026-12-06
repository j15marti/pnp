function check(){
 let counts={prefix:0,blackout:0,affine:0,checkpoint:0,controls:0};
 function ok(x,k){if(!x)throw Error(k);counts[k]++}
 function dot(a,b){let v=a&b,p=0;while(v){p^=1;v&=v-1}return p}
 function pick(claims,width){let prefix="";for(let i=0;i<width;i++){let p=prefix+"0";prefix=claims.some(s=>s.startsWith(p))?p:prefix+"1";ok(claims.some(s=>s.startsWith(prefix)),"prefix")}return parseInt(prefix,2)}
 for(let m=1;m<=3;m++){
  let all=Array.from({length:2*((1<<m)-1)},(_,i)=>i+2);
  for(let mask=0;mask<(1<<all.length);mask++){
   let C=all.filter((_,i)=>(mask>>i)&1),Y=0;
   if(C.length){let f=pick(C.map(c=>c.toString(2).padStart(m+1,"0")),m+1),v=f>>1,c=f&1;Y=c?0:(v&-v);ok(dot(v,Y)!==c,"blackout")}
   ok((C.every(f=>dot(f>>1,Y)===(f&1)))===(C.length===0),"blackout");
  }
 }
 for(let m=1;m<=3;m++){let N=1<<m;for(let mask=1;mask<(1<<N);mask++){
  let S=Array.from({length:N},(_,i)=>i).filter(i=>(mask>>i)&1);
  if(!S.includes(0)||!S.every(a=>S.every(b=>S.includes(a^b))))continue;
  for(let y0=0;y0<N;y0++)for(let v=0;v<N;v++){
   let nonconstant=S.some(d=>dot(v,d));let vals=new Set(S.map(d=>dot(v,y0^d)));
   ok(nonconstant===(vals.size===2),"affine");
   if(nonconstant)for(let c=0;c<2;c++){let d=S.find(d=>dot(v,d));let y=dot(v,y0)===c?y0^d:y0;ok(S.includes(y^y0)&&dot(v,y)!==c,"affine")}
  }
 }}
 let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let k=0;k<2000;k++){let len=rand(100)+1,h=rand(20)+1,S=Array.from({length:len},()=>1+rand(30)),P=[],prev=0;
  for(let i=0;i+h<=len;i+=h){let j=i;for(let k=i+1;k<i+h;k++)if(S[k]<S[j])j=k;P.push(j+1)}
  ok(h*P.reduce((s,j)=>s+S[j-1],0)<=S.reduce((a,b)=>a+b,0),"checkpoint");
  for(let j of P){ok(j-prev<=2*h,"checkpoint");prev=j}ok(len-prev<=2*h,"checkpoint")
 }
 ok(dot(0,0)===0&&dot(0,7)===0,"controls");
 return counts;
}
console.log(JSON.stringify(check(), null, 2));
