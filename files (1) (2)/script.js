// ===== Page switching (all pages live in index.html) =====
const pages = [...document.querySelectorAll(".page")];
let sliderGo = null;
function showPage() {
  const id = location.hash.slice(1);
  const target = pages.find(p => p.id === id) ? id : "home";
  pages.forEach(p => { p.hidden = p.id !== target; });
  document.querySelectorAll(".main-nav a").forEach(a =>
    a.classList.toggle("on", a.getAttribute("href") === "#" + target));
  window.scrollTo(0, 0);
  if (target === "home" && sliderGo) sliderGo();       // re-measure slider when home is shown
}
window.addEventListener("hashchange", showPage);
// links that are just "#" should not change the page
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#"]');
  if (a) e.preventDefault();
});

// ===== Sales slider =====
const slides = document.getElementById("slides");
if (slides) {
  const dotsBox = document.getElementById("dots");
  const items = [...slides.children];
  let current = 0, timer;
  items.forEach((_, i) => {
    const d = document.createElement("span");
    d.onclick = () => { go(i); restart(); };
    dotsBox.appendChild(d);
  });
  function go(i) {
    if (typeof i === "number") current = (i + items.length) % items.length;
    slides.style.transform = `translateX(-${items[current].offsetLeft}px)`;
    items.forEach((s, n) => s.classList.toggle("on", n === current));
    [...dotsBox.children].forEach((d, n) => d.classList.toggle("on", n === current));
  }
  function restart() { clearInterval(timer); timer = setInterval(() => go(current + 1), 4000); }
  sliderGo = () => go();
  window.addEventListener("resize", () => go());
  go(0); restart();
}

// ===== Search: icon opens the box; typing filters cards and restaurants =====
const box = document.getElementById("search");
const sbtn = document.getElementById("searchBtn");
if (box && sbtn) {
  sbtn.onclick = () => { box.classList.toggle("show"); box.focus(); };
  box.addEventListener("input", e => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll(".card, .rest").forEach(c => {
      c.style.display = c.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  });
}

// ===== Login (name + email, saved in the browser) =====
let user = null;
try { user = JSON.parse(localStorage.fbUser || "null"); } catch (e) {}
const avatar = document.getElementById("avatar");
function showUser() {
  if (avatar && user) { avatar.textContent = user.name[0].toUpperCase(); avatar.title = user.name; }
}
showUser();
const form = document.getElementById("loginForm");
if (form) {
  const uname = document.getElementById("uname"), uemail = document.getElementById("uemail");
  const err = document.getElementById("loginErr"), out = document.getElementById("logout");
  if (user) {
    uname.value = user.name; uemail.value = user.email; out.hidden = false;
    document.getElementById("loginMsg").textContent = "You are logged in as " + user.name + ".";
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = uname.value.trim(), email = uemail.value.trim();
    if (name.length < 2) { err.textContent = "Please enter your name."; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = "Please enter a valid email ID."; return; }
    err.textContent = "";
    user = { name, email };
    try { localStorage.fbUser = JSON.stringify(user); } catch (x) {}
    showUser();
    location.hash = "#home";
  });
  out.onclick = () => {
    try { localStorage.removeItem("fbUser"); } catch (x) {}
    location.hash = "#home";
    location.reload();
  };
}

// ===== Links used by the "data-link" buttons (change the URLs here) =====
const LINKS = {
  dominosTakeaway: "https://www.dominos.co.in/",   // paste Domino's takeaway page here
  dominosOffers:   "https://www.dominos.co.in/",   // paste Domino's offers page here
  subwayOrder:     "https://www.subway.com/en-in",
  subwayOffers:    "https://www.subway.com/en-in",
  greenNox:        "https://www.google.com/search?q=Green+Nox+Bennett+University"
};
document.querySelectorAll("[data-link]").forEach(el => {
  el.addEventListener("click", e => {
    e.preventDefault();
    const url = LINKS[el.dataset.link];
    if (url) window.open(url, "_blank", "noopener");
  });
});

