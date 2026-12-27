/* eslint-disable */
// node gen.js seed games -> regels: winnaar + 4x kenmerken
const M=require('../../public/catan/model.js'),S=require('./sim.js');const [,,seed,n]=process.argv,r=S.rng(+seed*7919);const out=[];
const mk=()=>{const w=[0,1,2,3,4].map(()=>.6+r()*.8),nz=1+r()*4,dv=r()*2.5,pt=r()*2;return(b,occ,own)=>{const have=new Set(own.flatMap(v=>M.verts[v].h.map(h=>b.res[h])));let B=-1e9,bv;for(let v=0;v<54;v++)if(S.free(occ,v)){let s=r()*nz;const seen=new Set(have);for(const h of M.verts[v].h)if(b.res[h]<5){s+=w[b.res[h]]*M.PIPS[b.num[h]];if(!seen.has(b.res[h])){s+=dv;seen.add(b.res[h])}}if(M.portOf(b,v)>=0)s+=pt;if(s>B){B=s;bv=v}}return bv}};
for(let i=0;i<+n;i++){const b=M.randomBoard(r),s=S.draft(b,4,[mk(),mk(),mk(),mk()],r),g=S.play(b,s,r);if(g.w<0)continue;const occ=Array(54).fill(-1);s.forEach((x,p)=>x.forEach(v=>occ[v]=p));out.push([g.w,...s.flatMap(x=>M.features(b,x,occ))].map(x=>+x.toFixed(2)).join(','))}
console.log(out.join('\n'));
