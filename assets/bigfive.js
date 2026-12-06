var BF=(function(){
 // Mini-IPIP (Donnellan dkk., 2006). Butir: [teks, sifat, dibalik]. Sifat: E, A, C, N, I.
 var Q=[
  ["Saya adalah pusat keramaian di acara kumpul.","E",0],
  ["Saya ikut merasakan perasaan orang lain.","A",0],
  ["Saya segera menyelesaikan tugas rumah atau pekerjaan kecil.","C",0],
  ["Suasana hati saya sering berubah-ubah.","N",0],
  ["Saya punya imajinasi yang hidup.","I",0],
  ["Saya tidak banyak bicara.","E",1],
  ["Saya tidak tertarik pada masalah orang lain.","A",1],
  ["Saya sering lupa mengembalikan barang ke tempatnya.","C",1],
  ["Saya merasa santai hampir sepanjang waktu.","N",1],
  ["Saya tidak tertarik pada ide-ide abstrak.","I",1],
  ["Saya mengobrol dengan banyak orang berbeda di acara kumpul.","E",0],
  ["Saya bisa merasakan emosi orang lain.","A",0],
  ["Saya suka keteraturan.","C",0],
  ["Saya mudah merasa kesal.","N",0],
  ["Saya sulit memahami ide-ide abstrak.","I",1],
  ["Saya lebih suka berada di belakang layar.","E",1],
  ["Saya tidak benar-benar peduli pada orang lain.","A",1],
  ["Saya sering membuat keadaan jadi berantakan.","C",1],
  ["Saya jarang merasa sedih atau murung.","N",1],
  ["Saya tidak punya imajinasi yang baik.","I",1]];
 var T={E:"Ekstroversi",A:"Keramahan",C:"Kehati-hatian",N:"Neurotisisme",I:"Keterbukaan (imajinasi)"};
 var D={
  E:["Cenderung lebih tenang dan nyaman dengan lingkungan kecil atau waktu sendiri.","Seimbang: bisa bersosialisasi, tetapi juga butuh waktu menyendiri.","Cenderung energik, mudah bergaul, dan menikmati keramaian."],
  A:["Cenderung lugas dan kritis, dan lebih mengutamakan pendapat sendiri.","Seimbang antara peduli pada orang lain dan menjaga kepentingan sendiri.","Cenderung empatik, kooperatif, dan peduli pada perasaan orang lain."],
  C:["Cenderung santai dan fleksibel, dan kurang suka jadwal yang kaku.","Seimbang antara terencana dan spontan.","Cenderung rapi, terencana, dan disiplin menyelesaikan tugas."],
  N:["Cenderung stabil secara emosi dan tenang menghadapi tekanan.","Seimbang: kadang terpengaruh tekanan, kadang tetap tenang.","Cenderung lebih peka terhadap stres dan perubahan suasana hati."],
  I:["Cenderung praktis dan lebih nyaman dengan hal-hal konkret.","Seimbang antara berpikir praktis dan menyukai ide baru.","Cenderung imajinatif dan senang dengan ide atau konsep abstrak."]};
 function score(ans){var s={E:0,A:0,C:0,N:0,I:0};for(var i=0;i<Q.length;i++){var v=ans[i];if(!(v>=1&&v<=5))return null;s[Q[i][1]]+=Q[i][2]?6-v:v}
  var r={};for(var k in s)r[k]={sum:s[k],pct:Math.round((s[k]-4)/16*100)};return r}
 function level(p){return p<34?0:p<67?1:2}
 return {Q:Q,T:T,D:D,score:score,level:level}})();
if(typeof module!=="undefined")module.exports=BF;
if(typeof document!=="undefined"&&document.getElementById("bq")){
 var $=function(i){return document.getElementById(i)},ans=[],L=["Sangat tidak setuju","Tidak setuju","Netral","Setuju","Sangat setuju"];
 function prog(){var c=ans.filter(Boolean).length;$("bprog").textContent=c+" dari "+BF.Q.length+" terjawab"}
 BF.Q.forEach(function(q,i){
  var f=document.createElement("fieldset");f.style.cssText="border:0;padding:0;margin:0 0 18px";
  var lg=document.createElement("legend");lg.style.cssText="font-weight:600;margin-bottom:8px;padding:0";lg.textContent=(i+1)+". "+q[0];f.appendChild(lg);
  var w=document.createElement("div");w.style.cssText="display:flex;gap:6px;flex-wrap:wrap";
  L.forEach(function(t,j){var lb=document.createElement("label");lb.style.cssText="flex:1 1 calc(20% - 6px);min-width:56px;text-align:center;font-size:.78rem;border:1px solid var(--line);border-radius:10px;padding:8px 4px;cursor:pointer;background:var(--bg)";
   var r=document.createElement("input");r.type="radio";r.name="q"+i;r.value=j+1;r.style.cssText="display:block;margin:0 auto 4px";
   r.onchange=function(){ans[i]=j+1;w.querySelectorAll("label").forEach(function(x){x.style.borderColor="var(--line)"});lb.style.borderColor="var(--a)";prog()};
   lb.appendChild(r);lb.appendChild(document.createTextNode(t));w.appendChild(lb)});
  f.appendChild(w);$("bq").appendChild(f)});
 prog();
 $("bgo").onclick=function(){var s=BF.score(ans);if(!s){$("bmsg").textContent="Masih ada pertanyaan yang belum dijawab.";$("bres").innerHTML="";return}
  $("bmsg").textContent="";var o=$("bres");o.innerHTML="";
  ["E","A","C","N","I"].forEach(function(k){var d=document.createElement("div");d.style.cssText="margin:0 0 16px";
   var h=document.createElement("div");h.className="row";h.innerHTML="<span></span><b></b>";h.firstChild.textContent=BF.T[k];h.lastChild.textContent=s[k].pct+" dari 100";d.appendChild(h);
   var tr=document.createElement("div");tr.style.cssText="height:10px;border-radius:6px;background:var(--line);overflow:hidden";
   var br=document.createElement("div");br.style.cssText="height:100%;width:"+s[k].pct+"%;background:linear-gradient(90deg,var(--a),var(--b))";tr.appendChild(br);d.appendChild(tr);
   var p=document.createElement("p");p.className="sub";p.textContent=BF.D[k][BF.level(s[k].pct)];d.appendChild(p);o.appendChild(d)});
  var n=document.createElement("p");n.className="sub";n.textContent="Skor 0 sampai 100 menunjukkan posisi jawaban Anda pada rentang skala, bukan peringkat dibanding orang lain. Ini alat refleksi diri, bukan diagnosis.";o.appendChild(n);o.scrollIntoView({behavior:"smooth"})};
 $("brst").onclick=function(){ans=[];document.querySelectorAll("#bq input").forEach(function(r){r.checked=false});document.querySelectorAll("#bq label").forEach(function(x){x.style.borderColor="var(--line)"});$("bres").innerHTML="";$("bmsg").textContent="";prog()};
}