// ===== Food truck menu popup (sample items, edit as needed) =====
const TRUCKS = {
  "The Momo Box": [["Veg Steamed Momos (6 pcs)","₹60"],["Fried Momos (6 pcs)","₹80"],["Paneer Momos","₹90"],["Spicy Dip","₹10"]],
  "The Chatpata Affair": [["Pani Puri","₹40"],["Papdi Chaat","₹60"],["Aloo Tikki Chaat","₹70"],["Dahi Bhalla","₹70"]],
  "The Ko by's": [["Combo Meal","₹149"],["Fried Snack Box","₹99"],["Fries","₹70"],["Cold Drink","₹30"]],
  "The Coffee Vault": [["Hot Coffee","₹60"],["Cold Coffee","₹90"],["Cappuccino","₹80"],["Iced Latte","₹100"]],
  "Eggspert": [["Egg Roll","₹60"],["Masala Omelette","₹50"],["Egg Bhurji Pav","₹70"],["Boiled Eggs (2)","₹30"]],
  "Ovenly Gusto Pizza": [["Margherita","₹120"],["Corn & Cheese","₹160"],["Paneer Tikka Pizza","₹180"],["Garlic Bread","₹80"]],
  "BBF": [["Veg Burger","₹70"],["Cheese Burger","₹90"],["French Fries","₹70"],["Shake","₹90"]],
  "B2B": [["Club Sandwich","₹90"],["Grilled Sandwich","₹70"],["Combo","₹120"],["Lemonade","₹40"]],
  "Burrito Bro": [["Veg Burrito","₹110"],["Paneer Burrito","₹130"],["Burrito Bowl","₹140"],["Nachos","₹90"]]
};
const modal = document.getElementById("modal");
if (modal) {
  document.querySelectorAll("[data-truck]").forEach(c => c.addEventListener("click", e => {
    e.preventDefault();
    const name = c.dataset.truck;
    document.getElementById("mtitle").textContent = name;
    document.getElementById("mlist").innerHTML = (TRUCKS[name] || []).map(
      i => `<li class="menu-item"><span>${i[0]}</span><b>${i[1]}</b></li>`).join("");
    modal.hidden = false;
  }));
  const shut = () => { modal.hidden = true; };
  document.getElementById("mclose").onclick = shut;
  modal.addEventListener("click", e => { if (e.target === modal) shut(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
}

// ===== Photos: every <img data-photo="key"> gets its picture from this list =====
// To use your own photo, put its image address (or images/yourfile.jpg) first in a list.
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
const D = id => `https://unsplash.com/photos/${id}/download?force=true&w=800`;
const PHOTOS = {
  pizza:    [U("1513104890138-7c749659a591"), U("1565299624946-b28f40a0ae38"), U("1574071318508-1cdbab80d002")],
  momos:    [D("LR559Dcst70"), D("mAEZQWmFcF8"), D("GZe_M6TUJ_k"), D("JoUACiXcme4")],
  sandwich: [U("1528735602780-2552fd46c7af"), U("1509440159596-0249088772ff")],
  burger:   [U("1568901346375-23c9450c58cd"), U("1551782450-a2132b4ba21d")],
  coffee:   [U("1509042239860-f550ce710b93"), U("1495474472287-4d71bcdd2085")],
  cafe:     [U("1555396273-367ea4eb4db5"), U("1517248135467-4c7edcad34c4")],
  chaat:    [U("1565557623262-b51c2513a641")],
  fried:    [U("1504674900247-0877df9cc836")],
  omelette: [U("1567620905732-2d1ec7ab7445")],
  juice:    [U("1544145945-f90425340c7e"), U("1470337458703-46ad1756a187")],
  food:     [U("1414235077428-338989a2e8c0"), U("1504674900247-0877df9cc836")]
};
PHOTOS.tea = PHOTOS.coffee;  PHOTOS.waffle = PHOTOS.omelette;  PHOTOS.paratha = PHOTOS.chaat;
PHOTOS.wrap = PHOTOS.fried;  PHOTOS.burrito = PHOTOS.fried;
document.querySelectorAll("img[data-photo]").forEach(img => {
  const key = img.dataset.photo.split(",")[0];
  const list = (PHOTOS[key] || PHOTOS.food).slice();
  const n = parseInt(img.dataset.n || "0", 10);
  const start = list.splice(n % list.length);          // vary the photo between cards
  const queue = [...start, ...list, `https://loremflickr.com/800/450/${key}`];
  const next = () => {
    if (queue.length) { img.src = queue.shift(); return; }
    img.style.display = "none";                         // all links failed: show the name box
    if (img.parentElement) { img.parentElement.classList.add("noimg"); img.parentElement.dataset.name = img.alt; }
  };
  img.loading = "lazy";
  img.onerror = next;
  next();
});

// Start on the right page
showPage();
