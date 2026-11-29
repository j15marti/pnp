function characterControls(){
 let checks=0;const md=x=>(x%3+3)%3;
 for(let k=2;k<=4;k++){let K=1<<(k-1), chars=[];for(let m=1;m<1<<k;m++){let b=m,p=0;while(b){p^=1;b&=b-1;}if(!p)chars.push(m);}
 const v=Array.from({length:K},(_,x)=>[1,...chars.map(m=>{let b=m&x,p=0;while(b){p^=1;b&=b-1;}return p;})]);
 for(let mask=0;mask<1<<K;mask++){let B=Array(K).fill(null);function add(a,store){let r=a.slice();for(let j=0;j<K;j++){if(!r[j])continue;if(!B[j]){if(store)B[j]=r.map(x=>x*r[j]%3);return false;}let c=r[j];r=r.map((x,t)=>md(x-c*B[j][t]));}return true;}for(let i=0;i<K;i++)if(mask>>i&1)add(v[i],true);for(let i=0;i<K;i++){if(add(v[i],false)!==Boolean(mask>>i&1))throw Error("affine hull false");checks++;}}
 }return checks;
}
console.log(characterControls());
