/* =========================================================
   0. SETTINGS - EDIT THESE
   ========================================================= */
const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
const USE_FIREBASE = !!FIREBASE_CONFIG.apiKey;


/* =========================================================
   1. HERO SLIDESHOW IMAGES
   ========================================================= */
const HERO_IMAGES = [
  {
    src: "./hero-1.jpg",
    fallback: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=85",
    caption: "Main Campus Building — GT Road, Hakimabad, Nowshera"
  },
  {
    src: "./hero-2.jpg",
    fallback: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=85",
    caption: "Morning Assembly & Character Building at New Era Courtyard"
  },
  {
    src: "./hero-3.jpg",
    fallback: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=85",
    caption: "Disciplined Classrooms & Modern Learning Environment"
  },
  {
    src: "./hero-4.jpg",
    fallback: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=85",
    caption: "Annual Sports & Co-Curricular Activities"
  }
];

const SLIDE_DURATION_MS = 5000;


/* =========================================================
   2. CAMPUS GALLERY
   ========================================================= */
const GALLERY_ITEMS = [
  {
    src: "./hero-1.jpg",
    fallback: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
    category: "campus",
    tag: "Campus Architecture",
    title: "New Era Main Academic Block"
  },
  {
    src: "./hero-2.jpg",
    fallback: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80",
    category: "assembly",
    tag: "Morning Assembly",
    title: "Daily Dua & Student Discipline"
  },
  {
    src: "./principal.jpg",
    fallback: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=900&q=80",
    category: "assembly",
    tag: "Leadership",
    title: "Principal Addressing Students"
  },
  {
    src: "./hero-3.jpg",
    fallback: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80",
    category: "classroom",
    tag: "Classroom",
    title: "Focused Classroom Learning"
  },
  {
    src: "./gallery-1.jpg",
    fallback: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80",
    category: "campus",
    tag: "Campus",
    title: "School Campus View"
  },
  {
    src: "./hero-4.jpg",
    fallback: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80",
    category: "campus",
    tag: "Sports & Activities",
    title: "Annual Sports & Co-Curricular Activities"
  }
];


/* =========================================================
   3. DEFAULT SITE CONTENT
   ========================================================= */
const DEFAULT_SETTINGS = {
  admissionStatus: "open",
  session: "2026–27",
  announcement: "",
  closedMessage: "Admissions are currently closed. Please check the notice board or contact the school office for the next intake.",
  schoolTiming: "Monday – Saturday: 8:00 AM to 2:00 PM",
  phone: "(0923) 635123",
  whatsapp: "923XXXXXXXXX",
  shortAddress: "GT Rd, Near Galaxy Wedding Hall, Hakimabad, Nowshera",
  address: "2345+W6W Galaxy Wedding Hall, New Era Education System, GT Rd, Hakimabad, Nowshera, Khyber Pakhtunkhwa, Pakistan",
  principalQuote: "Every child enters our gates with unique potential. Our mission is to provide the mentorship, discipline, and academic environment that turns their dreams into reality."
};

const DEFAULT_NOTICES = [
  {
    id: "d1",
    category: "Admission",
    date: "Session 2026–27",
    title: "Admissions Open for Playgroup to Class 10th",
    text: "Limited seats available in Science and Computer groups. Visit GT Road Campus during school hours."
  },
  {
    id: "d2",
    category: "Exam",
    date: "BISE Mardan",
    title: "Pre-Board Assessment Series Starting Next Monday",
    text: "All 9th and 10th class students must collect their roll number slips from the examination office."
  },
  {
    id: "d3",
    category: "Event",
    date: "Campus Activity",
    title: "Parent-Teacher Meeting & Progress Review",
    text: "Parents are invited to discuss monthly test performance with subject teachers this Saturday."
  }
];


/* =========================================================
   4. HELPERS + LIVE CONTENT STATE
   ========================================================= */
const $ = (id) => document.getElementById(id);

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const openModal = (id) => $(id)?.classList.remove("hidden");
const closeModal = (id) => $(id)?.classList.add("hidden");

function normalize(c) {
  c = c || {};
  return {
    settings: { ...DEFAULT_SETTINGS, ...(c.settings || {}) },
    notices: Array.isArray(c.notices) ? c.notices : clone(DEFAULT_NOTICES),
    toppers: Array.isArray(c.toppers) ? c.toppers : [],
    results: Array.isArray(c.results) ? c.results : []
  };
}

let CONTENT = normalize(null);
let SESSION = null;
let Backend = null;


/* =========================================================
   5. BACKENDS
   ========================================================= */
const isGmail = (e) => /^[^\s@]+@gmail\.com$/i.test(String(e || "").trim());

