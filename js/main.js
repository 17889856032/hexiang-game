/* =========================================================
   启动
   ========================================================= */
(function () {
  'use strict';
  var Z = window.ZX;

  function boot() {
    var had = Z.load();
    if (window.ZXBusiness) {
      try { window.ZXBusiness.init(); } catch (e) { console.warn('经营档案初始化失败', e); }
    }
    var caught = Z.offlineCatchUp();
    Z.updateHUD();

    if (!had || !Z.state().started) {
      Z.router.go('splash', {}, { instant: true });
    } else {
      Z.router.go('hub', {}, { instant: true });
      if (caught > 0) {
        Z.UI.toast('你离开的这些日子，珠子在阴凉处又干了一分', 'codex');
      }
    }

    // 页签切回时补算离线
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && Z.state().started) {
        var n = Z.offlineCatchUp();
        if (n > 0) Z.updateHUD();
      }
    });

    // 首次触摸时唤醒声息
    var wake = function () {
      Z.sound.init();
      Z.sound.resume();
      document.removeEventListener('pointerdown', wake);
      document.removeEventListener('keydown', wake);
    };
    document.addEventListener('pointerdown', wake);
    document.addEventListener('keydown', wake);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
