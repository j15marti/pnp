'use strict';
function check(){
 let rankChecks=0,recursiveChecks=0,internalChecks=0,probeChecks=0;
 function rank(vs,b){let p=Array(b).fill(0),r=0;for(let v of vs){for(let j=b-1;j>=0;j--)if(v>>j&1){if(p[j])v^=p[j];else{p[j]=v;r++;break;}}}return r;}
 function parity(v){let p=0;while(v){p^=1;v&=v-1;}return p;}
 function apply(cols,x){let y=0;for(let j=0;j<cols.length;j++)if(x>>j&1)y^=cols[j];return y;}
 function assert(x,msg){if(!x)throw Error(msg);}
 for(let b=1;b<=3;b++){
  let q=1<<b,gl=[];
  function enumerate(cs){if(cs.length===b){gl.push(cs);return;}for(let v=1;v<q;v++)if(rank([...cs,v],b)===cs.length+1)enumerate([...cs,v]);}enumerate([]);
  for(let h=1;h<=b;h++)for(let x=0;x<q;x++)for(let y=0;y<q;y++){
   let found=false;
   outer:for(const L of gl)for(let l=1;l<q;l+=2){let v=[1,x,y],ok=true;for(let j=1;j<=h;j++){v=v.map(a=>apply(L,a));if(v.some(a=>parity(a&l))){ok=false;break;}}if(ok){found=true;break outer;}}
   assert(found===(b>=h+rank([1,x,y],b)),"rank criterion");rankChecks++;
  }
  for(const L of gl)for(let l=1;l<q;l+=2)for(let h=1;h<=b;h++){
   let e=1,ok=true;for(let j=1;j<=h;j++){e=apply(L,e);if(parity(e&l)){ok=false;break;}}
   if(!ok)continue;
   let good=0,outs=0;for(let x=0;x<q;x++){let v=x,pass=true;for(let j=1;j<=h;j++){v=apply(L,v);if(parity(v&l)){pass=false;break;}}if(pass)good++;else if(x&&(x&(x-1))===0)outs++;}
   assert(good===2**(b-h)&&outs>=h,"kernel size/zero-path sensitivity");probeChecks++;
  }
 }
 let seed=123456789;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
 for(let trial=0;trial<360;trial++){
  let r=2+rnd(2),m=1+rnd(3),h=1+rnd(4),g=1+rnd(5),b=h+g+1,C=(r+1)*m,q=1<<b,bank=Array.from({length:C},()=>rnd(q)),orig=bank.slice(),groups=[];
  for(let start=0;start<C;start+=g){let end=Math.min(C,start+g),base=[1];for(let i=start;i<end;i++)if(rank([...base,bank[i]],b)>base.length)base.push(bank[i]);let d=base.length;for(let j=0;j<b;j++)if(rank([...base,1<<j],b)>base.length)base.push(1<<j);assert(base.length===b,"basis");let inverse=new Map();for(let v=0;v<q;v++)inverse.set(apply(base,v),v);for(let i=start;i<end;i++)bank[i]=inverse.get(bank[i]);groups.push({start,end,base,d});}
  const mask=q-1,rot=x=>((x<<1)&mask)|(x>>(b-1)),unrot=x=>(x>>1)|((x&1)<<(b-1));
  function gen(d){if(!d)return{v:rnd(1<<m)};let ch=Array.from({length:r},()=>gen(d-1)),a=rnd(1<<m),s=rnd(2);function f(vals){let out=a;for(let i=0;i<r;i++)out^=s?((vals[i]<<i)|(vals[i]>>(m-i<0?0:m-i)))&((1<<m)-1):vals[i];if(r>=2)out^=vals[0]&vals[1];return out&((1<<m)-1);}return{ch,f,v:f(ch.map(c=>c.v))};}
  let tree=gen(h),target=rnd(r+1),leaves=0;
  function toggle(j,v){for(let k=0;k<m;k++)bank[j*m+k]^=(v>>k)&1;}
  function scale(j,op){for(let k=0;k<m;k++)bank[j*m+k]=op(bank[j*m+k]);}
  function add(node,j){let before=bank.slice();if(!node.ch){leaves++;toggle(j,node.v);}else{let js=Array.from({length:r+1},(_,i)=>i).filter(i=>i!==j);for(let i=0;i<r;i++){scale(js[i],rot);add(node.ch[i],js[i]);}let vals=js.map(t=>{let v=0;for(let k=0;k<m;k++)v|=(bank[t*m+k]&1)<<k;return v;});assert(vals.every((v,i)=>v===node.ch[i].v),"one-view read");internalChecks++;toggle(j,node.f(vals));for(let i=r-1;i>=0;i--){add(node.ch[i],js[i]);scale(js[i],unrot);}}
   for(let k=0;k<C;k++)assert(bank[k]===(before[k]^((Math.floor(k/m)===j)?(node.v>>(k%m)&1):0)),"recursive restore");recursiveChecks++;}
  add(tree,target);assert(leaves===(2*r)**h,"leaf calls");for(const grp of groups)for(let i=grp.start;i<grp.end;i++){let v=apply(grp.base,bank[i]);assert(v===(orig[i]^((Math.floor(i/m)===target)?(tree.v>>(i%m)&1):0)),"physical decode");}
 }
 return {rankChecks,probeChecks,recursiveChecks,internalChecks,total:rankChecks+probeChecks+recursiveChecks+internalChecks};
}
console.log(JSON.stringify(check()));
