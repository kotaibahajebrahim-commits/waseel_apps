// يعمل داخل تطبيقي أندرويد فقط؛ لا يغيّر شيئاً في المتصفح
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins, OS = P.OneSignalCapacitor;
  var admin = /WaselAdminApp/.test(navigator.userAgent);
  var wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };

  var ready = OS.initialize({ appId: admin ? "__OS_ADMIN_APP_ID__" : "__OS_APP_ID__" }).then(function () {
    return OS.requestPermission({ fallbackToSettings: false });
  }).then(function () {
    return OS.addTags({ tags: { app: admin ? "admin" : "customer" } });
  });

  // معرّف اشتراك الجهاز؛ قد يتأخر قليلاً في أول تشغيل
  function pushId(tries) {
    if (tries === undefined) tries = 8;
    return ready.then(function () { return OS.getPushSubscriptionId(); }).then(function (r) {
      if (r.id && r.id.indexOf("local-") !== 0) return r.id;
      return tries > 0 ? wait(1500).then(function () { return pushId(tries - 1); }) : "";
    });
  }

  function register(inv) {
    return pushId().then(function (id) {
      if (id) return fetch("/api/push", { method: "POST", body: JSON.stringify({ inv: inv, os: id }) });
    }).catch(function () {});
  }

  function saveImage(dataUrl, name) {
    var M = P.Media, album = "Wasel";
    return M.getAlbumsPath().then(function (r) {
      return M.createAlbum({ name: album }).catch(function () {}).then(function () {
        return M.savePhoto({ path: dataUrl, albumIdentifier: r.path + "/" + album, fileName: name });
      });
    });
  }

  function shareImage(dataUrl, name) {
    return P.Filesystem.writeFile({ path: name + ".png", data: dataUrl.split(",")[1], directory: "CACHE" }).then(function (f) {
      return P.Share.share({ title: name, files: [f.uri] });
    });
  }

  window.WaselNative = { admin: admin, pushId: pushId, register: register, saveImage: saveImage, shareImage: shareImage };

  if (!admin) {
    var list = [];
    try { list = JSON.parse(localStorage.getItem("wasel_orders")) || []; } catch (e) {}
    list.slice(0, 10).forEach(function (o) { register(o.inv); });
    pushId().catch(function () {});
  }
})();
