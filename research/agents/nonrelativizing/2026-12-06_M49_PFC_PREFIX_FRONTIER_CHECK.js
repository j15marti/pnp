function check(){
let checks=0, traces=0, corruptions=0, profiles=0;
function A(x){checks++;if(!x)throw Error("assertion "+checks)}
// Toy one-tape machine: 4 cells, fixed transition, no halt in tested prefix.
// Record [state, address, prior-visit index, read, write, next-state, next-address].
function step(s,a,r){return [r^s,(a+(r?1:3))%4,(s^r^1)]}
function produce(init,T){let mem=init.slice(),last=[0,0,0,0],s=0,a=0,out=[];for(let i=1;i<=T;i++){let r=mem[a],[w,na,ns]=step(s,a,r);out.push([s,a,last[a],r,w,ns,na]);last[a]=i;mem[a]=w;s=ns;a=na}return out}
function valid(init,rows){for(let k=0;k<rows.length;k++){let [s,a,p,r,w,ns,na]=rows[k],i=k+1;if(![s,r,w,ns].every(v=>v===0||v===1)||!Number.isInteger(a)||a<0||a>3||!Number.isInteger(na)||na<0||na>3||!Number.isInteger(p)||p<0||p>=i)return false;if(k===0?(s!==0||a!==0):(s!==rows[k-1][5]||a!==rows[k-1][6]))return false;
if(p===0){if(r!==init[a])return false}else if(rows[p-1][1]!==a||rows[p-1][4]!==r)return false;
for(let j=p+1;j<i;j++)if(rows[j-1][1]===a)return false;
if(step(s,a,r).some((v,j)=>v!==[w,na,ns][j]))return false;
}return true}
for(let z=0;z<16;z++){let init=Array.from({length:4},(_,i)=>(z>>i)&1);for(let n=1;n<=16;n++){let r=produce(init,n);traces++;A(valid(init,r));A(valid(init,r.slice(0,-1)));for(let i=0;i<n;i++)for(let f=0;f<7;f++){let b=r.map(x=>x.slice());b[i][f]^=1;corruptions++;A(!valid(init,b))}
let old=i=>i>0&&i<n?r[i-1]:[0,0,0,0,0,0,0], patched=i=>i===n?r[n-1]:old(i);for(let i=1;i<=n;i++)A(patched(i).every((v,j)=>v===r[i-1][j]));
}}
function profile(seq,delta){for(let W=1;W<=12;W++){let j=seq.findIndex(v=>v>W);if(j<0)continue;profiles++;let l=Math.floor(W/(2*delta));A(j>W/delta);A(j>=l);let sum=0;for(let k=0;k<=l;k++){A(2*seq[j-k]>W);sum+=seq[j-k]}A(2*sum>W*(l+1));A(seq[j]<=W+delta);for(let i=j;i<seq.length;i++)A(seq[i]>W)}}
for(let d=1;d<=3;d++){function go(s){if(s.length===8){profile(s,d);return}for(let u=0;u<=d;u++)go([...s,s[s.length-1]+u])}go([0])}
return {checks,traces,corruptions,profiles}
}
console.log(JSON.stringify(check()));
