function check(){
const A=(x,msg)=>{if(!x)throw Error(msg)};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const fmt=(x,w)=>x.toString(2).padStart(w,"0");
const enc=y=>"1".repeat(y.length)+"0"+y;
const synd=(cols,x)=>cols.reduce((s,c,i)=>s^(((x>>i)&1)?c:0),0);
let matrices=0,traces=0,rectangleChecks=0,cutChecks=0,syndromeChecks=0,identityChecks=0;
for(let m=2;m<=5;m++){
let count=m===5?128:4**m;
for(let z=0;z<count;z++){
let code=m===5?((z*197+83)%(4**m)):z;
let H=Array.from({length:m},(_,i)=>(code>>(2*i))&3);
let certs=["","0","1","00","01","10","11"];
let width=Math.ceil(Math.log2(m+1)), cw=Math.ceil(Math.log2(2*m+2));
let acc=[], chosen=[];
let maps=Array.from({length:m-1},()=>new Map());
for(let x=0;x<2**m;x++){
let ok=synd(H,x)===0;
if(ok)acc.push(x);
for(let y of certs){
let c=y.length?parseInt(y,2)+1:0;
let visited=0,known=0,pos=c%m,prev=null,step=0,repeat=false;
let trans=Array.from({length:m-1},()=>enc(y));
let route=0;
while(visited!==(1<<m)-1){
if(prev!==null){
let st=fmt(visited,m)+fmt(known,m)+fmt(pos,width)+fmt(step,cw)+(repeat?"1":"0");
let msg="1"+st;
route+=Math.abs(pos-prev)*msg.length;
for(let i=Math.min(pos,prev)+1;i<=Math.max(pos,prev);i++)trans[i-1]+=msg;
}
visited|=1<<pos;known|=x&(1<<pos);step++;prev=pos;
if(visited===(1<<m)-1)break;
let remain=Array.from({length:m},(_,i)=>i).filter(i=>!(visited&(1<<i)));
let seen=Array.from({length:m},(_,i)=>i).filter(i=>visited&(1<<i));
if(!repeat&&parity(known^c)&&step%3===1){pos=seen[(known+c+step)%seen.length];repeat=true}
else{pos=remain[(known+c+step)%remain.length];repeat=false}
}
A(synd(H,known)===synd(H,x),"decision");
let end="0"+(ok?"1":"0");
trans=trans.map(t=>t+end);
A(trans.reduce((s,t)=>s+t.length-enc(y).length-2,0)===route,"transport identity");
identityChecks++;traces++;
for(let i=1;i<m;i++){
let t=trans[i-1],L=x&((1<<i)-1),R=x>>i;
let rec=maps[i-1].get(t);
if(!rec){rec={L:new Set(),R:new Set(),count:0,ok};maps[i-1].set(t,rec)}
A(rec.ok===ok,"monochromatic");rec.L.add(L);rec.R.add(R);rec.count++;cutChecks++;
}
if(ok&&y===certs[(x+parity(x))%certs.length])chosen.push({x,trans});
}
}
for(let i=1;i<m;i++){
for(let rec of maps[i-1].values()){A(rec.count===rec.L.size*rec.R.size,"rectangle");rectangleChecks++}
let all=new Map(),seen=new Map();
for(let {x,trans} of chosen){
let s=synd(H,x&((1<<i)-1)),t=trans[i-1];
all.set(s,(all.get(s)||0)+1);
A(!seen.has(t)||seen.get(t)===s,"syndrome determined");
seen.set(t,s);syndromeChecks++;
}
A([...all.values()].every(v=>v===acc.length/all.size),"uniform syndrome");
let r=Math.log2(all.size);A(Number.isInteger(r),"rank power");
for(let d=0;d<=r;d++){
let low=chosen.filter(({trans})=>trans[i-1].length<r-d).length;
A(low*2**d<=acc.length,"tail bound");
}
}
matrices++;
}
}
return {matrices,traces,rectangleChecks,cutChecks,syndromeChecks,identityChecks,discrepancies:0}
}
console.log(JSON.stringify(check(),null,2));
