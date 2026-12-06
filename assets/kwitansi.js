if(typeof document!=="undefined"&&document.getElementById("kwprint")){
 var $=function(i){return document.getElementById(i)};
 var isoLocal=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
 var fmTgl=function(s){if(!s)return "";return new Date(s+"T00:00:00Z").toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})};
 var digits=function(s){return String(s||"").replace(/\D/g,"")};
 var matManual=false,MATERAI_BATAS=5000000;
 var el=function(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 var terbilang=function(d){if(!d||typeof TB==="undefined")return "";var t=TB.say(d,{rupiah:true,cap:true});return t||""};
 function render(){
  var d=digits($("kwnom").value),n=d?Number(d):0,p=$("kwpaper");p.innerHTML="";
  var no=$("kwno").value.trim(),dari=$("kwdari").value.trim(),untuk=$("kwuntuk").value.trim(),kota=$("kwkota").value.trim(),nama=$("kwnama").value.trim(),jab=$("kwjab").value.trim();
  var top=el("div","kw-top");top.appendChild(el("div","kw-title","KWITANSI"));top.appendChild(el("div","kw-no",no?"No. "+no:"No. ........"));p.appendChild(top);
  var line=function(label,val,cls){var r=el("div","kw-line"+(cls?" "+cls:""));r.appendChild(el("span","kw-l",label));r.appendChild(el("span","kw-v",val||" "));p.appendChild(r)};
  line("Sudah terima dari",dari);
  line("Uang sejumlah",terbilang(d),"kw-say");
  line("Untuk pembayaran",untuk);
  var bot=el("div","kw-bot");
  bot.appendChild(el("div","kw-amt",n?"Rp"+n.toLocaleString("id-ID")+",-":"Rp........"));
  var sg=el("div","kw-sign");
  sg.appendChild(el("div","kw-date",(kota?kota+", ":"")+fmTgl($("kwtgl").value)));
  sg.appendChild(el("div","kw-ttd",$("kwmat").checked?"Meterai Rp10.000":""));
  sg.appendChild(el("div","kw-nm",nama||"(...................)"));
  if(jab)sg.appendChild(el("div","kw-jab",jab));
  bot.appendChild(sg);p.appendChild(bot);
  if(!matManual)$("kwmat").checked=n>MATERAI_BATAS;
  var h=$("kwhint");h.textContent=n>MATERAI_BATAS?"Nominal di atas Rp5.000.000: kwitansi perlu meterai Rp10.000. Tempel meterai di kotak tanda tangan, lalu tanda tangan di atasnya.":"";
  $("kwpaper").querySelector(".kw-ttd").classList.toggle("on",$("kwmat").checked)}
 $("kwtgl").value=isoLocal(new Date());
 var fmt=$("kwnom");fmt.addEventListener("input",function(){var d=digits(fmt.value);fmt.value=d?Number(d).toLocaleString("id-ID"):"";render()});
 ["kwno","kwtgl","kwkota","kwdari","kwuntuk","kwnama","kwjab"].forEach(function(i){$(i).addEventListener("input",render)});
 $("kwmat").addEventListener("change",function(){matManual=true;render()});
 $("kwprint").onclick=function(){render();window.print()};
 $("kwreset").onclick=function(){["kwno","kwdari","kwnom","kwuntuk","kwjab"].forEach(function(i){$(i).value=""});matManual=false;$("kwmat").checked=false;render()};
 render();
}
