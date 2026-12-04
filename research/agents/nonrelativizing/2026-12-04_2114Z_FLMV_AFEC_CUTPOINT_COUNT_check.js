function checkCount(){
let tables=0,points=0;
for(let m=0;m<=4;m++){
 let M=1<<m;
 for(let F=0;F<2**M;F++){
   let c=0;for(let x=0;x<M;x++)c+=(F>>x)&1;
   let prev=0,K=0;
   for(let a=0;a<4*M;a++){
    let b=a&1, x=(a>>1)&(M-1), t=a>>(m+1);
    let y=b&(1-t)&((F>>x)&1);if(a&&y!==prev)K++;prev=y;points++;
   }
   if(K!==2*c)throw Error(`${m},${F},${K},${c}`);
   tables++;
 }
}
return {tables,points,mismatches:0};
}
console.log(JSON.stringify(checkCount(),null,2));
