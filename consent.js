/* Consent message and Google consent signals for this site.
   Load this file in <head> BEFORE the AdSense script.
   It saves the visitor's choice in the browser and tells Google. */
(function () {
  "use strict";

  var KEY = "adConsent";
  var GRANTED = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" };
  var DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }

  /* Default: no ad cookies until the visitor says yes. */
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500
  });

  function read() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function save(value) {
    try { window.localStorage.setItem(KEY, value); } catch (e) {}
  }

  if (read() === "granted") {
    window.gtag("consent", "update", GRANTED);
  }

  var CSS = [
    "#consent-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#171a1f;color:#e8eaed;",
    "border-top:1px solid #2c313a;box-shadow:0 -6px 24px rgba(0,0,0,.45);",
    "font:15px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;}",
    "#consent-bar .in{max-width:980px;margin:0 auto;padding:16px 20px;display:flex;gap:16px 22px;align-items:center;flex-wrap:wrap;}",
    "#consent-bar p{margin:0;flex:1 1 420px;min-width:260px;color:#c3c7cd;}",
    "#consent-bar b{color:#e8eaed;}",
    "#consent-bar a{color:#5b8cff;}",
    "#consent-bar .btns{display:flex;gap:10px;flex-wrap:wrap;}",
    "#consent-bar button{font:inherit;font-weight:600;min-height:44px;padding:10px 22px;border-radius:10px;",
    "border:1px solid #333842;background:#22262d;color:#e8eaed;cursor:pointer;}",
    "#consent-bar button:hover{border-color:#5b8cff;}",
    "#consent-bar button.ok{background:#5b8cff;border-color:#5b8cff;color:#fff;}",
    "#consent-bar button:focus-visible{outline:2px solid #5b8cff;outline-offset:2px;}",
    "body.consent-open{padding-bottom:150px;}",
    "@media(max-width:560px){#consent-bar .in{padding:14px 16px;}#consent-bar button{flex:1 1 auto;}",
    "body.consent-open{padding-bottom:210px;}}"
  ].join("");

  var HTML =
    '<div class="in">' +
      '<p><b>Ads and cookies.</b> This site uses Google AdSense. ' +
      'If you accept, Google and its partners can use cookies to show ads based on your visits. ' +
      'If you reject, the games still work and ads will not use those cookies. ' +
      '<a href="/privacy.html">Privacy policy</a></p>' +
      '<div class="btns">' +
        '<button type="button" class="ok" data-c="granted">Accept</button>' +
        '<button type="button" data-c="denied">Reject</button>' +
      '</div>' +
    '</div>';

  function injectCss() {
    if (document.getElementById("consent-css")) return;
    var style = document.createElement("style");
    style.id = "consent-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function choose(value) {
    save(value);
    window.gtag("consent", "update", value === "granted" ? GRANTED : DENIED);
    var bar = document.getElementById("consent-bar");
    if (document.body) document.body.classList.remove("consent-open");
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
  }

  function open() {
    if (!document.body || document.getElementById("consent-bar")) return;
    injectCss();
    var bar = document.createElement("div");
    bar.id = "consent-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Ad and cookie choice");
    bar.innerHTML = HTML;
    document.body.classList.add("consent-open");
    document.body.appendChild(bar);

    var buttons = bar.querySelectorAll("button[data-c]");
    for (var i = 0; i < buttons.length; i++) {
      (function (button) {
        button.addEventListener("click", function () {
          choose(button.getAttribute("data-c"));
        });
      })(buttons[i]);
    }
  }

  /* Show the message on the first visit. */
  if (!read()) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", open);
    } else {
      open();
    }
  }

  /* Any element with data-consent-open reopens the message, so a visitor can change the choice. */
  window.openAdConsent = open;

  document.addEventListener("click", function (event) {
    var el = event.target;
    while (el && el !== document.body) {
      if (el.getAttribute && el.getAttribute("data-consent-open") !== null) {
        event.preventDefault();
        open();
        return;
      }
      el = el.parentNode;
    }
  });
})();
