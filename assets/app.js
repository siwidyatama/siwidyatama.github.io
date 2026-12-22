(function(){
var root=document.documentElement.dataset.root;
if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register(root+"sw.js",{scope:root}).catch(function(){})});
var off=document.getElementById("off");function net(){off.hidden=navigator.onLine}addEventListener("online",net);addEventListener("offline",net);net();
var ev=null,b=document.querySelectorAll("[data-install]"),ios=/iphone|ipad|ipod/i.test(navigator.userAgent),app=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
function show(v){b.forEach(function(x){x.hidden=!v})}
if(ios&&!app)show(true);
addEventListener("beforeinstallprompt",function(e){e.preventDefault();ev=e;show(true)});
addEventListener("appinstalled",function(){show(false)});
b.forEach(function(x){x.addEventListener("click",function(){if(ev){ev.prompt();ev=null}else{var h=document.getElementById("ioshelp");if(h){h.hidden=false;h.scrollIntoView({block:"center"})}else location.href=root+"#pasang"}})});
var q=document.getElementById("cari");if(q){var rows=[].slice.call(document.querySelectorAll(".sem tbody tr")),st=document.getElementById("hasil");q.addEventListener("input",function(){var s=q.value.trim().toLowerCase(),n=0;rows.forEach(function(r){var ok=!s||r.textContent.toLowerCase().indexOf(s)>-1;r.hidden=!ok;if(ok)n++});document.querySelectorAll(".sem").forEach(function(e){e.hidden=!e.querySelector("tbody tr:not([hidden])")});document.querySelectorAll(".sem .blk").forEach(function(e){e.hidden=!e.querySelector("tbody tr:not([hidden])")});st.textContent=s?(n?n+" mata kuliah ditemukan.":"Tidak ada mata kuliah yang cocok. Coba kata lain."):""})}
var f=document.getElementById("kz");if(f)f.addEventListener("submit",function(e){e.preventDefault();var n=0,s=0;for(var i=0;i<5;i++){var r=f.querySelector("input[name=k"+i+"]:checked");if(r){n++;s+=+r.value}}document.getElementById("kzo").textContent=n<5?"Masih ada "+(5-n)+" pertanyaan yang belum dijawab.":s>=4?"Anda condong ke Sistem Informasi: menghubungkan teknologi dengan kebutuhan orang dan organisasi.":s>=2?"Minat Anda seimbang. Bandingkan mata kuliah kedua jurusan, lalu pilih yang membuat Anda paling penasaran.":"Anda condong ke Informatika: membangun perangkat lunak dan memecahkan masalah komputasi."});
})();
