function check(){
let anchors=0,rail=0,term=0,horn=0,asserted=0,height4=0;
const U=(a,b,c)=>a>b||a>c,D=(a,b,c)=>a<b||a<c;
for(let x of [1,2,3,4])for(let l=1;l<=x;l++)for(let m=1;m<=x;m++)for(let h=1;h<=x;h++){if((U(m,l,h)&&D(m,l,h)&&U(h,l,m))!==(l<m&&m<h))throw Error("anchor");anchors++}
for(let b=0;b<2;b++){let T=1+2*b,F=3-2*b;for(let v=1;v<=3;v++){if((D(v,3,2)&&D(v,T,2)&&D(1,v,F))!==(v===1+b))throw Error("L");if((U(v,1,2)&&U(3,v,F)&&U(v,2,T))!==(v===2+b))throw Error("H");rail+=2}}
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){if(D(2-a,2+b,2+c)!==Boolean(a||b||c))throw Error("terminal");term++}
const id=(g,b)=>2*g+b+1, value=(f,a,b)=>(f>>(2*a+b))&1;
const holds=(F,mask)=>F.every(c=>c.some(l=>Boolean((mask>>(Math.abs(l)-1))&1)===(l>0)));
for(let f=0;f<16;f++)for(let g=0;g<16;g++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){
let H=[[id(0,a)],[id(1,b)]];
for(let k=0;k<4;k++)H.push([-id(k,0),-id(k,1)]);
for(let [k,u,v,tt] of [[2,0,1,f],[3,2,1,g]])for(let i=0;i<2;i++)for(let j=0;j<2;j++)H.push([-id(u,i),-id(v,j),id(k,value(tt,i,j))]);
let out=value(g,value(f,a,b),b), good=[a,b,value(f,a,b),out].reduce((m,z,k)=>m|(1<<(id(k,z)-1)),0);
let models=0,ac=[0,0];
for(let mask=0;mask<256;mask++)if(holds(H,mask)){models++;if(mask!==good)throw Error("not unique");for(let z=0;z<2;z++)if(holds([...H,[id(3,z)]],mask))ac[z]++;}
if(models!==1||ac[out]!==1||ac[1-out]!==0)throw Error("Horn");
horn++;asserted+=2;
for(let c of H){let bits=[...c];while(bits.length<3)bits.push(bits.at(-1));let bool=bits.map(l=>Number(Boolean((good>>(Math.abs(l)-1))&1)===(l>0)));let [x,y,z]=bool;let lo=2-x;for(let bit of [1-x,y,z]){let T=bit?4:1,F=bit?1:4;let L=1+bit,Hh=3;if(!(U(2,T,F)&&D(2,T,F)&&D(L,4,2)&&D(L,T,2)&&D(1,L,F)&&U(Hh,1,2)&&U(4,Hh,F)&&U(Hh,2,T)))throw Error("height4 rails")}
if(!(lo<3))throw Error("height4 terminal");height4++;}
}
return {anchors,rail,term,horn,asserted,height4,discrepancies:0};
}
console.log(check());
