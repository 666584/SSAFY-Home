(function bootstrapApp() {
  if (window.__SSAFY_BOOTSTRAPPED__) return;
  window.__SSAFY_BOOTSTRAPPED__ = true;

  window.key_vworld = window.APP_CONFIG?.VWORLD_API_KEY || "";
  window.key_data = window.APP_CONFIG?.DATA_API_KEY || "";

  const kakaoKey = window.APP_CONFIG?.KAKAO_JS_KEY;
  if (!kakaoKey) {
    console.error("[SSAFY Home] KAKAO_JS_KEY is not set.");
    return;
  }

  if (window.kakao?.maps) return;
  if (document.querySelector('script[data-kakao-sdk="true"]')) return;

  const sdkScript = document.createElement("script");
  sdkScript.type = "text/javascript";
  sdkScript.dataset.kakaoSdk = "true";
  sdkScript.src = `https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${encodeURIComponent(kakaoKey)}&libraries=services`;
  sdkScript.onload = () => {
    kakao.maps.load(() => {
      if (document.querySelector('script[data-kakao-app="true"]')) return;
      const appScript = document.createElement("script");
      appScript.dataset.kakaoApp = "true";
      appScript.src = "js/property/kakao.js";
      document.body.appendChild(appScript);
    });
  };
  document.head.appendChild(sdkScript);
})();
