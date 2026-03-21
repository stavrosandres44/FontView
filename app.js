(function(){
"use strict";

// I18N
var i18n = {
  es:{uploadTitle:"Arrastra tu archivo de fuente aquí",uploadSub:"o haz clic para seleccionar",selectFile:"Seleccionar Archivo",searchPlaceholder:"Buscar por nombre, hex, código o categoría…",searchPlaceholderShort:"Buscar nombre, hex, categoría…",searchEmpty:"Escribe para buscar",searchNoResults:"Sin resultados",searchHintCat:"categoría: Mayúsculas",sortCategory:"Categoría",details:"Detalles",information:"Información",name:"Nombre",creator:"Creador",creationDate:"Fecha de creación",license:"Disponibilidad de uso",settings:"Configuración",preferences:"Preferencias",language:"Idioma",themeDesc:"Selecciona la apariencia",cacheDesc:"Gestiona los datos almacenados",clearCacheSub:"Elimina las preferencias",clearBtn:"Limpiar",preloadSub:"Precarga recursos",prefDesc:"Personaliza el comportamiento",sortOrder:"Orden de fuentes",sortOrderSub:"Orden predeterminado",defaultColor:"Color predeterminado",defaultColorSub:"Color de los caracteres",defaultSize:"Tamaño predeterminado",defaultSizeSub:"Tamaño de los caracteres",langDesc:"Selecciona el idioma",analyzing:"Analizando Fuente",copied:"Copiado",copy:"Copiar",close:"Cerrar",unsupported:"Formato no soportado",cacheCleaned:"Cache limpiado",preloadOn:"Preload activado",preloadOff:"Preload desactivado",sortSaved:"Orden guardado",noCreator:"No especificado",noDate:"No disponible",noLicense:"No especificada",allChars:"Todos los caracteres",nothingToCopy:"Nada que copiar",linkCopied:"Enlace copiado",langChanged:"Idioma cambiado",error:"Error"},
  en:{uploadTitle:"Drag your font file here",uploadSub:"or click to select",selectFile:"Select File",searchPlaceholder:"Search by name, hex, code or category…",searchPlaceholderShort:"Search name, hex, category…",searchEmpty:"Type to search",searchNoResults:"No results",searchHintCat:"category: Uppercase",sortCategory:"Category",details:"Details",information:"Information",name:"Name",creator:"Creator",creationDate:"Creation date",license:"Usage availability",settings:"Settings",preferences:"Preferences",language:"Language",themeDesc:"Select appearance",cacheDesc:"Manage stored data",clearCacheSub:"Remove preferences",clearBtn:"Clear",preloadSub:"Preload resources",prefDesc:"Customize behavior",sortOrder:"Font order",sortOrderSub:"Default order",defaultColor:"Default color",defaultColorSub:"Character color",defaultSize:"Default size",defaultSizeSub:"Character size",langDesc:"Select language",analyzing:"Analyzing Font",copied:"Copied",copy:"Copy",close:"Close",unsupported:"Unsupported format",cacheCleaned:"Cache cleared",preloadOn:"Preload enabled",preloadOff:"Preload disabled",sortSaved:"Sort saved",noCreator:"Not specified",noDate:"Not available",noLicense:"Not specified",allChars:"All characters",nothingToCopy:"Nothing to copy",linkCopied:"Link copied",langChanged:"Language changed",error:"Error"}
};
var lang = localStorage.getItem("fv-lang") || "es";
function t(k){ return (i18n[lang] && i18n[lang][k]) || i18n.es[k] || k; }
function applyI18n(){
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function(el){ el.placeholder = t(el.dataset.i18nPlaceholder); });
}

// STATE
var fontFamily, fontN=0, allChars=[], sects={}, uColor=false, sIdx=-1, scrollLock=false;
var meta={}, currentSort="default", ctxMenu=null, uploadPopupOpen=false, snavObserver=null;
var prefs = { sort:localStorage.getItem("fv-pref-sort")||"default", color:localStorage.getItem("fv-pref-color")||null, size:localStorage.getItem("fv-pref-size")||"36", preload:localStorage.getItem("fv-pref-preload")==="true" };

// HELPERS
function esc(s){ return s.replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c];}); }
function isDark(){ return document.documentElement.getAttribute("data-theme")==="dark"; }

