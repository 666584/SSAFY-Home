 const openFindPw = document.getElementById("openFindPw");
  const closeModal = document.getElementById("closeModal");
  const findPwModal = document.getElementById("findPwModal");
  const modalBox = document.getElementById("modalBox");
  const findPasswordForm = document.getElementById("findPasswordForm");
  const findEmail = document.getElementById("findEmail");
  const newPassword = document.getElementById("newPassword");
  const confirmPassword = document.getElementById("confirmPassword");
  const findPwMsg = document.getElementById("findPwMsg");

  const toggleNewPw = document.getElementById("toggleNewPw");
  const toggleConfirmPw = document.getElementById("toggleConfirmPw");

  function openModal() {
    findPwModal.classList.remove("opacity-0", "pointer-events-none");
    modalBox.classList.remove("scale-95");
    modalBox.classList.add("scale-100");
    findEmail.focus();
  }

  function closeFindPwModal() {
    findPwModal.classList.add("opacity-0", "pointer-events-none");
    modalBox.classList.remove("scale-100");
    modalBox.classList.add("scale-95");

    findPasswordForm.reset();
    hideMessage();
  }

  function showMessage(message, isSuccess = false) {
    findPwMsg.textContent = message;
    findPwMsg.classList.remove("hidden");

    if (isSuccess) {
      findPwMsg.className =
        "text-xs px-3 py-2 mb-4 rounded-lg text-center border text-emerald-300 bg-emerald-500/10 border-emerald-500/20";
    } else {
      findPwMsg.className =
        "text-xs px-3 py-2 mb-4 rounded-lg text-center border text-red-300 bg-red-500/10 border-red-500/20";
    }
  }

  function hideMessage() {
    findPwMsg.classList.add("hidden");
    findPwMsg.textContent = "";
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function togglePasswordField(input) {
    input.type = input.type === "password" ? "text" : "password";
  }

  openFindPw?.addEventListener("click", openModal);
  closeModal?.addEventListener("click", closeFindPwModal);

  findPwModal?.addEventListener("click", (e) => {
    if (e.target === findPwModal) {
      closeFindPwModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeFindPwModal();
    }
  });

  toggleNewPw?.addEventListener("click", () => togglePasswordField(newPassword));
  toggleConfirmPw?.addEventListener("click", () => togglePasswordField(confirmPassword));

  findPasswordForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideMessage();

    const emailValue = findEmail.value.trim();
    const newPasswordValue = newPassword.value.trim();
    const confirmPasswordValue = confirmPassword.value.trim();

    if (!emailValue || !newPasswordValue || !confirmPasswordValue) {
      showMessage("모든 항목을 입력해주세요.");
      return;
    }

    if (!isValidEmail(emailValue)) {
      showMessage("올바른 이메일 형식을 입력해주세요.");
      return;
    }

    if (newPasswordValue.length < 8) {
      showMessage("비밀번호는 8자 이상이어야 합니다.");
      return;
    }

    if (newPasswordValue !== confirmPasswordValue) {
      showMessage("새 비밀번호가 서로 일치하지 않습니다.");
      return;
    }

    try {
      // 실제 백엔드 연동 예시
      // const response = await fetch("/api/auth/password/reset", {
      //   method: "PUT",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     email: emailValue,
      //     newPassword: newPasswordValue
      //   })
      // });
      //
      // const data = await response.json();
      //
      // if (!response.ok) {
      //   throw new Error(data.message || "비밀번호 변경에 실패했습니다.");
      // }

      // 프론트 테스트용 임시 성공 처리
      showMessage("비밀번호가 성공적으로 변경되었습니다.", true);

      setTimeout(() => {
        closeFindPwModal();
      }, 1200);

    } catch (error) {
      showMessage(error.message || "비밀번호 변경 중 오류가 발생했습니다.");
    }
  });