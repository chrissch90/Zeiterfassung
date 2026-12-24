/* Nur in der Test-APK: Teilen von Dateien ueber das Android-Menue. Die Web-App selbst bleibt unveraendert. */
(function(){
 try{
  if(window.__atwHook||!window.Capacitor||!window.Capacitor.isNativePlatform||!window.Capacitor.isNativePlatform())return;
  window.__atwHook=1;
  var P=window.Capacitor.Plugins||{};
  var b64=function(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var s=String(r.result);ok(s.slice(s.indexOf(',')+1))};r.onerror=function(){no(r.error)};r.readAsDataURL(f)})};
  navigator.canShare=function(d){return !!(d&&d.files&&d.files.length&&P.Filesystem&&P.Share)};
  navigator.share=async function(d){
   var f=d.files[0],nm=f.name;
   var data=await b64(f);
   await P.Filesystem.writeFile({path:nm,data:data,directory:'CACHE'});
   var u=await P.Filesystem.getUri({path:nm,directory:'CACHE'});
   try{await P.Share.share({title:d.title||nm,dialogTitle:'Senden',files:[u.uri]})}
   catch(e){var m=String((e&&(e.message||e.errorMessage))||e);if(/cancel/i.test(m)){var a=new Error('abbruch');a.name='AbortError';throw a}throw e}
  };
 }catch(e){}
})();
