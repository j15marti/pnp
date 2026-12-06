/* M49-BACM finite controls, not an asymptotic proof. */
function check(){
let counts={quantifiers:0,recursion:0,checkpoints:0,sketch:0};
function ok(x,k){if(!x)throw Error(k+" failed");counts[k]++}
function val(p,a,b){return (p>>(2*a+b))&1}
function f(p){return [0,1].some(a=>[0,1].every(b=>val(p,a,b)))?1:0}
// exact mixed agreement packaging: exists positive witnesses, forall positive challenges
// and negative witnesses, exists negative responses
function agree(ps,ys){
 const l=ps.length, n=1<<l;
 for(let A=0;A<n;A++){
  let all=true;
  for(let B=0;B<n&&all;B++){
   let response=false;
   for(let C=0;C<n&&!response;C++){
    let pass=true;
    for(let i=0;i<l;i++) {
     let a=(A>>i)&1,b=(B>>i)&1,c=(C>>i)&1;
     pass=pass&&(ys[i] ? !!val(ps[i],a,b): !val(ps[i],b,c));
    }
    response=pass;
   }
   all=all&&response;
  }
  if(all)return true;
 }
 return false;
}
for(let p=0;p<16;p++)for(let q=0;q<16;q++)for(let y=0;y<4;y++){
 let ps=[p,q],ys=[y&1,y>>1];
 ok(agree(ps,ys)===ps.every((x,i)=>f(x)===ys[i]),"quantifiers");
 for(let flip=0;flip<4;flip++){
 let zz=ys.map((v,i)=>v^((flip>>i)&1));
 ok(agree(ps,zz)===ps.every((x,i)=>(f(x)^((flip>>i)&1))===ys[i]),"quantifiers");
 }
}
function iter(F,x,t){for(let i=0;i<t;i++)x=F[x];return x}
function verify(F,x,y,t,d,b,h){
 if(!d)return t<=h&&iter(F,x,t)===y;
 let len=Math.floor(t/b),rem=t%b;
 function guess(j,z){
  if(j===b)return z===y;
  let k=len+(j<rem?1:0);
  for(let v=0;v<F.length;v++)if(verify(F,z,v,k,d-1,b,h)&&guess(j+1,v))return true;
  return false;
 }
 return guess(0,x);
}
for(let z=0;z<27;z++){
 let F=[z%3,Math.floor(z/3)%3,Math.floor(z/9)];
 for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let d=0;d<3;d++)for(let b=2;b<=3;b++)for(let h=1;h<=2;h++)for(let t=0;t<=h*b**d+1;t++){
  ok(verify(F,x,y,t,d,b,h)===(t<=h*b**d&&iter(F,x,t)===y),"recursion")
 }
}
for(let t=1;t<=9;t++)for(let mask=0;mask<(1<<t);mask++){
 let S=Array.from({length:t},(_,i)=>1+2*((mask>>i)&1));
 let CM=S.reduce((a,b)=>a+b,0);
 for(let H=1;H<=t+1;H++){
  let pts=[];let sum=0;
  for(let a=0;a+H<=t;a+=H){
   let j=a;for(let k=a+1;k<a+H;k++)if(S[k]<S[j])j=k;
   pts.push(j);sum+=S[j];
  }
  ok(H*sum<=CM,"checkpoints");
  let q=[0,...pts,t];ok(q.every((x,i)=>!i||x-q[i-1]<=2*H),"checkpoints");
 }
}
function parity(x){let p=0;while(x){p^=x&1;x>>=1}return p}
for(let s=1;s<=4;s++)for(let k=0;k<s;k++)for(let m=0;m<(1<<(s*k));m++){
 let rows=Array.from({length:k},(_,i)=>(m>>(s*i))&((1<<s)-1));
 let delta=0;for(let x=1;x<(1<<s);x++)if(rows.every(a=>!parity(a&x))){delta=x;break}
 ok(delta>0,"sketch");
 let j=delta&-delta;ok(parity(j&delta)===1&&rows.every(a=>parity(a&delta)===parity(a&0)),"sketch");
}
return counts;
}
console.log(JSON.stringify(check()));
