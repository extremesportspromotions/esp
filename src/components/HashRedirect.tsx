// /#enquire and /#how-it-works open those sections on the homepage again (enquiry removal prep, 16 Dec 2026).
// Only the public club map links, /#find-a-club and /#map, still go on to the map on /find-a-coach.
// A server redirect can't see the part after the #, so the browser sends those visitors on here.
// Plain inline script, loaded before Next.js code, so it runs as the page is parsed (no hydration needed).
// It also listens for later hash changes and for client-side navigation back to /.
const CODE = `(function(){
if(window.__espHashForward)return;window.__espHashForward=1;
// There is no #map section; the map is #find-a-club.
var MOVED={"find-a-club":"find-a-club","map":"find-a-club"};
function go(){
  var p=window.location.pathname;
  if(p!=="/"&&p!=="")return;
  var h=(window.location.hash||"").replace(/^#/,"");
  if(!MOVED[h])return;
  window.location.replace("/find-a-coach"+window.location.search+"#"+MOVED[h]);
}
go();
window.addEventListener("hashchange",go);
window.addEventListener("popstate",go);
var push=history.pushState;
history.pushState=function(){var r=push.apply(this,arguments);setTimeout(go,0);return r;};
})();`;

export default function HashRedirect() {
  return <script id="esp-hash-forward" dangerouslySetInnerHTML={{ __html: CODE }} />;
}
