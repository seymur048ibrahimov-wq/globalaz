// Play Market tələbləri: manifest, Android əlaqəsi (assetlinks), məxfilik siyasəti, hesab silmə
const PKG='az.globalaz.app';
// Yükləmə (upload) açarının SHA-256 izi. Google Play öz imza açarının izini Render → ANDROID_SHA256 dəyişəninə yazın.
const UPLOAD_SHA='1B:71:35:77:9C:4D:51:C6:54:1B:93:7E:52:8F:3F:28:48:AC:86:52:9B:5D:D3:23:12:89:9E:BA:F5:F3:C5:EA';
const ACTIVE=o=>o.status!=='done'&&o.status!=='cancel';
// Sifarişdən şəxsi məlumatları silir (nömrə, məhsullar və məbləğ mühasibat üçün qalır)
function anonymize(o){Object.assign(o,{uid:'',email:'',gname:'',name:'Silinmiş istifadəçi',phone:'',city:'',address:'',cnote:'',note:'',delReq:false})}
function wipeUser(db,uid){delete db.users[uid];db.reviews=db.reviews.filter(v=>v.uid!==uid);let waiting=0;
 for(const o of db.orders){if(o.uid!==uid)continue;
  // Yolda olan sifarişin çatdırılma məlumatı yalnız tamamlanana qədər saxlanır
  if(ACTIVE(o)){Object.assign(o,{uid:'',email:'',gname:'',delReq:true});waiting++}else anonymize(o)}
 return waiting}

const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shell=(title,body)=>`<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} – GlobalAz</title><link rel="icon" href="/icons/icon-192.png"><style>
body{margin:0;background:#0B0B0D;color:#E9EAEE;font:16px/1.65 system-ui,-apple-system,Roboto,sans-serif}main{max-width:720px;margin:0 auto;padding:24px 18px 60px}
header{display:flex;align-items:center;gap:12px}header img{width:48px;height:48px;border-radius:12px}header a{color:#fff;font-weight:800;font-size:20px;text-decoration:none}
h1{font-size:25px;line-height:1.25}h2{font-size:18px;color:#FF9A2E;margin-top:28px}a{color:#FF9A2E}li{margin:4px 0}
input{width:100%;box-sizing:border-box;padding:13px;margin:6px 0;border-radius:10px;border:1px solid #2A2D34;background:#15161A;color:#fff;font:inherit}
button{width:100%;padding:14px;margin-top:10px;border:0;border-radius:12px;background:#E11D2E;color:#fff;font:700 16px system-ui;cursor:pointer}button:disabled{opacity:.5}
.box{background:#15161A;border:1px solid #2A2D34;border-radius:14px;padding:16px;margin-top:16px}#msg{font-weight:700;min-height:1.5em}</style></head><body><main><header><img src="/icons/icon-192.png" alt=""><a href="/">GlobalAz</a></header>${body}</main></body></html>`;

