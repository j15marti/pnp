function check(){
 let cases=0, full=0, limited=0, abstain=0, accepted=0, checks=0, bad=0, nonmonotone=0;
 // two queries; second depends on first; 4 + 8 matrix bits
 for(let f=0;f<4096;f++){
  const F=(j,par,u,c)=>(f>>(j===0?2*u+c:4+4*par+2*u+c))&1;
  const P=(j,par)=>[0,1].some(u=>[0,1].every(c=>F(j,par,u,c)));
  const y0=Number(P(0,0)), y=y0+2*Number(P(1,y0)); cases++;
  if(P(1,0)&&!P(1,1))nonmonotone++;
  for(let a=0;a<4;a++){
   const occ=x=>((x^a)&1)+(((x^a)>>1)&1);
   for(let b=0;b<=2;b++){
    const answers=new Set(), limitedAnswers=new Set();
    for(let x=0;x<4;x++){
     if(occ(x)>b)continue;
     for(let w=0;w<4;w++)for(let d=0;d<16;d++){
      let ok=true;
      for(let j=0;j<2&&ok;j++){
       const par=j?x&1:0;
       if((x>>j)&1){for(let c=0;c<2;c++)if(!F(j,par,(w>>j)&1,c))ok=false;}
       else{for(let u=0;u<2;u++)if(F(j,par,u,(d>>(2*j+u))&1))ok=false;}
      }
      checks++;
      if(ok){answers.add(x); if((w===0||w===3)&&(d===0||d===15))limitedAnswers.add(x);}
     }
    }
    if(answers.size!==Number(occ(y)<=b)||(answers.size&&!answers.has(y)))bad++;
    if([...limitedAnswers].some(x=>x!==y))bad++;
    if(answers.size)accepted++; full++;
    if(!limitedAnswers.size&&answers.size)abstain++; limited++;
   }
  }
 }
 return {cases,nonmonotone,full,limited,accepted,abstain,checks,bad};
}
const result=check(); console.log(JSON.stringify(result)); if(result.bad)process.exitCode=1;