const LocalBackend = {
  mode: "local",

  async init() {},

  _get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },

  _set(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
  },

  async adminExists() {
    return !!this._get("ne_admin", null);
  },

  async signIn({ asAdmin, email, name }) {
    email = (email || "").trim().toLowerCase();

    if (!isGmail(email)) {
      throw new Error("Please enter a Gmail address (name@gmail.com).");
    }

    if (asAdmin) {
      if (await this.adminExists()) {
        throw new Error("An admin account already exists. Please login.");
      }

      this._set("ne_admin", {
        id: "admin",
        name: (name || "").trim() || "Admin",
        email
      });

      this._set("ne_session", { id: "admin" });
      return this.getSession();
    }

    const a = this._get("ne_admin", null);

    if (a && a.email === email) {
      this._set("ne_session", { id: "admin" });
      return this.getSession();
    }

    const t = this._get("ne_teachers", []).find((x) => x.email === email);

    if (t) {
      this._set("ne_session", { id: t.id });
      return this.getSession();
    }

    throw new Error("This Gmail is not registered as school staff. Ask the admin to add it.");
  },

  async getSession() {
    const s = this._get("ne_session", null);
    if (!s) return null;

    if (s.id === "admin") {
      const a = this._get("ne_admin", null);
      return a
        ? { role: "admin", id: "admin", name: a.name, email: a.email }
        : null;
    }

    const t = this._get("ne_teachers", []).find((x) => x.id === s.id);

    return t
      ? { role: "teacher", id: t.id, name: t.name, email: t.email }
      : null;
  },

  async logout() {
    localStorage.removeItem("ne_session");
  },

  async addTeacher(t) {
    const email = t.email.trim().toLowerCase();

    if (!isGmail(email)) {
      throw new Error("Teachers must have a Gmail address (name@gmail.com).");
    }

    const list = this._get("ne_teachers", []);
    const a = this._get("ne_admin", null);

    if (list.some((x) => x.email === email) || (a && a.email === email)) {
      throw new Error("This Gmail is already added.");
    }

    list.push({
      id: "t" + uid(),
      name: t.name,
      subject: t.subject,
      email
    });

    this._set("ne_teachers", list);
  },

  async listTeachers() {
    return this._get("ne_teachers", []);
  },

  async removeTeacher(id) {
    this._set(
      "ne_teachers",
      this._get("ne_teachers", []).filter((x) => x.id !== id)
    );
  },

  async loadContent() {
    return this._get("ne_content", null);
  },

  async saveContent(c) {
    this._set("ne_content", c);
  }
};