module.exports=function({app,getDb,save,gUser,gcache,rl,pcfg,FB_KEY,isPersistFail}){
 const E=process.env;
 const contact=()=>{const t=getDb().settings,wa=String(pcfg().wa||'').replace(/\D/g,''),L=[];
  const email=t.email||E.CONTACT_EMAIL||'';
  if(email)L.push(`E-poçt: <a href="mailto:${esc(email)}">${esc(email)}</a>`);
  if(t.phone)L.push(`Telefon: <a href="tel:${esc(t.phone)}">${esc(t.phone)}</a>`);
  if(wa&&wa!=='994500000000')L.push(`<a href="https://wa.me/${wa}">WhatsApp</a>`);
  return L.length?'<ul><li>'+L.join('</li><li>')+'</li></ul>':'<p>Əlaqə məlumatı tezliklə əlavə olunacaq.</p>'};

 app.get('/manifest.webmanifest',(q,r)=>r.type('application/manifest+json').send(JSON.stringify({
  id:'/',name:'GlobalAz',short_name:'GlobalAz',description:'Dünya bir toxunuşla yaxınında',lang:'az',start_url:'/',scope:'/',display:'standalone',orientation:'portrait',
  background_color:'#010101',theme_color:'#0B0B0D',categories:['shopping'],
  icons:[{src:'/icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'/icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}],
  shortcuts:[{name:'Kataloq',url:'/#v=list'},{name:'Sevimlilər',url:'/#v=fav'}]})));

 app.get('/.well-known/assetlinks.json',(q,r)=>{const L=[UPLOAD_SHA,...String(E.ANDROID_SHA256||'').split(',')].map(x=>x.trim().toUpperCase()).filter(x=>/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(x));
  r.json([{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:PKG,sha256_cert_fingerprints:[...new Set(L)]}}])});

 app.get('/privacy',(q,r)=>{const own=((getDb().settings.pages)||{}).privacy||'',who=esc(E.OPERATOR_NAME||'GlobalAz');
  r.send(shell('Məxfilik siyasəti',`<h1>GlobalAz məxfilik siyasəti</h1><p>Son yenilənmə: 1 dekabr 2026. Bu siyasət GlobalAz mobil tətbiqinə (${PKG}) və veb saytına aiddir. Məlumatlara cavabdeh: <b>${who}</b>.</p>
<h2>Hansı məlumatları toplayırıq</h2><ul><li>Hesab: e-poçt, ad. Parol Google Firebase Authentication tərəfindən emal olunur, biz onu saxlamırıq.</li><li>Sifariş və çatdırılma: ad, telefon, şəhər, ünvan, qeyd, sifariş tarixçəsi.</li><li>Tətbiqdə yaratdıqlarınız: səbət, sevimlilər, rəy və qiymətləndirmələr (rəydə adınız qısaldılmış göstərilir).</li><li>Texniki: IP ünvanı (sui-istifadədən qorunma və server jurnalları), şəxsiyyətə bağlanmayan ziyarət, baxış və axtarış statistikası.</li><li>Cihazınızda: giriş açarı, səbət və ayarlar (lokal yaddaş).</li></ul>
<p>Tətbiq məkan, kontakt, kamera və ya mikrofon icazəsi istəmir, reklam göstərmir. Kart məlumatı tətbiqdə daxil edilmir və saxlanmır.</p>
<h2>Nə üçün istifadə edirik</h2><p>Hesabınızı işlətmək, sifarişi qəbul edib çatdırmaq, sizinlə əlaqə saxlamaq, təhlükəsizlik və xidməti yaxşılaşdırmaq üçün.</p>
<h2>Kimlərlə paylaşılır</h2><p>Məlumatlarınızı satmırıq. Yalnız xidmətin işləməsi üçün lazım olan tərəflər emal edir:</p><ul><li>Google (Firebase Authentication, şriftlər, saxlama xidməti istifadə olunduqda Firestore)</li><li>Render (server hostinqi)</li><li>Apify (məlumat bazasının ehtiyat saxlanması)</li><li>Çatdırılmanı həyata keçirən kuryer və daşıyıcılar (ad, telefon, ünvan)</li><li>Məhsul şəkilləri satıcı platformalarının serverlərindən yüklənir; həmin serverlər IP ünvanınızı görə bilər.</li></ul><p>Qanun tələb etdikdə səlahiyyətli orqanlara məlumat verilə bilər. Serverlər Azərbaycandan kənarda yerləşə bilər.</p>
<h2>Saxlama müddəti və silmə</h2><p>Hesab məlumatları hesab mövcud olduğu müddətdə saxlanır. Hesabı tətbiqdə (Hesab → Hesabı sil) və ya <a href="/delete-account">bu səhifədən</a> silə bilərsiniz. Tamamlanmış sifarişlərin nömrəsi, məhsul və məbləği şəxsi məlumatlar silinmiş şəkildə mühasibat üçün qalır. Yolda olan sifarişin çatdırılma məlumatı sifariş tamamlanana və ya ləğv olunana qədər saxlanır.</p>
<h2>Təhlükəsizlik və hüquqlarınız</h2><p>Məlumatlar şifrələnmiş (HTTPS) əlaqə ilə ötürülür. Məlumatlarınıza baxmaq, düzəltmək və ya silmək üçün bizə müraciət edə bilərsiniz. Xidmət uşaqlar üçün nəzərdə tutulmayıb.</p>
${own?`<h2>Əlavə məlumat</h2><p style="white-space:pre-line">${esc(own)}</p>`:''}<h2>Əlaqə</h2>${contact()}
<h2>English summary</h2><p>GlobalAz collects your email, name, phone, delivery address, orders, cart, favourites and reviews to run your account and deliver orders; IP address and anonymous usage statistics for security and service improvement. We do not sell data or show ads. Processors: Google Firebase, Render, Apify and delivery partners. Delete your account in the app (Account → Delete account) or at <a href="/delete-account">/delete-account</a>.</p>`))});

 app.get('/delete-account',(q,r)=>r.send(shell('Hesabı sil',`<h1>GlobalAz hesabını silmək</h1><p>Tətbiqdə: <b>Hesab → Hesabı sil</b>. Tətbiq olmadan: aşağıda hesabınıza daxil olub silin.</p>
<div class="box"><b>Silinir:</b> giriş hesabı, profil, ünvanlar, səbət, sevimlilər, rəylər, tamamlanmış sifarişlərdəki şəxsi məlumatlar.<br><b>Qalır:</b> sifariş nömrəsi, məhsul və məbləğ (şəxsiyyətsiz, mühasibat üçün). Yolda olan sifarişin çatdırılma məlumatı tamamlanana qədər saxlanır.</div>
<form class="box" id="f"><input id="e" type="email" placeholder="E-poçt" autocomplete="email" required><input id="p" type="password" placeholder="Parol" autocomplete="current-password" required><button id="b">Hesabımı həmişəlik sil</button><p id="msg" role="status"></p></form>
<h2>Daxil ola bilmirsiniz?</h2><p>Hesabın e-poçtunu göstərərək silinmə sorğusu göndərin (Delete account request):</p>${contact()}
<script>const K=${JSON.stringify(FB_KEY).replace(/</g,'\\u003c')};f.onsubmit=async ev=>{ev.preventDefault();if(!confirm('Hesab həmişəlik silinsin?'))return;b.disabled=true;msg.textContent='Gözləyin…';
try{const a=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+K,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:e.value.trim(),password:p.value,returnSecureToken:true})});const j=await a.json();if(!a.ok)throw new Error('E-poçt və ya parol səhvdir');
const d=await fetch('/api/me',{method:'DELETE',headers:{authorization:'Bearer '+j.idToken}});const x=await d.json();if(!d.ok)throw new Error(x.error||'Silinmədi');
try{localStorage.removeItem('ga.rt');localStorage.removeItem('ga.user')}catch{}f.innerHTML='<p><b>Hesabınız silindi.</b></p>'}catch(err){msg.textContent=err.message;b.disabled=false}}</script>`)));

 app.delete('/api/me',rl(5,6e4),async(q,r)=>{if(isPersistFail())return r.status(503).json({error:'Server hazır deyil. 1–2 dəqiqə sonra yenidən cəhd edin'});
  const gu=await gUser(q);if(!gu)return r.status(401).json({error:'Giriş tələb olunur'});
  const idToken=String(q.get('authorization')||'').replace(/^Bearer\s+/i,'');
  try{const x=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key='+FB_KEY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken}),signal:AbortSignal.timeout(10000)});
   if(!x.ok){const j=await x.json().catch(()=>({}));console.error('hesab silmə:',x.status,j.error&&j.error.message);return r.status(409).json({error:'Təhlükəsizlik üçün hesabdan çıxıb yenidən daxil olun, sonra silin'})}}
  catch(e){console.error('hesab silmə:',e.message);return r.status(502).json({error:'Əlaqə alınmadı, yenidən cəhd edin'})}
  for(const[k,v]of gcache)if(v.u.uid===gu.uid)gcache.delete(k);
  const waiting=wipeUser(getDb(),gu.uid);save();r.json({ok:true,waiting})});
};
module.exports.anonymize=anonymize;module.exports.wipeUser=wipeUser;
