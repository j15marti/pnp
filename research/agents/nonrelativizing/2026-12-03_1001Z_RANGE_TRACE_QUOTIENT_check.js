function check(){
 const stats={rank:0,canonical:0,local:0,linear:0};
 function assert(v){if(!v)throw Error("failed "+JSON.stringify(stats))}
 for(const [m,mod] of [[1,3],[2,7],[3,11],[4,19],[5,37],[6,67],[7,131],[8,283]]){
 const M=2**m;
 function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&M)a^=mod}return c}
 function trace(a){let b=a;for(let i=1;i<m;i++){a=mul(a,a);b^=a}assert(b===0||b===1);return b}
 function add(basis,v){while(v){let p=v.toString(2).length-1;if(basis[p]===undefined){basis[p]=v;return true}v^=basis[p]}return false}
 function tablecols(t){let cols=[];let p=Array(M).fill(1);for(let j=0;j<t;j++){for(let b=0;b<m;b++){let v=0n;for(let x=0;x<M;x++)if(trace(mul(1<<b,p[x])))v|=1n<<BigInt(x);cols.push(v)}p=p.map((a,x)=>mul(a,x))}return cols}
 for(let t=1;t<=Math.min(M,40);t++){let cols=tablecols(t),basis=[],R=0,seen=new Set();for(let j=1;j<t;j++){let e=j;do{seen.add(e);e=1+(2*e-1)%(M-1)}while(e!==j)}for(const c of cols)if(add(basis,c))R++;assert(R===1+seen.size);if(t<=2**Math.floor(m/2))assert(R===1+m*Math.floor(t/2));stats.rank++;
 if(t*m<=16){let selected=[],b=[];for(let j=cols.length-1;j>=0;j--)if(add(b,cols[j]))selected.push(j);let can=new Map();for(let s=0;s<2**cols.length;s++){let v=0n;for(let j=0;j<cols.length;j++)if((s>>(cols.length-1-j))&1)v^=cols[j];if(!can.has(v))can.set(v,s)}for(const [v,s] of can){for(let j=0;j<cols.length;j++)if(!selected.includes(j))assert(!((s>>(cols.length-1-j))&1));stats.canonical++}}
 if(t*m<=16){for(let x=1;x<M;x++){let w=0;for(const c of cols)if((c>>BigInt(x))&1n)w++;assert(w>=t);stats.local++}}
 }
 // exact affine rank test on small binary seed spaces, every single linear query and target row
 if(m<=3){let t=2,cols=tablecols(t),n=cols.length;for(let x=0;x<M;x++){let v=0;for(let j=0;j<n;j++)if((cols[j]>>BigInt(x))&1n)v|=1<<j;
 const parity=a=>a.toString(2).split("1").length%2===0?1:0;
 for(let row=0;row<2**n;row++){let counts=[[0,0],[0,0]];for(let s=0;s<2**n;s++)counts[parity(row&s)][parity(v&s)]++;if(row!==v&&v!==0)for(const c of counts)assert(c[0]===c[1]);stats.linear++}}}
 }
 return stats
}
console.log(check());
