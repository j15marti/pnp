// CLOCK-SOI-SDA finite arithmetic controls; no empirical complexity claims.
let ledger=0, fibers=0, density=0, ladder=0;
for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let x=0;x<=5;x++)for(let y=0;y<=5;y++)for(let j=0;j<=5;j++)for(let depth=0;depth<=5;depth++){
 let yEarly=y+1, joint=a+depth+j, d1=b+yEarly-joint,d2=a+x-b, conditional=x+y-j;
 if(d1+d2<conditional-depth)throw Error("ledger");ledger++;
}
for(let mask=0;mask<6561;mask++){let m=mask,c=[0,0,0];for(let i=0;i<8;i++){c[m%3]++;m=Math.floor(m/3)}for(let f of c)if(f){let k=Math.floor(Math.log2(f));if(2**k-1>=f)throw Error("fiber");fibers++}}
for(let m=0;m<=12;m++)for(let b=0;b<=m;b++)for(let bad=0;bad<=2**m;bad++){if(bad>2**(m-b)-1 && bad-(2**(m-b)-1)<=0)throw Error("density");density++}
for(let a=0;a<6;a++)for(let b=0;b<=a;b++)for(let c=0;c<=b;c++)for(let d=0;d<=c;d++){if((a-b)+(b-c)+(c-d)!==a-d)throw Error("ladder");ladder++}
console.log({ledger,fibers,density,ladder,total:ledger+fibers+density+ladder});