const FirebaseBackend = {
  mode: "firebase",
  auth: null,
  db: null,
  ready: null,

  async init() {
    if (typeof firebase === "undefined") {
      throw new Error("Firebase scripts did not load. Check your internet connection.");
    }

    firebase.initializeApp(FIREBASE_CONFIG);
    this.auth = firebase.auth();
    this.db = firebase.firestore();

    this.ready = new Promise((res) => {
      const un = this.auth.onAuthStateChanged((u) => {
        un();
        res(u);
      });
    });
  },

  async adminExists() {
    const d = await this.db.collection("meta").doc("admin").get();
    return d.exists;
  },

  async signIn({ asAdmin }) {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    const cred = await this.auth.signInWithPopup(provider);
    const u = cred.user;
    const email = (u.email || "").toLowerCase();

    if (!isGmail(email) || !u.emailVerified) {
      await this.auth.signOut();
      throw new Error("Please sign in with a verified Gmail account (name@gmail.com).");
    }

    if (asAdmin) {
      if (await this.adminExists()) {
        await this.auth.signOut();
        throw new Error("An admin account already exists. Please login.");
      }

      try {
        await this.db.collection("meta").doc("admin").set({
          uid: u.uid,
          name: u.displayName || "Admin",
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch (e) {
        await this.auth.signOut();
        throw e;
      }
    }

    const s = await this.getSession();

    if (!s) {
      throw new Error("This Gmail is not registered as school staff. Ask the admin to add it.");
    }

    return s;
  },

  async getSession() {
    await this.ready;

    const u = this.auth.currentUser;
    if (!u) return null;

    const email = (u.email || "").toLowerCase();

    if (!u.emailVerified || !isGmail(email)) {
      await this.auth.signOut();
      return null;
    }

    const adm = await this.db.collection("meta").doc("admin").get();

    if (adm.exists && adm.data().uid === u.uid) {
      return {
        role: "admin",
        id: u.uid,
        name: adm.data().name || u.displayName || "Admin",
        email
      };
    }

    const t = await this.db.collection("teachers").doc(email).get();

    if (t.exists) {
      return {
        role: "teacher",
        id: email,
        name: t.data().name || u.displayName || "Teacher",
        email
      };
    }

    await this.auth.signOut();
    return null;
  },

  async logout() {
    await this.auth.signOut();
  },

  async addTeacher(t) {
    const email = t.email.trim().toLowerCase();

    if (!isGmail(email)) {
      throw new Error("Teachers must have a Gmail address (name@gmail.com).");
    }

    const ref = this.db.collection("teachers").doc(email);

    if ((await ref.get()).exists) {
      throw new Error("This Gmail is already added.");
    }

    await ref.set({
      name: t.name,
      subject: t.subject || "",
      email,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  },

  async listTeachers() {
    const snap = await this.db.collection("teachers").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async removeTeacher(id) {
    await this.db.collection("teachers").doc(id).delete();
  },

  async loadContent() {
    const d = await this.db.collection("site").doc("content").get();
    return d.exists ? d.data() : null;
  },

  async saveContent(c) {
    await this.db.collection("site").doc("content").set(clone(c));
  }
};

function friendlyError(e) {
  const code = (e && e.code) || "";

  const map = {
    "auth/popup-closed-by-user": "The Google window was closed before signing in. Please try again.",
    "auth/cancelled-popup-request": "Another sign-in window is already open.",
    "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
    "auth/unauthorized-domain": "This website's address is not added under Firebase → Authentication → Settings → Authorized domains.",
    "auth/operation-not-allowed": "Google sign-in is not turned on in Firebase yet.",
    "auth/account-exists-with-different-credential": "This Gmail already exists with a different sign-in method.",
    "auth/network-request-failed": "No internet connection. Please try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
    "permission-denied": "Not allowed. Check your Firebase security rules and that you are logged in."
  };

  return map[code] || (e && e.message) || "Something went wrong. Please try again.";
}
/* =========================================================
   6. FALLBACK LOGO
   ========================================================= */
function renderFallbackLogo(container) {
  if (!container) return;

  container.innerHTML = `
    <svg class="fallback-crest-svg" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-label="New Era Education System Crest">
      <circle cx="150" cy="150" r="148" fill="#0A2259" />
      <defs><path id="topArc" d="M 52,135 A 102,102 0 0,1 248,135" /></defs>
      <text fill="#FFFFFF" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14.5" font-weight="800" letter-spacing="1.8">
        <textPath href="#topArc" startOffset="50%" text-anchor="middle">YOUR ERA - YOUR DREAMS</textPath>
      </text>
      <path d="M118 168 C82 155, 62 120, 74 72 C78 96, 94 114, 114 126 C92 118, 74 102, 66 86 C70 112, 88 128, 112 138 C88 134, 70 120, 62 106 C68 128, 86 142, 112 149 C90 148, 74 138, 66 126 C74 146, 92 156, 118 160 Z" fill="#E5B24C"/>
      <path d="M182 168 C218 155, 238 120, 226 72 C222 96, 206 114, 186 126 C208 118, 226 102, 234 86 C230 112, 212 128, 188 138 C212 134, 230 120, 238 106 C232 128, 214 142, 188 149 C210 148, 226 138, 234 126 C226 146, 208 156, 182 160 Z" fill="#E5B24C"/>
      <path d="M150 72 C150 72, 124 106, 124 126 C124 141, 135 151, 150 151 C165 151, 176 141, 176 126 C176 106, 150 72, 150 72 Z" fill="#1CB5E8"/>
      <path d="M150 84 L139 124 L145 144 L155 144 L161 124 Z" fill="#0A2259"/>
      <line x1="150" y1="84" x2="150" y2="122" stroke="#1CB5E8" stroke-width="2"/>
      <circle cx="150" cy="126" r="4" fill="#1CB5E8"/>
      <path d="M150 176 L122 156 C116 151, 115 142, 120 136 L120 106 C120 101, 127 101, 127 106 L127 134 L138 146" fill="none" stroke="#E5B24C" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M150 176 L178 156 C184 151, 185 142, 180 136 L180 106 C180 101, 173 101, 173 106 L173 134 L162 146" fill="none" stroke="#E5B24C" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M56 186 Q105 204 150 184 Q195 204 244 186 Q198 214 150 196 Q102 214 56 186 Z" fill="#1CB5E8"/>
      <path d="M74 178 Q112 192 150 178 Q188 192 226 178 Q188 200 150 186 Q112 200 74 178 Z" fill="#1CB5E8"/>
      <text x="150" y="238" text-anchor="middle" fill="#E5B24C" font-family="Great Vibes, Georgia, cursive" font-size="44">New Era</text>
      <text x="150" y="260" text-anchor="middle" fill="#1CB5E8" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="13.5" font-weight="800" letter-spacing="1.6">EDUCATION SYSTEM</text>
    </svg>`;
}

function handlePrincipalFallback(imgEl) {
  const frame = imgEl.parentElement;
  if (!frame) return;

  imgEl.remove();

  const div = document.createElement("div");
  div.className = "principal-fallback-card";

  div.innerHTML = `
    <div class="principal-fallback-crest" id="principalFallbackCrest"></div>
    <h4>New Era Education System</h4>
    <p>Inspiring academic excellence, moral discipline, and leadership at Hakimabad, Nowshera.</p>`;

  frame.insertBefore(div, frame.firstChild);
  renderFallbackLogo($("principalFallbackCrest"));
}


/* =========================================================
   7. HERO SLIDESHOW
   ========================================================= */
let currentSlideIndex = 0;
let slideTimer = null;

function initHeroSlideshow() {
  const slidesContainer = $("heroSlides");
  const dotsContainer = $("heroDots");

  if (!slidesContainer || !dotsContainer) return;

  slidesContainer.innerHTML = "";
  dotsContainer.innerHTML = "";

  HERO_IMAGES.forEach((item, index) => {
    const slideEl = document.createElement("div");

    slideEl.className =
      "hero-slide" + (index === 0 ? " active" : "");

    const tester = new Image();

    tester.onload = () => {
      slideEl.style.backgroundImage = `url('${item.src}')`;
    };

    tester.onerror = () => {
      slideEl.style.backgroundImage = `url('${item.fallback}')`;
    };

    tester.src = item.src;
    slidesContainer.appendChild(slideEl);

    const dotBtn = document.createElement("button");

    dotBtn.type = "button";
    dotBtn.className =
      "flow-dot" + (index === 0 ? " active" : "");

    dotBtn.setAttribute("aria-label", `Show slide ${index + 1}`);
    dotBtn.addEventListener("click", () => goToSlide(index));

    dotsContainer.appendChild(dotBtn);
  });

  $("prevSlideBtn")?.addEventListener("click", () =>
    goToSlide(
      (currentSlideIndex - 1 + HERO_IMAGES.length) %
      HERO_IMAGES.length
    )
  );

  $("nextSlideBtn")?.addEventListener("click", () =>
    goToSlide(
      (currentSlideIndex + 1) % HERO_IMAGES.length
    )
  );

  updateSlideUI(0);
  startAutoSlide();
}

function goToSlide(index) {
  currentSlideIndex = index;
  updateSlideUI(index);
  startAutoSlide();
}

function updateSlideUI(index) {
  document.querySelectorAll(".hero-slide").forEach((s, i) => {
    s.classList.toggle("active", i === index);
  });

  document.querySelectorAll(".flow-dot").forEach((d, i) => {
    d.classList.toggle("active", i === index);
  });

  const captionEl = $("heroSlideCaption");

  if (captionEl && HERO_IMAGES[index]) {
    captionEl.textContent = HERO_IMAGES[index].caption;
  }

  const fill = $("heroProgressFill");

  if (fill) {
    fill.style.transition = "none";
    fill.style.width = "0%";

    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = `width ${SLIDE_DURATION_MS}ms linear`;
      fill.style.width = "100%";
    }));
  }
}

function startAutoSlide() {
  clearInterval(slideTimer);

  slideTimer = setInterval(() => {
    currentSlideIndex =
      (currentSlideIndex + 1) % HERO_IMAGES.length;

    updateSlideUI(currentSlideIndex);
  }, SLIDE_DURATION_MS);
}


/* =========================================================
   8. PUBLIC PAGE RENDERING
   ========================================================= */
function renderGallery(filter = "all") {
  const grid = $("galleryGrid");
  if (!grid) return;

  const items = filter === "all"
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((i) => i.category === filter);

  grid.innerHTML = items.map((item) => `
    <div class="gallery-card">
      <img
        src="${item.src}"
        alt="${item.title}"
        loading="lazy"
        onerror="this.onerror=null; this.src='${item.fallback}';"
      />
      <div class="gallery-caption">
        <span>${item.tag}</span>
        <h4>${item.title}</h4>
      </div>
    </div>
  `).join("");
}

function initGalleryFilters() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => {
        b.classList.remove("active");
      });

      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  });
}

