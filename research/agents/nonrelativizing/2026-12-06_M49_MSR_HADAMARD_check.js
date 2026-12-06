function hadamardCheck(){
 let orthogonality=0,padding=0,game=0;
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 for(let h=1;h<=7;h++){
  const n=2**h;
  const H=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>1-2*parity(i&j)));
  for(let i=0;i<n;i++)for(let k=0;k<n;k++){let dot=0;for(let j=0;j<n;j++)dot+=H[i][j]*H[k][j];if(dot!==(i===k?n:0))throw Error("orthogonality");orthogonality++;}
  // Baseline exact one-bit parity: real message is empty; h-bit dummy tags.
  // Row player claims 1, column player claims 0.
  const payoff=(y,u,v)=>u<0?(v<0?y:1):(v<0?0:(1+H[u][v])/2);
  for(let y=0;y<=1;y++)for(let i=-1;i<n;i++){
   if(y===1&&payoff(y,-1,i)!==1)throw Error("honest row");
   if(y===0&&payoff(y,i,-1)!==0)throw Error("honest column");
   padding++;
  }
 }
 for(let b=0;b<=1;b++){
  for(let i=0;i<3;i++){
   const a=Array.from({length:3},(_,j)=>b?+(i!==j):+(i===j));
   if(a.reduce((x,y)=>x+y,0)!==(b?2:1)||!a.includes(0)||!a.includes(1))throw Error("mixed gap");
   game++;
  }
 }
 return {orthogonality,padding,game}
}
console.log(JSON.stringify(hadamardCheck()));
