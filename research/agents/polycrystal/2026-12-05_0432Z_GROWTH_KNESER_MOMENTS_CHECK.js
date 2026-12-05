// Exact integer reconstruction, no numerical optimizer.
console.log((function audit(){
 const assert=(x)=>{if(!x)throw Error("failed")};
 function comb(n,k,a=[],s=0,out=[]){if(!k){out.push(a);return out}for(let i=s;i<=n-k;i++)comb(n,k-1,[...a,i],i+1,out);return out}
 const inter=(a,b)=>a.filter(x=>b.includes(x)).length;
 let pairs=0,triples=0,pentagons=0,proper=0,partitionChecks=0;
 for(let k=1;k<=3;k++){
   const A=comb(3*k,k),r=A.length;
   for(let a=0;a<r;a++)for(let b=0;b<r;b++){
     const i=inter(A[a],A[b]);
     for(let c=0;c<3;c++)for(let d=0;d<3;d++){
       const z=9*i-3*k, h=c===d?6:-3;
       const num=18*k+z*h;
       assert(num===27*(c===d?2*i:k-i)&&num>=0);
       pairs++;
     }
   }
   for(let a=0;a<r;a++)for(let b=a+1;b<r;b++)for(let c=b+1;c<r;c++){
      const i=inter(A[a],A[b]),j=inter(A[a],A[c]),l=inter(A[b],A[c]);
      // Independently find a feasible integer all-same weight by scanning its possible values, not by formula.
      let found=false;
      for(let t=0;t<=2*Math.min(i,j,l);t++){
        const p=[t,2*i-t,2*j-t,2*l-t,2*k-2*(i+j+l)+2*t];
        if(p.some(v=>v<0))continue;
        assert(p.reduce((x,y)=>x+y,0)===2*k);
        assert(p[0]+p[1]===2*i&&p[0]+p[2]===2*j&&p[0]+p[3]===2*l);
        found=true;break;
      }
      assert(found);triples++;
   }
 }
 for(let k=2;k<=64;k++){
   let w=Array(5).fill(Math.floor(k/2));if(k%2){w[0]++;w[2]++}
   let A=Array.from({length:5},()=>[]),j=0;
   for(let a=0;a<5;a++)for(let b=0;b<w[a];b++){A[a].push(j);A[(a+1)%5].push(j++);}
   for(let a=0;a<5;a++)while(A[a].length<k)A[a].push(j++);
   assert(j<=3*k&&A.every(a=>a.length===k));
   let E=[],O=[];
   for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)(inter(A[a],A[b])===0?E:O).push([a,b]);
   assert(E.length===5&&O.length===5&&O.reduce((s,[a,b])=>s+inter(A[a],A[b]),0)>2*k);
   for(let mask=0;mask<243;mask++){
     let q=mask,C=[];for(let a=0;a<5;a++){C.push(q%3);q=Math.floor(q/3)}
     if(E.some(([a,b])=>C[a]===C[b]))continue;
     assert(O.filter(([a,b])=>C[a]===C[b]).length<=2);proper++;
   }
   // Every 3-part composition occurs as intersection sizes with a partition.
   for(let i=0;i<=k;i++)for(let j=0;j<=k-i;j++){
     let l=k-i-j,D=[...Array.from({length:i},(_,a)=>a),...Array.from({length:j},(_,a)=>k+a),...Array.from({length:l},(_,a)=>2*k+a)];
     assert([0,1,2].map(b=>D.filter(a=>Math.floor(a/k)===b).length).join(",")===[i,j,l].join(","));
     partitionChecks++;
   }
   pentagons++;
 }
 return {pairs,triples,pentagons,proper,partitionChecks};
})());
