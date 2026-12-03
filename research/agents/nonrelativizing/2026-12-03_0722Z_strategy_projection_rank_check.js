
function rank(cols){const b=new Map();for(let v of cols){while(v){let p=v.toString(2).length-1;if(b.has(p))v^=b.get(p);else{b.set(p,v);break;}}}return b.size;}
function pc(x){let n=0;while(x){x&=x-1;n++;}return n;}
function vol(r,q){let s=0;for(let x=1;x<(1<<r);x++)if(pc(x)<=q)s++;return s;}
function column(r,f){let v=0n;for(let x=0;x<(1<<r);x++)if(f(x))v|=1n<<BigInt(x);return v;}
function rows(cols,n){return [...new Set(Array.from({length:n},(_,i)=>cols.reduce((a,v,j)=>a|(((v>>BigInt(i))&1n)<<BigInt(j)),0n)))];}
function extrema(rs,up){return rs.filter(a=>!rs.some(b=>a!==b&&(up?(a&b)===a:(a&b)===b))).length;}
let sharp=0,random=0,frontiers=0,widths=0;
for(let r=1;r<=8;r++)for(const q of [1,2,4,8]) {
 let original=Array.from({length:r},(_,i)=>column(r,x=>x&(1<<i)));
 if(rank(original)!==r)throw Error('original rank');
 for(const and of [false,true]){
 let cols=[];for(let m=1;m<(1<<r);m++)if(pc(m)<=q)cols.push(column(r,x=>and?(x&m)===m:(x&m)!==0));
 if(rank(cols)!==vol(r,q))throw Error('sharp');
 sharp++;
 }}
let seed=0xA9B3741D;
function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
for(let trial=0;trial<512;trial++){
 let r=1+rnd()%5,n=1+rnd()%16,q=1<<(rnd()%3),w=1+rnd()%8;
 let xs=Array.from({length:n},()=>rnd()%(1<<r));
 let coeff=Array.from({length:w*q},()=>rnd()%(1<<r));
 let pre=coeff.map(c=>xs.reduce((a,x,i)=>a|(BigInt(pc(c&x)%2)<<BigInt(i)),0n));
 let R=rank(pre),pr=rows(pre,n),all=(1n<<BigInt(n))-1n;
 for(const and of [false,true]){
 let post=Array.from({length:w},(_,j)=>pre.slice(j*q,(j+1)*q).reduce((a,b)=>and?a&b:a|b,and?all:0n));
 if(rank(post)>vol(R,q))throw Error('rank upper');
 random++;
 let po=rows(post,n);if(po.length>pr.length)throw Error('width');widths++;
 for(const up of [false,true]){if(extrema(po,up)>extrema(pr,up))throw Error('frontier');frontiers++;}
 }}
console.log(JSON.stringify({sharp,random,widths,frontiers,discrepancies:0}));
