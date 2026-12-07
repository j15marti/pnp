// ASC-M49-QTC-2: quadratic bias and rank-subadditivity finite controls.
function check(){
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
 const rank=rows=>{let basis=new Map();for(let a of rows){while(a){let i=31-Math.clz32(a);if(basis.has(i))a^=basis.get(i);else{basis.set(i,a);break;}}}return basis.size;};
 let checks=0;
 for(let n=0;n<=4;n++){
   let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
   let ranks=[];
   for(let q=0;q<1<<pairs.length;q++){
     let B=Array(n).fill(0);for(let k=0;k<pairs.length;k++)if(q>>k&1){let [i,j]=pairs[k];B[i]^=1<<j;B[j]^=1<<i;}let r=rank(B);ranks.push(r);
     for(let l=0;l<1<<n;l++)for(let c=0;c<2;c++){
       let sum=0;for(let x=0;x<1<<n;x++){
         let f=parity(l&x)^c;for(let k=0;k<pairs.length;k++)if(q>>k&1){let [i,j]=pairs[k];f^=(x>>i&1)*(x>>j&1);}sum+=f?-1:1;
       }
       if(sum!==0 && sum*sum!==2**(2*n-r))throw Error("quadratic bias");checks++;
     }
   }
   for(let a=0;a<ranks.length;a++)for(let b=0;b<ranks.length;b++){if(ranks[a]>ranks[b]+ranks[a^b])throw Error("rank triangle");checks++;}
 }
 return checks;
}
console.log(check());