function copyText(txt){
  try{ navigator.clipboard.writeText(txt); }
  catch(e){ var a=document.createElement("textarea");a.value=txt;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove(); }
}

// DOM
function $(id){ return document.getElementById(id); }

// CATEGORIES
function getCat(u){
  if(u<0x20||[0x20,0xa0,0x200b,0xfeff].indexOf(u)!==-1)return null;
  if(u>=0x41&&u<=0x5a)return"Mayúsculas";if(u>=0x61&&u<=0x7a)return"Minúsculas";if(u>=0x30&&u<=0x39)return"Números";
  if((u>=0x21&&u<=0x2f)||(u>=0x3a&&u<=0x40)||(u>=0x5b&&u<=0x60)||(u>=0x7b&&u<=0x7e))return"Puntuación";
  if(u>=0x80&&u<=0xbf)return"Símbolos Latinos";if(u>=0xc0&&u<=0xff)return"Acentuados";
  if(u>=0x100&&u<=0x24f)return"Latín Extendido";if(u>=0x250&&u<=0x2af)return"Fonética IPA";
  if(u>=0x2b0&&u<=0x2ff)return"Modificadores";if(u>=0x300&&u<=0x36f)return"Diacríticos";
  if(u>=0x370&&u<=0x3ff)return"Griego";if(u>=0x400&&u<=0x52f)return"Cirílico";
  if(u>=0x590&&u<=0x5ff)return"Hebreo";if(u>=0x600&&u<=0x6ff)return"Árabe";
  if(u>=0x1e00&&u<=0x1eff)return"Latín Ext. Adicional";if(u>=0x2000&&u<=0x206f)return"Puntuación General";
  if(u>=0x20a0&&u<=0x20cf)return"Monedas";if(u>=0x2100&&u<=0x214f)return"Símbolos Letras";
  if(u>=0x2190&&u<=0x21ff)return"Flechas";if(u>=0x2200&&u<=0x22ff)return"Matemáticos";
  if(u>=0x2300&&u<=0x23ff)return"Técnicos";if(u>=0x2500&&u<=0x257f)return"Recuadros";
  if(u>=0x25a0&&u<=0x25ff)return"Geométricos";if(u>=0x2600&&u<=0x26ff)return"Símbolos Misc.";
  if(u>=0x2700&&u<=0x27bf)return"Dingbats";if(u>=0xe000&&u<=0xf8ff)return"Uso Privado";
  if(u>=0xfb00&&u<=0xfb06)return"Ligaduras";return"Otros";
}
var CO=["Mayúsculas","Minúsculas","Números","Puntuación","Acentuados","Símbolos Latinos","Latín Extendido","Latín Ext. Adicional","Fonética IPA","Modificadores","Diacríticos","Griego","Cirílico","Hebreo","Árabe","Puntuación General","Monedas","Símbolos Letras","Flechas","Matemáticos","Técnicos","Recuadros","Geométricos","Símbolos Misc.","Dingbats","Ligaduras","Uso Privado","Otros"];
function sortCats(){ return Object.keys(sects).sort(function(a,b){ return (CO.indexOf(a)<0?999:CO.indexOf(a))-(CO.indexOf(b)<0?999:CO.indexOf(b)); }); }
function isFlatSort(){ return["az","za","unicode","unicode-desc"].indexOf(currentSort)!==-1; }
function getSortedChars(){
  var c=allChars.slice(),l=lang==="en"?"en":"es";
  if(currentSort==="az")c.sort(function(a,b){return a.c.localeCompare(b.c,l);});
  else if(currentSort==="za")c.sort(function(a,b){return b.c.localeCompare(a.c,l);});
  else if(currentSort==="unicode")c.sort(function(a,b){return a.u-b.u;});
  else if(currentSort==="unicode-desc")c.sort(function(a,b){return b.u-a.u;});
  return c;
}

