/* Terjemahan antarmuka Temp Mail. Tambah bahasa baru: salin blok "en", terjemahkan, lalu daftarkan di LANGS. */
(function () {
"use strict";
var LANGS = [["en", "English"], ["id", "Bahasa Indonesia"], ["es", "Español"], ["pt", "Português"], ["hi", "हिन्दी"]];
var KEY = "tm_lang_v1";

var D = {};
D.en = {
  btn_more: "More", menu_aria: "Menu", rand: "Random secure name", use_secure: "Use a secure address", use_anyway: "Use anyway",
  sec_weak: "Easy to guess", sec_fair: "Fairly secure", sec_strong: "Secure address",
  weak_msg: "This name is short and easy to guess. Anyone who guesses it can read your codes.",
  weak_warn: "Too easy to guess: anyone could read the codes sent here. Press Random for a secure name, or Use anyway to continue.",
  nav_guides: "Guides", nav_about: "About", nav_privacy: "Privacy", foot_privacy: "Privacy Policy", foot_contact: "Contact",
  foot_warn: "Do not use for banking / sensitive accounts.",
  lang_aria: "Language",
  addr_label: "Your temporary address", addr_gen: "Generating…", copy: "Copy", btn_new: "New", btn_change: "Change", btn_refresh: "Refresh", btn_clear: "Clear",
  btn_qr: "QR code", btn_install: "Install app", alerts_on: "Alerts: on", alerts_off: "Alerts: off", alerts_title: "Sound and vibration when a new email arrives",
  messages: "messages", ttl: "Auto-deletes after {n}h", stat_none: "Not checked yet",
  search_ph: "Search sender or subject", search_aria: "Search inbox",
  c_all: "All", c_otp: "Codes", c_verify: "Verify", c_promo: "Promo", c_other: "Other",
  cat_otp: "Code", cat_verify: "Verify", cat_promo: "Promo", cat_other: "Other",
  empty_t: "Select an email to read it", empty_p: "The inbox refreshes every 10 seconds. Codes and verification links are picked out for you.", empty_warn: "Do not use for banking or sensitive accounts.",
  back: "← Back", del: "Delete", otp_label: "Verification code", copy_code: "Copy code", copy_link: "Copy link", tab_msg: "Message", tab_text: "Plain text", retry: "Try again",
  img_note: "Remote images are blocked so the sender cannot tell you opened this email.", show_img: "Show images", frame_title: "Email content",
  cut_note: "This message was long, so the end was shortened.", links_h: "Links in this email", att_h: "Attachments",
  att_note: "Small attachments (up to 5 files, about 1 MB each) are kept for as long as the message and can be downloaded here. Larger ones are only listed. Open attachments with care.",
  details: "Message details",
  faq1_q: "How it works", faq1_a: "Copy your address, use it on any signup form, then open the message here. Codes and verification links are picked out for you. Messages are deleted automatically.",
  faq2_q: "How long are emails kept?", faq2_a: "Each address keeps up to {max} messages, removed automatically {n} hours after the latest message arrives.",
  faq3_q: "Why did my code not arrive?", faq3_a: "Some services block disposable email domains. Wait a minute, press Refresh, or try New and request the code again.",
  faq4_q: "Can anyone read my inbox?", faq4_a: "Anyone who knows your exact address can read its inbox, so never use Temp Mail for private or sensitive accounts.",
  dlg_h: "Change email", dlg_p: "Pick your own name (3-30 characters: a-z, 0-9, dot, dash, underscore).", dlg_ph: "myname", dlg_name_aria: "Email name", dlg_dom_aria: "Email domain",
  cancel: "Cancel", use_addr: "Use this address",
  qr_h: "QR code", qr_p: "Scan to copy this address to another device. Anyone who has the address can read its inbox.", qr_save: "Save image", close: "Close", qr_fail: "This address is too long for a QR code.",
  copy_failed: "Copy failed", wait_t: "Waiting for emails…", wait_p: "Send a message to {a} and it will show up here.", nomatch_t: "No matches", nomatch_p: "Try another word or category.", no_prev: "(no preview)",
  err_gone: "This message has expired or was deleted.", err_limit: "Too many requests. Please wait a moment and try again.", err_load: "Could not load this message. Check your connection and try again.",
  trust_bad: "This sender failed a security check. Be careful with links and codes.", trust_ok: "Sender verified ({x} passed)",
  open_verify: "Open verification link", open_link: "Open link", link_copied: "Link copied",
  unsub_one: "Show 1 unsubscribe and policy link", unsub_many: "Show {n} unsubscribe and policy links", hide: "Hide",
  download: "Download", too_large: "too large to keep",
  d_from: "From", d_reply: "Reply-To", d_to: "To", d_date: "Date", d_recv: "Received", d_size: "Size", d_checks: "Checks", not_rep: "Not reported", empty_msg: "(empty message)",
  checking: "Checking…", no_subject: "No Subject", updated: "Updated {t}", st_limited: "Too many requests. Slowing down…", st_offline: "Can't reach inbox. Retrying…",
  st_paused: "Paused to save data. Tap Refresh to check again.",
  new_from: "New email from {name}", new_code: " · code {c}", new_n: "{n} new emails",
  t_addr: "Address copied", t_new: "New address ready", t_al_on: "Alerts on: sound and vibration for new emails", t_al_off: "Alerts off",
  t_empty: "Inbox is already empty", confirm_clear: "Delete all messages in this inbox?", t_cleared: "Inbox cleared", t_deleted: "Email deleted", t_code: "Code copied: {c}",
  prompt_name: "New email name (3-30 characters: a-z, 0-9, . _ -)", t_invalid: "Invalid name",
  err_name: "Use 3-30 characters: a-z, 0-9, dot, dash or underscore. Start and end with a letter or number.", t_changed: "Address changed"
};
D.id = {
  btn_more: "Lainnya", menu_aria: "Menu", rand: "Nama acak yang aman", use_secure: "Pakai alamat aman", use_anyway: "Tetap pakai",
  sec_weak: "Mudah ditebak", sec_fair: "Cukup aman", sec_strong: "Alamat aman",
  weak_msg: "Nama ini pendek dan mudah ditebak. Siapa pun yang menebaknya bisa membaca kode Anda.",
  weak_warn: "Terlalu mudah ditebak: orang lain bisa membaca kode yang masuk ke sini. Tekan Acak untuk nama aman, atau Tetap pakai untuk melanjutkan.",
  nav_guides: "Panduan", nav_about: "Tentang", nav_privacy: "Privasi", foot_privacy: "Kebijakan Privasi", foot_contact: "Kontak",
  foot_warn: "Jangan dipakai untuk akun bank / akun sensitif.",
  lang_aria: "Bahasa",
  addr_label: "Alamat email sementara Anda", addr_gen: "Membuat alamat…", copy: "Salin", btn_new: "Baru", btn_change: "Ubah", btn_refresh: "Muat ulang", btn_clear: "Hapus semua",
  btn_qr: "Kode QR", btn_install: "Pasang aplikasi", alerts_on: "Notifikasi: aktif", alerts_off: "Notifikasi: mati", alerts_title: "Bunyi dan getar saat ada email baru",
  messages: "pesan", ttl: "Dihapus otomatis setelah {n} jam", stat_none: "Belum diperiksa",
  search_ph: "Cari pengirim atau subjek", search_aria: "Cari di kotak masuk",
  c_all: "Semua", c_otp: "Kode", c_verify: "Verifikasi", c_promo: "Promo", c_other: "Lainnya",
  cat_otp: "Kode", cat_verify: "Verifikasi", cat_promo: "Promo", cat_other: "Lainnya",
  empty_t: "Pilih email untuk membacanya", empty_p: "Kotak masuk diperbarui tiap 10 detik. Kode dan tautan verifikasi disorot untuk Anda.", empty_warn: "Jangan dipakai untuk akun bank atau akun sensitif.",
  back: "← Kembali", del: "Hapus", otp_label: "Kode verifikasi", copy_code: "Salin kode", copy_link: "Salin tautan", tab_msg: "Pesan", tab_text: "Teks biasa", retry: "Coba lagi",
  img_note: "Gambar dari luar diblokir agar pengirim tidak tahu Anda membuka email ini.", show_img: "Tampilkan gambar", frame_title: "Isi email",
  cut_note: "Pesan ini panjang, jadi bagian akhirnya dipotong.", links_h: "Tautan di email ini", att_h: "Lampiran",
  att_note: "Lampiran kecil (maks. 5 berkas, sekitar 1 MB per berkas) disimpan selama pesannya ada dan bisa diunduh di sini. Yang lebih besar hanya didaftar. Buka lampiran dengan hati-hati.",
  details: "Detail pesan",
  faq1_q: "Cara kerja", faq1_a: "Salin alamat Anda, pakai di formulir pendaftaran mana pun, lalu buka pesannya di sini. Kode dan tautan verifikasi disorot untuk Anda. Pesan dihapus otomatis.",
  faq2_q: "Berapa lama email disimpan?", faq2_a: "Setiap alamat menyimpan hingga {max} pesan, dihapus otomatis {n} jam setelah pesan terakhir masuk.",
  faq3_q: "Kenapa kode saya belum masuk?", faq3_a: "Sebagian layanan memblokir domain email sekali pakai. Tunggu semenit, tekan Muat ulang, atau pilih Baru lalu minta kodenya lagi.",
  faq4_q: "Apakah orang lain bisa membaca kotak masuk saya?", faq4_a: "Siapa pun yang tahu alamat lengkap Anda bisa membaca kotak masuknya, jadi jangan pakai Temp Mail untuk akun pribadi atau sensitif.",
  dlg_h: "Ubah email", dlg_p: "Pilih nama sendiri (3-30 karakter: a-z, 0-9, titik, tanda hubung, garis bawah).", dlg_ph: "namaanda", dlg_name_aria: "Nama email", dlg_dom_aria: "Domain email",
  cancel: "Batal", use_addr: "Pakai alamat ini",
  qr_h: "Kode QR", qr_p: "Pindai untuk menyalin alamat ini ke perangkat lain. Siapa pun yang punya alamat ini bisa membaca kotak masuknya.", qr_save: "Simpan gambar", close: "Tutup", qr_fail: "Alamat ini terlalu panjang untuk kode QR.",
  copy_failed: "Gagal menyalin", wait_t: "Menunggu email…", wait_p: "Kirim pesan ke {a} dan akan muncul di sini.", nomatch_t: "Tidak ada hasil", nomatch_p: "Coba kata atau kategori lain.", no_prev: "(tanpa pratinjau)",
  err_gone: "Pesan ini sudah kedaluwarsa atau dihapus.", err_limit: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.", err_load: "Pesan tidak bisa dimuat. Periksa koneksi lalu coba lagi.",
  trust_bad: "Pengirim ini gagal pemeriksaan keamanan. Hati-hati dengan tautan dan kode.", trust_ok: "Pengirim terverifikasi ({x} lolos)",
  open_verify: "Buka tautan verifikasi", open_link: "Buka tautan", link_copied: "Tautan disalin",
  unsub_one: "Tampilkan 1 tautan berhenti berlangganan dan kebijakan", unsub_many: "Tampilkan {n} tautan berhenti berlangganan dan kebijakan", hide: "Sembunyikan",
  download: "Unduh", too_large: "terlalu besar untuk disimpan",
  d_from: "Dari", d_reply: "Balas ke", d_to: "Kepada", d_date: "Tanggal", d_recv: "Diterima", d_size: "Ukuran", d_checks: "Pemeriksaan", not_rep: "Tidak dilaporkan", empty_msg: "(pesan kosong)",
  checking: "Memeriksa…", no_subject: "Tanpa subjek", updated: "Diperbarui {t}", st_limited: "Terlalu banyak permintaan. Melambat…", st_offline: "Tidak bisa menjangkau kotak masuk. Mencoba lagi…",
  st_paused: "Dijeda untuk hemat data. Tekan Muat ulang untuk memeriksa lagi.",
  new_from: "Email baru dari {name}", new_code: " · kode {c}", new_n: "{n} email baru",
  t_addr: "Alamat disalin", t_new: "Alamat baru siap", t_al_on: "Notifikasi aktif: bunyi dan getar untuk email baru", t_al_off: "Notifikasi mati",
  t_empty: "Kotak masuk sudah kosong", confirm_clear: "Hapus semua pesan di kotak masuk ini?", t_cleared: "Kotak masuk dikosongkan", t_deleted: "Email dihapus", t_code: "Kode disalin: {c}",
  prompt_name: "Nama email baru (3-30 karakter: a-z, 0-9, . _ -)", t_invalid: "Nama tidak valid",
  err_name: "Pakai 3-30 karakter: a-z, 0-9, titik, tanda hubung, atau garis bawah. Awali dan akhiri dengan huruf atau angka.", t_changed: "Alamat diubah"
};
D.es = {
  nav_guides: "Guías", nav_about: "Acerca de", nav_privacy: "Privacidad", foot_privacy: "Política de privacidad", foot_contact: "Contacto",
  foot_warn: "No lo uses para cuentas bancarias ni sensibles.",
  lang_aria: "Idioma",
  addr_label: "Tu dirección temporal", addr_gen: "Generando…", copy: "Copiar", btn_new: "Nueva", btn_change: "Cambiar", btn_refresh: "Actualizar", btn_clear: "Vaciar",
  btn_qr: "Código QR", btn_install: "Instalar app", alerts_on: "Alertas: sí", alerts_off: "Alertas: no", alerts_title: "Sonido y vibración al llegar un correo nuevo",
  messages: "mensajes", ttl: "Se borra solo tras {n} h", stat_none: "Aún sin revisar",
  search_ph: "Buscar remitente o asunto", search_aria: "Buscar en la bandeja",
  c_all: "Todos", c_otp: "Códigos", c_verify: "Verificar", c_promo: "Promo", c_other: "Otros",
  cat_otp: "Código", cat_verify: "Verificar", cat_promo: "Promo", cat_other: "Otro",
  empty_t: "Selecciona un correo para leerlo", empty_p: "La bandeja se actualiza cada 10 segundos. Los códigos y enlaces de verificación aparecen destacados.", empty_warn: "No lo uses para cuentas bancarias ni sensibles.",
  back: "← Volver", del: "Eliminar", otp_label: "Código de verificación", copy_code: "Copiar código", copy_link: "Copiar enlace", tab_msg: "Mensaje", tab_text: "Texto plano", retry: "Reintentar",
  img_note: "Las imágenes remotas están bloqueadas para que el remitente no sepa que abriste este correo.", show_img: "Mostrar imágenes", frame_title: "Contenido del correo",
  cut_note: "Este mensaje era largo, así que se acortó el final.", links_h: "Enlaces en este correo", att_h: "Adjuntos",
  att_note: "Los adjuntos pequeños (hasta 5 archivos, de aprox. 1 MB cada uno) se guardan mientras exista el mensaje y se pueden descargar aquí. Los más grandes solo aparecen en la lista. Abre los adjuntos con cuidado.",
  details: "Detalles del mensaje",
  faq1_q: "Cómo funciona", faq1_a: "Copia tu dirección, úsala en cualquier formulario de registro y abre el mensaje aquí. Los códigos y enlaces de verificación aparecen destacados. Los mensajes se borran automáticamente.",
  faq2_q: "¿Cuánto tiempo se guardan los correos?", faq2_a: "Cada dirección guarda hasta {max} mensajes, que se eliminan automáticamente {n} horas después de que llegue el último.",
  faq3_q: "¿Por qué no llegó mi código?", faq3_a: "Algunos servicios bloquean los dominios de correo desechable. Espera un minuto, pulsa Actualizar o prueba con Nueva y vuelve a pedir el código.",
  faq4_q: "¿Puede alguien leer mi bandeja?", faq4_a: "Cualquiera que conozca tu dirección exacta puede leer su bandeja, así que nunca uses Temp Mail para cuentas privadas o sensibles.",
  dlg_h: "Cambiar correo", dlg_p: "Elige tu propio nombre (3-30 caracteres: a-z, 0-9, punto, guion, guion bajo).", dlg_ph: "minombre", dlg_name_aria: "Nombre del correo", dlg_dom_aria: "Dominio del correo",
  cancel: "Cancelar", use_addr: "Usar esta dirección",
  qr_h: "Código QR", qr_p: "Escanea para copiar esta dirección a otro dispositivo. Cualquiera que tenga la dirección puede leer su bandeja.", qr_save: "Guardar imagen", close: "Cerrar", qr_fail: "Esta dirección es demasiado larga para un código QR.",
  copy_failed: "No se pudo copiar", wait_t: "Esperando correos…", wait_p: "Envía un mensaje a {a} y aparecerá aquí.", nomatch_t: "Sin resultados", nomatch_p: "Prueba con otra palabra o categoría.", no_prev: "(sin vista previa)",
  err_gone: "Este mensaje caducó o fue eliminado.", err_limit: "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.", err_load: "No se pudo cargar el mensaje. Revisa tu conexión e inténtalo de nuevo.",
  trust_bad: "Este remitente no pasó una comprobación de seguridad. Ten cuidado con los enlaces y códigos.", trust_ok: "Remitente verificado ({x} superado)",
  open_verify: "Abrir enlace de verificación", open_link: "Abrir enlace", link_copied: "Enlace copiado",
  unsub_one: "Mostrar 1 enlace de baja y de políticas", unsub_many: "Mostrar {n} enlaces de baja y de políticas", hide: "Ocultar",
  download: "Descargar", too_large: "demasiado grande para guardarlo",
  d_from: "De", d_reply: "Responder a", d_to: "Para", d_date: "Fecha", d_recv: "Recibido", d_size: "Tamaño", d_checks: "Comprobaciones", not_rep: "No informado", empty_msg: "(mensaje vacío)",
  checking: "Comprobando…", no_subject: "Sin asunto", updated: "Actualizado {t}", st_limited: "Demasiadas solicitudes. Reduciendo el ritmo…", st_offline: "No se puede acceder a la bandeja. Reintentando…",
  st_paused: "En pausa para ahorrar datos. Pulsa Actualizar para comprobar de nuevo.",
  new_from: "Correo nuevo de {name}", new_code: " · código {c}", new_n: "{n} correos nuevos",
  t_addr: "Dirección copiada", t_new: "Nueva dirección lista", t_al_on: "Alertas activadas: sonido y vibración para correos nuevos", t_al_off: "Alertas desactivadas",
  t_empty: "La bandeja ya está vacía", confirm_clear: "¿Eliminar todos los mensajes de esta bandeja?", t_cleared: "Bandeja vaciada", t_deleted: "Correo eliminado", t_code: "Código copiado: {c}",
  prompt_name: "Nuevo nombre de correo (3-30 caracteres: a-z, 0-9, . _ -)", t_invalid: "Nombre no válido",
  err_name: "Usa de 3 a 30 caracteres: a-z, 0-9, punto, guion o guion bajo. Empieza y termina con una letra o un número.", t_changed: "Dirección cambiada"
};
D.pt = {
  nav_guides: "Guias", nav_about: "Sobre", nav_privacy: "Privacidade", foot_privacy: "Política de Privacidade", foot_contact: "Contato",
  foot_warn: "Não use para contas bancárias nem sensíveis.",
  lang_aria: "Idioma",
  addr_label: "Seu endereço temporário", addr_gen: "Gerando…", copy: "Copiar", btn_new: "Novo", btn_change: "Alterar", btn_refresh: "Atualizar", btn_clear: "Limpar",
  btn_qr: "Código QR", btn_install: "Instalar app", alerts_on: "Alertas: ligados", alerts_off: "Alertas: desligados", alerts_title: "Som e vibração quando chegar um e-mail novo",
  messages: "mensagens", ttl: "Apaga sozinho após {n} h", stat_none: "Ainda não verificado",
  search_ph: "Buscar remetente ou assunto", search_aria: "Buscar na caixa de entrada",
  c_all: "Todos", c_otp: "Códigos", c_verify: "Verificar", c_promo: "Promo", c_other: "Outros",
  cat_otp: "Código", cat_verify: "Verificar", cat_promo: "Promo", cat_other: "Outro",
  empty_t: "Selecione um e-mail para lê-lo", empty_p: "A caixa de entrada é atualizada a cada 10 segundos. Códigos e links de verificação aparecem em destaque.", empty_warn: "Não use para contas bancárias nem sensíveis.",
  back: "← Voltar", del: "Excluir", otp_label: "Código de verificação", copy_code: "Copiar código", copy_link: "Copiar link", tab_msg: "Mensagem", tab_text: "Texto simples", retry: "Tentar de novo",
  img_note: "Imagens remotas estão bloqueadas para que o remetente não saiba que você abriu este e-mail.", show_img: "Mostrar imagens", frame_title: "Conteúdo do e-mail",
  cut_note: "Esta mensagem era longa, então o final foi encurtado.", links_h: "Links neste e-mail", att_h: "Anexos",
  att_note: "Anexos pequenos (até 5 arquivos, cerca de 1 MB cada) ficam guardados enquanto a mensagem existir e podem ser baixados aqui. Os maiores só aparecem na lista. Abra anexos com cuidado.",
  details: "Detalhes da mensagem",
  faq1_q: "Como funciona", faq1_a: "Copie seu endereço, use em qualquer formulário de cadastro e abra a mensagem aqui. Códigos e links de verificação aparecem em destaque. As mensagens são apagadas automaticamente.",
  faq2_q: "Por quanto tempo os e-mails ficam guardados?", faq2_a: "Cada endereço guarda até {max} mensagens, removidas automaticamente {n} horas depois da chegada da última.",
  faq3_q: "Por que meu código não chegou?", faq3_a: "Alguns serviços bloqueiam domínios de e-mail descartável. Espere um minuto, toque em Atualizar ou use Novo e peça o código de novo.",
  faq4_q: "Alguém pode ler minha caixa de entrada?", faq4_a: "Qualquer pessoa que saiba seu endereço exato pode ler a caixa de entrada, então nunca use o Temp Mail para contas privadas ou sensíveis.",
  dlg_h: "Alterar e-mail", dlg_p: "Escolha seu próprio nome (3-30 caracteres: a-z, 0-9, ponto, hífen, sublinhado).", dlg_ph: "meunome", dlg_name_aria: "Nome do e-mail", dlg_dom_aria: "Domínio do e-mail",
  cancel: "Cancelar", use_addr: "Usar este endereço",
  qr_h: "Código QR", qr_p: "Escaneie para copiar este endereço para outro dispositivo. Qualquer pessoa com o endereço pode ler a caixa de entrada.", qr_save: "Salvar imagem", close: "Fechar", qr_fail: "Este endereço é longo demais para um código QR.",
  copy_failed: "Falha ao copiar", wait_t: "Aguardando e-mails…", wait_p: "Envie uma mensagem para {a} e ela aparecerá aqui.", nomatch_t: "Nada encontrado", nomatch_p: "Tente outra palavra ou categoria.", no_prev: "(sem prévia)",
  err_gone: "Esta mensagem expirou ou foi excluída.", err_limit: "Muitas solicitações. Aguarde um momento e tente de novo.", err_load: "Não foi possível carregar a mensagem. Verifique a conexão e tente de novo.",
  trust_bad: "Este remetente falhou em uma verificação de segurança. Cuidado com links e códigos.", trust_ok: "Remetente verificado ({x} aprovado)",
  open_verify: "Abrir link de verificação", open_link: "Abrir link", link_copied: "Link copiado",
  unsub_one: "Mostrar 1 link de cancelamento e de políticas", unsub_many: "Mostrar {n} links de cancelamento e de políticas", hide: "Ocultar",
  download: "Baixar", too_large: "grande demais para guardar",
  d_from: "De", d_reply: "Responder para", d_to: "Para", d_date: "Data", d_recv: "Recebido", d_size: "Tamanho", d_checks: "Verificações", not_rep: "Não informado", empty_msg: "(mensagem vazia)",
  checking: "Verificando…", no_subject: "Sem assunto", updated: "Atualizado {t}", st_limited: "Muitas solicitações. Reduzindo o ritmo…", st_offline: "Não foi possível acessar a caixa. Tentando de novo…",
  st_paused: "Pausado para economizar dados. Toque em Atualizar para verificar de novo.",
  new_from: "Novo e-mail de {name}", new_code: " · código {c}", new_n: "{n} novos e-mails",
  t_addr: "Endereço copiado", t_new: "Novo endereço pronto", t_al_on: "Alertas ligados: som e vibração para novos e-mails", t_al_off: "Alertas desligados",
  t_empty: "A caixa de entrada já está vazia", confirm_clear: "Excluir todas as mensagens desta caixa de entrada?", t_cleared: "Caixa de entrada limpa", t_deleted: "E-mail excluído", t_code: "Código copiado: {c}",
  prompt_name: "Novo nome de e-mail (3-30 caracteres: a-z, 0-9, . _ -)", t_invalid: "Nome inválido",
  err_name: "Use de 3 a 30 caracteres: a-z, 0-9, ponto, hífen ou sublinhado. Comece e termine com uma letra ou número.", t_changed: "Endereço alterado"
};
D.hi = {
  nav_guides: "गाइड", nav_about: "हमारे बारे में", nav_privacy: "गोपनीयता", foot_privacy: "गोपनीयता नीति", foot_contact: "संपर्क",
  foot_warn: "बैंकिंग या संवेदनशील खातों के लिए उपयोग न करें।",
  lang_aria: "भाषा",
  addr_label: "आपका अस्थायी पता", addr_gen: "बन रहा है…", copy: "कॉपी करें", btn_new: "नया", btn_change: "बदलें", btn_refresh: "रीफ़्रेश", btn_clear: "साफ़ करें",
  btn_qr: "QR कोड", btn_install: "ऐप इंस्टॉल करें", alerts_on: "अलर्ट: चालू", alerts_off: "अलर्ट: बंद", alerts_title: "नया ईमेल आने पर आवाज़ और वाइब्रेशन",
  messages: "संदेश", ttl: "{n} घंटे बाद अपने-आप हट जाएगा", stat_none: "अभी जाँचा नहीं गया",
  search_ph: "भेजने वाला या विषय खोजें", search_aria: "इनबॉक्स में खोजें",
  c_all: "सभी", c_otp: "कोड", c_verify: "सत्यापन", c_promo: "प्रोमो", c_other: "अन्य",
  cat_otp: "कोड", cat_verify: "सत्यापन", cat_promo: "प्रोमो", cat_other: "अन्य",
  empty_t: "पढ़ने के लिए कोई ईमेल चुनें", empty_p: "इनबॉक्स हर 10 सेकंड में अपडेट होता है। कोड और सत्यापन लिंक आपके लिए अलग से दिखाए जाते हैं।", empty_warn: "बैंकिंग या संवेदनशील खातों के लिए उपयोग न करें।",
  back: "← वापस", del: "हटाएँ", otp_label: "सत्यापन कोड", copy_code: "कोड कॉपी करें", copy_link: "लिंक कॉपी करें", tab_msg: "संदेश", tab_text: "सादा टेक्स्ट", retry: "फिर कोशिश करें",
  img_note: "बाहरी चित्र बंद हैं ताकि भेजने वाले को पता न चले कि आपने यह ईमेल खोला।", show_img: "चित्र दिखाएँ", frame_title: "ईमेल की सामग्री",
  cut_note: "यह संदेश लंबा था, इसलिए अंतिम हिस्सा छोटा कर दिया गया।", links_h: "इस ईमेल के लिंक", att_h: "अटैचमेंट",
  att_note: "छोटे अटैचमेंट (अधिकतम 5 फ़ाइलें, लगभग 1 MB प्रति फ़ाइल) संदेश जितनी देर रहते हैं और यहीं से डाउनलोड हो सकते हैं। बड़े अटैचमेंट सिर्फ़ सूची में दिखते हैं। अटैचमेंट सावधानी से खोलें।",
  details: "संदेश का ब्योरा",
  faq1_q: "यह कैसे काम करता है", faq1_a: "अपना पता कॉपी करें, किसी भी साइन-अप फ़ॉर्म में डालें, फिर संदेश यहीं खोलें। कोड और सत्यापन लिंक अलग से दिखाए जाते हैं। संदेश अपने-आप हट जाते हैं।",
  faq2_q: "ईमेल कितने समय तक रहते हैं?", faq2_a: "हर पता अधिकतम {max} संदेश रखता है, जो आख़िरी संदेश आने के {n} घंटे बाद अपने-आप हट जाते हैं।",
  faq3_q: "मेरा कोड क्यों नहीं आया?", faq3_a: "कुछ सेवाएँ अस्थायी ईमेल डोमेन को रोक देती हैं। एक मिनट रुकें, रीफ़्रेश दबाएँ, या नया पता बनाकर कोड दोबारा मँगवाएँ।",
  faq4_q: "क्या कोई मेरा इनबॉक्स पढ़ सकता है?", faq4_a: "जो भी आपका सही पता जानता है, वह इसका इनबॉक्स पढ़ सकता है, इसलिए निजी या संवेदनशील खातों के लिए Temp Mail कभी इस्तेमाल न करें।",
  dlg_h: "ईमेल बदलें", dlg_p: "अपना नाम चुनें (3-30 अक्षर: a-z, 0-9, बिंदु, डैश, अंडरस्कोर)।", dlg_ph: "मेरानाम", dlg_name_aria: "ईमेल का नाम", dlg_dom_aria: "ईमेल डोमेन",
  cancel: "रद्द करें", use_addr: "यह पता इस्तेमाल करें",
  qr_h: "QR कोड", qr_p: "यह पता दूसरे डिवाइस पर कॉपी करने के लिए स्कैन करें। जिसके पास भी यह पता है, वह इसका इनबॉक्स पढ़ सकता है।", qr_save: "चित्र सहेजें", close: "बंद करें", qr_fail: "यह पता QR कोड के लिए बहुत लंबा है।",
  copy_failed: "कॉपी नहीं हो सकी", wait_t: "ईमेल का इंतज़ार है…", wait_p: "{a} पर संदेश भेजें, वह यहाँ दिखाई देगा।", nomatch_t: "कुछ नहीं मिला", nomatch_p: "कोई दूसरा शब्द या श्रेणी आज़माएँ।", no_prev: "(पूर्वावलोकन नहीं)",
  err_gone: "यह संदेश समाप्त हो गया है या हटा दिया गया है।", err_limit: "बहुत ज़्यादा अनुरोध। थोड़ा रुककर फिर कोशिश करें।", err_load: "संदेश लोड नहीं हो सका। कनेक्शन जाँचकर फिर कोशिश करें।",
  trust_bad: "यह भेजने वाला सुरक्षा जाँच में विफल रहा। लिंक और कोड से सावधान रहें।", trust_ok: "भेजने वाला सत्यापित ({x} पास)",
  open_verify: "सत्यापन लिंक खोलें", open_link: "लिंक खोलें", link_copied: "लिंक कॉपी हो गया",
  unsub_one: "1 अनसब्सक्राइब/नीति लिंक दिखाएँ", unsub_many: "{n} अनसब्सक्राइब/नीति लिंक दिखाएँ", hide: "छिपाएँ",
  download: "डाउनलोड", too_large: "सहेजने के लिए बहुत बड़ा",
  d_from: "भेजने वाला", d_reply: "जवाब भेजें", d_to: "प्राप्तकर्ता", d_date: "तारीख़", d_recv: "प्राप्त", d_size: "आकार", d_checks: "जाँच", not_rep: "रिपोर्ट नहीं", empty_msg: "(खाली संदेश)",
  checking: "जाँच रहे हैं…", no_subject: "बिना विषय", updated: "अपडेट: {t}", st_limited: "बहुत ज़्यादा अनुरोध। गति धीमी की जा रही है…", st_offline: "इनबॉक्स तक नहीं पहुँच सके। फिर कोशिश कर रहे हैं…",
  st_paused: "डेटा बचाने के लिए रोका गया। दोबारा जाँचने के लिए रीफ़्रेश दबाएँ।",
  new_from: "{name} से नया ईमेल", new_code: " · कोड {c}", new_n: "{n} नए ईमेल",
  t_addr: "पता कॉपी हो गया", t_new: "नया पता तैयार है", t_al_on: "अलर्ट चालू: नए ईमेल पर आवाज़ और वाइब्रेशन", t_al_off: "अलर्ट बंद",
  t_empty: "इनबॉक्स पहले से खाली है", confirm_clear: "इस इनबॉक्स के सभी संदेश हटाएँ?", t_cleared: "इनबॉक्स खाली किया गया", t_deleted: "ईमेल हटाया गया", t_code: "कोड कॉपी हुआ: {c}",
  prompt_name: "नया ईमेल नाम (3-30 अक्षर: a-z, 0-9, . _ -)", t_invalid: "अमान्य नाम",
  err_name: "3-30 अक्षर इस्तेमाल करें: a-z, 0-9, बिंदु, डैश या अंडरस्कोर। शुरुआत और अंत अक्षर या अंक से करें।", t_changed: "पता बदल गया"
};

function pick() {
  var s = null;
  try { s = localStorage.getItem(KEY); } catch (e) {}
  if (s && D[s]) return s;
  var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
  for (var i = 0; i < nav.length; i++) {
    var c = String(nav[i] || "").toLowerCase().slice(0, 2);
    if (c === "in") c = "id"; // kode lama untuk Indonesia
    if (D[c]) return c;
  }
  return "en";
}
var lang = pick();

function t(k, v) {
  var s = (D[lang] && D[lang][k]) || D.en[k] || k;
  if (v) s = s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; });
  return s;
}
function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
function apply() {
  document.documentElement.lang = lang;
  each("[data-i18n]", function (e) { e.textContent = t(e.getAttribute("data-i18n")); });
  each("[data-i18n-ph]", function (e) { e.setAttribute("placeholder", t(e.getAttribute("data-i18n-ph"))); });
  each("[data-i18n-aria]", function (e) { e.setAttribute("aria-label", t(e.getAttribute("data-i18n-aria"))); });
  each("[data-i18n-title]", function (e) { e.setAttribute("title", t(e.getAttribute("data-i18n-title"))); });
  var sel = document.getElementById("langSel");
  if (sel) sel.value = lang;
}
function set(l) {
  if (!D[l]) return;
  lang = l;
  try { localStorage.setItem(KEY, l); } catch (e) {}
  apply();
  if (typeof TM.onChange === "function") TM.onChange(l);
}
function init() {
  var sel = document.getElementById("langSel");
  if (sel && !sel.options.length) LANGS.forEach(function (x) { var o = document.createElement("option"); o.value = x[0]; o.textContent = x[1]; sel.appendChild(o); });
  if (sel) sel.onchange = function () { set(sel.value); };
  apply();
}
var TM = window.TM = { t: t, set: set, apply: apply, init: init, get lang() { return lang; }, onChange: null };
})();
