var GJ=(function(){
 // Tarif Efektif Bulanan PPh 21 (PP 58/2023, Lampiran A). Setiap baris: [batas atas penghasilan bruto sebulan, tarif %].
 var TER={
  A:[[5400000,0],[5650000,.25],[5950000,.5],[6300000,.75],[6750000,1],[7500000,1.25],[8550000,1.5],[9650000,1.75],[10050000,2],[10350000,2.25],[10700000,2.5],[11050000,3],[11600000,3.5],[12500000,4],[13750000,5],[15100000,6],[16950000,7],[19750000,8],[24150000,9],[26450000,10],[28000000,11],[30050000,12],[32400000,13],[35400000,14],[39100000,15],[43850000,16],[47800000,17],[51400000,18],[56300000,19],[62200000,20],[68600000,21],[77500000,22],[89000000,23],[103000000,24],[125000000,25],[157000000,26],[206000000,27],[337000000,28],[454000000,29],[550000000,30],[695000000,31],[910000000,32],[1400000000,33],[Infinity,34]],
  B:[[6200000,0],[6500000,.25],[6850000,.5],[7300000,.75],[9200000,1],[10750000,1.5],[11250000,2],[11600000,2.5],[12600000,3],[13600000,4],[14950000,5],[16400000,6],[18450000,7],[21850000,8],[26000000,9],[27700000,10],[29350000,11],[31450000,12],[33950000,13],[37100000,14],[41100000,15],[45800000,16],[49500000,17],[53800000,18],[58500000,19],[64000000,20],[71000000,21],[80000000,22],[93000000,23],[109000000,24],[129000000,25],[163000000,26],[211000000,27],[374000000,28],[459000000,29],[555000000,30],[704000000,31],[957000000,32],[1405000000,33],[Infinity,34]],
  C:[[6600000,0],[6950000,.25],[7350000,.5],[7800000,.75],[8850000,1],[9800000,1.25],[10950000,1.5],[11200000,1.75],[12050000,2],[12950000,3],[14150000,4],[15550000,5],[17050000,6],[19500000,7],[22700000,8],[26600000,9],[28100000,10],[30100000,11],[32600000,12],[35400000,13],[38900000,14],[43000000,15],[47400000,16],[51200000,17],[55800000,18],[60400000,19],[66700000,20],[74500000,21],[83200000,22],[95600000,23],[110000000,24],[134000000,25],[169000000,26],[221000000,27],[390000000,28],[463000000,29],[561000000,30],[709000000,31],[965000000,32],[1419000000,33],[Infinity,34]]};
 var PTKP={TK0:54000000,TK1:58500000,TK2:63000000,TK3:67500000,K0:58500000,K1:63000000,K2:67500000,K3:72000000};
 var KAT={TK0:"A",TK1:"A",K0:"A",TK2:"B",TK3:"B",K1:"B",K2:"B",K3:"C"};
 var JP_MAX=10547400,KES_MAX=12000000;
 function terRate(kat,bruto){var t=TER[kat];for(var i=0;i<t.length;i++)if(bruto<=t[i][0])return t[i][1];return 34}
 // Tarif progresif Pasal 17 ayat (1) huruf a UU PPh (UU HPP).
 function pasal17(pkp){pkp=Math.floor(Math.max(0,pkp)/1000)*1000;
  var L=[[60e6,.05],[250e6,.15],[500e6,.25],[5e9,.30],[Infinity,.35]],prev=0,tax=0;
  for(var i=0;i<L.length;i++){if(pkp>prev)tax+=(Math.min(pkp,L[i][0])-prev)*L[i][1];prev=L[i][0]}
  return Math.round(tax)}
 function hitung(o){
  var n=function(x){return Math.max(0,Number(x)||0)};
  var pokok=n(o.pokok),tunj=n(o.tunj),tt=n(o.tt),lain=n(o.lain);
  var jpMax=n(o.jpMax)||JP_MAX,jkkPct=o.jkk==null?.24:n(o.jkk);
  var status=PTKP[o.status]?o.status:"TK0",kat=KAT[status];
  var dasar=pokok+tunj; // dasar upah BPJS: gaji pokok + tunjangan tetap
  var jht=o.jht===false?0:Math.round(dasar*.02);
  var jp=o.jp===false?0:Math.round(Math.min(dasar,jpMax)*.01);
  var kes=o.kes===false?0:Math.round(Math.min(dasar,KES_MAX)*.01);
  var perJkk=Math.round(dasar*jkkPct/100),perJkm=Math.round(dasar*.003),perKes=o.kes===false?0:Math.round(Math.min(dasar,KES_MAX)*.04);
  var perJht=o.jht===false?0:Math.round(dasar*.037),perJp=o.jp===false?0:Math.round(Math.min(dasar,jpMax)*.02);
  var premi=o.premi!==false?perJkk+perJkm+perKes:0; // premi yang dibayar pemberi kerja dihitung sebagai penghasilan
  var bruto=pokok+tunj+tt+premi;
  var rate=terRate(kat,bruto),terBulan=Math.round(bruto*rate/100),pph=terBulan,detail=null;
  if(o.bulan==="des"){
   var tahun=bruto*12,bj=Math.min(tahun*.05,6000000),pensiun=(jht+jp)*12;
   var neto=tahun-bj-pensiun,pkp=Math.max(0,neto-PTKP[status]),pajakTahun=pasal17(pkp);
   pph=pajakTahun-terBulan*11;
   detail={tahun:tahun,bj:bj,pensiun:pensiun,neto:neto,ptkp:PTKP[status],pkp:Math.floor(pkp/1000)*1000,pajakTahun:pajakTahun,terBulan:terBulan}}
  if(o.npwp===false)pph=Math.round(pph*1.2);
  if(o.dtp)pph=0;
  var potBpjs=jht+jp+kes,thp=pokok+tunj+tt-potBpjs-pph-lain;
  return {status:status,kat:kat,dasar:dasar,jht:jht,jp:jp,kes:kes,potBpjs:potBpjs,premi:premi,bruto:bruto,rate:rate,pph:pph,lain:lain,thp:thp,detail:detail,
   perusahaan:{jht:perJht,jp:perJp,jkk:perJkk,jkm:perJkm,kes:perKes,total:perJht+perJp+perJkk+perJkm+perKes}}}
 return {hitung:hitung,terRate:terRate,pasal17:pasal17,PTKP:PTKP,KAT:KAT,JP_MAX:JP_MAX}})();
