var WT=(function(){
 var HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],PAS=["Legi","Pahing","Pon","Wage","Kliwon"];
 var NH={Minggu:5,Senin:4,Selasa:3,Rabu:7,Kamis:8,Jumat:6,Sabtu:9},NP={Legi:5,Pahing:9,Pon:7,Wage:4,Kliwon:8};
 var JODOH=["Pesthi","Pegat","Ratu","Jodoh","Topo","Tinari","Padu","Sujanan"];
 var ARTI={
  Pegat:"Rawan perpisahan. Dalam primbon, hasil ini dibaca sebagai peringatan agar pasangan lebih sabar dan terbuka menghadapi ujian rumah tangga.",
  Ratu:"Dihormati dan disegani lingkungan. Pasangan ini dianggap berwibawa dan mudah mendapat bantuan dari orang sekitar.",
  Jodoh:"Cocok dan serasi. Pasangan dianggap saling melengkapi sehingga rumah tangga cenderung langgeng.",
  Topo:"Awal rumah tangga biasanya penuh perjuangan, tetapi setelah melewatinya hidup dianggap menjadi mapan dan bahagia.",
  Tinari:"Hidup bahagia dan rezeki dianggap lancar. Pasangan ini sering dibaca sebagai pasangan yang membawa kebaikan satu sama lain.",
  Padu:"Sering berselisih paham, tetapi dianggap mudah rukun kembali. Kuncinya ada pada komunikasi dan saling mengalah.",
  Sujanan:"Dibaca rawan godaan pihak ketiga. Pasangan dianggap perlu menjaga kepercayaan dan kejujuran.",
  Pesthi:"Damai, tenteram, dan rukun. Dalam primbon ini adalah hasil yang paling baik untuk ketenangan rumah tangga."};
 var utc=function(s){var p=s.split("-");return Date.UTC(+p[0],+p[1]-1,+p[2])};
 var iso=function(ms){var d=new Date(ms);return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0")};
 // Hari dan pasaran untuk tanggal "YYYY-MM-DD". Jika sesudahMaghrib, hari Jawa sudah berganti ke hari berikutnya.
 function weton(s,sesudahMaghrib){var ms=utc(s)+(sesudahMaghrib?864e5:0),days=Math.round(ms/864e5);
  var h=HARI[new Date(ms).getUTCDay()],p=PAS[(((days+3)%5)+5)%5],nh=NH[h],np=NP[p];
  return {hari:h,pasaran:p,nama:h+" "+p,neptuHari:nh,neptuPasaran:np,neptu:nh+np,tanggalJawa:iso(ms)}}
 function jodoh(a,b){var sum=a.neptu+b.neptu,nama=JODOH[sum%8];return {jumlah:sum,sisa:sum%8,hasil:nama,arti:ARTI[nama]}}
 // Tanggal-tanggal berikutnya yang jatuh pada weton yang sama (selapan = 35 hari), mulai dari tanggal dari.
 function berikut(w,dari,n){var out=[],d=utc(dari);
  for(var i=0;i<35&&out.length<n;i++){var t=weton(iso(d+i*864e5),false);if(t.nama===w.nama){var first=d+i*864e5;for(var k=0;k<n;k++)out.push(iso(first+k*35*864e5));break}}
  return out}
 return {weton:weton,jodoh:jodoh,berikut:berikut,HARI:HARI,PAS:PAS}})();
if(typeof module!=="undefined")module.exports=WT;
if(typeof document!=="undefined"&&document.getElementById("wtbtn")){
 var $=function(i){return document.getElementById(i)};
 var isoLocal=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
 var fm=function(s){return new Date(s+"T00:00:00Z").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})};
 $("wtmode").onchange=function(){$("wtpasangan").hidden=$("wtmode").value!=="jodoh"};
 $("wtbtn").onclick=function(){var o=$("wtout");o.innerHTML="";
  var add=function(a,b){var d=document.createElement("div");d.className="row";d.innerHTML="<span></span><b></b>";d.firstChild.textContent=a;d.lastChild.textContent=b;o.appendChild(d)};
  var head=function(t){var h=document.createElement("p");h.className="rh";h.textContent=t;o.appendChild(h)};
  var a=$("wttgl").value;if(!a){add("Hasil","Isi tanggal lahir terlebih dahulu.");return}
  var wa=WT.weton(a,$("wtmaghrib").checked),jodoh=$("wtmode").value==="jodoh";
  var big=document.createElement("div");big.className="big";big.innerHTML="<small></small><strong></strong>";
  if(jodoh){var b=$("wttgl2").value;if(!b){add("Hasil","Isi tanggal lahir pasangan juga.");return}
   var wb=WT.weton(b,$("wtmaghrib2").checked),j=WT.jodoh(wa,wb);
   big.firstChild.textContent="Weton jodoh: "+wa.nama+" + "+wb.nama;big.lastChild.textContent=j.hasil;o.appendChild(big);
   add("Weton kamu",wa.nama+" (neptu "+wa.neptu+")");add("Weton pasangan",wb.nama+" (neptu "+wb.neptu+")");
   add("Jumlah neptu",wa.neptu+" + "+wb.neptu+" = "+j.jumlah);add("Sisa bagi 8",j.sisa+" ("+j.hasil+")");
   var p=document.createElement("p");p.className="mut";p.textContent=j.arti+" Ini tradisi primbon Jawa untuk hiburan dan pengetahuan budaya, bukan ramalan pasti.";o.appendChild(p);return}
  big.firstChild.textContent="Weton kamu";big.lastChild.textContent=wa.nama;o.appendChild(big);
  head("Neptu");
  add("Neptu hari ("+wa.hari+")",String(wa.neptuHari));add("Neptu pasaran ("+wa.pasaran+")",String(wa.neptuPasaran));add("Total neptu",String(wa.neptu));
  head("Tanggal penting");
  add("Hari lahir",fm(a));
  if($("wtmaghrib").checked)add("Dihitung sebagai hari Jawa",fm(wa.tanggalJawa)+" (lahir sesudah Maghrib)");
  var today=isoLocal(new Date()),nx=WT.berikut(wa,today,3);
  add("Wetonan berikutnya (tiap 35 hari)",nx.map(fm).join("\n"));
  add("Weton hari ini",WT.weton(today,false).nama)};
 $("wttgl2").value="";
}
