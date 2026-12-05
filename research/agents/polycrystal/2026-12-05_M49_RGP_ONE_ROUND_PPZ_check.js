function check(){
 let subsets=0, certificateChecks=0, blockTests=0, formulas=0, assignments=0;
 const pop=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
 const rows=[];
 for(let n=1;n<=4;n++){
  const E=Array.from({length:1<<n},(_,i)=>i).filter(x=>!(pop(x)&1)), O=Array.from({length:1<<n},(_,i)=>i).filter(x=>pop(x)&1);
  for(let q=1;q<=n;q++){
   const masks=Array.from({length:(1<<n)-1},(_,i)=>i+1).filter(m=>pop(m)<=q);
   let max=0;
   for(let a=1;a<(1<<E.length);a++){
    const A=E.filter((_,j)=>(a>>j)&1);subsets++;
    let ok=true;
    for(const y of O){
     const cert=masks.some(m=>{certificateChecks++;return A.every(x=>((x^y)&m)!==0);});
     if(!cert){ok=false;break;}
    }
    if(ok)max=Math.max(max,A.length);
   }
   if(max>Math.pow(2,n*(1-1/q))+1e-8)throw Error("PPZ bound");
   rows.push({n,q,max,ppz:Math.pow(2,n*(1-1/q))});
   for(const x of E)for(const y of O){
    let valid=false;
    for(let i=0;i<n;i+=q){const mask=((1<<Math.min(q,n-i))-1)<<i;
     if((pop(x&mask)&1)!==(pop(y&mask)&1)){valid=true;break;}
    }
    if(!valid)throw Error("block parity");
    blockTests++;
   }
  }
 }
 function unit(l,P,Q){return [[l,P,Q],[l,P,-Q],[l,-P,Q],[l,-P,-Q]];}
 function make(m,mask){
   const U=m+1,V=m+2,P=m+3,Q=m+4;
   let C=unit(-U,P,Q).concat(unit(-V,P,Q));
   for(let i=1;i<=m;i++)C.push([(mask>>(i-1))&1?i:-i,U,V]);
   let cur=1;
   for(let i=2;i<=m;i++){
     let z=m+3+i;
     for(let a=0;a<2;a++)for(let b=0;b<2;b++){let wrong=1^(a^b);
       C.push([a?-cur:cur,b?-i:i,wrong?-z:z]);
     }
     cur=z;
   }
   C.push([cur,U,V]);return C;
 }
 for(let m=1;m<=5;m++)for(let mask=0;mask<(1<<m);mask++){
   const C=make(m,mask), n=Math.max(...C.flat().map(Math.abs));
   if(!C.every(cl=>cl.length===3&&new Set(cl.map(Math.abs)).size===3))throw Error("bad clause");
   if(C.flat().filter((v,i)=>v!==make(m,0).flat()[i]).length!==pop(mask))throw Error("projection");
   let sat=false;
   for(let x=0;x<(1<<n);x++){assignments++;if(C.every(cl=>cl.some(l=>(((x>>(Math.abs(l)-1))&1)===+(l>0))))){sat=true;break;}}
   if(sat!==!!(pop(mask)&1))throw Error("parity reduction");
   formulas++;
 }
 return {subsets,certificateChecks,blockTests,formulas,assignments,rows};
}
console.log(JSON.stringify(check(),null,2));