// TOAST
function toast(m,typ){
  var tc=$("toastC"); if(!tc)return;
  var el=document.createElement("div");el.className="toast";
  var isS=typ==="error"||typ==="success";
  var ic=typ==="error"?"error":typ==="success"?"check_circle":"add_circle";
  var ex=(!isS&&typ&&fontFamily)?'<span class="tc" style="font-family:\''+fontFamily+'\'">'+esc(typ)+'</span>':"";
  el.innerHTML='<span class="mi">'+ic+'</span><span>'+m+'</span>'+ex;
  tc.appendChild(el);
  setTimeout(function(){el.classList.add("out");el.onanimationend=function(){el.remove();};},1200);
}

// THEME
function setTheme(dark,anim){
  if(anim)document.documentElement.classList.add("theme-shift");
  document.documentElement.setAttribute("data-theme",dark?"dark":"light");
  localStorage.setItem("fv-t",dark?"dark":"light");
  var ti=$("themeIcon"); if(ti)ti.textContent=dark?"light_mode":"dark_mode";
  if(!uColor){var c=dark?"#ffffff":"#000000";var cp=$("colorPicker"),cl=$("colorLbl");if(cp)cp.value=c;if(cl)cl.textContent=c.toUpperCase();updateColors(c);}
  document.querySelectorAll(".theme-card").forEach(function(tc){tc.classList.toggle("active",tc.dataset.themeVal===(dark?"dark":"light"));});
  if(anim)setTimeout(function(){document.documentElement.classList.remove("theme-shift");},600);
}
function updateColors(c){document.querySelectorAll(".char-display").forEach(function(e){e.style.color=c;});}

// RENDER
function render(){
  var sec=$("sections"); if(!sec)return; sec.innerHTML="";
  if(isFlatSort()){renderFlat();return;}
  var cc=$("colorPicker").value, cs=$("sizeSlider").value+"px";
  sortCats().forEach(function(cat){
    var s=document.createElement("div");s.className="char-section";s.id="s-"+cat.replace(/\s+/g,"-");s.dataset.cat=cat;
    s.innerHTML='<div class="section-header"><span class="mi">expand_more</span><h3>'+esc(cat)+'</h3><span class="section-count">'+sects[cat].length+'</span></div><div class="grid-wrap"><div class="grid-inner"><div class="char-grid"></div></div></div>';
    s.querySelector(".section-header").onclick=function(){s.classList.toggle("collapsed");};
    var g=s.querySelector(".char-grid"),f=document.createDocumentFragment();
    sects[cat].forEach(function(ch){f.appendChild(mkCard(ch,cc,cs));});
    g.appendChild(f);sec.appendChild(s);
  });
}
function renderFlat(){
  var chars=getSortedChars(),sec=$("sections");
  var s=document.createElement("div");s.className="char-section";
  s.innerHTML='<div class="section-header"><span class="mi">expand_more</span><h3>'+t("allChars")+'</h3><span class="section-count">'+chars.length+'</span></div><div class="grid-wrap"><div class="grid-inner"><div class="char-grid"></div></div></div>';
  s.querySelector(".section-header").onclick=function(){s.classList.toggle("collapsed");};
  var g=s.querySelector(".char-grid"),cc=$("colorPicker").value,cs=$("sizeSlider").value+"px",f=document.createDocumentFragment();
  chars.forEach(function(ch){f.appendChild(mkCard(ch,cc,cs));});
  g.appendChild(f);sec.appendChild(s);
}
function mkCard(ch,cc,cs){
  var card=document.createElement("div");card.className="char-card";
  card.innerHTML='<span class="char-display" style="font-family:\''+fontFamily+'\';color:'+cc+';font-size:'+cs+'">'+esc(ch.c)+'</span><span class="char-code">U+'+ch.hex+'</span><div class="cov"><span class="mi" style="font-size:12px;color:inherit">check</span>OK</div>';
  card.onclick=function(){copyText(ch.c);card.classList.add("copied");setTimeout(function(){card.classList.remove("copied");},400);toast(t("copied"),ch.c);};
  return card;
}

