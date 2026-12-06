// ATC-M49-BSM finite controls. Run: node this_file.js
// Tests finite inequalities and indexing identities, not the Nisan theorem or P=NP.
function run(){
let checks=0;function ck(x,msg){checks++;if(!x)throw Error(msg);}
function* counts(n,k){if(k===1){yield[n];return;}for(let a=0;a<=n;a++)for(const b of counts(n-a,k-1))yield[a,...b];}
for(const c of counts(6,4))for(let mask=0;mask<16;mask++)for(let est=0;est<16;est++)for(const th of [1/12,1/6,1/3,1/2]){
 const p=c.map(v=>v/6), keep=p.map((v,i)=>v*((est>>i&1)?2:.5)>=th);
 let discarded=0,outside=0,keptOutside=0;
 for(let i=0;i<4;i++){if(!keep[i])discarded+=p[i];if(!(mask>>i&1)){outside+=p[i];if(keep[i])keptOutside++;}}
 ck(discarded<=2*th*4+1e-12,'discarded mass');ck(keptOutside<=2*outside/th+1e-12,'outside count');
}
for(let tab=0;tab<81;tab++){let a=[],v=tab;for(let i=0;i<4;i++){a.push(v%3);v=Math.floor(v/3);}
 for(let vm=0;vm<64;vm++)for(let hm=0;hm<8;hm++){
 let bad=0,failed=0;const out=new Set();
 for(let i=0;i<2;i++){let found=-1;for(let s=0;s<2;s++){const y=a[2*i+s], ok=(vm>>(3*i+y)&1)&&(hm>>y&1);if(ok&&found<0)found=y;if(!ok)bad++;}
 if(found<0)failed++;else out.add(found);}
 ck(2*failed<=bad,'seed selection');ck(out.size<=hm.toString(2).replace(/0/g,'').length,'heavy range');
 }}
for(const l of [.125,.25,.5,.75])for(let H=1;H<=24;H++)for(let K=0;K<=H;K++){
 let a=Array.from({length:H+2},(_,j)=>j<=K?1:0),b=a.slice();
 for(let t=0;t<H;t++){let u=a.slice(),v=b.slice();for(let j=0;j<=H-t;j++){u[j]=Math.max((1-l)*a[j]+l*a[j+1],a[j+1]);v[j]=(1-l)*b[j]+l*b[j+1];}a=u;b=v;}
 ck(Math.abs(a[0]-b[0])<1e-11,'adaptive domination');
 if(K<=l*H/2)ck(a[0]<=Math.exp(-l*H/8)+1e-12,'Chernoff lower tail');
}
function binomCDF(n,p,k){if(k<0)return 0;if(k>=n)return 1;let a=[1];for(let i=0;i<n;i++){let b=Array(i+2).fill(0);for(let j=0;j<a.length;j++){b[j]+=a[j]*(1-p);b[j+1]+=a[j]*p;}a=b;}return a.slice(0,k+1).reduce((s,x)=>s+x,0);}
for(const P of [8,16,32])for(let lo=0;lo<P;lo++)for(let hi=lo+1;hi<=P;hi++)for(const J of [16,32,64]){
 const t=Math.floor(J*(lo+hi)/(2*P)),gap=(hi-lo)/P,b=Math.exp(-J*gap*gap/2);
 ck(1-binomCDF(J,lo/P,t)<=b+1e-10,'monitor false reject');
 ck(binomCDF(J,hi/P,t)<=b+1e-10,'monitor false accept');
}
for(let k=0;k<=8;k++)for(let seed=0;seed<16;seed++){
 let hs=Array.from({length:k},(_,i)=>x=>(x*(2*i+1)+i+3)%16);
 function rec(x,j){return j===0?[x]:rec(x,j-1).concat(rec(hs[j-1](x),j-1));}
 const a=rec(seed,k);for(let i=0;i<a.length;i++){let x=seed;for(let j=k-1;j>=0;j--)if(i>>j&1)x=hs[j](x);ck(x===a[i],'indexed leaf');}
}
for(let D=0;D<=100;D++){let e=2**(-D-10);ck(2**(D+1)*4*3*e/(1-e)<1,'union over descriptions');}
return {checks,failures:0};}
if(typeof console!=="undefined")console.log(JSON.stringify(run()));