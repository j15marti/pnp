// M49-GCD finite semantic controls. Run with node.
function main(){
 let checks={formulaPairs:0,assignments:0,tablePairs:0,polynomialChecks:0,bankPatterns:0,properChainSubsets:0};
 function assert(x){if(!x)throw new Error("assertion failed");}
 const clauses=[];
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)clauses.push([a,b,c]);
 const val=(assignment,l)=>((assignment>>(l>>1))&1)^(l&1);
 const sat=(assignment,cl)=>cl.some(l=>val(assignment,l)===1);
 function local(cl,tuple){let product=1;for(let j=0;j<3;j++)product&=1^(((tuple>>j)&1)^(cl[j]&1));return product===0;}
 for(const c0 of clauses)for(const c1 of clauses){
   const pair=[c0,c1];let original=false,global=false;
   for(let x=0;x<4;x++){
     const isSat=pair.every(c=>sat(x,c));original||=isSat;
     let lifted=false;
     for(let t=0;t<64;t++){
       const rows=[t&7,t>>3];
       const allowed=pair.every((c,i)=>local(c,rows[i])&&c.every((l,j)=>(((rows[i]>>j)&1)===((x>>(l>>1))&1))));
       if(allowed)lifted=true;
       checks.tablePairs++;
     }
     assert(isSat===lifted);global||=lifted;checks.assignments++;
   }
   assert(original===global);checks.formulaPairs++;
 }
 for(const c of clauses)for(let tuple=0;tuple<8;tuple++){
   assert(local(c,tuple)===c.some((l,j)=>(((tuple>>j)&1)^(l&1))===1));checks.polynomialChecks++;
 }
 // A chain of equalities with incompatible endpoints is minimally inconsistent.
 for(let n=2;n<=8;n++){
   const count=n+1,full=(1<<count)-1;
   for(let mask=0;mask<=full;mask++){
     let found=false;
     for(let x=0;x<(1<<n);x++){
       let violations=((x&1)?1:0) | ((((x>>(n-1))&1)===0)?(1<<n):0);
       for(let i=1;i<n;i++)if(((x>>(i-1))&1)!==((x>>i)&1))violations|=1<<i;
       if((violations&mask)===0){found=true;break;}
     }
     assert(found===(mask!==full));checks.properChainSubsets++;
   }
 }
 // Per candidate: digit=2*declared_bit+valid. Coverage required; all valid agree with actual bit.
 for(let truth=0;truth<2;truth++)for(let k=1;k<=6;k++)for(let code=0;code<4**k;code++){
   let z=code,covered=false,sound=true,allOneInvalid=true;
   for(let i=0;i<k;i++){
     let d=z%4;z=Math.floor(z/4);let v=d>>1,valid=d&1;
     if(valid){covered=true;if(v!==truth)sound=false;}
     if(v===1&&valid)allOneInvalid=false;
   }
   if(sound&&covered){assert(Number(!allOneInvalid)===truth);checks.bankPatterns++;}
 }
 return checks;
}
console.log(JSON.stringify(main()));
