document.addEventListener("DOMContentLoaded", () => {

  const user = getCurrentUser();

  if (!user) {
    alert("로그인이 필요합니다.");
    window.location.href = "login.html";
    return;
  }

  document.getElementById("username").value = user.username;
  document.getElementById("email").value = user.email;
  document.getElementById("password").value = user.password;

});


/* 회원 정보 수정 */

document
  .getElementById("profileForm")
  .addEventListener("submit", function(e){

  e.preventDefault();

  const username =
    document.getElementById("username").value;

  const email =
    document.getElementById("email").value;

  const password =
    document.getElementById("password").value;

  const users = getUsers();

  const current = getCurrentUser();

  const index =
    users.findIndex(u => u.id === current.id);

  users[index].username = username;
  users[index].email = email;
  users[index].password = password;

  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(users[index]));

  alert("정보가 수정되었습니다.");

});


/* 계정 삭제 */

document
  .getElementById("deleteAccount")
  .addEventListener("click", () => {

  const confirmDelete =
    confirm("정말 계정을 삭제하시겠습니까?");

  if (!confirmDelete) return;

  const users = getUsers();
  const current = getCurrentUser();

  const filtered =
    users.filter(u => u.id !== current.id);

  localStorage.setItem("users", JSON.stringify(filtered));

  logout();

  alert("계정이 삭제되었습니다.");

  window.location.href = "register.html";

});