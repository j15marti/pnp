function main(){
 const odd=[1,2,4,8,7,11,13,14], singles=odd.slice(0,4);
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const rank=(v)=>{let b=Array(24).fill(0),r=0;for(let x of v){while(x){let p=31-Math.clz32(x);if(b[p])x^=b[p];else{b[p]=x;r++;break}}}return r};
 const reduce=(x,b)=>{for(let i=23;i>=0;i--)if((x&(1<<i))&&b[i])x^=b[i];return x};
 const add=(x,b)=>{x=reduce(x,b);if(x)b[31-Math.clz32(x)]=x};
 const label=(d,l)=>{let a=0;for(let i=0;i<4;i++)if(d&(1<<i))a^=l[i];return a};
 function pack(l){
   let r=rank(l), u=new Set(l).size;
   if(r===3||(r===2&&u===4))return odd.slice();
   if(r===2){let t=odd.slice(4).find(t=>new Set(singles.filter(i=>t&i).map(i=>label(i,l))).size===3);assert(t!==undefined,"triple");return singles.concat(t)}
   return singles.slice();
 }
 let local=0, localExact=0;
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
   let l=[a,b,c,0], p=pack(l), r=rank(l);
   for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)assert(label(p[i],l)!==label(p[j],l)||!(p[i]&p[j]),"local pack");
   let mx=0;
   for(let S=1;S<256;S++){let q=odd.filter((_,i)=>S&(1<<i)),ok=true;for(let i=0;i<q.length;i++)for(let j=0;j<i;j++)if(label(q[i],l)===label(q[j],l)&&(q[i]&q[j]))ok=false;if(ok)mx=Math.max(mx,q.length)}
   if(r>=2){assert(mx===p.length,"local exact");localExact++}
   local++;
 }
 function* rrefs(n){
   for(let pm=0;pm<(1<<n);pm++){
     let piv=[];for(let j=0;j<n;j++)if(pm&(1<<j))piv.push(j);
     let spots=[];for(let i=0;i<piv.length;i++)for(let j=piv[i]+1;j<n;j++)if(!(pm&(1<<j)))spots.push([i,j]);
     for(let mask=0;mask<(1<<spots.length);mask++){let rows=piv.map(j=>1<<j);spots.forEach(([i,j],t)=>{if(mask&(1<<t))rows[i]|=1<<j});yield rows}
   }
 }
 let spaces=0,pairs=0,direct=0,cellChecks=0;
 for(const rows of rrefs(6)){
   const col=j=>rows.reduce((a,r,i)=>a|(((r>>j)&1)<<i),0);
   let basis=Array(24).fill(0), ls=[],ps=[],rs=[],fullr=[];
   for(let j=0;j<2;j++){let l=[col(3*j),col(3*j+1),col(3*j+2),0], q=l.map(v=>reduce(v,basis));ls.push(l);ps.push(pack(q));rs.push(rank(q));fullr.push(rank(l));l.forEach(v=>add(v,basis))}
   assert(rs[0]+rs[1]===rows.length,"rank flag");
   let arr=[];for(let a of ps[0])for(let b of ps[1])arr.push([a,b,label(a,ls[0])^label(b,ls[1])]);
   for(let i=0;i<arr.length;i++)for(let j=0;j<i;j++){let a=arr[i],b=arr[j];assert(a[2]!==b[2]||!(a[0]&b[0])||!(a[1]&b[1]),"global packing");pairs++}
   let n2=rs.filter(v=>v===2).length,n3=rs.filter(v=>v===3).length;
   assert(arr.length>=16*Math.pow(1.25,n2)*Math.pow(2,n3),"volume");
   if(fullr[0]+fullr[1]===rows.length){
      direct++;
      let localP=ls.map((l,j)=>{let qgroups={};for(let a of odd)(qgroups[label(a,l)]??=[]).push(a);let best=[];for(let group of Object.values(qgroups))for(let s=1;s<(1<<group.length);s++){let v=group.filter((_,i)=>s&(1<<i));if(v.every((a,i)=>v.slice(0,i).every(b=>!(a&b)))&&v.length>best.length)best=v}assert(best.length>=[4,2,2,1][fullr[j]],"cell capacity");return best});
      let cell=[];for(let a of localP[0])for(let b of localP[1])cell.push([a,b,label(a,ls[0])^label(b,ls[1])]);
      assert(cell.every(a=>a[2]===cell[0][2]),"same cell");
      assert(cell.every((a,i)=>cell.slice(0,i).every(b=>!(a[0]&b[0])||!(a[1]&b[1]))),"same cell packing");cellChecks+=cell.length;
   }
   spaces++;
 }
 let upper=0;for(let m=1;m<=5;m++)for(let spare=0;spare<=m;spare++)for(let d=0;d<8**m;d++){
   let x=d;for(let j=0;j<m;j++){let a=odd[x%8];x=Math.floor(x/8);let i;
     if(j<spare){i=0;while(!(a&(1<<i)))i++}
     else{let u=a&1,v=(a>>1)&1,w=(a>>2)&1,p=u^v,q=w^(p&(u^w));i=p?(q?0:1):(q?2:3)}
     assert(a&(1<<i),"upper");upper++;
   }
 }
 return {localMaps:local,localExactRank2or3:localExact,subspaces:spaces,globalPackingPairs:pairs,directSumMaps:direct,sameCellPackingPoints:cellChecks,upperBlockEvaluations:upper}
}
console.log(JSON.stringify(main(),null,2));
