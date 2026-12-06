/* Tanda Tangan Transparan: foto tanda tangan -> PNG transparan. Semua diproses di browser. */
(function(){
var $=function(i){return document.getElementById(i)};if(!$("tsin"))return;
var MAX=1800,W=0,H=0,src=null,lum=null,paper=255,dark=0,bg=null,cell=32,url=null,timer=null;
function msg(t){$("tsmsg").textContent=t||""}
function pct(h,n,p){var a=0,k=Math.ceil(n*p);for(var i=0;i<256;i++){a+=h[i];if(a>=k)return i}return 255}
function bgMap(){
 var gw=Math.ceil(W/cell),gh=Math.ceil(H/cell),g=new Float32Array(gw*gh);
 for(var cy=0;cy<gh;cy++)for(var cx=0;cx<gw;cx++){
  var hist=new Uint16Array(256),cnt=0,y1=Math.min(H,(cy+1)*cell),x1=Math.min(W,(cx+1)*cell);
  for(var y=cy*cell;y<y1;y++){var o=y*W;for(var x=cx*cell;x<x1;x++){hist[lum[o+x]]++;cnt++}}
  g[cy*gw+cx]=pct(hist,cnt,0.85)}
 var s=Array.prototype.slice.call(g).sort(function(a,b){return a-b});paper=s[s.length>>1]||255;
 return{g:g,gw:gw,gh:gh}}
function bgAt(m,x,y){
 var fx=x/cell-0.5,fy=y/cell-0.5,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,
 xa=Math.max(0,Math.min(m.gw-1,x0)),xb=Math.max(0,Math.min(m.gw-1,x0+1)),ya=Math.max(0,Math.min(m.gh-1,y0)),yb=Math.max(0,Math.min(m.gh-1,y0+1)),g=m.g,w=m.gw;
 return(g[ya*w+xa]*(1-tx)+g[ya*w+xb]*tx)*(1-ty)+(g[yb*w+xa]*(1-tx)+g[yb*w+xb]*tx)*ty}
function load(file){
 var img=new Image(),u=URL.createObjectURL(file);
 img.onerror=function(){URL.revokeObjectURL(u);msg("Foto tidak bisa dibuka. Coba format JPG atau PNG.")};
 img.onload=function(){
  URL.revokeObjectURL(u);
  var s=Math.min(1,MAX/Math.max(img.naturalWidth,img.naturalHeight));
  W=Math.max(1,Math.round(img.naturalWidth*s));H=Math.max(1,Math.round(img.naturalHeight*s));
  var c=document.createElement("canvas");c.width=W;c.height=H;
  var x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
  src=x.getImageData(0,0,W,H);
  var n=W*H,d=src.data,hist=new Uint32Array(256);lum=new Uint8ClampedArray(n);
  for(var i=0,j=0;i<n;i++,j+=4){var l=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000|0;lum[i]=l;hist[l]++}
  dark=pct(hist,n,0.01);cell=Math.max(24,Math.round(Math.max(W,H)/40));bg=bgMap();
  render()};
 img.src=u}
function render(){
 if(!src)return;
 var sens=(+$("tsth").value)/100,g=1.6-1.2*((+$("tsthick").value)/100),mode=$("tsink").value,d=src.data,
 out=new ImageData(W,H),o=out.data,span=Math.max(10,paper*sens-dark),
 minx=W,miny=H,maxx=-1,maxy=-1;
 for(var y=0;y<H;y++)for(var x=0;x<W;x++){
  var i=y*W+x,t=bgAt(bg,x,y)*sens,a=(t-lum[i])/span;
  if(a<=0)continue;if(a>1)a=1;a=Math.pow(a,g);
  var al=a*255|0;if(al<1)continue;
  var j=i*4;o[j+3]=al;
  if(mode==="hitam"){o[j]=20;o[j+1]=20;o[j+2]=20}
  else if(mode==="biru"){o[j]=12;o[j+1]=45;o[j+2]=140}
  else{o[j]=d[j];o[j+1]=d[j+1];o[j+2]=d[j+2]}
  if(al>24){if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y}}
 var dl=$("tsdl"),box=$("tsbox");
 if(maxx<0){box.hidden=true;dl.hidden=true;msg("Tanda tangan tidak terdeteksi. Geser \"Hapus bayangan kertas\" ke kanan atau pakai foto yang lebih terang.");return}
 var full=document.createElement("canvas");full.width=W;full.height=H;full.getContext("2d").putImageData(out,0,0);
 var sx=0,sy=0,sw=W,sh=H;
 if($("tstrim").checked){var pad=Math.round(Math.max(maxx-minx,maxy-miny)*0.05)+4;
  sx=Math.max(0,minx-pad);sy=Math.max(0,miny-pad);sw=Math.min(W,maxx+pad+1)-sx;sh=Math.min(H,maxy+pad+1)-sy}
 var mw=+$("tsw").value,fw=sw,fh=sh;if(mw&&fw>mw){fh=Math.round(fh*mw/fw);fw=mw}
 var fin=$("tscv");fin.width=fw;fin.height=fh;var fx=fin.getContext("2d");fx.clearRect(0,0,fw,fh);fx.imageSmoothingQuality="high";fx.drawImage(full,sx,sy,sw,sh,0,0,fw,fh);
 box.hidden=false;
 fin.toBlob(function(b){if(!b)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);dl.href=url;dl.download="tanda-tangan.png";dl.hidden=false;
  msg("Siap. Ukuran "+fw+" x "+fh+" px, "+Math.max(1,Math.round(b.size/1024))+" KB.")},"image/png")}
function later(){clearTimeout(timer);timer=setTimeout(render,80)}
$("tsin").addEventListener("change",function(){var f=this.files&&this.files[0];if(!f)return;msg("Memproses...");$("tsbox").hidden=true;$("tsdl").hidden=true;load(f)});
["tsth","tsthick"].forEach(function(i){$(i).addEventListener("input",later)});
["tsink","tsw","tstrim"].forEach(function(i){$(i).addEventListener("change",render)});
})();
