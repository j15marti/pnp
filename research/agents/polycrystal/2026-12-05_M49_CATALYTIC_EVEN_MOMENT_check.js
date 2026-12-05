/* M49-CEMX finite checks; no physical benchmark. Run: node 2026-12-05_M49_CATALYTIC_EVEN_MOMENT_check.js */
console.log(JSON.stringify((function main(){
 const out={walk:0,moments:0,weightedState:0,goodStateTail:0,fieldRank:0,game:0,failures:0};
 function assert(x){if(!x){out.failures++;throw Error("assertion failure")}}
 function pc(x){let c=0;while(x){x&=x-1;c++}return c}
 function rank(x,d){let a=Array.from({length:d},(_,i)=>(x>>>(i*d))&((1<<d)-1)),r=0;for(let j=0;j<d;j++){let i=r;while(i<d&&!(a[i]&(1<<j)))i++;if(i===d)continue;[a[r],a[i]]=[a[i],a[r]];for(let l=0;l<d;l++)if(l!==r&&(a[l]&(1<<j)))a[l]^=a[r];r++}return r}
 function walk(D,h){let a=new Array(1<<D).fill(0);a[0]=1;for(let i=0;i<2*h;i++){let b=new Array(a.length).fill(0);for(let j=0;j<a.length;j++)for(let k=0;k<D;k++)b[j^(1<<k)]+=a[j];a=b}return a}
 let seed=34991; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let D=1;D<=12;D++)for(let h=1;h<=5;h++){
 let a=walk(D,h),den=D**(2*h),pair=1;for(let j=1;j<=h;j++)pair*=2*j-1;
 assert(a.reduce((x,y)=>x+y,0)===den&&Math.max(...a)===a[0]&&a[0]*D**h<=pair*den+1);out.walk++;
 for(let e=0;e<=D;e++){let num=0;for(let v=0;v<a.length;v++)num+=a[v]*(pc(v&((1<<e)-1))%2?-1:1);assert(Math.abs(num/den-(1-2*e/D)**(2*h))<1e-10);out.moments++}
 }
 for(let rep=0;rep<100;rep++){
 const d=2+(rep%2),N=1<<(d*d),D=2+(rep%2),h=1+(rep%2),k=rep%3===0?1:0,C=2,B=rep%4===0?2:1,piH=Array.from({length:N},(_,x)=>rep%2===0||((x&1)===0));
 let basis=d===2?[9,7]:[1,2,4],masks=Array.from({length:1<<D},(_,j)=>basis.reduce((a,b,i)=>a^((j>>i)&1?b:0),0));
 let a=walk(D,h),den=D**(2*h),rr=2*h*k,lambda=0;
 for(let A=0;A<N;A++){let q=0;for(let v=0;v<a.length;v++)if(rank(A^masks[v],d)<=rr)q+=a[v]/den;lambda=Math.max(lambda,q)}
 let groups=Array.from({length:16},()=>new Array(N).fill(0)),H=piH.filter(Boolean).length;
 for(let x=0;x<N;x++)if(piH[x]){
  const shift=rnd(4);for(let u=0;u<4;u++){const v=B===1?(u^shift):((u>>1)^shift);const w=rnd(4);groups[v*4+w][x]++}
 }
 let pgoodsmall=0,pgood=0,mean=0;const threshold=.3,small=1;
 for(let z=0;z<groups.length;z++){
 const m=groups[z],mass=m.reduce((a,b)=>a+b,0);if(!mass)continue;
 assert(Math.max(...m)<=B);
 let polys=Array.from({length:D},()=>Array.from({length:2},()=>({mask:k?1<<rnd(d*d):0,sign:rnd(2)?1:-1})));
 let single=0,moment=0;
 for(let x=0;x<N;x++)if(m[x]){
 let beta=0;for(let i=0;i<D;i++){let pred=polys[i].reduce((v,p)=>v+p.sign*(pc(p.mask&x)%2?-1:1),0)/2;beta+=pred*(pc(basis[i]&x)%2?-1:1)/D}
 single+=m[x]*beta;moment+=m[x]*beta**(2*h)
 }
 single/=mass;moment/=mass;const p=mass/(H*(1<<C));mean+=p*single;
 assert(p*moment**2<=B*lambda/(H/N*(1<<C))+1e-10);out.weightedState++;
 if(single>=threshold){pgood+=p;assert(moment+1e-10>=threshold**(2*h));if((z%4)<2**small)pgoodsmall+=p}
 }
 assert(pgood+1e-10>=Math.max(0,(mean-threshold)/(1-threshold)));assert(pgoodsmall<=Math.min(1,B*lambda*2**small/(H/N*threshold**(4*h)))+1e-10);out.goodStateTail++;
 }
 function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&32)a^=37}return c}
 for(let c=1;c<32;c++){let m=0;for(let j=0;j<5;j++){let v=mul(c,1<<j);for(let i=0;i<5;i++)if((v>>i)&1)m|=1<<(i*5+j)}assert(rank(m,5)===5);out.fieldRank++}
 for(let y=0;y<32;y++)for(let j=0;j<5;j++){let root=false;for(let a=0;a<5;a++){let win=true;for(let b=0;b<2;b++)win&&=!!(((y>>j)&1)||(b!==((y>>a)&1)));root||=win}assert(root===!!((y>>j)&1));if(!root)for(let a=0;a<5;a++)assert([0,1].filter(b=>!(((y>>j)&1)||(b!==((y>>a)&1)))).length===1);out.game++}
 return out
})(), null, 2));
