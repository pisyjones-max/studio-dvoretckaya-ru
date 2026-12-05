/* Аквабраш: кисть с водой, которая размывает и смешивает краски.
   После первого мазка картина становится «мокрым слоем» (растр), и игла, гребень,
   вихрь и капли двигают его так же, как свежие пятна краски. */
(function(){
var W=800,H=600,B=null,g=null,bc=null;
var LOG=new Float32Array(256);for(var i=0;i<256;i++)LOG[i]=Math.log(i+14);
function box(cx,cy,R){var x=Math.max(0,Math.floor(cx-R)),y=Math.max(0,Math.floor(cy-R)),w=Math.min(W,Math.ceil(cx+R))-x,h=Math.min(H,Math.ceil(cy+R))-y;return w>0&&h>0?[x,y,w,h]:null}
function sample(s,w,h,x,y,out,j){x=x<0?0:x>w-1.001?w-1.001:x;y=y<0?0:y>h-1.001?h-1.001:y;var X=x|0,Y=y|0,a=x-X,b=y-Y,i=(Y*w+X)*4,k=i+w*4;
 for(var n=0;n<3;n++)out[j+n]=(s[i+n]*(1-a)+s[i+4+n]*a)*(1-b)+(s[k+n]*(1-a)+s[k+4+n]*a)*b;out[j+3]=255}
/* обратное искажение: для каждой точки берём цвет оттуда, откуда краска приехала */
function warp(r,pad,fn){if(!B||!r)return;var sx=Math.max(0,r[0]-pad),sy=Math.max(0,r[1]-pad),sw=Math.min(W,r[0]+r[2]+pad)-sx,sh=Math.min(H,r[1]+r[3]+pad)-sy,src=g.getImageData(sx,sy,sw,sh).data,d=g.getImageData(r[0],r[1],r[2],r[3]),o=[0,0];
 for(var y=0;y<r[3];y++)for(var x=0;x<r[2];x++){o[0]=x+r[0];o[1]=y+r[1];if(fn(o))sample(src,sw,sh,o[0]-sx,o[1]-sy,d.data,(y*r[2]+x)*4)}g.putImageData(d,r[0],r[1])}
window.__aqua={
 layer:function(){return B},
 reset:function(){B=g=null},
 copy:function(){return B?g.getImageData(0,0,W,H):null},
 restore:function(d){if(!d){B=g=null;return}make();g.putImageData(d,0,0)},
 /* перенести всё нарисованное в мокрый слой */
 soak:function(canvas){make();g.drawImage(canvas,0,0);bc=null},
 comb:function(ax,ay,bx,by){var L=Math.hypot(bx-ax,by-ay);if(!B||L<1)return;var ux=(bx-ax)/L,uy=(by-ay)/L,l=28;
   warp(box(bx,by,130),Math.ceil(L)+2,function(o){var k=L*Math.pow(l/(l+Math.hypot(o[0]-bx,o[1]-by)),2);if(k<.25)return false;o[0]-=ux*k;o[1]-=uy*k;return true})},
 swirl:function(cx,cy){warp(B&&[0,0,W,H],0,function(o){var dx=o[0]-cx,dy=o[1]-cy,t=-1.92*Math.exp(-Math.hypot(dx,dy)/110),C=Math.cos(t),S=Math.sin(t);o[0]=cx+dx*C-dy*S;o[1]=cy+dx*S+dy*C;return true})},
 drop:function(cx,cy,r){warp(B&&[0,0,W,H],0,function(o){var dx=o[0]-cx,dy=o[1]-cy,q=dx*dx+dy*dy;if(q<=r*r)return false;var k=Math.sqrt(1-r*r/q);o[0]=cx+dx*k;o[1]=cy+dy*k;return true})},
 start:function(){bc=null},
 /* один мазок мокрой кистью из точки a в точку b */
 brush:function(a,b,R){if(!B)return;var L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/(R*.22)));
   for(var s=1;s<=n;s++)dab(a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n,(b[0]-a[0])/n,(b[1]-a[1])/n,R)}
};
function make(){if(B)return;B=document.createElement('canvas');B.width=W;B.height=H;g=B.getContext('2d',{willReadFrequently:true})}
function dab(cx,cy,mx,my,R){var r=box(cx,cy,R);if(!r)return;var pad=Math.ceil(Math.hypot(mx,my))+2,sx=Math.max(0,r[0]-pad),sy=Math.max(0,r[1]-pad),sw=Math.min(W,r[0]+r[2]+pad)-sx,sh=Math.min(H,r[1]+r[3]+pad)-sy,src=g.getImageData(sx,sy,sw,sh).data,d=g.getImageData(r[0],r[1],r[2],r[3]),p=d.data,sum=[0,0,0],tot=0,x,y,n,i;
 /* средний цвет под кистью считаем как у красок: жёлтый с голубым даёт зелёный */
 for(y=0;y<r[3];y+=2)for(x=0;x<r[2];x+=2){var f=1-Math.hypot(x+r[0]-cx,y+r[1]-cy)/R;if(f<=0)continue;i=(y*r[2]+x)*4;for(n=0;n<3;n++)sum[n]+=LOG[p[i+n]]*f;tot+=f}
 if(!tot)return;var avg=sum.map(function(v){return Math.exp(v/tot)-14});
 bc=bc?bc.map(function(v,n){return v*.82+avg[n]*.18}):avg;
 var tmp=[0,0,0,0];
 for(y=0;y<r[3];y++)for(x=0;x<r[2];x++){var q=Math.hypot(x+r[0]-cx,y+r[1]-cy)/R;if(q>=1)continue;var w=(1-q*q);w*=w;i=(y*r[2]+x)*4;
   sample(src,sw,sh,x+r[0]-sx-mx*w*.7,y+r[1]-sy-my*w*.7,tmp,0);for(n=0;n<3;n++)p[i+n]=tmp[n]+(bc[n]-tmp[n])*w*.17+(Math.random()-.5)}
 g.putImageData(d,r[0],r[1])}
})();
