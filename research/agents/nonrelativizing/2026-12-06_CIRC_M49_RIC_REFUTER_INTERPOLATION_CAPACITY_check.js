function checker(){
  let interpolationCases=0,points=0,listCases=0,oneCases=0;
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const deg=x=>31-Math.clz32(x);
  function mod(x,p){while(x&&deg(x)>=deg(p))x^=p<<(deg(x)-deg(p));return x}
  function irred(h){for(let p=(1<<h)|1;p<(1<<(h+1));p+=2){let ok=true;for(let d=1;d<=Math.floor(h/2);d++)for(let q=1<<d;q<(1<<(d+1));q++)if(!mod(p,q))ok=false;if(ok)return p}throw Error("no field")}
  function test(xs,ys,m){
    let t=xs.length,h=Math.max(1,Math.min(m,Math.ceil(Math.log2(t*(t-1)/2+1)))),rows=[];
    let pairs=[];for(let i=0;i<t;i++)for(let j=0;j<i;j++)pairs.push(xs[i]^xs[j]);
    if(h===m)rows=Array.from({length:m},(_,i)=>1<<i);
    else for(let j=0;j<h;j++){let best=0,score=Infinity;for(let r=0;r<(1<<m);r++){let count=pairs.filter(d=>!(pop(d&r)&1)).length;if(count<score){score=count;best=r}}rows.push(best);pairs=pairs.filter(d=>!(pop(d&best)&1))}
    let zs=xs.map(x=>rows.reduce((v,r,j)=>v|((pop(x&r)&1)<<j),0));assert(new Set(zs).size===t,"hash");
    let P=irred(h),mul=(a,b)=>{let v=0;for(let j=0;j<h;j++)if((b>>j)&1)v^=a<<j;return mod(v,P)},inv=a=>{for(let b=1;b<(1<<h);b++)if(mul(a,b)===1)return b;throw Error("inverse")};
    let coeff=Array(t).fill(0);
    for(let i=0;i<t;i++)if(ys[i]){let c=[1],den=1;for(let j=0;j<t;j++)if(i!==j){let n=Array(c.length+1).fill(0);for(let a=0;a<c.length;a++){n[a]^=mul(c[a],zs[j]);n[a+1]^=c[a]}c=n;den=mul(den,zs[i]^zs[j])}let scale=inv(den);for(let a=0;a<t;a++)coeff[a]^=mul(c[a],scale)}
    let b=Math.ceil(Math.sqrt(t)),blocks=Math.ceil(t/b);
    for(let i=0;i<t;i++){
      let power=[1,zs[i]],cost=0;for(let j=2;j<=b;j++){power[j]=mul(power[j-1],zs[i]);cost++}
      let val=0;for(let j=blocks-1;j>=0;j--){if(j!==blocks-1){val=mul(val,power[b]);cost++}for(let a=0;a<b&&j*b+a<t;a++)val^=mul(coeff[j*b+a],power[a])}
      assert(val===ys[i],"interp");assert(cost===b+blocks-2,"mult budget");points++;
    }interpolationCases++;
  }
  for(let tern=1;tern<3**8;tern++){let xs=[],ys=[],a=tern;for(let i=0;i<8;i++){let d=a%3;a=Math.floor(a/3);if(d){xs.push(i);ys.push(d-1)}}test(xs,ys,3)}
  const fs=Array.from({length:8},(_,a)=>Array.from({length:4},(_,x)=>((a>>2)&1)^(pop((a&3)&x)&1)).reduce((v,b,i)=>v|(b<<i),0));
  for(let code=0;code<4**8;code++){let a=code,seen=0,labels=0,ok=true;for(let c of fs){let i=a%4;a=Math.floor(a/4);let bit=1^((c>>i)&1);if((seen>>i)&1){if(((labels>>i)&1)!==bit){ok=false;break}}else{seen|=1<<i;labels|=bit<<i}}let count=0;for(let y=0;y<16;y++){let a=code,valid=true;for(let c of fs){let i=a%4;a=Math.floor(a/4);if(((y^c)>>i&1)===0){valid=false;break}}if(valid)count++}assert(count===(ok?2**(4-pop(seen)):0),"capacity");if(count)assert(pop(seen)>=4,"affine shattering");oneCases++}
  let seed=123456789;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
  for(let z=0;z<5000;z++){let H=fs.includes(z%16)?(z%2?1:2):z%16,lists=fs.map(c=>{let possible=[0,1,2,3].filter(i=>((H^c)>>i)&1);let i=possible[rand(possible.length)],j=rand(4);return (1<<i)|(1<<j)}),cnt=0;
    for(let y=0;y<16;y++){let ok=fs.every((c,j)=>((c^y)&lists[j])!==0);if(ok)cnt++;
      let S=0,rounds=0;for(;rounds<2;rounds++){let j=fs.findIndex(c=>((c^y)&S)===0);assert(j>=0,"fit <=3");let fresh=lists[j]&~S;if(((fs[j]^y)&fresh)===0)break;S|=fresh}if(ok)assert(rounds===2,"list survival")}
    assert(cnt<=16*(3/4)**2,"list capacity");listCases++;
  }
  return {interpolationCases,points,oneCases,listCases};
}
console.log(checker());
