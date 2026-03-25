# 🏠 SSAFY Home

### 대한민국 부동산 실거래 조회 플랫폼

SSAFY Home은 공공데이터 기반으로 **전국 부동산 실거래 정보를 조회할 수 있는 웹 서비스**입니다.

사용자는 지역과 거래 시점을 선택하여 **주택, 아파트 등 다양한 부동산 거래 데이터를 조회**할 수 있으며,
직관적인 UI를 통해 거래 내역을 확인하고 지도 기반으로 위치 정보를 탐색할 수 있습니다.

---

# 🌐 서비스 화면

## 🏠 메인 페이지

📸 메인 페이지

![main](./images/main.png)

* 지역 기반 부동산 검색
* 거래 내역 리스트 확인
* 지도 영역 표시

---

## 🔑 로그인 페이지

📸 로그인 페이지

![login](./images/login.png)

* 이메일 로그인
* 비밀번호 표시/숨김
* 비밀번호 찾기

---

## 📝 회원가입 페이지

📸 회원가입 페이지

![register](./images/register.png)

* 사용자 계정 생성
* 이메일 중복 검사
* localStorage 기반 사용자 관리

---

## 👤 회원정보 페이지

📸 회원정보 페이지

![profile](./images/profile.png)

* 사용자 정보 수정
* 계정 삭제
* 로그인 사용자 정보 표시

---

# ✨ 주요 기능

## 🏡 부동산 실거래 조회

사용자는 지역과 거래 시점을 선택하여 **부동산 거래 데이터를 조회**할 수 있습니다.

검색 조건

* 시도
* 구군
* 읍면동
* 거래 년
* 거래 월

조회 가능한 부동산 유형

* 🏢 아파트
* 🏠 단독주택
* 🏡 다세대 주택
* 🏬 기타 주거용 부동산

---

## 📊 거래 데이터 기능

* 거래 내역 리스트 표시
* 거래 상세 정보 확인
* 거래 데이터 추가 로드
* 거래 개수 표시

---

## 🗺 지도 기능

* Kakao Map 기반 지도 영역
* 거래 위치 표시

---

## 🔐 사용자 인증 기능

* 회원가입
* 로그인
* 로그아웃
* 회원 정보 수정
* 계정 삭제

localStorage 기반 인증 시스템을 사용합니다.

---

# 📡 사용 데이터

본 프로젝트는 **공공데이터 포털 API**를 활용하여 부동산 실거래 데이터를 조회합니다.

사용 데이터

* 국토교통부 부동산 실거래가 API

제공 데이터

* 거래 금액
* 거래 날짜
* 건물 면적
* 건축 연도
* 주소 정보

---

# 🛠 기술 스택

## Frontend

* HTML5
* CSS3
* TailwindCSS
* JavaScript (Vanilla JS)

---

## Map API

* Kakao Map API

---

## Data API

* 국토교통부 부동산 실거래가 API

---

## 인증 방식

* Browser LocalStorage

```id="authstorage"
localStorage
 ├ users
 └ currentUser
```

---

# 📂 프로젝트 구조

```id="projectstructure"
SSAFYHome
│
├ index.html
├ login.html
├ register.html
├ profile.html
│
├ css
│   ├ main.css
│   ├ login.css
│   └ profile.css
│   └ register.css
│
├ js
│   │
│   ├ config.js
│   ├ common.js
│   ├ main.js
│   │
│   ├ auth
│   │   ├ auth.js
│   │   ├ login.js
│   │   ├ nav-auth.js
│   │   ├ password.js
│   │   └ profile.js
│   │   └ register.js
│   │
│   └ property
│       └ happyHouse.js
│       └ kakao.js
│
└ 
```

---

# ⚙ 인증 동작 흐름

회원가입

```
사용자 입력
   ↓
users 배열 저장 (localStorage)
```

로그인

```
입력 이메일/비밀번호
   ↓
users 배열에서 검색
   ↓
currentUser 저장
   ↓
로그인 상태 유지
```

---

# 🚀 실행 방법

## 1️⃣ 프로젝트 다운로드

```id="clone"
git clone https://lab.ssafy.com/s15/a07/project/02_front/ssafyhome09.git
```

---

## 2️⃣ 실행

index.html 실행

또는

VSCode Live Server 사용

---

# 📌 향후 개선 계획

* 지도 API 완전 연동
* 즐겨찾기 기능
* 아파트 가격 그래프
* Spring Boot 백엔드 연동
* JWT 기반 로그인
* 모바일 UI 개선
* 데이터 캐싱

---

# 👨‍💻 개발자

SSAFY Home Project
Frontend Developer 정다희 조유림

---

# 📜 License

This project is for educational purposes.

---

