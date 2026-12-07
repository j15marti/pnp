function main(){
  let seed=987654321;function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;}
  function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
  function wt(x){let c=0;while(x){c++;x&=x-1;}return c;}
  function rank(rows){let b=[];for(let a of rows){while(a){let j=31-Math.clz32(a);if(b[j])a^=b[j];else{b[j]=a;break;}}}return b.filter(Boolean).length;}
  let counts={fourier:0,high_rank:0,projection:0,moment:0,block:0,tag_pair:0,accuracy_gate:0,tail:0};
  function ck(v,key){if(!v)throw Error(key+" failed");counts[key]++;}
  function possible(r,k){let n=(1<<r)-1,out=Array.from({length:n+1},()=>[]);for(let mask=1;mask<(1<<n);mask++){if(wt(mask)>k)continue;let x=0;for(let a=1;a<=n;a++)if(mask&(1<<(a-1)))x^=a;if(x)out[x].push(mask);}return out;}
  function response(r,k,h){let n=(1<<r)-1,opts=possible(r,k);return Array.from({length:n},(_,i)=>rnd(9)===0?null:{mask:opts[i+1][rnd(opts[i+1].length)],b:rnd(1<<h)});}
  function err(Y,mask,b,n,h){let x=b;for(let a=0;a<n;a++)if(mask&(1<<a))x^=(Y>>>(a*h))&((1<<h)-1);return x;}
  for(let [r,h,reps] of [[3,1,9],[3,2,7],[2,3,10],[2,4,5]]){
    let n=(1<<r)-1,H=1<<h;
    for(let j=0;j<reps;j++){let k=1+j%r,rs=response(r,k,h);
      for(let Y=0;Y<2**(h*n);Y++){
        let S=Array(H).fill(0),correct=0;
        for(let x=1;x<=n;x++)if(rs[x-1]){let {mask,b}=rs[x-1],e=err(Y,mask,b,n,h);correct+=+(e===0);for(let u=0;u<H;u++)S[u]+=parity(u&e)?-1:1;}
        ck(S.reduce((a,b)=>a+b,0)===correct*H,"fourier");
        for(let [num,den] of [[1,4],[1,2],[3,4],[1,1]])if(correct*den>=num*n){
          let high=Array.from({length:H},(_,u)=>u).filter(u=>2*den*S[u]>=num*n);
          let d=0;while((1<<d)*2*den<num*H)d++;
          ck(high.length*2*den>=num*H && rank(high)>=d,"high_rank");
        }
      }
    }
  }
  for(let u=1;u<8;u++)for(let v=1;v<8;v++)if(rank([u,v])===2){let hist=Array(64).fill(0);for(let Y=0;Y<512;Y++){let a=0,b=0;for(let j=0;j<3;j++){let y=(Y>>>(3*j))&7;a|=parity(y&u)<<j;b|=parity(y&v)<<j;}hist[8*a+b]++;}for(let c of hist)ck(c===8,"projection");}
  let r=4,n=15;
  for(let j=0;j<12;j++){let k=1+j%r,rs=response(r,k,1).filter(Boolean),c=rs.length,hist=new Map();
    for(let Y=0;Y<2**n;Y++){let S=0;for(let {mask,b} of rs)S+=parity((Y&mask))^b?-1:1;hist.set(S,(hist.get(S)||0)+1);}
    let mean=0;for(let [s,num] of hist)mean+=s*num;ck(mean===0,"moment");
    for(let q of [2,4,6,8]){let M=0n;for(let [s,num] of hist)M+=BigInt(s)**BigInt(q)*BigInt(num);let bound=BigInt(q-1)**BigInt(k*q/2)*BigInt(c)**BigInt(q/2)*BigInt(2**n);ck(q===2?M===bound:M<=bound,"moment");}
  }
  for(let k=1;k<=3;k++){let r=3,h=2,n=7,blocks=Array.from({length:k},()=>0);for(let j=0;j<r;j++)blocks[j%k]|=1<<j;let used=0;for(let x=1;x<=n;x++)for(let b of blocks)if(x&b)used|=1<<((x&b)-1);
    let exact=0;
    for(let Y=0;Y<2**(h*n);Y++){let all=true,zero=true;for(let x=1;x<=n;x++){let mask=0;for(let b of blocks)if(x&b)mask|=1<<((x&b)-1);all=all&&err(Y,mask,0,n,h)===0;}for(let a=0;a<n;a++)if((used>>a)&1)zero=zero&&(((Y>>>(a*h))&3)===0);ck(all===zero,"block");exact+=+all;}
    ck(exact===2**(h*(n-wt(used))),"block");
  }
  for(let h=1;h<=4;h++)for(let a=1;a<=7;a++)for(let y=0;y<(1<<h);y++)for(let i=0;i<(1<<h);i++)for(let j=i+1;j<(1<<h);j++)ck(((y^i)^(y^j))===(i^j) && (i^j)!==0,"tag_pair");
  for(let table=0;table<256;table++){let count=0;for(let x=0;x<8;x++){let C=(table>>x)&1;let z=C?x:x^1;ck((z===x)===Boolean(C),"accuracy_gate");count+=+(z===x);}ck(count===wt(table),"accuracy_gate");}
  function binomialTail(n,h,threshold){let a=1n,total=0n,base=(1n<<BigInt(h))-1n;for(let j=0;j<=n;j++){if(j>=threshold)total+=a*base**BigInt(n-j);if(j<n)a=a*BigInt(n-j)/BigInt(j+1);}return [total,1n<<BigInt(h*n)];}
  for(let [n,h,threshold,B] of [[127,1,96,8],[4095,4,2048,120]]){let [num,den]=binomialTail(n,h,threshold);ck((num<<BigInt(B))<=den,"tail");}
  return counts;
}
const counts=main(); console.log(JSON.stringify({counts,total:Object.values(counts).reduce((a,b)=>a+b,0)},null,2));
