function verify(){
let seed=20261206;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const target=x=>((x&1)^((x>>1)&1))|((((x>>2)&1)^((x>>3)&1))<<1);
let tests=0,nonzero=0,tagged=0;
for(let f=0;f<16;f++){
 const n=1,m=1,U=4,all=1<<U;
 const E=[3];for(let x=0;x<2;x++)for(let y=0;y<2;y++)if(!(f>>(x+2*y)&1))E.push((1<<(1-x))|(y<<2)|8);
 const edge=w=>E.includes(w);
 for(let k=0;k<=2;k++){
  let G=false;
  for(let mode=0;mode<2;mode++)for(let v=0;v<all;v++){
   let win=true;
   for(let w=0;w<all;w++)for(let l=0;l<2;l++){
    const R=mode===0?((v.toString(2).replace(/0/g,"").length<=k)&&(!edge(w)||!!(v&w))):((v===0&&l!==0)||(edge(v)&&l!==1));
    win&&=R;tagged++;
   }G||=win;
  }
  let truth=false;for(let v=0;v<all;v++)truth||=v.toString(2).replace(/0/g,"").length<=k&&E.every(e=>v&e);
  if(G!==truth)throw Error("tagged");
 }
}
for(let trial=0;trial<10000;trial++){
 const map=Array.from({length:32},()=>rng(4));
 const restore=Array.from({length:64},()=>rng(2));
 const tree=(depth,used)=>{if(depth===0||rng(3)===0)return {out:rng(4)};let j=rng(4);return {j,zero:tree(depth-1,used|1<<j),one:tree(depth-1,used|1<<j)}};
 const trees=Array.from({length:4},()=>tree(5,0));
 let sum=0;
 for(let x=0;x<16;x++){
  let t=target(x);if(t===1||t===2)continue;
  for(let u=0;u<2;u++){
   const z=map[2*x+u];let node=trees[z],read=0;
   while(node.out===undefined){read|=1<<node.j;node=x>>node.j&1?node.one:node.zero;}
   const r=Number((read&3)===3)+Number((read&12)===12);
   if(node.out===t&&restore[x*4+z]===u){sum+=2**(2-r);nonzero++;}
  }
 }
 // sum of twice the moment's numerator <= 2 * 2^C * 2^N =64.
 if(sum>64)throw Error("moment");tests++;
}
return {tagged,tests,nonzero};
}
console.log(JSON.stringify(verify()));
