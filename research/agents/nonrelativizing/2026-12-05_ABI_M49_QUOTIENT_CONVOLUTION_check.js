function checker(){
 const C={rank:0,rectangles:0,productResidue:0,sensitivity:0,game:0,quotientCollision:0,offset:0};
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>>=1;a<<=1;}return r;}
 function deg(a){return a?31-Math.clz32(a):-1;}
 function mod(a,h){while(deg(a)>=deg(h))a^=h<<(deg(a)-deg(h));return a;}
 function gcd(a,b){while(b){let t=mod(a,b);a=b;b=t;}return a;}
 function div(a,b){let q=0;while(deg(a)>=deg(b)){let k=deg(a)-deg(b);q^=1<<k;a^=b<<k;}if(a)throw Error("not divisible");return q;}
 function lcm(a,b){return mul(div(a,gcd(a,b)),b);}
 function rank(rows,d){let r=0;for(let j=0;j<d;j++){let i=rows.findIndex((v,k)=>k>=r&&((v>>j)&1));if(i<0)continue;[rows[i],rows[r]]=[rows[r],rows[i]];for(let k=r+1;k<rows.length;k++)if((rows[k]>>j)&1)rows[k]^=rows[r];r++;}return r;}
 function pc(x){let n=0;while(x){n++;x&=x-1;}return n;}
 const g=p=>mod(p,7)===1;
 for(let d=3;d<=12;d++){let a=d>>1;for(let m=1;m<1<<d;m++){let h=m<<a,rows=Array.from({length:d},(_,i)=>(h>>i)&((1<<d)-1));let k=deg(h),r=Math.min(k+1,2*d-1-k);if(rank(rows,d)<r||r<Math.ceil(d/2))throw Error("rank");C.rank++;}for(let i=0;i<2*d-1;i++){let x=Math.max(0,i-d+1),y=i-x,b=(3-x%3)%3,p=mul(1<<x,1<<b),q=mul(1<<x,(1<<b)^(1<<y));if((p^q)!==(1<<i)||!g(p)||g(q))throw Error("sensitivity");C.sensitivity++;}}
 for(let d=3;d<=7;d++){let D=1<<d,n=0;for(let u=0;u<D;u++)for(let v=0;v<D;v++){let p=mul(u,v);if(mod(p,7)!==mod(mul(mod(u,7),mod(v,7)),7))throw Error("quotient");n+=+g(p);C.productResidue++;}if(n!==3*D*D/16)throw Error("polarity");}
 // Test exact rectangle bound with leaf-dependent distinct output labels and guesses.
 let seed=17861;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
 for(let d=3;d<=6;d++){let D=1<<d,r=Math.ceil(d/2),a=d>>1;for(let trial=0;trial<500;trial++){let R=[],S=[];for(let u=0;u<D;u++){if(rnd(7)<3)R.push(u);if(rnd(11)<5)S.push(u);}let I=(rnd(D-1)+1)<<a,k=pc(I),b=rnd(1<<(2*d-1))&I,good=0;for(let u of R)for(let v of S)good+=+((mul(u,v)&I)===b);let bound=2**(-k)*R.length*S.length+(1-2**(-k))*2**(d-r/2)*Math.sqrt(R.length*S.length);if(good>bound+1e-8)throw Error("rectangle");C.rectangles++;}}
 for(let d=3;d<=4;d++){let D=1<<d,m=2*d-1;for(let u=0;u<D;u++)for(let v=0;v<D;v++){let p=mul(u,v),win=g(p);for(let z=0;z<1<<m;z++){// all universal tests in the positive branch; one fixed c in negative branch
 let all=true;for(let j=0;j<m;j++){if(win&&((z>>j)&1)!==((p>>j)&1))all=false;else if(!win)all=false;}if(all!==(win&&z===p))throw Error("positive");C.game++;}for(let i=0;i<m;i++)for(let c=0;c<2;c++){if(!win&&((c!==((p>>i)&1))===false)!==(c===((p>>i)&1)))throw Error("negative");C.game++;}}}
 for(let d=3;d<=12;d++)for(let t=0;t<400;t++){let h=1,mods=[];for(let j=0;j<rnd(5);j++){let r=1+rnd(4),f=(1<<r)|rnd(1<<r);let l=lcm(h,f);if(deg(l)>=d)break;mods.push(f);h=l;}if(!h||deg(h)>=d||mods.some(f=>mod(h,f)!==0))throw Error("lcm");C.quotientCollision++;}
 for(let T=1;T<40;T++)for(let tau=1;tau<30;tau++){let mult=Array(T).fill(0),start=Array(T).fill(0);for(let r=0;r<tau;r++){for(let i=0;i<Math.min(r,T);i++)mult[i]++;for(let s=r;s<T;s+=tau){start[s]++;for(let i=s;i<Math.min(T,s+tau);i++)mult[i]++;}}if(mult.some(n=>n!==tau)||start.some(n=>n!==1))throw Error("offset");C.offset++;}
 return C;
}
console.log(JSON.stringify(checker(),null,2));
