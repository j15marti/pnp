function check(){
let threshold=0, head=0, moments=0, escape=0, fourier=0;
function assert(x){if(!x)throw Error("assertion failed")}
for(let A=1;A<=24;A++)for(let G=-A;G<=A;G++)for(let k=1;k<=5;k++)for(let eDen of [4,8,16]){
 // represent g and a estimates as G + dg/den, A + da/den
 let den=8*k*eDen, radius=A;
 for(let dg of [-radius,0,radius])for(let da of [-radius,0,radius]){
 let g=G*den+dg,a=A*den+da,y=2*k*Math.abs(g)<=a?0:g;
 if(G===0)assert(y===0);
 if(G!==0 && k*Math.abs(G)>=A)assert(eDen*Math.abs(y-G*den)<=Math.abs(G)*den);
 threshold++;
 }}
for(let code=0;code<3**8;code++){
 let c=code,w=[];for(let i=0;i<8;i++){w.push(c%3-1);c=Math.floor(c/3)}
 let ids=[0,1,2,3].sort((i,j)=>Math.abs(w[2*j])+Math.abs(w[2*j+1])-Math.abs(w[2*i])-Math.abs(w[2*i+1]));
 let b=Math.abs(w[2*ids[2]])+Math.abs(w[2*ids[2]+1]),W=ids.slice(2).reduce((t,i)=>t+Math.abs(w[2*i])+Math.abs(w[2*i+1]),0);
 for(let h=0;h<4;h++)for(let p=0;p<2;p++){
 let known=0,heavy=0;for(let j=0;j<2;j++){let i=ids[j],a=Math.abs(w[2*i]),d=Math.abs(w[2*i+1]),sel=((h>>j)&1)^p;known+=sel?d:a; if(sel===(a>=d?0:1))heavy++}
 let mu2=2*known+W;
 if(heavy>=1){assert(8*known>=2*b);assert(mu2*mu2>=2*b*W);head++}
 let sumG=0,sumA=0,sumG2=0,sumA2=0,expectedG2=ids.slice(2).reduce((t,i)=>t+w[2*i]+w[2*i+1],0);
 for(let t=0;t<4;t++){
 let g=0,a=0;for(let j=0;j<2;j++){let i=ids[j+2],v=w[2*i+(((t>>j)&1)^p)];g+=v;a+=Math.abs(v)}
 sumG+=g;sumA+=a;sumG2+=(2*g-expectedG2)**2;sumA2+=(2*a-W)**2;
 }
 assert(sumG===2*expectedG2&&sumA===2*W);assert(sumG2<=4*b*W&&sumA2<=4*b*W);moments++;
 }}
for(let x=0;x<32;x++)for(let h=0;h<5;h++){
 let C=(i,t)=>((x>>i)&1)^t^Number(i===h&&t===1);
 assert(Array.from({length:5},(_,i)=>C(i,0)===C(i,1)).filter(Boolean).length===1);
 assert(C(h,0)===C(h,1));escape++;
 }
const parity=x=>{let r=0;while(x){r^=1;x&=x-1}return r};
for(let F=0;F<256;F++)for(let t=0;t<4;t++){
 let f=Array.from({length:8},(_,x)=>(F>>x)&1),hat=Array.from({length:8},(_,u)=>f.reduce((s,a,x)=>s+a*(parity(u&x)?-1:1),0));
 let D=Array.from({length:8},(_,v)=>v).filter(v=>v.toString(2).replaceAll("0","").length<=t);
 let sum=0;for(let u=0;u<8;u++)for(let v of D)sum+=hat[u^v]**2;
 assert(sum===D.length*8*f.reduce((s,a)=>s+a,0));fourier++;
 }
return {threshold,head,moments,escape,fourier};
}
console.log(JSON.stringify(check()));
