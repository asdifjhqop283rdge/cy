const PHOTOS = [
  "IMG_5290.PNG",
  "IMG_5287.PNG",
  "IMG_5288.PNG",
  "IMG_5289.PNG"
];

const TRACKS = [
  { title: "윤하 - 비밀번호 486", src: "./audio/song1.mp3" },
  { title: "Taylor Swift - Paper Rings", src: "./audio/song2.mp3" },
  { title: "허밍어반스테레오 - Hawaiian Couple", src: "./audio/song3.mp3" },
  { title: "러브홀릭 - 슈퍼스타", src: "./audio/song4.mp3" }
];

const START_DATE = new Date(2025, 11, 19);
const bgmAudio = new Audio();
bgmAudio.loop = false;

let currentPage = 0;
let trackIndex = 0;
let isPlaying = false;
let touchStartX = 0;

const mobilePage = document.getElementById("diaryPage");
const pcPage = document.querySelector(".pc-diary-page");
const pageViewport = document.getElementById("pageViewport");
const homeTitleBtn = document.getElementById("homeTitleBtn");
const pcHomeTitleBtn = document.querySelector(".pc-home-title");
const mobileTabs = document.querySelectorAll(".m-tab");
const pcTabs = document.querySelectorAll(".side-tab");
const guestStrip = document.getElementById("guestStrip");
const guestStripText = document.getElementById("guestStripText");
const guestStripHint = document.getElementById("guestStripHint");

function getAutoDDay() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today - START_DATE) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? `D+${diffDays}` : `D${diffDays}`;
}

function updateBgmUi() {
  guestStripText.textContent = TRACKS[trackIndex].title;
  guestStripHint.textContent = isPlaying ? "다음곡 ⏭" : "탭 ▶";
  const pcBar = document.getElementById("pcBgmBar");
  if (pcBar) {
    pcBar.querySelector(".m-bgm-title").textContent = TRACKS[trackIndex].title;
    pcBar.querySelector(".m-bgm-action").textContent = isPlaying ? "다음곡 ⏭" : "탭 ▶";
  }
}

async function toggleOrNextTrack() {
  const track = TRACKS[trackIndex];
  const targetUrl = new URL(track.src, location.href).href;

  if (!isPlaying) {
    if (bgmAudio.src !== targetUrl) bgmAudio.src = track.src;
    try {
      await bgmAudio.play();
      isPlaying = true;
    } catch (_) {
      trackIndex = (trackIndex + 1) % TRACKS.length;
      isPlaying = false;
    }
  } else {
    bgmAudio.pause();
    trackIndex = (trackIndex + 1) % TRACKS.length;
    bgmAudio.src = TRACKS[trackIndex].src;
    try {
      await bgmAudio.play();
      isPlaying = true;
    } catch (_) {
      isPlaying = false;
    }
  }
  updateBgmUi();
}

guestStrip.addEventListener("click", toggleOrNextTrack);
bgmAudio.addEventListener("ended", async () => {
  trackIndex = (trackIndex + 1) % TRACKS.length;
  bgmAudio.src = TRACKS[trackIndex].src;
  try {
    await bgmAudio.play();
    isPlaying = true;
  } catch (_) {
    isPlaying = false;
  }
  updateBgmUi();
});

