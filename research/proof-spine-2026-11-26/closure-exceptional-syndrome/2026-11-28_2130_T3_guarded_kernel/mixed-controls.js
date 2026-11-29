function mixed(b,no){let F=[],g=3*b;for(let i=0;i<b;i++){const S=[3*i,3*i+1,3*i+2,g],forbid=no&&i===0?[0,1,2,3,4,5,6,7]:[0];for(let t of forbid){let T=[];for(let w=0;w<16;w++){let u=(w&7)^((w>>3)&1);if(u!==t)T.push(w)}F.push({S,T,ids:[F.length]})}}return F}
module.exports={mixed};
