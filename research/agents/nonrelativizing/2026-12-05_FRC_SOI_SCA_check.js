// FRC-SOI-SCA finite controls; run with node.
const deg=x=>x===0?-1:31-Math.clz32(x);
function rem(x,f){let d=deg(f);while(deg(x)>=d)x^=f<<(deg(x)-d);return x;}
function irred(f,e){for(let d=1;d<=Math.floor(e/2);d++)for(let g=1<<d;g<1<<(d+1);g++)if(rem(f,g)===0)return false;return true;}
let irreducibles=0,isolations=0,treeChecks=0,fail=0;
for(let e=4;e<=9;e++){let I=[];for(let f=1<<e;f<1<<(e+1);f++)if(irred(f,e))I.push(f);if(e*I.length<2**(e-1))fail++;irreducibles+=I.length;}
let mods=[];for(let f=16;f<32;f++)if(irred(f,4))mods.push(f);
for(let a=0;a<64;a++)for(let b=a+1;b<64;b++)for(let c=b+1;c<64;c++){let S=[a,b,c];for(let x of S){if(!mods.some(f=>S.filter(y=>rem(y,f)===rem(x,f)).length===1))fail++;isolations++;}}
for(let root=0;root<3;root++)for(let left=0;left<3;left++)for(let right=0;right<3;right++)for(let mask=0;mask<16;mask++){let actual=false,guessed=false;for(let z=0;z<8;z++){let b=z>>root&1;let c=z>>(b?right:left)&1;if(mask>>(2*b+c)&1)actual=true;}for(let b=0;b<2;b++)for(let c=0;c<2;c++)if((root!==(b?right:left)||b===c)&&(mask>>(2*b+c)&1))guessed=true;if(actual!==guessed)fail++;treeChecks++;}
console.log({irreducibles,isolations,treeChecks,fail});if(fail)throw new Error('counterexample');