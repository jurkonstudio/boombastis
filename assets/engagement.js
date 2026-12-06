var ER=(function(){
 function inter(o){return (o.likes||0)+(o.comments||0)+(o.shares||0)+(o.saves||0)}
 function byFollowers(o){var p=o.posts>0?o.posts:1;if(!(o.followers>0))return null;return inter(o)/p/o.followers*100}
 function byViews(o){var p=o.posts>0?o.posts:1;if(!(o.views>0))return null;return inter(o)/o.views*100}
 function label(r){if(r<1)return "Rendah";if(r<3.5)return "Rata-rata";if(r<6)return "Baik";return "Sangat tinggi"}
 function need(followers,target){return followers*target/100}
 return {inter:inter,byFollowers:byFollowers,byViews:byViews,label:label,need:need}})();
if(typeof module!=="undefined")module.exports=ER;
if(typeof document!=="undefined"&&document.getElementById("eflw")){
 var $=function(i){return document.getElementById(i)},n=function(i){return parseFloat($(i).value.replace(/\./g,"").replace(",","."))||0};
 var pct=function(x){return x.toFixed(2).replace(".",",")+"%"},num=function(x){return Math.round(x).toLocaleString("id-ID")};
 var bad=function(t){$("emsg").textContent=t;$("eres").innerHTML=""};
 $("ecalc").onclick=function(){
  var o={followers:n("eflw"),likes:n("elik"),comments:n("ecom"),shares:n("esha"),saves:n("esav"),views:n("evw"),posts:n("epst")||1},t=n("etgt");
  if(o.followers<=0&&o.views<=0)return bad("Isi jumlah followers atau views.");
  if(ER.inter(o)<=0&&t<=0)return bad("Isi minimal satu angka interaksi (like, komentar, share, atau save).");
  $("emsg").textContent="";var r=$("eres");r.innerHTML="";
  var add=function(a,b){var d=document.createElement("div");d.className="row";d.innerHTML="<span></span><b></b>";d.firstChild.textContent=a;d.lastChild.textContent=b;r.appendChild(d)};
  var ti=ER.inter(o);
  if(ti>0){add("Total interaksi",num(ti));if(o.posts>1)add("Rata-rata interaksi per post",num(ti/o.posts))}
  var f=ER.byFollowers(o);if(f!==null&&ti>0){add("Engagement rate (per followers)",pct(f));add("Kategori (acuan kasar)",ER.label(f))}
  var v=ER.byViews(o);if(v!==null&&ti>0)add("Engagement rate (per views)",pct(v));
  if(t>0&&o.followers>0)add("Target "+pct(t)+" butuh",num(ER.need(o.followers,t))+" interaksi per post");
 };
}
