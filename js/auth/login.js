/* ================================================
   SSAFY Home — login.js
   UI: 비밀번호 토글, 모달 열기/닫기, 비밀번호 찾기 로직
   (로그인 submit 로직은 js/auth/login.js 에서 처리)
   ================================================ */

   document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      if (window.showLoginError) {
        window.showLoginError("이메일과 비밀번호를 입력해주세요.");
      } else {
        alert("이메일과 비밀번호를 입력해주세요.");
      }
      return;
    }

    loginUser(email, password);
  });
});
document.addEventListener("DOMContentLoaded", () => {

  // ── 비밀번호 표시 / 숨김 토글 ──────────────────
  const togglePwBtn   = document.getElementById("togglePw");
  const passwordInput = document.getElementById("password");
  const eyeIcon       = document.getElementById("eyeIcon");

  const eyeOpenPath   = "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z";
  const eyeClosedPath = "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21";

  togglePwBtn?.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    eyeIcon.innerHTML = isPassword
      ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="${eyeClosedPath}"/>`
      : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="${eyeOpenPath}"/>`;
  });


  // ── 모달 열기 / 닫기 ───────────────────────────
  const modal    = document.getElementById("findPwModal");
  const openBtn  = document.getElementById("openFindPw");
  const closeBtn = document.getElementById("closeModal");

  function openModal() {
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    // 열릴 때 폼 초기화
    document.getElementById("findPasswordForm").reset();
    hideFindPwMsg();
  }

  function closeModal() {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);

  // 오버레이 클릭 시 닫기
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // ESC 키로 닫기
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("is-open")) closeModal();
  });


  // ── 비밀번호 찾기 폼 제출 (password.js 로직 통합) ──
  const findPasswordForm = document.getElementById("findPasswordForm");
  const findPwMsg        = document.getElementById("findPwMsg");

  function showFindPwMsg(message, isError = false) {
    findPwMsg.textContent = message;
    findPwMsg.className = isError
      ? "text-xs px-3 py-2 mb-4 rounded-lg text-center border text-red-300/90 bg-red-500/10 border-red-500/20"
      : "text-xs px-3 py-2 mb-4 rounded-lg text-center border text-violet-200/90 bg-violet-500/10 border-violet-400/20";
    findPwMsg.classList.remove("hidden");
  }

  function hideFindPwMsg() {
    findPwMsg?.classList.add("hidden");
  }

  findPasswordForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const email       = document.getElementById("findEmail").value.trim();
    const newPassword = document.getElementById("newPassword").value;

    // localStorage 에서 유저 목록 가져오기
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const userIndex = users.findIndex((u) => u.email === email);

    if (userIndex === -1) {
      showFindPwMsg("가입된 이메일이 없습니다.", true);
      return;
    }

    // 비밀번호 업데이트
    users[userIndex].password = newPassword;
    localStorage.setItem("users", JSON.stringify(users));

    showFindPwMsg("✓ 비밀번호가 성공적으로 변경되었습니다.");

    // 1.8초 뒤 모달 자동 닫기
    setTimeout(() => {
      closeModal();
    }, 1800);
  });


  // ── 로그인 에러 메시지 유틸 (js/auth/login.js 에서 호출) ──
  window.showLoginError = function (message) {
    const errorMsg = document.getElementById("errorMsg");
    if (!errorMsg) return;
    errorMsg.textContent = message;
    errorMsg.classList.remove("hidden");
    setTimeout(() => errorMsg.classList.add("hidden"), 4000);
  };

  window.hideLoginError = function () {
    document.getElementById("errorMsg")?.classList.add("hidden");
  };

});