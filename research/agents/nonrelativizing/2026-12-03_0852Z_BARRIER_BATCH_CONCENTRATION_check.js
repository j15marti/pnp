const assert=(x)=>{if(!x)throw Error("assertion failure")};
let pair=0, completion=0, moment=0, depth=0;
for(let f=0;f<16;f++)for(let g=0;g<16;g++)for(let x=0;x<4;x++){
 const a=(f>>x)&1,b=(g>>x)&1;
 assert((1-2*a)*(1-2*b)===1-2*(a^b)); assert((1-2*a)*(1-2*b)===2*(a===b)-1);pair++;
}
for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let y=0;y<=1;y++)for(let z=0;z<=1;z++){
 let sum=0;for(let r=0;r<=1;r++)for(let s=0;s<=1;s++){const p=a<0?r:a,q=b<0?s:b;sum+=(1-2*(p^y))*(1-2*(q^z));}
 const v=a<0?0:1-2*(a^y),w=b<0?0:1-2*(b^z);assert(sum===4*v*w);completion++;
}
for(let n=1;n<=6;n++)for(let mask=0;mask<3**n;mask++){
 let t=mask,vals=[];for(let i=0;i<n;i++){vals.push(t%3-1);t=Math.floor(t/3);}
 let sum=vals.reduce((a,b)=>a+b,0),pairs=0;for(const a of vals)for(const b of vals)pairs+=a*b;assert(sum*sum===pairs);moment++;
}
for(let k=2;k<=100;k++)for(let s=2;s<=8;s++)for(let a=0;a<Math.floor(k/2);a++){
 let D=2+2*a;assert(D<=k-1||(D===k&&k%2===0));depth++;
}
console.log(JSON.stringify({pair,completion,moment,depth,discrepancies:0}));
