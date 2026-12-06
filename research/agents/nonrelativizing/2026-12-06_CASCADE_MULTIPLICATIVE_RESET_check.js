// M49-MRR finite exact controls; run node file.js
function check(){
let checks=0;
function ok(x){checks++;if(!x)throw Error("assertion "+checks);}
function* comps(n,k){if(k===1){yield [n];return;}for(let i=0;i<=n;i++)for(const a of comps(n-i,k-1))yield [i,...a];}
for(let a=0;a<=32;a++)for(let b=0;b<=32;b++){
 for(let x of [100*a,110*a,121*a])for(let y of [100*b,110*b,121*b]){
  const near=2*a<=3*b&&2*b<=3*a,pass=200*x<=363*y&&200*y<=363*x;
  if(near)ok(pass);
  if(pass)ok(10000*a<=21962*b&&10000*b<=21962*a);
 }
}
for(let w=0;w<=40;w++)for(let l=0;l<=40;l++)if(w+l)for(let a=1;a<=4;a++)for(let b=1;b<=4;b++){
 let wp=a*w,lp=b*l;
 ok(wp*(w+4*l)>=w*(wp+lp));
 ok(wp*(4*w+l)<=4*w*(wp+lp));
 ok(3*Math.abs(wp*(w+l)-w*(wp+lp))<=(wp+lp)*(w+l));
}
const dist=[...comps(4,3)],centers=[...comps(24,3)];
for(let a of dist)for(let b of dist)for(let c of dist){
 let lo=a.map((_,i)=>4*Math.max(a[i],b[i],c[i])),hi=a.map((_,i)=>9*Math.min(a[i],b[i],c[i]));
 const predicted=lo.every((v,i)=>v<=hi[i])&&lo.reduce((s,v)=>s+v,0)<=24&&hi.reduce((s,v)=>s+v,0)>=24;
 const actual=centers.some(x=>x.every((v,i)=>lo[i]<=v&&v<=hi[i]));
 ok(predicted===actual);
}
for(let n=1;n<=7;n++)for(let h=0;h<2**n;h++)for(let g=0;g<h;g++){
 let i=0;while(((h>>i)&1)===((g>>i)&1))i++;
 let a=1+3*((h>>i)&1),b=1+3*((g>>i)&1);
 ok(4*Math.max(a,b)>9*Math.min(a,b));
}
let rows=[[52,24,24],[24,52,24],[24,24,52]];
for(let a of rows)for(let b of rows)for(let i=0;i<3;i++)ok(4*a[i]<=9*b[i]);
ok(2*156>3*100);
return checks;
}
if(typeof console!=="undefined")console.log(check()+" assertions; zero failures");