// NAV
function buildNav(){
  var sn=$("snav"), hs=$("headerSnav");
  if(!sn||!hs)return;
  sn.innerHTML=""; hs.innerHTML=""; hs.classList.remove("visible");
  if(isFlatSort()){
    var p=document.createElement("button");p.className="npill active";p.textContent=t("allChars")+" ("+allChars.length+")";
    sn.appendChild(p); return;
  }
  sortCats().forEach(function(cat){
    function mkPill(){
      var pill=document.createElement("button");pill.className="npill";pill.textContent=cat;pill.dataset.cat=cat;
      pill.onclick=function(){scrollLock=true;document.querySelectorAll(".npill").forEach(function(x){x.classList.toggle("active",x.dataset.cat===cat);});goSec(cat);};
      return pill;
    }
    sn.appendChild(mkPill());
    hs.appendChild(mkPill());
  });
}

function goSec(cat){
  var el=document.getElementById("s-"+cat.replace(/\s+/g,"-"));if(!el)return;
  var hdr=$("appHeader"), hh=hdr?hdr.offsetHeight:60;
  window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-hh-10,behavior:"smooth"});
  clearTimeout(goSec._t);goSec._t=setTimeout(function(){scrollLock=false;},700);
}

function setupStickyNav(){
  if(snavObserver)snavObserver.disconnect();
  var hs=$("headerSnav"),sw=$("snavWrap"),hdr=$("appHeader"),cnt=$("content");
  if(!hs||!sw||!hdr){return;}
  if(!allChars.length||isFlatSort()){hs.classList.remove("visible");return;}
  var margin=hdr.offsetHeight;
  snavObserver=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      var show=!e.isIntersecting && cnt && cnt.style.display!=="none";
      hs.classList.toggle("visible",show);
    });
  },{rootMargin:"-"+margin+"px 0px 0px 0px",threshold:0});
  snavObserver.observe(sw);
}

// LOAD FONT
function loadFont(file){
  var ext="."+file.name.split(".").pop().toLowerCase();
  if([".ttf",".otf",".woff",".woff2"].indexOf(ext)===-1){toast(t("unsupported"),"error");return;}
  var lov=$("loadOv"); if(lov)lov.style.display="flex";

  file.arrayBuffer().then(function(ab){
    var font;
    try{font=opentype.parse(ab);}catch(err){console.error(err);toast(t("error"),"error");if(lov)lov.style.display="none";return;}
    fontN++;fontFamily="F"+fontN;
    var ff=new FontFace(fontFamily,ab.slice(0));
    return ff.load().then(function(){
      document.fonts.add(ff);
      allChars=[];sects={};
      for(var i=0;i<font.glyphs.length;i++){
        var g=font.glyphs.get(i);if(g.unicode==null)continue;
        var cat=getCat(g.unicode);if(!cat)continue;
        var hex=g.unicode.toString(16).toUpperCase();while(hex.length<4)hex="0"+hex;
        var obj={c:String.fromCodePoint(g.unicode),u:g.unicode,n:g.name||"",cat:cat,hex:hex};
        allChars.push(obj);if(!sects[cat])sects[cat]=[];sects[cat].push(obj);
      }
      Object.keys(sects).forEach(function(k){sects[k].sort(function(a,b){return a.u-b.u;});});

      var nm=font.names,gn=function(v){if(!v)return null;if(typeof v==="string")return v;return v.en||Object.values(v)[0]||null;};
      var fn=gn(nm.fontFamily)||gn(nm.fullName)||file.name.replace(/\.[^.]+$/,"");
      var sf=gn(nm.fontSubfamily)||"";
      var cd=null;
      try{if(font.tables&&font.tables.head&&font.tables.head.created){var ep=new Date(1904,0,1);var d=new Date(ep.getTime()+font.tables.head.created*1000);if(d.getFullYear()>1970)cd=d.toLocaleDateString(lang==="en"?"en-US":"es-ES",{year:"numeric",month:"long",day:"numeric"});}}catch(e){}
      meta={name:fn,sub:sf,creator:gn(nm.designer)||gn(nm.manufacturer)||null,date:cd,license:gn(nm.license)||gn(nm.licenseURL)||null,size:Math.round(file.size/1024)};

      var fne=$("fontName"),fme=$("fontMeta");
      if(fne)fne.textContent=fn;
      if(fme)fme.textContent=(sf||"Regular")+" · "+allChars.length+" car. · "+meta.size+" KB";

      currentSort=prefs.sort;
      document.querySelectorAll(".sort-pill").forEach(function(p){p.classList.toggle("active",p.dataset.sort===currentSort);});
      var cp=$("colorPicker"),cl=$("colorLbl"),ss=$("sizeSlider"),sl=$("sizeLbl");
      if(prefs.color&&cp){uColor=true;cp.value=prefs.color;if(cl)cl.textContent=prefs.color.toUpperCase();}
      if(ss){ss.value=prefs.size;if(sl)sl.textContent=prefs.size+"px";}

      render();buildNav();

      var uz=$("uploadZone"),cnt=$("content"),tb=$("toolbar"),upb=$("uploadPopupBtn");
      if(uz)uz.style.display="none";
      if(cnt){cnt.style.display="block";cnt.style.animation="none";cnt.offsetHeight;cnt.style.animation="fadeUp .5s cubic-bezier(.16,1,.3,1)";}
      if(tb){tb.classList.add("visible");tb.style.animation="fadeUp .3s cubic-bezier(.16,1,.3,1)";}
      if(upb)upb.style.display="flex";

      setTimeout(setupStickyNav,150);
      if(lov)lov.style.display="none";
    });
  }).catch(function(err){console.error(err);toast(t("error"),"error");if(lov)lov.style.display="none";});
}

