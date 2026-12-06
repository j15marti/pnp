function overlay(){
 let checks=0;const ok=b=>{if(!b)throw Error("overlay");checks++};
 for(let r=0;r<16;r++)for(let f0=0;f0<4;f0++)for(let f1=0;f1<4;f1++){
   const f=[f0,f1],R0=(w,v)=>(r>>(2*w+v))&1,R=(w,a,v,c)=>R0(w,v)||c!==f[a];
   let root=[0,1].some(w=>[0,1].every(v=>R0(w,v)));
   let root2=[0,1].some(w=>[0,1].some(a=>[0,1].every(v=>[0,1,2,3].every(c=>R(w,a,v,c)))));
   ok(root===root2);
   if(!root)for(let w=0;w<2;w++)for(let a=0;a<2;a++){
      let n=0;for(let v=0;v<2;v++)for(let c=0;c<4;c++)if(!R(w,a,v,c)){ok(c===f[a]);n++}
      ok(n>0)
   }
 }
 return checks
}
console.log(overlay());
