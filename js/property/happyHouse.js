(() => {
  if (window.__HAPPY_HOUSE_INIT__) return;
  window.__HAPPY_HOUSE_INIT__ = true;

  const sido = document.querySelector("#sido");
  const gugun = document.querySelector("#gugun");
  const dong = document.querySelector("#dong");
  const aptSearchBtn = document.querySelector("#btn_apt_search");
  const tradeTypeSelect = document.querySelector("#tradeType");
  const housingKeywordInput = document.querySelector("#housingKeyword");
  const dealYearSelect = document.querySelector("#dealYear");
  const dealMonthSelect = document.querySelector("#dealMonth");
  const transactionList = document.querySelector("#transactionList");
  const loadMoreBtn = document.querySelector("#loadMoreBtn");
  const txnCount = document.querySelector("#txnCount");
  const dealDetail = document.querySelector("#dealDetail");

  if (!sido || !gugun || !dong) {
    console.error("Region select elements are missing.");
    return;
  }

  if (typeof updateSelect !== "function" || typeof getFetch !== "function" || typeof getLabel !== "function") {
    console.error("common.js helpers are missing.");
    return;
  }

  const key_vworld = window.key_vworld || window.APP_CONFIG?.VWORLD_API_KEY || "";
  const key_data = window.key_data || window.APP_CONFIG?.DATA_API_KEY || "";
  const key_apt_rent = window.APP_CONFIG?.APT_RENT_API_KEY || "";
  const key_rh_trade = window.APP_CONFIG?.RH_TRADE_API_KEY || "";
  const key_rh_rent = window.APP_CONFIG?.RH_RENT_API_KEY || "";
  const PAGE_SIZE = 30;
  const TRADE_TYPE_CONFIG = {
    APT_TRADE: {
      label: "아파트 매매",
      houseType: "아파트",
      endpoint: "https://apis.data.go.kr/1613000/RTMSDataSvcAptTrade/getRTMSDataSvcAptTrade",
      mode: "trade",
      nameTags: ["aptNm"],
    },
    APT_RENT: {
      label: "아파트 전월세",
      houseType: "아파트",
      endpoint: "https://apis.data.go.kr/1613000/RTMSDataSvcAptRent/getRTMSDataSvcAptRent",
      mode: "rent",
      nameTags: ["aptNm"],
    },
    RH_TRADE: {
      label: "다세대 매매",
      houseType: "연립다세대",
      endpoint: "https://apis.data.go.kr/1613000/RTMSDataSvcRHTrade/getRTMSDataSvcRHTrade",
      mode: "trade",
      nameTags: ["mhouseNm", "aptNm", "houseNm"],
    },
    RH_RENT: {
      label: "다세대 전월세",
      houseType: "연립다세대",
      endpoint: "https://apis.data.go.kr/1613000/RTMSDataSvcRHRent/getRTMSDataSvcRHRent",
      mode: "rent",
      nameTags: ["mhouseNm", "aptNm", "houseNm"],
    },
  };

  const resolveServiceKey = (tradeType) => {
    if (tradeType === "APT_RENT") return key_apt_rent || key_data;
    if (tradeType === "RH_TRADE") return key_rh_trade || key_data;
    if (tradeType === "RH_RENT") return key_rh_rent || key_data;
    return key_data;
  };

  let currentDeals = [];
  let activeDealId = null;
  let currentPage = 0;
  let totalCount = 0;
  let isLoadingMore = false;
  let currentQuery = null;

  const safeUpdateMap = (infos, options) => {
    if (typeof updateMap === "function") {
      updateMap(infos, options);
    } else {
      console.warn("Map is not ready yet.");
    }
  };

  const getNodeText = (item, tagName) => {
    const node = item.getElementsByTagName(tagName)[0];
    return node ? node.textContent.trim() : "";
  };

  const getFirstNodeText = (item, tagNames = []) => {
    for (const tagName of tagNames) {
      const value = getNodeText(item, tagName);
      if (value) return value;
    }
    return "";
  };

  const getXmlTagText = (xml, tagName) => {
    const node = xml.getElementsByTagName(tagName)[0];
    return node ? node.textContent.trim() : "";
  };

  const formatPrice = (raw) => {
    if (!raw) return "-";
    return raw.replace(/\s/g, "");
  };

  const normalizeMoney = (raw) => {
    const value = formatPrice(raw);
    return value && value !== "-" ? `${value}만원` : "-";
  };

  const formatDate = (year, month, day) => {
    if (!year || !month || !day) return "-";
    return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}`;
  };

  const safeGetLabel = (select, fallback = "") => {
    if (!select || !select.selectedOptions || select.selectedOptions.length === 0) return fallback;
    return getLabel(select);
  };

  const initDealDateSelects = () => {
    if (!dealYearSelect || !dealMonthSelect) return;

    const currentYear = new Date().getFullYear();
    const startYear = 2006;
    for (let year = currentYear; year >= startYear; year -= 1) {
      dealYearSelect.innerHTML += `<option value="${year}" style="color:#111;background:#fff;">${year}년</option>`;
    }

    for (let month = 1; month <= 12; month += 1) {
      const value = String(month).padStart(2, "0");
      dealMonthSelect.innerHTML += `<option value="${value}" style="color:#111;background:#fff;">${value}월</option>`;
    }

    dealYearSelect.value = String(currentYear);
    dealMonthSelect.value = String(new Date().getMonth() + 1).padStart(2, "0");
  };

  const renderDetail = (deal) => {
    if (!dealDetail) return;
    if (!deal) {
      dealDetail.innerHTML = "상세 정보를 선택하면 여기에 표시됩니다.";
      return;
    }

    dealDetail.innerHTML = `
      <div class="text-[11px] text-violet-300 mb-2">선택 매물 상세</div>
      <div class="text-violet-100 font-semibold mb-2">${deal.houseName || "-"}</div>
      <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-purple-200/80">
        <div>유형</div><div>${deal.tradeTypeLabel}</div>
        <div>거래금액</div><div>${deal.dealAmount}</div>
        <div>보증금</div><div>${deal.depositAmount}</div>
        <div>월세</div><div>${deal.monthlyRentAmount}</div>
        <div>전용면적</div><div>${deal.excluUseAr}㎡</div>
        <div>층</div><div>${deal.floor}층</div>
        <div>건축년도</div><div>${deal.buildYear}</div>
        <div>거래일</div><div>${deal.dealDate}</div>
        <div>법정동</div><div>${deal.umdNm || "-"}</div>
        <div>주소</div><div>${deal.address}</div>
        <!-- <div>지번</div><div>${deal.jibun || "-"}</div> -->
        <!-- <div>지역코드</div><div>${deal.regionCode || "-"}</div> -->
        <!-- <div>이미지</div><div>${deal.img || "-"}</div> -->
      </div>
    `;
  };

  const renderDeals = (deals) => {
    if (!transactionList) return;
    const count = deals.length;
    if (txnCount) txnCount.textContent = `${count}건`;

    if (count === 0) {
      transactionList.innerHTML = `
        <div class="bg-gradient-to-br from-[#261f44] to-[#1c1731] border border-violet-400/15 rounded-xl p-4 text-sm text-purple-300/70">
          조회 결과가 없습니다.
        </div>
      `;
      renderDetail(null);
      return;
    }

    transactionList.innerHTML = deals
      .map(
        (deal) => `
        <button
          type="button"
          class="txn-card text-left bg-gradient-to-br from-[#2a234a] to-[#1f1a36] border border-violet-500/10 rounded-xl p-4 cursor-pointer hover:border-violet-300/35 hover:shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-all"
          data-id="${deal.id}"
        >
          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <span class="inline-block text-[10px] font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-400/20 px-2 py-0.5 rounded-full mb-1">${deal.tradeTypeLabel}</span>
              <p class="text-sm font-semibold text-violet-50 leading-snug">${deal.houseName || "-"}</p>
            </div>
            <span class="text-sm font-bold text-indigo-200 bg-indigo-500/15 px-2.5 py-1 rounded-lg whitespace-nowrap">${deal.amountDisplay}</span>
          </div>
          <div class="text-xs text-purple-300/70">${deal.address}</div>
          <div class="mt-2 text-[11px] text-purple-400/60">${deal.dealDate} · ${deal.excluUseAr}㎡ · ${deal.floor}층</div>
        </button>
      `,
      )
      .join("");

      transactionList.querySelectorAll("[data-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.id;
        selectDeal(id, true);
      });
    });

    if (activeDealId) {
      highlightDealInList(activeDealId, false);
    }
  };

  const updateLoadMoreButton = () => {
    if (!loadMoreBtn) return;
    const hasMore = currentDeals.length < totalCount;
    loadMoreBtn.classList.toggle("hidden", !hasMore);
    loadMoreBtn.disabled = isLoadingMore;
    loadMoreBtn.textContent = isLoadingMore ? "불러오는 중..." : "더보기 (30건 추가)";
  };

  const highlightDealInList = (id, shouldScroll = true) => {
    if (!transactionList) return;

    let selectedEl = null;
    transactionList.querySelectorAll("[data-id]").forEach((el) => {
      const isActive = el.dataset.id === id;
      el.classList.toggle("ring-2", isActive);
      el.classList.toggle("ring-violet-300/60", isActive);
      el.classList.toggle("border-violet-300/60", isActive);
      if (isActive) selectedEl = el;
    });

    if (selectedEl && shouldScroll) {
      selectedEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const selectDeal = (id, focusMap = false) => {
    const selected = currentDeals.find((deal) => deal.id === id);
    if (!selected) return;
    activeDealId = id;
    renderDetail(selected);
    highlightDealInList(id, true);
    if (focusMap && typeof focusMarkerById === "function") {
      focusMarkerById(id);
    }
  };

  const parseDealItems = (items, startIndex = 0) => {
    const tradeConfig = TRADE_TYPE_CONFIG[currentQuery.tradeType] || TRADE_TYPE_CONFIG.APT_TRADE;
    const areaPrefix = `${safeGetLabel(sido)} ${safeGetLabel(gugun)}`.trim();
    const dongLabel = currentQuery.dongLabel || "";
    const keyword = (currentQuery.keyword || "").toLowerCase();

    const parsed = Array.from(items).map((item, index) => {
      const umdNm = getFirstNodeText(item, ["umdNm", "umdNmNm", "dong"]);
      const jibun = getNodeText(item, "jibun");
      const houseName = getFirstNodeText(item, tradeConfig.nameTags);
      const dealYear = getFirstNodeText(item, ["dealYear", "contractYear"]);
      const dealMonth = getFirstNodeText(item, ["dealMonth", "contractMonth"]);
      const dealDay = getFirstNodeText(item, ["dealDay", "contractDay"]);
      const dealAmountRaw = getFirstNodeText(item, ["dealAmount", "trdAmt"]);
      const depositRaw = getFirstNodeText(item, ["deposit", "depositAmount", "jgDeposit", "보증금액"]);
      const monthlyRaw = getFirstNodeText(item, ["monthlyRent", "rentFee", "월세금액"]);

      const dealAmount = tradeConfig.mode === "trade" ? normalizeMoney(dealAmountRaw) : "-";
      const depositAmount = tradeConfig.mode === "rent" ? normalizeMoney(depositRaw) : "-";
      const monthlyRentAmount = tradeConfig.mode === "rent" ? normalizeMoney(monthlyRaw) : "-";
      const amountDisplay =
        tradeConfig.mode === "trade"
          ? dealAmount
          : `보증 ${depositAmount} / 월 ${monthlyRentAmount}`;

      return {
        id: `${dealYear}${dealMonth}${dealDay}-${houseName}-${jibun}-${startIndex + index}`,
        tradeType: currentQuery.tradeType,
        tradeTypeLabel: tradeConfig.label,
        houseType: tradeConfig.houseType,
        houseName: houseName || "-",
        dealAmount,
        depositAmount,
        monthlyRentAmount,
        amountDisplay,
        excluUseAr: getFirstNodeText(item, ["excluUseAr", "areaForExclusiveUse"]) || "-",
        floor: getNodeText(item, "floor") || "-",
        buildYear: getNodeText(item, "buildYear") || "-",
        dealDate: formatDate(dealYear, dealMonth, dealDay),
        umdNm,
        jibun,
        regionCode: getFirstNodeText(item, ["sggCd", "lawdCd", "regionalCode"]) || currentQuery.lawdCd,
        address: `${areaPrefix} ${umdNm} ${jibun} ${houseName}`.trim(),
        img: tradeConfig.houseType === "아파트" ? "img/apartment-default.png" : "img/rowhouse-default.png",
      };
    });

    return parsed.filter((deal) => {
      const dongMatched = !dongLabel || deal.umdNm === dongLabel;
      const keywordMatched = !keyword || deal.houseName.toLowerCase().includes(keyword);
      return dongMatched && keywordMatched;
    });
  };

  const fetchTradePage = async (lawdCd, dealYmd, pageNo) => {
    const tradeConfig = TRADE_TYPE_CONFIG[currentQuery.tradeType] || TRADE_TYPE_CONFIG.APT_TRADE;
    const serviceKey = resolveServiceKey(currentQuery.tradeType);
    const data = await getFetch(
      tradeConfig.endpoint,
      {
        LAWD_CD: lawdCd,
        DEAL_YMD: dealYmd,
        serviceKey: serviceKey,
        numOfRows: PAGE_SIZE,
        pageNo: pageNo,
      },
      true,
    );

    const xml = new DOMParser().parseFromString(data, "text/xml");
    const rawResultCode = getXmlTagText(xml, "resultCode");
    const resultCode = rawResultCode.replace(/\s/g, "").toUpperCase();
    const rawResultMsg = getXmlTagText(xml, "resultMsg");
    const resultMsg = rawResultMsg.replace(/\s/g, "").toUpperCase();
    const successCodes = new Set(["", "0", "00", "000", "OK", "INFO-000"]);
    const noDataCodes = new Set(["03", "NODATA_ERROR", "NO_DATA"]);
    console.log(resultCode);
    if (noDataCodes.has(resultCode) || noDataCodes.has(resultMsg)) {
      return { totalCount: 0, items: [] };
    }
    if (!successCodes.has(resultCode)) {
      const resultMsg = getXmlTagText(xml, "resultMsg") || "공공데이터 조회 오류";
      throw new Error(resultMsg);
    }
    return {
      totalCount: Number(getXmlTagText(xml, "totalCount") || "0"),
      items: Array.from(xml.getElementsByTagName("item")),
    };
  };

  const buildMapInfos = (deals) =>
    deals.map((deal) => ({
      id: deal.id,
      address: deal.address,
      label: deal.houseName,
    }));

  const refreshMapAndSelection = (deals, append = false) => {
    const mapInfos = buildMapInfos(deals);
    safeUpdateMap(mapInfos, {
      append,
      onMarkerClick: (markerInfo) => {
        if (markerInfo?.id) {
          selectDeal(markerInfo.id, false);
        }
      },
    });
  };

  const loadTradePage = async (pageNo, append = false) => {
    if (!currentQuery) return;

    const { totalCount: fetchedTotal, items } = await fetchTradePage(currentQuery.lawdCd, currentQuery.dealYmd, pageNo);
    totalCount = fetchedTotal;

    const startIndex = append ? currentDeals.length : 0;
    const parsedDeals = parseDealItems(items, startIndex);
    currentDeals = append ? [...currentDeals, ...parsedDeals] : parsedDeals;
    currentPage = pageNo;

    renderDeals(currentDeals);
    updateLoadMoreButton();
    refreshMapAndSelection(append ? parsedDeals : currentDeals, append);

    if (!append) {
      if (currentDeals.length > 0) {
        selectDeal(currentDeals[0].id, false);
      } else {
        activeDealId = null;
        renderDetail(null);
      }
    }
  };

  const updateSido = async () => {
    if (!key_vworld) {
      console.error("VWORLD_API_KEY is not set.");
      return;
    }

    try {
      const json = await getFetch("https://api.vworld.kr/ned/data/admCodeList", {
        format: "json",
        numOfRows: 100,
        key: key_vworld,
        domain: "localhost",
      });

      const infos = json.admVOList.admVOList;
      updateSelect(
        sido,
        infos.map((item) => ({ key: item.admCode, label: item.lowestAdmCodeNm })),
      );
      updateSelect(gugun);
      updateSelect(dong);
    } catch (error) {
      console.log(error);
    }
  };

  sido.addEventListener("change", async () => {
    if (!key_vworld) return;

    try {
      const json = await getFetch("https://api.vworld.kr/ned/data/admSiList", {
        admCode: sido.value,
        format: "json",
        numOfRows: 100,
        key: key_vworld,
        domain: "localhost",
      });

      const infos = json.admVOList.admVOList;
      updateSelect(
        gugun,
        infos.map((item) => ({ key: item.admCode, label: item.lowestAdmCodeNm })),
      );
      updateSelect(dong);
    } catch (error) {
      console.log(error);
    }
  });

  gugun.addEventListener("change", async () => {
    if (!key_vworld) return;

    try {
      const json = await getFetch("https://api.vworld.kr/ned/data/admDongList", {
        admCode: gugun.value,
        format: "json",
        numOfRows: 100,
        key: key_vworld,
        domain: "localhost",
      });

      const infos = json.admVOList.admVOList;
      updateSelect(
        dong,
        infos.map((item) => ({ key: item.admCode, label: item.lowestAdmCodeNm })),
      );
    } catch (error) {
      console.log(error);
    }
  });

  if (aptSearchBtn) {
    aptSearchBtn.addEventListener("click", async () => {
      if (!dealYearSelect || !dealMonthSelect || !dealYearSelect.value || !dealMonthSelect.value) {
        console.warn("년/월 선택이 필요합니다.");
        return;
      }

      if (!gugun.value) {
        console.warn("구군 선택이 필요합니다.");
        return;
      }

      if (!tradeTypeSelect || !tradeTypeSelect.value) {
        console.warn("거래유형 선택이 필요합니다.");
        return;
      }
      const selectedTradeType = tradeTypeSelect.value;
      const selectedServiceKey = resolveServiceKey(selectedTradeType);
      if (!selectedServiceKey) {
        console.error("API key is not set for selected trade type.");
        return;
      }

      const LAWD_CD = gugun.value;
      const DEAL_YMD = `${dealYearSelect.value}${dealMonthSelect.value}`;
      currentQuery = {
        lawdCd: LAWD_CD,
        dealYmd: DEAL_YMD,
        tradeType: selectedTradeType,
        keyword: (housingKeywordInput?.value || "").trim(),
        dongLabel: safeGetLabel(dong),
      };
      currentDeals = [];
      activeDealId = null;
      currentPage = 0;
      totalCount = 0;
      updateLoadMoreButton();
      try {
        await loadTradePage(1, false);
      } catch (error) {
        console.error(error);
        if (String(error.message).includes("HTTP 403")) {
          alert(`거래 정보를 불러오지 못했습니다.\n403 Forbidden: 선택한 유형(${tradeTypeSelect.value}) API에 대한 서비스키 권한(활용신청/승인) 또는 endpoint를 확인하세요.`);
        } else {
          alert(`거래 정보를 불러오지 못했습니다: ${error.message}`);
        }
      }
    });
  } else {
    console.warn("#btn_apt_search not found.");
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", async () => {
      if (isLoadingMore || !currentQuery) return;
      if (currentDeals.length >= totalCount) return;
      isLoadingMore = true;
      updateLoadMoreButton();
      try {
        await loadTradePage(currentPage + 1, true);
      } catch (error) {
        console.error(error);
        if (String(error.message).includes("HTTP 403")) {
          alert(`추가 데이터를 불러오지 못했습니다.\n403 Forbidden: 선택한 유형(${currentQuery?.tradeType || "-"}) API 권한 또는 endpoint를 확인하세요.`);
        } else {
          alert(`추가 데이터를 불러오지 못했습니다: ${error.message}`);
        }
      } finally {
        isLoadingMore = false;
        updateLoadMoreButton();
      }
    });
  }

  initDealDateSelects();
  updateLoadMoreButton();
  updateSido();
})();
