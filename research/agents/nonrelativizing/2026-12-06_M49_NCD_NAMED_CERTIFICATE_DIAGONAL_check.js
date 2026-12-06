function check(){
 let assertions=0, soundCases=0, models=0, cutCases=0, qbfCases=0;
 function ok(x){assertions++;if(!x)throw Error("failure "+assertions)}
 // Each mask encodes a set of possible outputs of length two.
 // The family is all admitted predicates, including tautology.
 for(let family=0;family<65536;family++){
   let nontrivial=-1;
   for(let c=0;c<15;c++)if((family>>>c)&1){nontrivial=c;break}
   for(let fallback=0;fallback<4;fallback++){
     let y=fallback;
     if(nontrivial>=0){for(let v=0;v<4;v++)if(((nontrivial>>>v)&1)===0){y=v;break}}
     let sound=true;
     for(let c=0;c<16;c++)if(((family>>>c)&1)&&!((c>>>y)&1))sound=false;
     ok(sound===(nontrivial<0));
     if(sound){soundCases++;ok(y===fallback)}
     if(nontrivial>=0)ok(((nontrivial>>>y)&1)===0);
     models++;
   }
 }
 // Explicit finite complementary matrix: all 4x3 relations.
 for(let matrix=0;matrix<4096;matrix++){
   let yes=false;let policy=[];
   for(let a=0;a<4;a++){
     let u=-1;
     for(let b=0;b<3;b++)if(!((matrix>>>(3*a+b))&1)){u=b;break}
     if(u<0)yes=true;
     policy.push(u);
   }
   ok(yes===policy.some(u=>u<0));
   if(!yes)for(let a=0;a<4;a++)ok(((matrix>>>(3*a+policy[a]))&1)===0);
   qbfCases++;
 }
 // Actual-cut certificate/timeout inequality; integer cross multiplication.
 for(let W=1;W<=9;W++)for(let t=1;t<=9;t++)for(let S=0;S<=12;S++)for(let I=0;I<=5;I++)for(let h=0;h<=2;h++)for(let T=0;T<=12;T++){
    let P=S+I+h;
    let success=(P>W || T>t);
    ok(P*(t+1)+T*(W+1)>=(success?(W+1)*(t+1):0));cutCases++;
 }
 return {assertions,soundCases,models,cutCases,qbfCases};
}
console.log(JSON.stringify(check()));