function renderNotices() {
  const list = $("noticeList");
  if (!list) return;

  if (!CONTENT.notices.length) {
    list.innerHTML =
      `<p class="empty-note">No notices right now. Please check again soon.</p>`;
    return;
  }

  list.innerHTML = CONTENT.notices.map((n) => `
    <div class="notice-item">
      <div class="notice-meta">
        <span>${esc(n.category).toUpperCase()}</span>
        <span>${esc(n.date)}</span>
      </div>
      <h4>${esc(n.title)}</h4>
      <p>${esc(n.text)}</p>
    </div>
  `).join("");
}

function renderToppers() {
  const box = $("topperList");
  if (!box) return;

  if (!CONTENT.toppers.length) {
    box.innerHTML =
      `<p class="empty-note light">Our high achievers will be listed here after the results are announced.</p>`;
    return;
  }

  box.innerHTML = CONTENT.toppers.map((t) => `
    <div class="topper-row">
      <div class="topper-rank">${esc(t.rank)}</div>
      <div class="topper-info">
        <strong>${esc(t.name)}</strong>
        <span>${esc(t.info)}</span>
      </div>
      <div class="topper-marks">${esc(t.marks)}</div>
    </div>
  `).join("");
}

function applyContent() {
  const s = CONTENT.settings;

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const v = s[el.dataset.bind];

    if (v !== undefined && String(v).trim() !== "") {
      el.textContent = v;
    }
  });

  const digits = String(s.phone).replace(/[^\d+]/g, "");

  document.querySelectorAll(".phone-link").forEach((a) => {
    a.textContent = s.phone;
    a.href = "tel:" + digits;
  });

  const open = s.admissionStatus === "open";
  const badge = $("admissionBadge");

  if (badge) {
    badge.textContent =
      (s.announcement && s.announcement.trim())
        ? "● " + s.announcement.trim()
        : open
          ? `● Admissions Open ${s.session}`
          : "● Admissions Closed";

    badge.classList.toggle(
      "closed",
      !open && !(s.announcement && s.announcement.trim())
    );
  }

  const tag = $("admissionTag");

  if (tag) {
    tag.textContent = `ADMISSIONS ${s.session}`.toUpperCase();
  }

  const heroBtn = $("heroApplyBtn");

  if (heroBtn) {
    heroBtn.textContent = open
      ? `Apply for Admission ${s.session}`
      : "Admission Information";
  }

  const navBtn = $("navApply");

  if (navBtn) {
    navBtn.textContent = open
      ? "Apply Online"
      : "Admissions Closed";
  }

  $("admissionForm")?.classList.toggle("hidden", !open);
  $("admissionClosed")?.classList.toggle("hidden", open);

  if ($("admissionClosedMsg")) {
    $("admissionClosedMsg").textContent = s.closedMessage;
  }
}

