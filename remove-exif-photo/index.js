<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cek Lokasi Tersembunyi di Foto & Hapus EXIF Online Gratis | Boombastis</title>
<meta name="description" content="Cek apakah foto kamu menyimpan lokasi GPS, jam, dan tipe HP. Hapus EXIF & metadata foto 100% di browser, tanpa upload. Aman sebelum upload ke Instagram / WA.">
<style>
body{font-family:Arial,Helvetica,sans-serif;max-width:720px;margin:20px auto;padding:0 14px;line-height:1.5;background:#fff;color:#000}
a{color:#0000EE}
h1{font-size:24px}
.small{color:#555;font-size:13px}
.drop{border:2px dashed #000;padding:22px;text-align:center;margin-top:16px;cursor:pointer}
input[type=file]{display:none}
button{width:100%;padding:12px;background:#0000EE;color:#fff;border:none;font-size:16px;cursor:pointer;margin-top:12px}
.box{border:1px solid #000;padding:14px;margin-top:16px;display:none}
.row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dotted #ccc;font-size:14px}
.bahaya{background:#ffe0e0;padding:10px;border:1px solid red}
.aman{background:#e0ffe0;padding:10px;border:1px solid green}
img{max-width:100%;margin-top:10px;border:1px solid #ccc}
footer{margin-top:30px;font-size:12px;color:#666;border-top:1px solid #ccc;padding-top:10px}
</style>
</head>
<body>
<a href="/">← Boombastis</a>
<h1>Cek Lokasi Tersembunyi di Foto Kamu</h1>
<p class="small">Foto dari HP biasanya nyimpen lokasi GPS, jam, & tipe HP kamu. Cek di sini sebelum upload ke Instagram / WA / jualan online. File tidak di-upload, semua diproses di HP kamu.</p>

<div class="drop" onclick="document.getElementById('file').click()">
<b>Klik di sini / Drop foto kamu</b><br><span class="small">JPG, PNG, HEIC - maks 20MB</span>
<input type="file" id="file" accept="image/*">
</div>

<div class="box" id="hasil">
<div id="statusBox"></div>
<img id="preview">
<div style="margin-top:12px">
<div class="row"><span>Nama File</span><b id="rNama"></b></div>
<div class="row"><span>Ukuran File</span><b id="rUkuran"></b></div>
<div class="row"><span>Dimensi</span><b id="rDimensi"></b></div>
<div class="row"><span>Terakhir Diubah</span><b id="rTanggal"></b></div>
<div class="row"><span>Kemungkinan Ada GPS / EXIF</span><b id="rGps"></b></div>
</div>
<p class="small" id="rPenjelasan"></p>
<button id="btnBersih" onclick="bersihkan()">Hapus Lokasi & Metadata → Download Foto Bersih</button>
<p class="small" style="text-align:center">Foto bersih = foto yang sama, tapi lokasi & data HP-nya sudah dibuang.</p>
</div>

<div style="background:#ffffcc;border:1px solid #999;padding:10px;margin-top:16px;font-size:13px">
<b>Kenapa ini bahaya?</b><br>
1. Kamu foto barang jualan di rumah, upload ke marketplace. Orang bisa lacak lokasi rumahmu dari foto itu.<br>
2. Kamu foto anak di sekolah, upload ke IG. Lokasi sekolahnya kebaca.<br>
3. Kamu foto KTP / dokumen, metadata-nya bisa dipakai orang jahat.<br><br>
Cara aman: selalu bersihkan foto sebelum upload, atau matikan "Lokasi" di setting Kamera HP.
</div>

<h2>Cara pakai</h2>
<p>1. Pilih foto dari galeri kamu.<br>
2. Lihat hasilnya, kalau merah = ada lokasi tersembunyi.<br>
3. Klik "Hapus Lokasi", download foto bersihnya, baru upload foto bersih itu ke sosmed.</p>

<footer><a href="/">Boombastis</a> - Free online tools that stay private. | <a href="/privacy">Privacy</a></footer>

<script>
let fileAsli = null;
let imgObj = null;
document.getElementById('file').addEventListener('change', function(e){
  let f = e.target.files[0]; if(!f) return; fileAsli=f;
  let url = URL.createObjectURL(f);
  let img = new Image();
  img.onload = function(){
    imgObj = img;
    document.getElementById('hasil').style.display='block';
    document.getElementById('preview').src = url;
    document.getElementById('rNama').textContent = f.name;
    document.getElementById('rUkuran').textContent = (f.size/1024).toFixed(1) + " KB";
    document.getElementById('rDimensi').textContent = img.naturalWidth + " x " + img.naturalHeight + " px";
    document.getElementById('rTanggal').textContent = new Date(f.lastModified).toLocaleString('id-ID');
    // Cek kasar EXIF: baca 200KB pertama cari kata GPS / Exif
    let reader = new FileReader();
    reader.onload = function(){
      let txt = "";
      try{ txt = new TextDecoder().decode(reader.result); }catch(e){}
      let adaExif = txt.includes("Exif") || txt.includes("GPS") || txt.includes("Canon") || txt.includes("NIKON") || txt.includes("Xiaomi") || txt.includes("iPhone") || txt.includes("Samsung");
      let status = document.getElementById('statusBox');
      if(adaExif){
        status.className='bahaya';
        status.innerHTML="<b>⚠️ BAHAYA: Foto ini kemungkinan menyimpan data tersembunyi!</b><br>Terlihat ada jejak EXIF / GPS / merk HP di file-nya. Jangan langsung upload foto ini.";
        document.getElementById('rGps').textContent = "KEMUNGKINAN ADA";
        document.getElementById('rGps').style.color="red";
        document.getElementById('rPenjelasan').textContent = "Ini sering terjadi kalau kamu foto pakai HP dengan lokasi aktif. Foto ini masih bawa info lokasi & HP kamu.";
      } else {
        status.className='aman';
        status.innerHTML="<b>✅ AMAN: Tidak terdeteksi metadata berbahaya.</b><br>Foto ini terlihat sudah bersih, tapi tetap aman kalau kamu bersihkan lagi sebelum upload.";
        document.getElementById('rGps').textContent = "TIDAK TERDETEKSI";
        document.getElementById('rGps').style.color="green";
        document.getElementById('rPenjelasan').textContent = "Foto ini kemungkinan sudah pernah di-screenshot atau di-download dari WA / IG, jadi metadata-nya sudah hilang.";
      }
    };
    reader.readAsArrayBuffer(f.slice(0, 200000));
  };
  img.src = url;
});
function bersihkan(){
  if(!imgObj) return;
  let canvas = document.createElement('canvas');
  canvas.width = imgObj.naturalWidth; canvas.height = imgObj.naturalHeight;
  let ctx = canvas.getContext('2d');
  ctx.drawImage(imgObj, 0, 0);
  canvas.toBlob(function(blob){
    let a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = "foto-bersih-boombastis.jpg";
    a.click();
    alert("Berhasil! Foto bersih sudah ter-download. Itu yang aman buat di-upload.");
  }, 'image/jpeg', 0.92);
}
</script>
</body>
</html>