if(typeof module!=="undefined")module.exports=GJ;
if(typeof document!=="undefined"&&document.getElementById("gjbtn")){
 var $=function(i){return document.getElementById(i)},num=function(i){return Math.max(0,parseFloat(String($(i).value).replace(/\./g,"").replace(",","."))||0)};
 var rp=function(x){return (x<0?"-":"")+"Rp"+Math.abs(Math.round(x)).toLocaleString("id-ID")};
 var pct=function(x){return String(x).replace(".",",")+"%"};
 ["gjpokok","gjtunj","gjtt","gjlain","gjjpmax"].forEach(function(i){var el=$(i);el.addEventListener("input",function(){var d=el.value.replace(/\D/g,"");el.value=d?Number(d).toLocaleString("id-ID"):""})});
 $("gjjpmax").value=GJ.JP_MAX.toLocaleString("id-ID");
 $("gjbtn").onclick=function(){var o=$("gjout");o.innerHTML="";
  var jkk=parseFloat(String($("gjjkk").value).replace(",","."));
  var r=GJ.hitung({pokok:num("gjpokok"),tunj:num("gjtunj"),tt:num("gjtt"),lain:num("gjlain"),status:$("gjstatus").value,bulan:$("gjbulan").value,
   jpMax:num("gjjpmax"),jkk:isNaN(jkk)?.24:jkk,premi:$("gjpremi").checked,jht:$("gjjht").checked,jp:$("gjjp").checked,kes:$("gjkes").checked,npwp:$("gjnpwp").checked,dtp:$("gjdtp").checked});
  var add=function(a,b,cls){var d=document.createElement("div");d.className="row"+(cls?" "+cls:"");d.innerHTML="<span></span><b></b>";d.firstChild.textContent=a;d.lastChild.textContent=b;o.appendChild(d)};
  var head=function(t){var h=document.createElement("p");h.className="rh";h.textContent=t;o.appendChild(h)};
  if(r.dasar+num("gjtt")<=0){add("Hasil","Isi gaji pokok terlebih dahulu.");return}
  var big=document.createElement("div");big.className="big";big.innerHTML="<small></small><strong></strong>";big.firstChild.textContent=$("gjbulan").value==="des"?"Gaji bersih (take home pay) bulan Desember":"Gaji bersih (take home pay) per bulan";big.lastChild.textContent=rp(r.thp);o.appendChild(big);
  head("Penerimaan");
  add("Gaji pokok",rp(num("gjpokok")));if(num("gjtunj"))add("Tunjangan tetap",rp(num("gjtunj")));if(num("gjtt"))add("Tunjangan tidak tetap",rp(num("gjtt")));
  head("Potongan");
  if($("gjjht").checked)add("BPJS JHT (2%)","-"+rp(r.jht));
  if($("gjjp").checked)add("BPJS JP (1%, maks. dasar "+rp(num("gjjpmax")||GJ.JP_MAX)+")","-"+rp(r.jp));
  if($("gjkes").checked)add("BPJS Kesehatan (1%, maks. dasar Rp12.000.000)","-"+rp(r.kes));
  add("PPh 21"+($("gjdtp").checked?" (ditanggung pemerintah)":""),r.pph<0?"+"+rp(-r.pph)+" (lebih potong)":"-"+rp(r.pph));
  if(r.lain)add("Potongan lain","-"+rp(r.lain));
  head("Cara PPh 21 dihitung");
  add("Status PTKP / kategori TER",$("gjstatus").options[$("gjstatus").selectedIndex].text.split(" (")[0]+" / TER "+r.kat);
  add("Penghasilan bruto sebulan (dasar pajak)",rp(r.bruto));
  if($("gjbulan").value==="des"&&r.detail){var d=r.detail;
   add("Penghasilan bruto setahun (12 bulan)",rp(d.tahun));add("Biaya jabatan (5%, maks. Rp6.000.000)","-"+rp(d.bj));add("Iuran JHT + JP setahun","-"+rp(d.pensiun));add("PTKP","-"+rp(d.ptkp));
   add("Penghasilan kena pajak (PKP)",rp(d.pkp));add("PPh 21 setahun (tarif Pasal 17)",rp(d.pajakTahun));add("Sudah dipotong Jan-Nov (11 × "+rp(d.terBulan)+")","-"+rp(d.terBulan*11));add("PPh 21 Desember",rp(r.pph))}
  else add("Tarif TER bulanan",pct(r.rate)+" × "+rp(r.bruto));
  if(r.premi)add("Premi dibayar perusahaan yang ikut dihitung",rp(r.premi));
  head("Beban perusahaan (info)");
  add("BPJS Ketenagakerjaan + Kesehatan porsi perusahaan",rp(r.perusahaan.total));
  var note=document.createElement("p");note.className="mut";note.textContent="Estimasi. Slip gaji perusahaan bisa berbeda karena kebijakan perusahaan, tunjangan, dan pembulatan.";o.appendChild(note)};
}