function setupWhatsAppLinks() {
  const num = String(CONTENT.settings.whatsapp).replace(/\D/g, "");

  document.querySelectorAll(".wa-link").forEach((a) => {
    const msg = a.dataset.msg || "Assalam-o-Alaikum!";

    a.href =
      `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  });
}

function renderAll() {
  applyContent();
  renderNotices();
  renderToppers();
  setupWhatsAppLinks();
}


/* =========================================================
   9. RESULT SEARCH BY ROLL NUMBER
   ========================================================= */
function gradeFor(pct) {
  if (pct >= 80) return "A-1";
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "Fail";
}

function searchResult() {
  const input = $("rollInput");
  const out = $("resultOutput");
  const roll = input.value.trim().replace(/^#/, "");

  if (!roll) {
    out.innerHTML =
      `<p class="res-error">Please enter a roll number.</p>`;
    return;
  }

  const r = CONTENT.results.find((x) => String(x.roll) === roll);

  if (!r) {
    out.innerHTML = `
      <p class="res-error">
        No result found for Roll No.
        <strong>${esc(roll)}</strong>.
        Please check the number or contact the school office on
        ${esc(CONTENT.settings.phone)}.
      </p>`;
    return;
  }

  const pct = (r.obtained / r.total) * 100;
  const grade = gradeFor(pct);

  out.innerHTML = `
    <div class="res-card ${grade === "Fail" ? "fail" : "pass"}">
      <div class="res-head">
        <span>${esc(r.exam)}</span>
        <strong>${grade === "Fail" ? "FAIL" : "PASS"}</strong>
      </div>

      <table class="res-table">
        <tr><th>Roll No.</th><td>${esc(r.roll)}</td></tr>
        <tr><th>Student</th><td>${esc(r.name)}</td></tr>
        ${r.father ? `<tr><th>Father</th><td>${esc(r.father)}</td></tr>` : ""}
        <tr><th>Class / Group</th><td>${esc(r.cls)}</td></tr>
        <tr><th>Marks</th><td>${esc(r.obtained)} / ${esc(r.total)}</td></tr>
        <tr><th>Percentage</th><td>${pct.toFixed(1)}%</td></tr>
        <tr><th>Grade</th><td>${grade}</td></tr>
        ${r.position ? `<tr><th>Position</th><td>${esc(r.position)}</td></tr>` : ""}
      </table>

      <button
        type="button"
        class="btn btn-outline-navy btn-sm"
        onclick="window.print()"
      >Print Result</button>
    </div>`;
}


/* =========================================================
   10. STAFF: LOGIN, ADMIN SIGN UP, DASHBOARD
   ========================================================= */
function flash(id, text, isError = false) {
  const el = $(id);
  if (!el) return;

  el.textContent = text;

  el.className =
    "form-alert" +
    (id === "dashMsg" ? " dash-msg" : "") +
    (isError ? " error" : "");

  clearTimeout(el._t);

  if (id === "dashMsg") {
    el._t = setTimeout(() => el.classList.add("hidden"), 5000);
  }
}

const hideEl = (id) => $(id)?.classList.add("hidden");

function modeBannerText() {
  return Backend && Backend.mode === "local"
    ? "Demo mode: there is no real Google check and changes are saved only in this browser, so other visitors will NOT see them. Add your Firebase details in javascript.js to turn on real Gmail sign-in."
    : "";
}

function updateStaffButtons() {
  const label = SESSION ? "🔒 Dashboard" : "🔒 Staff Login";

  if ($("staffNavLink")) {
    $("staffNavLink").textContent = label;
  }

  if ($("openStaffBtn")) {
    $("openStaffBtn").textContent =
      SESSION ? "Open Dashboard" : "Staff Portal";
  }
}

function openStaff() {
  if (SESSION) {
    openDashboard();
  } else {
    openAuth();
  }
}

let AUTH_FIRST = false;

async function openAuth() {
  hideEl("authMsg");

  const banner = $("authBanner");
  const txt = modeBannerText();

  banner.textContent = txt;
  banner.classList.toggle("hidden", !txt);

  let exists = true;

  try {
    exists = await Backend.adminExists();
  } catch (e) {
    console.error(e);
  }

  AUTH_FIRST = !exists;

  $("authTitle").textContent =
    exists ? "Staff Login" : "Create Admin Account";

  $("authIntro").textContent = exists
    ? "Sign in with your Gmail account. Only Gmail addresses added by the school admin can enter."
    : "No admin exists yet. Sign up with your Gmail account to become the one and only school admin.";

  $("googleBtnText").textContent =
    exists ? "Continue with Google" : "Sign up as admin with Google";

  const demo = Backend.mode === "local";

  $("googleBox").classList.toggle("hidden", demo);
  $("demoForm").classList.toggle("hidden", !demo);
  $("demoNameWrap").classList.toggle("hidden", exists);

  openModal("authModal");
}

async function finishSignIn(promise, btn) {
  btn.disabled = true;
  hideEl("authMsg");

  try {
    SESSION = await promise;
    closeModal("authModal");
    updateStaffButtons();
    openDashboard();
  } catch (err) {
    flash("authMsg", friendlyError(err), true);
  }

  btn.disabled = false;
}

function onGoogle() {
  const btn = $("googleBtn");
  finishSignIn(
    Backend.signIn({ asAdmin: AUTH_FIRST }),
    btn
  );
}

function onDemo(e) {
  e.preventDefault();

  finishSignIn(
    Backend.signIn({
      asAdmin: AUTH_FIRST,
      email: $("demoEmail").value,
      name: $("demoName").value
    }),
    $("demoBtn")
  );
}

async function onLogout() {
  try {
    await Backend.logout();
  } catch (e) {
    console.error(e);
  }

  SESSION = null;
  closeModal("dashModal");
  updateStaffButtons();
}
/* =========================================================
   DASHBOARD
   ========================================================= */
async function openDashboard() {
  if (!SESSION) return openAuth();

  $("dashWho").textContent =
    `${SESSION.name} • ${SESSION.role === "admin" ? "Admin" : "Teacher"} • ${SESSION.email}`;

  const isAdmin = SESSION.role === "admin";

  document.querySelectorAll(".admin-only").forEach((el) => {
    el.classList.toggle("hidden", !isAdmin);
  });

  const txt = modeBannerText();

  $("dashBanner").textContent = txt;
  $("dashBanner").classList.toggle("hidden", !txt);

  hideEl("dashMsg");
  openModal("dashModal");

  try {
    CONTENT = normalize(await Backend.loadContent());
    renderAll();
  } catch (e) {
    flash("dashMsg", friendlyError(e), true);
  }

  renderDash();

  if (isAdmin) {
    renderTeachers();
  }
}

function showTab(id) {
  document.querySelectorAll("#dashTabs button").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === id);
  });

  document.querySelectorAll(".dash-pane").forEach((p) => {
    p.classList.toggle("active", p.id === id);
  });
}

function renderDash() {
  document.querySelectorAll("[data-skey]").forEach((el) => {
    el.value = CONTENT.settings[el.dataset.skey] ?? "";
  });

  $("dashNoticeList").innerHTML = CONTENT.notices.length
    ? CONTENT.notices.map((n) => `
      <div class="dash-item">
        <div>
          <strong>${esc(n.title)}</strong>
          <span>${esc(n.category)} • ${esc(n.date)}</span>
        </div>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-del="notices"
          data-id="${esc(n.id)}"
        >Delete</button>
      </div>
    `).join("")
    : `<p class="empty-note">No notices posted.</p>`;

  $("dashTopperList").innerHTML = CONTENT.toppers.length
    ? CONTENT.toppers.map((t) => `
      <div class="dash-item">
        <div>
          <strong>${esc(t.rank)} — ${esc(t.name)}</strong>
          <span>${esc(t.marks)} • ${esc(t.info)}</span>
        </div>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-del="toppers"
          data-id="${esc(t.id)}"
        >Delete</button>
      </div>
    `).join("")
    : `<p class="empty-note">Nobody listed yet.</p>`;

  renderDashResults();
}

function renderDashResults() {
  const q = ($("resultFilter").value || "").trim().toLowerCase();
  const all = CONTENT.results;

  $("resultCount").textContent = all.length;

  const rows = all.filter((r) =>
    !q ||
    String(r.roll).toLowerCase().includes(q) ||
    String(r.name).toLowerCase().includes(q)
  );

  $("dashResultList").innerHTML = rows.length
    ? rows.map((r) => `
      <div class="dash-item">
        <div>
          <strong>Roll ${esc(r.roll)} — ${esc(r.name)}</strong>
          <span>
            ${esc(r.cls)} • ${esc(r.exam)} •
            ${esc(r.obtained)}/${esc(r.total)}
            ${r.position ? " • " + esc(r.position) : ""}
          </span>
        </div>
        <button
          type="button"
          class="btn btn-danger btn-sm"
          data-del="results"
          data-id="${esc(r.roll)}"
        >Delete</button>
      </div>
    `).join("")
    : `<p class="empty-note">No results found.</p>`;
}

async function renderTeachers() {
  const box = $("dashTeacherList");
  box.innerHTML = `<p class="empty-note">Loading…</p>`;

  try {
    const list = await Backend.listTeachers();

    $("teacherCount").textContent = list.length;

    box.innerHTML = list.length
      ? list.map((t) => `
        <div class="dash-item">
          <div>
            <strong>
              ${esc(t.name)}${t.subject ? " — " + esc(t.subject) : ""}
            </strong>
            <span>${esc(t.email)}</span>
          </div>

          <div class="item-actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              data-del="teachers"
              data-id="${esc(t.id)}"
            >Remove</button>
          </div>
        </div>
      `).join("")
      : `<p class="empty-note">No teachers added yet. Use the form above.</p>`;

  } catch (e) {
    box.innerHTML =
      `<p class="res-error">${esc(friendlyError(e))}</p>`;
  }
}


/* =========================================================
   SAVE / UPDATE CONTENT
   ========================================================= */
async function mutate(changeFn, okText) {
  try {
    const latest = normalize(await Backend.loadContent());

    changeFn(latest);

    await Backend.saveContent(latest);

    CONTENT = latest;

    renderAll();
    renderDash();

    flash("dashMsg", okText);

    return true;

  } catch (e) {
    flash("dashMsg", friendlyError(e), true);
    return false;
  }
}


/* =========================================================
   DASHBOARD EVENT HANDLERS
   ========================================================= */
function bindDashboard() {

  // Tabs
  $("dashTabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");

    if (b) {
      showTab(b.dataset.tab);
    }
  });


  // School information
  $("infoForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const vals = {};

    document.querySelectorAll("[data-skey]").forEach((el) => {
      vals[el.dataset.skey] = el.value.trim();
    });

    vals.whatsapp = (vals.whatsapp || "").replace(/\D/g, "");

    await mutate(
      (c) => {
        Object.assign(c.settings, vals);
      },
      "School info saved. The website is updated."
    );
  });


  // Notices
  $("noticeForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const n = {
      id: uid(),
      category: $("nCat").value,
      date: $("nDate").value.trim() ||
        new Date().toLocaleDateString("en-GB"),
      title: $("nTitle").value.trim(),
      text: $("nText").value.trim()
    };

    const form = e.target;

    if (await mutate(
      (c) => {
        c.notices.unshift(n);
      },
      "Notice posted."
    )) {
      form.reset();
    }
  });


  // Single result
  $("resultForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const r = {
      roll: $("rRoll").value.trim().replace(/^#/, ""),
      name: $("rName").value.trim(),
      father: $("rFather").value.trim(),
      cls: $("rClass").value.trim(),
      exam: $("rExam").value.trim(),
      obtained: Number($("rObtained").value),
      total: Number($("rTotal").value),
      position: $("rPosition").value.trim()
    };

    if (!r.total || r.obtained > r.total) {
      flash(
        "dashMsg",
        "Marks obtained cannot be more than total marks.",
        true
      );
      return;
    }

    const form = e.target;

    if (await mutate((c) => {
      const i = c.results.findIndex(
        (x) => String(x.roll) === r.roll
      );

      if (i >= 0) {
        c.results[i] = r;
      } else {
        c.results.push(r);
      }
    }, `Result saved for Roll No. ${r.roll}.`)) {
      form.reset();
    }
  });


  // Bulk results
  $("csvForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const lines = $("rCsv").value
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = [];
    let skipped = 0;

    lines.forEach((l) => {
      const p = l.split(",").map((x) => x.trim());

      const obtained = Number(p[5]);
      const total = Number(p[6]);

      if (
        p.length < 7 ||
        !p[0] ||
        !p[1] ||
        !isFinite(obtained) ||
        !isFinite(total) ||
        !total ||
        obtained > total
      ) {
        skipped++;
        return;
      }

      parsed.push({
        roll: p[0].replace(/^#/, ""),
        name: p[1],
        father: p[2],
        cls: p[3],
        exam: p[4],
        obtained,
        total,
        position: p[7] || ""
      });
    });

    if (!parsed.length) {
      flash(
        "dashMsg",
        "No valid lines found. Check the format shown above the box.",
        true
      );
      return;
    }

    const form = e.target;

    const ok = await mutate((c) => {
      parsed.forEach((r) => {
        const i = c.results.findIndex(
          (x) => String(x.roll) === r.roll
        );

        if (i >= 0) {
          c.results[i] = r;
        } else {
          c.results.push(r);
        }
      });
    },
      `${parsed.length} result(s) saved${
        skipped
          ? `, ${skipped} line(s) skipped because of mistakes`
          : ""
      }.`
    );

    if (ok) {
      form.reset();
    }
  });


  // Search results in dashboard
  $("resultFilter").addEventListener("input", renderDashResults);


  // Hall of Fame
  $("topperForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const t = {
      id: uid(),
      rank: $("tRank").value.trim(),
      name: $("tName").value.trim(),
      info: $("tInfo").value.trim(),
      marks: $("tMarks").value.trim()
    };

    const form = e.target;

    if (await mutate(
      (c) => {
        c.toppers.push(t);
      },
      "Added to Hall of Fame."
    )) {
      form.reset();
    }
  });


  // Delete buttons
  $("dashModal").addEventListener("click", async (e) => {
    const del = e.target.closest("[data-del]");

    if (!del) return;

    const kind = del.dataset.del;
    const id = del.dataset.id;

    if (kind === "teachers") {
      if (!confirm(
        "Remove this teacher? They will no longer be able to post updates."
      )) {
        return;
      }

      try {
        await Backend.removeTeacher(id);
        flash("dashMsg", "Teacher removed.");
        renderTeachers();
      } catch (err) {
        flash("dashMsg", friendlyError(err), true);
      }

      return;
    }

    if (!confirm("Delete this item from the website?")) {
      return;
    }

    if (kind === "notices") {
      await mutate(
        (c) => {
          c.notices = c.notices.filter((x) => x.id !== id);
        },
        "Notice deleted."
      );
    }

    if (kind === "toppers") {
      await mutate(
        (c) => {
          c.toppers = c.toppers.filter((x) => x.id !== id);
        },
        "Removed from Hall of Fame."
      );
    }

    if (kind === "results") {
      await mutate(
        (c) => {
          c.results = c.results.filter(
            (x) => String(x.roll) !== id
          );
        },
        "Result deleted."
      );
    }
  });


  // Add teachers (admin only)
  $("teacherForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!SESSION || SESSION.role !== "admin") {
      flash("dashMsg", "Only the admin can add teachers.", true);
      return;
    }

    const t = {
      name: $("tcName").value.trim(),
      subject: $("tcSubject").value.trim(),
      email: $("tcEmail").value.trim().toLowerCase()
    };

    if (!isGmail(t.email)) {
      flash(
        "dashMsg",
        "Teachers must have a Gmail address (name@gmail.com).",
        true
      );
      return;
    }

    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true;

    try {
      await Backend.addTeacher(t);

      const link =
        location.origin && location.origin !== "null"
          ? location.origin + location.pathname
          : location.href;

      $("credText").value =
`New Era Education System — Teacher Access
Name: ${t.name}
Website: ${link}
Your Gmail: ${t.email}

Open the website, tap "Staff Login", then "Continue with Google". Sign in with the Gmail above using your own Gmail password.`;

      $("credBox").classList.remove("hidden");

      e.target.reset();

      flash("dashMsg", "Teacher added. Send them the message below.");

      renderTeachers();

    } catch (err) {
      flash("dashMsg", friendlyError(err), true);
    }

    btn.disabled = false;
  });


  // Copy teacher login details
  $("copyCredBtn").addEventListener("click", async () => {
    const ta = $("credText");

    try {
      await navigator.clipboard.writeText(ta.value);
    } catch (e) {
      ta.select();
      document.execCommand("copy");
    }

    flash(
      "dashMsg",
      "Copied. Now paste it into a message to the teacher."
    );
  });


  // Share teacher login details on WhatsApp
  $("shareCredBtn").addEventListener("click", () => {
    window.open(
      "https://wa.me/?text=" +
      encodeURIComponent($("credText").value),
      "_blank"
    );
  });


  // Hide teacher credentials
  $("hideCredBtn").addEventListener("click", () => {
    $("credText").value = "";
    $("credBox").classList.add("hidden");
  });
}


/* =========================================================
   11. PAGE SETUP
   ========================================================= */
document.addEventListener("DOMContentLoaded", async () => {

  initHeroSlideshow();
  renderGallery("all");
  initGalleryFilters();

  renderAll();

  bindDashboard();


  // Mobile menu
  const menuBtn = $("mobileMenuBtn");
  const navLinks = $("navLinks");

  menuBtn?.addEventListener("click", () => {
    navLinks?.classList.toggle("open");
  });

  navLinks?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });


  // Modals
  $("openResultBtn")?.addEventListener("click", () => {
    openModal("resultModal");
  });

  $("openResultNav")?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("resultModal");
  });

  $("openStaffBtn")?.addEventListener("click", openStaff);

  $("staffNavLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openStaff();
  });

  document.querySelectorAll("[data-close]").forEach((b) => {
    b.addEventListener("click", () => {
      closeModal(b.dataset.close);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.addEventListener("mousedown", (e) => {
      if (e.target === m) {
        m.classList.add("hidden");
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop").forEach((m) => {
        m.classList.add("hidden");
      });
    }
  });


  // Result search
  $("searchRollBtn")?.addEventListener("click", searchResult);

  $("rollInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      searchResult();
    }
  });


  // Authentication forms
  $("googleBtn")?.addEventListener("click", onGoogle);
  $("demoForm")?.addEventListener("submit", onDemo);
  $("logoutBtn")?.addEventListener("click", onLogout);


  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach((q) => {
    q.addEventListener("click", () => {
      q.parentElement.classList.toggle("open");
    });
  });


  // Back to top + navbar shadow
  const topBtn = $("backToTop");

  window.addEventListener("scroll", () => {
    topBtn?.classList.toggle("show", window.scrollY > 600);
    $("navbar")?.classList.toggle("scrolled", window.scrollY > 20);
  });

  topBtn?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });


  // Admission form -> WhatsApp
  $("admissionForm")?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (CONTENT.settings.admissionStatus !== "open") {
      return;
    }

    const v = (id) => $(id).value.trim();

    const msg =
      `Admission Inquiry - New Era Education System\n` +
      `Student: ${v("studentName")}\n` +
      `Father: ${v("fatherName")}\n` +
      `Class: ${v("classApplying")}\n` +
      `Phone: ${v("parentPhone")}\n` +
      `Previous School: ${v("prevSchool") || "-"}`;

    const num = String(CONTENT.settings.whatsapp).replace(/\D/g, "");

    window.open(
      `https://wa.me/${num}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );

    const alertBox = $("admissionSuccess");

    alertBox.textContent =
      "Thank you! Your inquiry is ready in WhatsApp. Please press Send to complete it.";

    alertBox.classList.remove("hidden");

    e.target.reset();
  });


  // Start backend
  Backend = USE_FIREBASE ? FirebaseBackend : LocalBackend;

  try {
    await Backend.init();
  } catch (err) {
    console.error(err);
    Backend = null;
    return;
  }

  try {
    CONTENT = normalize(await Backend.loadContent());
    renderAll();
  } catch (err) {
    console.error("Could not load site content:", err);
  }

  try {
    SESSION = await Backend.getSession();
  } catch (err) {
    console.error(err);
    SESSION = null;
  }

  updateStaffButtons();
});
