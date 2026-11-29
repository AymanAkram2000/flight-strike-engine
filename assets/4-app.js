(function(){
var T={
en:{},
ar:{
nav_what:"الإضافة بتعمل إيه",nav_how:"بتشتغل إزاي",nav_features:"المميزات",nav_install:"التثبيت",nav_rel:"الإصدارات",rel_h:"الإصدارات",rel_p:"كل إصدار بيفضل هنا. نزّل الأحدث، أو نزّل إصدار أقدم لو محتاجه. كل إصدار ملف zip بتحمّله بنفس الطريقة.",rel_latest:"الأحدث",rel_dl:"تحميل",nav_limits:"القيود",
pill:"إضافة كروم وفايرفوكس · Manifest V3 · الإصدار 2.1.0",
h1:"دوّر على تذاكر درجة رجال الأعمال الأرخص بتجربة رحلة تالتة.",
lead:"Flight Strike & 3X Business Engine بتضيف رحلة «ضربة» لخط سير متعدد المدن وتقارن السعر النهائي بسعر الرحلة العادية. كل حاجة شغالة جوه المتصفح بتاعك. مفيش APIs مدفوعة ولا مفاتيح ولا سيرفرات.",
cta_dl:"نزّل لكروم (ZIP)",cta_dl_ff:"نزّل لفايرفوكس (ZIP)",cta_steps:"خطوات التثبيت",
cta_note:"كروم وفايرفوكس مش بيسمحوا بتثبيت إضافة من الصفحة دي. بتحمّلها بنفسك: Unpacked في كروم، وكإضافة مؤقتة في فايرفوكس. بتاخد حوالي دقيقة.",
what_h:"الإضافة بتعمل إيه",
what_p:"بتكتب مطار الذهاب والوصول والتواريخ. المحرك بيقرا سعر درجة رجال الأعمال العادي من ٣ مواقع حجز، وبعدين بيجرّب قايمة خطوط قصيرة كرحلة تالتة. لو الإجمالي مع الرحلة الزيادة أقل، بيطلعلك كارت فيه التوفير وزرار يفتح نفس خط السير على موقع الحجز. والحجز بتعمله بنفسك.",
w1_h:"بيقارن، مبيحجزش",w1_p:"بيدوّر ويرتّب. الحجز دايمًا على إيدك، على موقع الجهة نفسها.",
w2_h:"بيتعلم من التجارب",w2_p:"كل تجربة بتحدّث نسبة نجاح الخط ومتوسط الخصم، فأحسن الخطوط بتتجرّب الأول.",
w3_h:"محلي ومجاني",w3_p:"البيانات في chrome.storage.local على جهازك. مفيش حاجة بتتبعت لأي سيرفر.",
how_h:"المراحل التلاتة",
s1_h:"Fetching Baseline",s1_p:"بيقرا سعر درجة رجال الأعمال العادي (ذهاب وعودة) من كاياك ومونوندو وجوجل فلايتس، وبيسجّل أقل سعر عام وأقل سعر لكل شركة طيران.",
s2_h:"Testing 3X Sectors",s2_p:"بيجرّب كل خط في قاعدة البيانات كرحلة تالتة بعد يومين من العودة (أو ٣ أيام لو مفيش). بطيء عن قصد: ٣ لـ ٦ ثواني بين كل بحث.",
s3_h:"Verified Deals Ready",s3_p:"الصفقات اللي عدّت فحص الجودة بتظهر ككروت: الموقع، شركة الطيران والتحالف، التوفير، السعر القديم والجديد، وزرار «Open Booking in Provider».",
feat_h:"أهم المميزات",
f1_h:"٣ مواقع",f1_p:"كاياك ومونوندو وجوجل فلايتس، والضربة الناجحة بتتنسخ على باقي المواقع.",
f2_h:"فلتر التحالفات",f2_p:"فلتر الكروت حسب Star Alliance وOneworld وSkyTeam، أو الصفقات المقارنة بسعر نفس الشركة.",
f3_h:"إيقاف واستكمال وإعادة",f3_p:"وقّف تشغيل طويل وكمّله بعدين من غير ما تخسر اللي اتعمل.",
f4_h:"بيكتشف الكابتشا",f4_p:"بيكتشف الكابتشا، بيوقف، بيفتحلك التاب تحلها، وبعدين بيكمّل.",
f5_h:"جدول خطوط قابل للتعديل",f5_p:"شغّل أو أوقف أي خط، أضف خطوطك، وصدّر واستورد قواعد بيانات JSON وادمجها.",
f6_h:"صلاحيات قليلة",f6_p:"storage وtabs وscripting بس، وإذن الوصول لمواقع الحجز الستة اللي بيقراها.",
inst_h:"التثبيت (كروم)",
inst_p:"ده تثبيت للمطورين. أي موقع مش هيقدر يضيف إضافة لكروم بضغطة واحدة، فاتبع الخطوات دي. خطوات فايرفوكس تحت.",
i1:"نزّل الملف أدناه وفك الضغط. هتلاقي فولدر اسمه <code>flight-strike-engine</code>.",
i2:"في كروم افتح <code>chrome://extensions</code>.",
i3:"فعّل <b>Developer mode</b> (فوق على اليمين).",
i4:"دوس <b>Load unpacked</b> واختار فولدر <code>flight-strike-engine</code>.",
i5:"دوس على أيقونة الإضافة. لوحة التحكم هتفتح في تاب كاملة.",
dl_meta:"الإصدار 2.1.0 · حوالي 29 كيلوبايت · 13 ملف",
ff_h:"التثبيت (فايرفوكس)",
ff_p:"محتاج فايرفوكس 128 أو أحدث على كمبيوتر. ده بيثبّت الإضافة كإضافة مؤقتة. فايرفوكس بيشيلها لما تقفله وتفتحه تاني، وتحتاج تحمّلها من الأول. مش هتفضل غير لو الإضافة موقّعة من موزيلا، والنسخة دي مش موقّعة.",
fi1:"نزّل ملف فايرفوكس وفك الضغط. هتلاقي فولدر اسمه <code>flight-strike-engine-firefox</code>.",
fi2:"في فايرفوكس افتح <code>about:debugging#/runtime/this-firefox</code>.",
fi3:"دوس <b>Load Temporary Add-on...</b>",
fi4:"افتح الفولدر اللي فكيته واختار الملف <code>manifest.json</code>.",
fi5:"دوس على أيقونة الإضافة في شريط الأدوات (أو من قايمة قطعة البازل). لوحة التحكم هتفتح في تاب كاملة. لو الأيقونة مخبية، ثبّتها من قايمة البازل.",
ff_meta:"الإصدار 2.1.0 · فايرفوكس 128+ · مؤقتة لحد ما توقّع",
ff_phone:"فايرفوكس للأندرويد مش مدعوم في النسخة دي.",
guide:"الدليل الكامل (PDF بالعربي)",
phone:"على الموبايل؟ كروم على أندرويد وiOS مش بيحمّل إضافات Unpacked. استخدم كروم على كمبيوتر.",
lim_h:"القيود بصراحة",
l1:"<b>المواقع بتتغير.</b> القراية من الصفحة معتمدة على شكل نتايج كاياك وجوجل. أي تغيير في التصميم ممكن يبوّظها لحد ما تتصلح.",
l3:"<b>كابتشا وحظر.</b> متوقعهم في التشغيلات الطويلة. المحرك بيوقف ويطلب منك تحلها. قاعدة بيانات كاملة على ٣ مواقع ممكن تاخد ساعة أو أكتر.",
l4:"<b>قواعد شركات الطيران.</b> تذاكر الـ throwaway والـ fuel dump غالبًا بتخالف شروط شركات الطيران. التذكرة ممكن تتلغي من غير استرداد وحسابات الولاء ممكن تتعرض للخطر. متسافرش أبدًا على رحلة ناوي تفوّتها لو باقي التذكرة معتمد عليها. استخدم الأداة للاستكشاف والمقارنة، والحجز على مسؤوليتك.",
l5:"<b>مفيش توفير مضمون.</b> خطوط البداية اشتغلت قبل كده. ده مش وعد إنها شغالة النهاردة.",
l6:"<b>مش رسمية.</b> مش تابعة لجوجل ولا كاياك ولا مونوندو ولا سكاي سكانر ولا أي شركة طيران.",
foot_l:"رخصة MIT · من تطوير أيمن أكرم",foot_docs:"README بالعربي"
}};
var nodes=document.querySelectorAll('[data-i18n]');
nodes.forEach(function(n){T.en[n.dataset.i18n]=n.innerHTML;});
function set(l){
  document.documentElement.lang=l;
  document.documentElement.dir=l==='ar'?'rtl':'ltr';
  nodes.forEach(function(n){var v=T[l][n.dataset.i18n];if(v!==undefined)n.innerHTML=v;});
  document.getElementById('btn-en').setAttribute('aria-pressed',l==='en');
  document.getElementById('btn-ar').setAttribute('aria-pressed',l==='ar');
  document.title=l==='ar'?'Flight Strike & 3X Business Engine · إضافة كروم':'Flight Strike & 3X Business Engine';
  try{localStorage.setItem('lang',l);}catch(e){}
}
var REL=null;
function esc(x){return String(x).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
function renderRel(){
  if(!REL)return;var l=document.documentElement.lang==='ar'?'ar':'en';
  var h=REL.releases.map(function(r){var lt=r.version===REL.latest;
    var notes=(r.notes[l]||r.notes.en||[]).map(function(n){return '<li>'+esc(n)+'</li>';}).join('');
    return '<article class="rel'+(lt?' latest':'')+'"><div class="rel-top"><h3>v'+esc(r.version)+'</h3>'+(lt?'<span class="tag">'+(l==='ar'?T.ar.rel_latest:'Latest')+'</span>':'')+'<span class="rel-date">'+esc(r.date)+'</span><a class="btn small" href="'+esc(r.file)+'" download>'+(l==='ar'?T.ar.rel_dl:'Download')+'</a></div><ul>'+notes+'</ul></article>';}).join('');
  document.getElementById('rel-list').innerHTML=h;
  var cur=REL.releases.filter(function(r){return r.version===REL.latest;})[0];
  if(cur){var cf=(cur.files&&cur.files.chrome)||cur.file;document.querySelectorAll('a.btn[download][data-i18n=cta_dl]').forEach(function(b){b.href=cf;});if(cur.files&&cur.files.firefox)document.querySelectorAll('a.btn[download][data-ff]').forEach(function(b){b.href=cur.files.firefox;});}
}
var _set=set;set=function(l){_set(l);renderRel();};
document.querySelectorAll('[data-lang]').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.lang);});});
var q=(location.search.match(/lang=(en|ar)/)||[])[1];
var s;try{s=localStorage.getItem('lang');}catch(e){}
var l=q||s||((navigator.language||'').toLowerCase().indexOf('ar')===0?'ar':'en');
if(l==='ar')set('ar');
fetch('releases.json').then(function(r){return r.json();}).then(function(j){REL=j;renderRel();}).catch(function(){});
})();
