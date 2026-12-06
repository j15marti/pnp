// M49-ETC finite controls; not a formal proof or physical resource benchmark.
function check(){
 let families=0, bounds=0, linear=0, layerPairs=0, tiling=0, game=0;
 const pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const assert=x=>{if(!x)throw Error("assertion failed")};
 const maxima=[];
 for(let n=1;n<=4;n++){
  const N=1<<n, m=Array(n+1).fill(0), ball=Array(n+1).fill(0);
  for(let q=0;q<=n;q++)ball[q]=Array.from({length:N},(_,x)=>x).filter(x=>pc(x)<=q).length;
  for(let f=1;f<(1<<N);f++){
   const F=Array.from({length:N},(_,x)=>x).filter(x=>f>>x&1);
   let td=0;
   for(const x of F){let t=n;for(let s=0;s<N;s++){const w=pc(s);if(w>=t)continue;if(F.every(y=>x===y||((x^y)&s)!==0))t=w;}td=Math.max(td,t);}
   families++;m[td]=Math.max(m[td],F.length);
   for(let q=td;q<=n;q++){assert(F.length<=ball[q]);bounds++;}
   if(td<=1)assert(F.length<=Math.max(2,n));
   if((f&1)&&F.every(x=>F.every(y=>f>>(x^y)&1))){assert(2**td===F.length);linear++;}
  }
  for(let q=1;q<=n;q++)m[q]=Math.max(m[q],m[q-1]);maxima.push({n,m});
 }
 for(let n=1;n<=8;n++){
  let N=1<<n;for(let r=0;r<=n;r++){
   let F=Array.from({length:N},(_,x)=>x).filter(x=>pc(x)===r);
   for(let x of F)for(let y=0;y<N;y++){
    let answer=pc(y)===r&&((x&y)===y);assert(answer===(x===y));layerPairs++;
   }
  }
  for(let x=0;x<N;x++)for(let y=0;y<N;y++){
   const v=Array.from({length:n},(_,i)=>i).some(i=>[0,1].every(b=>b!==(x>>i&1)||b!==(y>>i&1)));
   assert(v===(x!==y));game++;
  }
 }
 for(let k=0;k<=4;k++){
  let n=1<<k; // enumerate cube up to 16 bits
  const syndrome=x=>{let h=0;for(let i=0;i<n;i++)if(x>>i&1)h^=i;return h};
  for(let x=0;x<(1<<n);x++){let i=syndrome(x),c=x^(1<<i);assert(syndrome(c)===0);assert(pc(c^x)===1);tiling++;}
 }
 return {families,bounds,linear,layerPairs,tiling,game,maxima};
}
console.log(JSON.stringify(check(),null,2));
