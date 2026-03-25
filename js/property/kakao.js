const mapContainer = document.getElementById("map");
const mapOption = {
  center: new kakao.maps.LatLng(33.450701, 126.570667),
  level: 3,
};
const map = new kakao.maps.Map(mapContainer, mapOption);
const geocoder = new kakao.maps.services.Geocoder();

const markers = [];
let markerClickHandler = null;

const isValidKoreaCoord = (x, y) => 124.5 <= x && x <= 132 && 33.0 <= y && y <= 38.6;

const clearMarkers = () => {
  markers.forEach((item) => {
    item.infowindow.close();
    item.marker.setMap(null);
  });
  markers.length = 0;
};

const hasMarkerId = (id) => markers.some((item) => item.info.id === id);

const geocodeAddress = (info) =>
  new Promise((resolve) => {
    geocoder.addressSearch(info.address, (result, status) => {
      if (status === kakao.maps.services.Status.OK) {
        info.x = Number(result[0].x);
        info.y = Number(result[0].y);
      } else {
        info.x = -1;
        info.y = -1;
      }
      resolve();
    });
  });

const setOverlay = (info, bounds) => {
  const coords = new kakao.maps.LatLng(info.y, info.x);
  bounds.extend(coords);

  const marker = new kakao.maps.Marker({ map: map, position: coords });
  const infowindow = new kakao.maps.InfoWindow({
    content: `<div style="padding:6px 10px;font-size:12px;color:#111;background:#fff;border-radius:6px;">${info.label || "매물"}</div>`,
  });

  kakao.maps.event.addListener(marker, "mouseover", () => infowindow.open(map, marker));
  kakao.maps.event.addListener(marker, "mouseout", () => infowindow.close());
  kakao.maps.event.addListener(marker, "click", () => {
    map.panTo(coords);
    if (typeof markerClickHandler === "function") {
      markerClickHandler(info);
    }
  });

  markers.push({ marker, infowindow, info });
};

window.updateMap = async (infos = [], options = {}) => {
  markerClickHandler = options.onMarkerClick || null;
  const append = Boolean(options.append);

  if (!append) {
    clearMarkers();
  }

  if (!Array.isArray(infos) || infos.length === 0) return;

  const bounds = new kakao.maps.LatLngBounds();
  try {
    const geocodeTargets = infos.filter((info) => !info.x || !info.y);
    await Promise.all(geocodeTargets.map((info) => geocodeAddress(info)));

    let validCount = 0;
    for (const info of infos) {
      if (append && info.id && hasMarkerId(info.id)) continue;

      const x = Number(info.x);
      const y = Number(info.y);
      if (isValidKoreaCoord(x, y)) {
        info.x = x;
        info.y = y;
        setOverlay(info, bounds);
        validCount += 1;
      }
    }

    if (!append && validCount > 0) {
      map.setBounds(bounds);
    }
  } catch (e) {
    console.log(e);
  }
};

window.focusMarkerById = (id) => {
  const found = markers.find((item) => item.info.id === id);
  if (!found) return;
  map.panTo(found.marker.getPosition());
  if (typeof markerClickHandler === "function") {
    markerClickHandler(found.info);
  }
};
