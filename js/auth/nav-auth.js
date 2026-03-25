(() => {
  const loginAction = document.getElementById("navLoginAction");
  const profileAction = document.getElementById("navProfileAction");
  if (!loginAction || !profileAction || typeof getCurrentUser !== "function") return;

  const currentUser = getCurrentUser();
  if (currentUser) {
    loginAction.textContent = "로그아웃";
    loginAction.href = "#";
    loginAction.addEventListener("click", (e) => {
      e.preventDefault();
      if (typeof logout === "function") logout();
      window.location.href = "index.html";
    });

    profileAction.textContent = "내 정보";
    profileAction.href = "profile.html";
  } else {
    loginAction.textContent = "로그인";
    loginAction.href = "login.html";
    profileAction.textContent = "회원가입";
    profileAction.href = "register.html";
  }
})();