// SEARCH
function renderSR(q){
  var sr=$("searchRes");if(!sr)return;
  q=(q||"").trim();
  if(!q){sr.innerHTML='<div class="search-empty"><span class="mi">font_download</span><p>'+t("searchEmpty")+'</p></div>';return;}
  var ql=q.toLowerCase(),hq=q.replace(/^(0x|u\+|U\+|#)/,"").toLowerCase(),isH=/^[0-9a-f]{1,6}$/i.test(hq)&&hq.length>=2;
  var r=allChars.filter(function(c){return c.c.toLowerCase().indexOf(ql)!==-1||c.n.toLowerCase().indexOf(ql)!==-1||c.cat.toLowerCase().indexOf(ql)!==-1||("u+"+c.hex.toLowerCase()).indexOf(ql)!==-1||(isH&&c.hex.toLowerCase().indexOf(hq)!==-1);}).slice(0,120);
  if(!r.length){sr.innerHTML='<div class="search-empty"><span class="mi">search_off</span><p>'+t("searchNoResults")+'</p></div>';return;}
  var groups={},co=[];r.forEach(function(c){if(!groups[c.cat]){groups[c.cat]=[];co.push(c.cat);}groups[c.cat].push(c);});
  var cc=$("colorPicker")?$("colorPicker").value:"#000",html="";
  co.forEach(function(cat){
    html+='<div class="sr-group-header"><span class="sr-group-title">'+esc(cat)+'</span><span class="sr-group-count">'+groups[cat].length+'</span><div class="sr-group-line"></div></div>';
    groups[cat].forEach(function(c){html+='<div class="sr-item" data-c="'+esc(c.c)+'"><div class="sr-char" style="font-family:\''+fontFamily+'\';color:'+cc+'">'+esc(c.c)+'</div><div class="sr-info"><div class="sr-name">'+esc(c.n||c.c)+'</div><div class="sr-code">U+'+c.hex+'</div></div><span class="sr-cat">'+esc(c.cat)+'</span></div>';});
  });
  sr.innerHTML=html;
  sr.querySelectorAll(".sr-item").forEach(function(it){it.onclick=function(){copyText(it.dataset.c);toast(t("copied"),it.dataset.c);};});
}

// MODALS
function closeModal(id){var m=$(id);if(!m)return;m.classList.add("closing");setTimeout(function(){m.style.display="none";m.classList.remove("closing");},200);}

// RESET
function reset(){
  var cnt=$("content"),tb=$("toolbar"),upb=$("uploadPopupBtn"),hs=$("headerSnav"),uz=$("uploadZone"),fi=$("fileInput"),sec=$("sections"),sn=$("snav");
  if(cnt)cnt.style.display="none";if(tb)tb.classList.remove("visible");if(upb)upb.style.display="none";
  if(hs){hs.classList.remove("visible");hs.innerHTML="";}
  uploadPopupOpen=false;var up=$("uploadPopup");if(up)up.style.display="none";
  if(uz){uz.style.display="block";uz.style.animation="none";uz.offsetHeight;uz.style.animation="fadeUp .5s cubic-bezier(.16,1,.3,1)";}
  if(fi)fi.value="";allChars=[];sects={};meta={};if(sec)sec.innerHTML="";if(sn)sn.innerHTML="";uColor=false;
  var c=isDark()?"#ffffff":"#000000",cp=$("colorPicker"),cl=$("colorLbl"),ss=$("sizeSlider"),sl=$("sizeLbl");
  if(cp)cp.value=c;if(cl)cl.textContent=c.toUpperCase();if(ss)ss.value=prefs.size;if(sl)sl.textContent=prefs.size+"px";
}

// ==========================================
//  INIT
// ==========================================
function init(){
  // Theme
  var sv=localStorage.getItem("fv-t");
  if(sv==="dark")document.documentElement.setAttribute("data-theme","dark");
  else if(!sv&&matchMedia("(prefers-color-scheme:dark)").matches)document.documentElement.setAttribute("data-theme","dark");
  setTheme(isDark(),false);
  applyI18n();

  // Scroll shadow
  addEventListener("scroll",function(){var h=$("appHeader");if(h)h.classList.toggle("scrolled",scrollY>3);},{passive:true});

  // Theme btn
  $("themeBtn").onclick=function(){setTheme(!isDark(),true);};

  // Upload popup
  $("uploadPopupBtn").onclick=function(e){e.stopPropagation();uploadPopupOpen=!uploadPopupOpen;$("uploadPopup").style.display=uploadPopupOpen?"block":"none";};
  $("uploadPopupSelect").onclick=function(){$("fileInput").click();uploadPopupOpen=false;$("uploadPopup").style.display="none";};
  $("uploadPopupDrop").onclick=function(){$("fileInput").click();uploadPopupOpen=false;$("uploadPopup").style.display="none";};
  $("uploadPopupDrop").ondragover=function(e){e.preventDefault();this.classList.add("drag-over");};
  $("uploadPopupDrop").ondragleave=function(e){e.preventDefault();this.classList.remove("drag-over");};
  $("uploadPopupDrop").ondrop=function(e){e.preventDefault();this.classList.remove("drag-over");if(e.dataTransfer.files[0]){loadFont(e.dataTransfer.files[0]);uploadPopupOpen=false;$("uploadPopup").style.display="none";}};
  document.addEventListener("click",function(e){if(uploadPopupOpen&&!$("uploadPopup").contains(e.target)&&!$("uploadPopupBtn").contains(e.target)){uploadPopupOpen=false;$("uploadPopup").style.display="none";}});

  // Main upload
  $("selectBtn").onclick=function(e){e.stopPropagation();$("fileInput").click();};
  $("uploadZone").onclick=function(){$("fileInput").click();};
  $("uploadZone").ondragover=function(e){e.preventDefault();this.classList.add("drag-over");};
  $("uploadZone").ondragleave=function(e){e.preventDefault();this.classList.remove("drag-over");};
  $("uploadZone").ondrop=function(e){e.preventDefault();this.classList.remove("drag-over");if(e.dataTransfer.files[0])loadFont(e.dataTransfer.files[0]);};
  $("fileInput").onchange=function(){if(this.files[0])loadFont(this.files[0]);};

  // Sort pills
  document.querySelectorAll(".sort-pill").forEach(function(btn){
    btn.onclick=function(){currentSort=btn.dataset.sort;document.querySelectorAll(".sort-pill").forEach(function(p){p.classList.toggle("active",p===btn);});render();buildNav();setupStickyNav();};
  });

  // Detail
  $("fontInfoBar").onclick=function(){
    $("dName").textContent=meta.name||" ";$("dName").classList.toggle("muted",!meta.name);
    $("dCreator").textContent=meta.creator||t("noCreator");$("dCreator").classList.toggle("muted",!meta.creator);
    $("dDate").textContent=meta.date||t("noDate");$("dDate").classList.toggle("muted",!meta.date);
    $("dLicense").textContent=meta.license||t("noLicense");$("dLicense").classList.toggle("muted",!meta.license);
    $("dPreview").style.fontFamily="'"+fontFamily+"'";$("dPreview").style.color=$("colorPicker").value;
    $("detailOv").style.display="flex";$("detailOv").classList.remove("closing");
  };
  $("detailX").onclick=function(){closeModal("detailOv");};
  $("detailOv").onclick=function(e){if(e.target===$("detailOv"))closeModal("detailOv");};

  // Settings
  $("settingsBtn").onclick=function(){
    $("prefSort").value=prefs.sort;
    var dc=prefs.color||(isDark()?"#ffffff":"#000000");$("prefColor").value=dc;$("prefColorLbl").textContent=dc.toUpperCase();
    $("prefSize").value=prefs.size;$("prefSizeLbl").textContent=prefs.size+"px";
    $("preloadToggle").checked=prefs.preload;
    document.querySelectorAll(".theme-card").forEach(function(tc){tc.classList.toggle("active",tc.dataset.themeVal===(isDark()?"dark":"light"));});
    document.querySelectorAll(".lang-card").forEach(function(lc){lc.classList.toggle("active",lc.dataset.langVal===lang);});
    $("settingsOv").style.display="flex";$("settingsOv").classList.remove("closing");
  };
  $("settingsX").onclick=function(){closeModal("settingsOv");};
  $("settingsOv").onclick=function(e){if(e.target===$("settingsOv"))closeModal("settingsOv");};

  // Settings tabs
  document.querySelectorAll(".settings-tab").forEach(function(tab){
    tab.onclick=function(){
      document.querySelectorAll(".settings-tab").forEach(function(t){t.classList.remove("active");});
      document.querySelectorAll(".settings-panel").forEach(function(p){p.classList.remove("active");});
      tab.classList.add("active");
      var p=document.querySelector('.settings-panel[data-panel="'+tab.dataset.tab+'"]');if(p)p.classList.add("active");
    };
  });
  document.querySelectorAll(".theme-card").forEach(function(tc){tc.onclick=function(){setTheme(tc.dataset.themeVal==="dark",true);};});
  document.querySelectorAll(".lang-card").forEach(function(lc){
    lc.onclick=function(){lang=lc.dataset.langVal;localStorage.setItem("fv-lang",lang);document.querySelectorAll(".lang-card").forEach(function(c){c.classList.toggle("active",c.dataset.langVal===lang);});applyI18n();if(allChars.length){render();buildNav();setupStickyNav();}toast(t("langChanged"),"success");};
  });
  $("clearCacheBtn").onclick=function(){localStorage.clear();prefs={sort:"default",color:null,size:"36",preload:false};$("prefSort").value="default";$("prefColor").value="#000000";$("prefColorLbl").textContent="#000000";$("prefSize").value="36";$("prefSizeLbl").textContent="36px";$("preloadToggle").checked=false;toast(t("cacheCleaned"),"success");};
  $("preloadToggle").onchange=function(){prefs.preload=this.checked;localStorage.setItem("fv-pref-preload",String(prefs.preload));toast(prefs.preload?t("preloadOn"):t("preloadOff"),"success");};
  $("prefSort").onchange=function(){prefs.sort=this.value;localStorage.setItem("fv-pref-sort",prefs.sort);toast(t("sortSaved"),"success");};
  $("prefColor").oninput=function(){prefs.color=this.value;$("prefColorLbl").textContent=prefs.color.toUpperCase();localStorage.setItem("fv-pref-color",prefs.color);};
  $("prefSize").oninput=function(){prefs.size=this.value;$("prefSizeLbl").textContent=prefs.size+"px";localStorage.setItem("fv-pref-size",prefs.size);};

  // Search
  $("searchBtn").onclick=function(){if(!allChars.length)return;$("searchOv").style.display="flex";$("searchOv").classList.remove("closing");sIdx=-1;$("searchIn").value="";renderSR("");requestAnimationFrame(function(){$("searchIn").focus();});};
  $("searchEsc").onclick=function(){closeModal("searchOv");};
  $("searchOv").onclick=function(e){if(e.target===$("searchOv"))closeModal("searchOv");};
  $("searchIn").oninput=function(){sIdx=-1;renderSR(this.value);};
  $("searchIn").onkeydown=function(e){
    var items=$("searchRes").querySelectorAll(".sr-item");
    if(e.key==="ArrowDown"){e.preventDefault();sIdx=Math.min(sIdx+1,items.length-1);items.forEach(function(it,i){it.classList.toggle("hl",i===sIdx);});if(sIdx>=0&&items[sIdx])items[sIdx].scrollIntoView({block:"nearest"});}
    else if(e.key==="ArrowUp"){e.preventDefault();sIdx=Math.max(sIdx-1,0);items.forEach(function(it,i){it.classList.toggle("hl",i===sIdx);});if(sIdx>=0&&items[sIdx])items[sIdx].scrollIntoView({block:"nearest"});}
    else if(e.key==="Enter"&&items.length){e.preventDefault();items[sIdx>=0?sIdx:0].click();}
    else if(e.key==="Escape")closeModal("searchOv");
  };

  // Controls
  $("colorPicker").oninput=function(){uColor=true;$("colorLbl").textContent=this.value.toUpperCase();updateColors(this.value);};
  $("sizeSlider").oninput=function(){var s=this.value+"px";$("sizeLbl").textContent=s;document.querySelectorAll(".char-display").forEach(function(e){e.style.fontSize=s;});};

  // Keys
  document.onkeydown=function(e){
    if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();$("searchBtn").click();}
    if(e.key==="/"&&["INPUT","TEXTAREA","SELECT"].indexOf(document.activeElement.tagName)===-1){e.preventDefault();$("searchBtn").click();}
    if(e.key==="Escape"){
      if(uploadPopupOpen){uploadPopupOpen=false;$("uploadPopup").style.display="none";}
      else if($("searchOv").style.display!=="none")closeModal("searchOv");
      else if($("settingsOv").style.display!=="none")closeModal("settingsOv");
      else if($("detailOv").style.display!=="none")closeModal("detailOv");
    }
  };

  // Scroll spy
  var spyT;
  addEventListener("scroll",function(){clearTimeout(spyT);spyT=setTimeout(function(){
    if(scrollLock||isFlatSort()||!allChars.length)return;
    var hdr=$("appHeader"),hh=(hdr?hdr.offsetHeight:60)+16,ac=null;
    document.querySelectorAll(".char-section").forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=hh&&r.bottom>hh)ac=s.dataset.cat;});
    if(ac)document.querySelectorAll(".npill").forEach(function(p){p.classList.toggle("active",p.dataset.cat===ac);});
  },70);},{passive:true});

  // Context menu
  var ctxM=null;
  function rmCtx(){if(ctxM){ctxM.remove();ctxM=null;}}
  document.addEventListener("contextmenu",function(e){
    e.preventDefault();rmCtx();ctxM=document.createElement("div");ctxM.className="ctx-menu";
    [{i:"content_copy",l:t("copy"),a:function(){var s=window.getSelection(),tx=s&&s.toString()?s.toString():"";if(tx){copyText(tx);toast(t("copied"),"success");}else toast(t("nothingToCopy"),"error");}},
     {i:"share",l:"Share",a:function(){if(navigator.share)navigator.share({title:"FontView"}).catch(function(){});else{copyText(location.href);toast(t("linkCopied"),"success");}}},
     {i:"print",l:"Print",a:function(){window.print();}}
    ].forEach(function(item,idx){
      if(idx>0){var sep=document.createElement("div");sep.className="ctx-sep";ctxM.appendChild(sep);}
      var el=document.createElement("div");el.className="ctx-menu-item";
      el.innerHTML='<span class="mi">'+item.i+'</span><span>'+item.l+'</span>';
      el.onclick=function(){rmCtx();item.a();};ctxM.appendChild(el);
    });
    document.body.appendChild(ctxM);
    var x=e.clientX,y=e.clientY,mw=ctxM.offsetWidth,mh=ctxM.offsetHeight;
    if(x+mw>innerWidth)x=innerWidth-mw-8;if(y+mh>innerHeight)y=innerHeight-mh-8;
    ctxM.style.left=Math.max(4,x)+"px";ctxM.style.top=Math.max(4,y)+"px";
  });
  document.addEventListener("click",function(e){if(ctxM&&!ctxM.contains(e.target))rmCtx();});
  document.addEventListener("scroll",rmCtx,{passive:true});
}

// Start
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();

})();