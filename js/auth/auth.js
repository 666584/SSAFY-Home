const USER_KEY = "users";
const LOGIN_KEY = "currentUser";

function getUsers() {
  const data = localStorage.getItem(USER_KEY);
  return data ? JSON.parse(data) : [];
}

function saveUsers(users) {
  localStorage.setItem(USER_KEY, JSON.stringify(users));
}

function registerUser(username, email, password) {

  const users = getUsers();

  const exists = users.find(u => u.email === email);

  if (exists) {
    alert("이미 존재하는 이메일입니다.");
    return false;
  }

  const newUser = {
    id: Date.now(),
    username: username,
    email: email,
    password: password
  };

  users.push(newUser);
  saveUsers(users);

  alert("회원가입 성공");
  window.location.href = "login.html";
}

function loginUser(email, password) {

  const users = getUsers();

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    alert("이메일 또는 비밀번호가 틀렸습니다.");
    return;
  }

  localStorage.setItem(LOGIN_KEY, JSON.stringify(user));

  alert("로그인 성공");
  window.location.href = "index.html";
}

function logout() {
  localStorage.removeItem(LOGIN_KEY);
}

function getCurrentUser() {
  const user = localStorage.getItem(LOGIN_KEY);
  return user ? JSON.parse(user) : null;
}