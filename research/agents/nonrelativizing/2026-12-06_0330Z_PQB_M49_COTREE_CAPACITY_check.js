function check(){
const assert=(x)=>{if(!x)throw Error("assertion failed")};
let cnt={demandSets:0,coverChecks:0,families:0,integerBounds:0,powerOfTwoEqualities:0};
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const depth=2,L=1<<(2*depth),ALL=(1<<L)-1,adj=Array(L).fill(0);
for(let x=0;x<L;x++)for(let y=0;y<L;y++)if(x!==y){
let b=31-Math.clz32(x^y);if(b%2===0)adj[x]|=1<<y;
}
const clique=new Uint8Array(1<<L);
const cap=new Uint8Array(2*L);
function build(mask){for(let i=0;i<L;i++)cap[L+i]=(mask>>>i)&1;for(let i=L-1;i>=1;i--){const level=31-Math.clz32(i);cap[i]=level%2===0?Math.max(cap[2*i],cap[2*i+1]):cap[2*i]+cap[2*i+1]}return cap[1]}
function covers(x,rank){let node=1;for(let j=0;j<depth;j++){let p=(x>>>(2*(depth-1-j)+1))&1,b=(x>>>(2*(depth-1-j)))&1;node=2*node+p;let left=cap[2*node],right=cap[2*node+1];let actual=rank<=left?0:rank<=left+right?1:0;if(actual!==b)return false;if(actual)rank-=left;else if(rank>left)rank=1;node=2*node+b}return true}
for(let mask=1;mask<=ALL;mask++){let bit=mask&-mask,i=31-Math.clz32(bit),rest=mask^bit;clique[mask]=Math.max(clique[rest],1+clique[rest&adj[i]]);let c=build(mask);assert(c===clique[mask]);cnt.demandSets++;for(let x=0;x<L;x++)if((mask>>>x)&1){let hit=false;for(let r=1;r<=c;r++)if(covers(x,r)){hit=true;break}assert(hit);cnt.coverChecks++}}
function route(y,x,d){let c=1,offset=0,w=1<<d,r=0;for(let i=0;i<d;i++){let b=(x>>>(d-1-i))&1;w>>=1;let h0=0;for(let j=0;j<w;j++)h0^=(y>>>(offset+j))&1;let p=h0^(b===0?1:0);r=4*r+2*p+b;c=p^(b?c:0);if(b)offset+=w}return r}
const Y=Array.from({length:16},(_,i)=>i).filter(i=>pop(i)%2===0);let max=[0,0,0,0,0];
for(let mask=1;mask<(1<<Y.length);mask++){let D=0;for(let j=0;j<Y.length;j++)if((mask>>>j)&1)for(let x=0;x<4;x++)D|=1<<route(Y[j],x,2);let c=build(D);max[c]=Math.max(max[c],pop(mask));cnt.families++}
assert(JSON.stringify(max)==="[0,1,4,5,8]");
function F(d,C,memo){if(C===0)return 0n;if(d===0)return 1n;let k=2**d;if(C>=k)return 1n<<BigInt(k-1);let key=d+","+C;if(memo.has(key))return memo.get(key);let v=F(d-1,C,memo)**2n;for(let a=1;a<C;a++)for(let b=1;b<C;b++){let z=F(d-1,a,memo)*F(d-1,b,memo)+F(d-1,C-b,memo)*F(d-1,C-a,memo);if(z>v)v=z}memo.set(key,v);return v}
let memo=new Map(),table=[];
for(let d=0;d<=7;d++){let k=2**d;let row=[];for(let C=1;C<=Math.min(k,32);C++){let f=F(d,C,memo);assert(f**BigInt(C)<=(1n<<BigInt(k*(C-1))));cnt.integerBounds++;if((C&(C-1))===0){assert(f===(1n<<BigInt(k-k/C)));cnt.powerOfTwoEqualities++}if(d<=4)row.push(f.toString())}if(d<=4)table.push({k,counts:row})}
return {cnt,table};
}
console.log(JSON.stringify(check(),null,2));
