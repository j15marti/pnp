/* M49-JCL finite controls, node file.js */
console.log(JSON.stringify((function check(){
 let count=0, maps=0, domains=0, variants=0, patch=0;
 const assert=x=>{count++;if(!x)throw Error("failure "+count)};
 const compose=(f,g)=>g.map(x=>f[x]);
 for(let a=0;a<256;a++){
  const f=Array.from({length:4},(_,i)=>(a>>(2*i))&3);maps++;
  let p=f;for(let j=0;j<6;j++){let t=Array.from({length:4},(_,i)=>i);for(let k=0;k<(1<<j);k++)t=compose(f,t);assert(p.every((v,i)=>v===t[i]));p=compose(p,p);}
  for(let mask=1;mask<16;mask++){
   const d=[0,1,2,3].filter(i=>(mask>>i)&1);
   if(!d.every(i=>(mask>>f[i])&1))continue;domains++;
   let p=f;
   for(let k=0;k<3;k++){
    const next=compose(p,p);
    for(let b=0;b<256;b++){
     const g=Array.from({length:4},(_,i)=>(b>>(2*i))&3);
     if(!d.every(i=>g[i]===p[i]))continue;variants++;
     const sq=compose(g,g);
     assert(d.every(i=>sq[i]===next[i]));assert(d.every(i=>(mask>>g[i])&1));
    }
    p=next;
   }
  }
 }
 const f=x=>((x&1)^((x>>1)&1)) | ((((x>>2)&1)^((x>>3)&1))<<1) | (x&12);
 assert(f(0)===0);
 for(let x=0;x<16;x++){const parity=[0,1,2,3].reduce((p,i)=>p^((x>>i)&1),0);assert((f(f(x))&1)===parity);}
 const h=x=>(x&2)|((x&1)^((x>>1)&1));
 for(let x=0;x<4;x++)assert(h(h(x))===x);
 for(let W=1;W<=30;W++)for(let G=1;G<=8;G++)for(let k=1;k<=40;k++){
   if(k*G<=W)continue;
   const g=Array.from({length:k+1},(_,j)=>Math.max(0,W+1-(k-j)*G)); 
   if(g[0]!==0)continue;patch++;
   assert(g[k]>W);assert(g.slice(1).every((v,i)=>v<=g[i]+G));for(let u=0;u<=Math.floor(W/(2*G));u++)assert(g[k-u]>W/2);
 }
 return {count,maps,domains,variants,patch};
})(),null,2));
