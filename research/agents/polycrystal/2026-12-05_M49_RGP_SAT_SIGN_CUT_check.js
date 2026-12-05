function check(){
 let formulas=0, assignments=0, neighbors=0, unionCases=0;
 function unit(l,P,Q){return [[l,P,Q],[l,P,-Q],[l,-P,Q],[l,-P,-Q]];}
 function make(m,mask,mode){
   const U=m+1,V=m+2,P=m+3,Q=m+4;
   let clauses=unit(-U,P,Q).concat(unit(-V,P,Q));
   for(let i=1;i<=m;i++)clauses.push([(mask>>(i-1))&1?i:-i,U,V]);
   if(mode===0){for(let i=1;i<=m;i++)clauses.push([-i,U,V]);}
   else if(m===1)clauses.push([1,U,V]);
   else if(m===2)clauses.push([1,2,U]);
   else if(m===3)clauses.push([1,2,3]);
   else{
     clauses.push([1,2,m+5]);
     for(let j=1;j<m-3;j++)clauses.push([-(m+4+j),j+2,m+5+j]);
     clauses.push([-(m+4+m-3),m-1,m]);
   }
   return clauses;
 }
 function sat(C){
   const n=Math.max(...C.flat().map(Math.abs));
   for(let a=0;a<(1<<n);a++){assignments++; if(C.every(cl=>cl.some(l=>(((a>>(Math.abs(l)-1))&1)===+(l>0)))))return true;}
   return false;
 }
 for(let m=1;m<=6;m++)for(let mode=0;mode<2;mode++){
   let base=make(m,0,mode);
   for(let mask=0;mask<(1<<m);mask++){
      let C=make(m,mask,mode);
      if(!C.every(cl=>cl.length===3&&new Set(cl.map(Math.abs)).size===3))throw Error("not strict 3CNF");
      if(sat(C)!==(mode===0?mask===0:mask!==0))throw Error("root mismatch");
      formulas++;
      if(mask&&!(mask&(mask-1))){
        if(C.flat().filter((v,i)=>v!==base.flat()[i]).length!==1)throw Error("sign locality");
        neighbors++;
      }
   }
 }
 // In the parity debate, fixing the honest YES claimant and varying all NO branch
 // bits exposes every leaf; fixing honest NO and varying YES's child claims also does.
 const parity=(x,l,r)=>{let s=0;for(let i=l;i<r;i++)s^=(x>>i)&1;return s};
 for(let n of [1,2,4,8])for(let x=0;x<(1<<n);x++){
   const truth=parity(x,0,n), leaves=new Set();
   for(let tape=0;tape<n;tape++){
     let l=0,r=n,claim=1;
     for(let j=0;j<Math.log2(n);j++){
       let mid=(l+r)>>1,left=truth?parity(x,l,mid):((tape>>j)&1);
       let right=truth?((tape>>j)&1):+(left===parity(x,l,mid));
       if(right){claim^=left;l=mid;}else{claim=left;r=mid;}
     }
     leaves.add(l);
     if(+(((x>>l)&1)===claim)!==truth)throw Error("debate result");
   }
   if(leaves.size!==n)throw Error("cover not tight");
   unionCases++;
 }
 return {formulas,assignments,neighbors,unionCases};
}
console.log(JSON.stringify(check(),null,2));
