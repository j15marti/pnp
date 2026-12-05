function checker(){
let seed=492021; function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed%n} function sign(a,y){let v=a&y,p=0;while(v){p^=1;v&=v-1}return 1-2*p}function comb(n,k){let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)}function dim(M,w,q){let l=0;for(let i=0;i<=Math.min(M,q);i++)l+=comb(M,i)*(2**w-1)**i;return l}
let checks={dictionary:0,soft:0,tail:0,game:0,block:0};
function assert(x){if(!x)throw Error("failed "+JSON.stringify(checks))}
for(let t=0;t<480;t++){
 let D=1+rnd(5),A=2**D,X=A*(1+rnd(2)),M=1+rnd(6),w=1+rnd(2),q=rnd(5),weights=Array.from({length:X},()=>rnd(9));if(!weights.some(Boolean))weights[0]=1;
 let dict=Array.from({length:M},()=>Array.from({length:X},()=>rnd(2**w)));
 function tree(k){if(!k||rnd(5)===0)return rnd(3)-1;return [rnd(M),Array.from({length:2**w},()=>tree(k-1))]}
 function run(t,x){while(Array.isArray(t))t=t[1][dict[t[0]][x]];return t}
 let trees=Array.from({length:A},()=>tree(q)), P=weights.reduce((a,b)=>a+b,0),max=0,S=0;
 for(let y=0;y<A;y++){let z=0;for(let x=y;x<X;x+=A)z+=weights[x];max=Math.max(max,z)}
 for(let a=0;a<A;a++)for(let x=0;x<X;x++)S+=weights[x]*run(trees[a],x)*sign(a,x%A);
 assert(BigInt(S)**2n<=BigInt(A)**2n*BigInt(P)*BigInt(max)*BigInt(dim(M,w,q)));checks.dictionary++;
}
for(let t=0;t<300;t++){
 let D=2+rnd(4),A=2**D,C=1+rnd(3),U=2**C,s=rnd(4),Z=U*2**s,M=D,w=1,aa=Math.log2(1+M),K=1;
 let pre=Array.from({length:A},()=>Array.from({length:U},()=>rnd(Z)));
 let fin=Array.from({length:Z},()=>Array.from({length:A},()=>Array.from({length:A},()=>rnd(U))));
 let lengths=Array.from({length:Z},()=>Array.from({length:A},()=>rnd(D+1)));
 let offsets=Array.from({length:Z},()=>Array.from({length:A},()=>rnd(2)));
 function pred(z,a,x){let k=lengths[z][a], mask=a&((1<<k)-1);return sign(mask,x)*(1-2*offsets[z][a])}
 let total=A*A*U, success=0, signed=0, weightedSigned=0, meanQ=0, meanL=s;
 let masses=Array(Z).fill(0);
 for(let z=0;z<Z;z++){
  let m=Array(A).fill(0);
  for(let x=0;x<A;x++)for(let u=0;u<U;u++)if(pre[x][u]===z){
    for(let a=0;a<A;a++){if(fin[z][x][a]===u)m[x]++;signed+=pred(z,a,x)*sign(a,x);meanQ+=lengths[z][a];}
  }
  let P=m.reduce((a,b)=>a+b,0);masses[z]=P;success+=P;
  assert(m.every(v=>v<=A));checks.soft++;
  if(!P)continue;
  let S=0;
  for(let a=0;a<A;a++)for(let x=0;x<A;x++)S+=m[x]*pred(z,a,x)*sign(a,x);
  weightedSigned+=S/A;
  for(let q=0;q<=D;q++){let T=0;for(let a=0;a<A;a++)if(lengths[z][a]<=q)for(let x=0;x<A;x++)T+=m[x]*pred(z,a,x)*sign(a,x);
    assert(BigInt(T)**2n<=BigInt(A)**2n*BigInt(P)*BigInt(Math.max(...m))*BigInt(dim(M,w,q)));checks.dictionary++;
  }
 }
 let delta=1-success/total,mu=signed/total;
 assert(Math.abs(mu-weightedSigned/total)<=delta+1e-12);checks.soft++;
 let lhs=meanL+aa*meanQ/total+(1-delta)*aa/(1-2**(-aa/2))+Math.LOG2E/Math.E;
 assert(lhs+1e-10>=D*(mu-delta));checks.tail++;
}
for(let n=1;n<=4;n++){let A=2**n;for(let f=0;f<2**Math.min(A,8);f++)for(let j=0;j<A;j++){
 let sat=[];for(let x=0;x<A;x++)if((f>>x)&1)sat.push(x);
 let G=false;for(let a=0;a<A;a++){let wins=true;for(let b=0;b<A;b++)wins&&=!!(((f>>a)&1)&&sign(a,j)===-1)||!((f>>b)&1);G||=wins}
 assert(G===(sat.length===0||sat.some(x=>sign(x,j)===-1)));if(sat.length===1&&!G)for(let a=0;a<A;a++)for(let b=0;b<A;b++)assert((!((((f>>a)&1)&&sign(a,j)===-1)||!((f>>b)&1)))===(b===sat[0]));checks.game++;
}}
for(let n=1;n<=12;n++)for(let b=1;b<=n;b++)for(let x=0;x<2**Math.min(n,6);x++)for(let a=0;a<2**Math.min(n,5);a++){let v=1;for(let i=0;i<n;i+=b){let mask=(1<<Math.min(b,n-i))-1;v*=sign((a>>i)&mask,(x>>i)&mask)}assert(v===sign(a,x));checks.block++}
return checks;
}
console.log(JSON.stringify(checker(),null,2));