function buildPageMarkup(includePcBgm = false) {
  if (currentPage === 0) {
    return `
      <section class="m-card">
        <div class="m-card-head">
          <span class="m-card-title">Updated news</span>
        </div>
        <div class="m-dday">${getAutoDDay()}</div>
        <div class="m-stats-grid">
          <div class="m-stat-item"><span>다이어리</span><strong>4/4</strong></div>
          <div class="m-stat-item"><span>사진첩</span><strong>4/4</strong></div>
          <div class="m-stat-item"><span>게시판</span><strong>12/12</strong></div>
          <div class="m-stat-item"><span>방명록</span><strong>99/99</strong></div>
        </div>
      </section>

      <section class="m-card">
        <div class="m-card-head">
          <span class="m-card-title">Mini Room</span>
        </div>
        <div class="m-miniroom-wrap">
          <img src="./images/e34d95f8-981c-44c2-91d1-4e566e630967.jpg" alt="미니룸" />
        </div>
      </section>

      ${includePcBgm ? `
        <div class="m-bgm-bar" id="pcBgmBar" style="position:static;transform:none;width:100%;max-width:none;">
          <span class="m-bgm-badge">♪ BGM</span>
          <span class="m-bgm-title">${TRACKS[trackIndex].title}</span>
          <span class="m-bgm-action">${isPlaying ? "다음곡 ⏭" : "탭 ▶"}</span>
        </div>
      ` : ""}
    `;
  }

  const fileName = PHOTOS[currentPage - 1];
  return `
    <div class="m-lookbook-card" data-next="1">
      <img src="./images/${fileName}" alt="룩북 ${currentPage}번" />
      <p class="m-lookbook-hint">0${currentPage} / 04 · 탭하거나 옆으로 밀어 넘기기</p>
    </div>
  `;
}

function renderPage() {
  mobilePage.innerHTML = buildPageMarkup(false);
  pcPage.innerHTML = buildPageMarkup(true);

  const pcBgmBar = document.getElementById("pcBgmBar");
  if (pcBgmBar) {
    pcBgmBar.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleOrNextTrack();
    });
  }

  document.querySelectorAll('[data-next="1"]').forEach((el) => {
    el.addEventListener("click", () => {
      currentPage = currentPage < PHOTOS.length ? currentPage + 1 : 0;
      renderPage();
    });
  });

  mobileTabs.forEach((tab) => tab.classList.toggle("active", Number(tab.dataset.page) === currentPage));
  pcTabs.forEach((tab) => tab.classList.toggle("active", Number(tab.dataset.page) === currentPage));
}

homeTitleBtn.addEventListener("click", () => { currentPage = 0; renderPage(); });
pcHomeTitleBtn.addEventListener("click", () => { currentPage = 0; renderPage(); });

[...mobileTabs, ...pcTabs].forEach((tab) => {
  tab.addEventListener("click", () => {
    currentPage = Number(tab.dataset.page);
    renderPage();
  });
});

pageViewport.addEventListener("touchstart", (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

pageViewport.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 45) {
    if (diff < 0) currentPage = currentPage < PHOTOS.length ? currentPage + 1 : 0;
    else currentPage = currentPage > 0 ? currentPage - 1 : PHOTOS.length;
    renderPage();
  }
}, { passive: true });

updateBgmUi();
renderPage();
(() => {
  const PASSCODE = "710921";
  const screen = document.getElementById("cyLockScreen");
  const form = document.getElementById("cyLockForm");
  const input = document.getElementById("cyLockInput");
  const msg = document.getElementById("cyLockMsg");
  if (!screen || !form || !input) return;

  let unlocked = false;
  try {
    if (sessionStorage.getItem("cy_ok") === "1") unlocked = true;
  } catch (_) {}

  const hideLock = () => {
    unlocked = true;
    try { sessionStorage.setItem("cy_ok", "1"); } catch (_) {}
    screen.style.setProperty("display", "none", "important");
    screen.style.setProperty("visibility", "hidden", "important");
    screen.style.setProperty("pointer-events", "none", "important");
  };

  if (unlocked) {
    hideLock();
    return;
  }

  const checkPasscode = (e) => {
    if (e) e.preventDefault();
    const typed = (input.value || "").replace(/\u200B/g, "").trim();
    if (typed === PASSCODE) {
      hideLock();
    } else if (msg) {
      msg.textContent = "다시 시도하세요";
    }
  };

  form.addEventListener("submit", checkPasscode);
  form.querySelector('button[type="submit"]')?.addEventListener("click", checkPasscode);
})();