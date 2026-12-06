function check(){
 let checks=0, tables=0, words=0, tails=0, roots=0;
 function ok(x){checks++;if(!x)throw Error("assertion "+checks)}
 function sum(a){return a.reduce((x,y)=>x+y,0n)}
 function est(w,m,p,seed){let v=sum(w);let d=BigInt(8*m);let k=BigInt(((p*17+seed*13)%3)-1);return v*(d+k)}
 function split(w,m,p,seed){let h=w.length/2;return [est(w.slice(0,h),m,2*p,seed),est(w.slice(h),m,2*p+1,seed)]}
 function interval(w,m,y,seed){let l=0n,h=1n,d=1n,p=1;for(let i=m-1;i>=0;i--){let [a,b]=split(w,m,p,seed),s=a+b;ok(s>0n);let mid=l*s+(h-l)*a;let bit=(y>>i)&1;l*=s;h*=s;d*=s;if(bit){l=mid;w=w.slice(w.length/2)}else{h=mid;w=w.slice(0,w.length/2)}p=2*p+bit}return [l,h,d]}
 function decode(w,m,j,bits,seed){let num=2n*j+1n,den=1n<<BigInt(bits+1),l=0n,h=1n,d=1n,p=1,y=0;for(let i=0;i<m;i++){let [a,b]=split(w,m,p,seed),s=a+b;let mid=l*s+(h-l)*a;l*=s;h*=s;d*=s;let bit=num*d>=mid*den?1:0;if(bit){l=mid;w=w.slice(w.length/2)}else{h=mid;w=w.slice(0,w.length/2)}ok(h>l);p=2*p+bit;y=2*y+bit}return y}
 for(let m=1;m<=7;m++){for(let seed=0;seed<90;seed++){let w=Array.from({length:1<<m},(_,i)=>BigInt((i*31+seed*19+i*i*7)%11));if(seed%5===0)w=w.map((v,i)=>i===seed%w.length?1n<<BigInt(60+seed):v);let total=sum(w);if(!total)continue;tables++;for(let y=0;y<w.length;y++){if(!w[y])continue;words++;let [l,h,d]=interval(w,m,y,seed);ok(4n*(h-l)*total>=3n*d*w[y]);let bits=0;while((w[y]<<BigInt(bits))<total)bits++;bits+=2;let den=1n<<BigInt(bits+1);let j=(l*den/d+1n)/2n;while((2n*j+1n)*d<=l*den)j++;ok((2n*j+1n)*d<h*den);ok(j<(1n<<BigInt(bits)));ok(decode(w,m,j,bits,seed)===y)}}}
 for(let m=1;m<=8;m++){let k=BigInt(32*m),scale=BigInt(32*m);for(let c=1n;c<=24n;c++){let exact=c**k;for(let a of [exact/2n||1n,exact,2n*exact,4n*exact]){let target=a*scale**k,lo=0n,hi=4n*c*scale+1n;while(hi-lo>1n){let mid=(lo+hi)/2n;if(mid**k<=target)lo=mid;else hi=mid}ok(lo**k<=target&&(lo+1n)**k>target);ok(lo*BigInt(8*m)>=c*scale*BigInt(8*m-1));ok(lo*BigInt(8*m)<=c*scale*BigInt(8*m+1));roots++}}}
 // probability tail inequality: epsilon=1/4, c=success fraction, use exact cross products.
 for(let f=0;f<=20;f++)for(let g=0;g<=20;g++)for(let a=0;a<=20;a++)for(let b=0;b<=20;b++){let fast=f+g,slow=a+b,total=fast+slow,good=f+a;if(!total||4*f>fast)continue;ok(3*slow>=4*good-total);ok(4*a>=4*good-fast);tails++}
 return {checks,tables,words,tails,roots}
}
console.log(JSON.stringify(check()));
