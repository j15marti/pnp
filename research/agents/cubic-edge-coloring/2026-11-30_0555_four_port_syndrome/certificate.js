// Standalone certificate checker: node certificate.js
const rows=[[2,4],[0,3],[1,3],[0,2],[1,2,4],[1,3,4],[0,2,4],[0,1,3]];
const signs={10:[192,160,80,132,65],12:[192,160,80,130,65],9:[192,48,80,6,80],0:[192,48,72,6,65],3:[192,160,72,132,80],5:[192,160,72,130,80],6:[192,160,24,160,33],15:[192,160,80,160,96]};
const parts={12:[15,240,3840,2307,712,1076,418,3084,593],24:[15,240,3840,61440,983040,15728640,12582930,2629640,1179681,98820,5504,280640,12354,1130624,2392080,4196388,132616,8913153]};
function pc(x){x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24}
function ck(b){if(!b)throw Error("certificate failure")}
let words=0;
for(const [s,S] of Object.entries(signs)){
 for(let j=0;j<5;j++){let m=0;for(let i=0;i<8;i++)if(rows[i].includes(j))m|=1<<i;ck(pc(m)===4&&pc(S[j])===2&&(m&S[j])===S[j]);}
 for(let i=0;i<8;i++){let parity=i<4?(+s>>i)&1:0;for(const j of rows[i])parity^=(S[j]>>i)&1;ck(parity===1)}
 for(let e=0;e<16;e++){let best=9,number=0,which=-1;for(let p=0;p<32;p++){let cost=0;for(let i=0;i<8;i++){let a=i<4?(e>>i)&1:0;for(const j of rows[i])a^=(p>>j)&1;cost+=a;}words++;if(cost<best){best=cost;number=1;which=p}else if(cost===best)number++;}
 ck(best===Math.min(pc(e),4-pc(e)));if(e===0||e===15)ck(number===1&&which===(e===0?0:19));}
}
console.log("wire words",words);
for(const [key,B] of Object.entries(parts)){const q=+key;for(let p=0;p<3;p++){let z=0;for(const b of B.slice(p*q/4,(p+1)*q/4)){ck(pc(b)===4&&!(z&b));z|=b;}ck(z===(1<<q)-1);}
 const margin=Array(q/2+1).fill(999);let cuts=0;
 for(let x=1;x<(1<<(q-1));x++){let d=Math.min(pc(x),q-pc(x)),cost=0;for(const b of B){let j=pc(x&b);cost+=Math.min(j,4-j)}ck(cost>=d+2);margin[d]=Math.min(margin[d],cost-d);cuts++;}
 console.log(q,cuts,margin.slice(1));
}
