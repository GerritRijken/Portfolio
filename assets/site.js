// Filters on the home page. The chosen filter goes in the address (?f=picture-books),
// so it can be shared or linked to, and the browser's back button steps through filters.
const filterButtons = document.querySelectorAll(".filters button");
const toSlug = f => f === "picture-book" ? "picture-books" : f;
const fromSlug = s => s === "picture-books" ? "picture-book" : s;
const applyFilter = f => {
  if (![...filterButtons].some(b => b.dataset.f === f)) f = "all";
  filterButtons.forEach(x => x.setAttribute("aria-pressed", x.dataset.f === f));
  document.querySelector(".grid").classList.toggle("filtered", f !== "all");
  document.querySelectorAll(".piece").forEach(p => p.hidden = !(f === "all" || p.dataset.cat === f));
  return f;
};
const currentFilter = () => fromSlug(new URLSearchParams(location.search).get("f") || "all");
if (filterButtons.length) {
  filterButtons.forEach(b => b.addEventListener("click", () => {
    const f = applyFilter(b.dataset.f);
    const url = new URL(location.href);
    if (f === "all") url.searchParams.delete("f"); else url.searchParams.set("f", toSlug(f));
    url.hash = "work";
    history.pushState({ f }, "", url);
  }));
  applyFilter(currentFilter());
  addEventListener("popstate", () => applyFilter(currentFilter()));

  // Remember the filter and scroll position when a project is opened ...
  document.querySelectorAll(".piece").forEach(a => a.addEventListener("click", () => {
    sessionStorage.setItem("grid", JSON.stringify({ f: currentFilter(), y: scrollY }));
  }));
  // ... and when coming back through "All work", return to the same spot and mark the project
  const from = sessionStorage.getItem("returnFrom");
  if (from) {
    sessionStorage.removeItem("returnFrom");
    const grid = JSON.parse(sessionStorage.getItem("grid") || "null");
    const tile = document.querySelector(`.piece[href$="${from}"]`);
    if (tile) {
      history.scrollRestoration = "manual";
      requestAnimationFrame(() => {
        if (grid) scrollTo({ top: grid.y, behavior: "instant" });
        const r = tile.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) tile.scrollIntoView({ block: "center", behavior: "instant" });
        tile.classList.add("came-from");
        setTimeout(() => tile.classList.remove("came-from"), 2200);
      });
    }
  }
}

// On project pages, "All work" (and Work in the header) leads back to the filter you came from
document.querySelectorAll('main.project a[href="../#work"], header a[href="../#work"]').forEach(a => {
  const grid = JSON.parse(sessionStorage.getItem("grid") || "null");
  if (grid && grid.f && grid.f !== "all") a.href = `../?f=${toSlug(grid.f)}#work`;
  a.addEventListener("click", () => sessionStorage.setItem("returnFrom", location.pathname.split("/").pop()));
});

// Copy email
const copyBtn = document.querySelector(".copy");
if (copyBtn) copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText("gerritrijken@gmail.com")
    .then(() => { copyBtn.textContent = "Copied"; setTimeout(() => copyBtn.textContent = "Copy email", 1600); })
    .catch(() => {});
});

// Lightbox: click an image to see it large, arrow keys or swipe to step through.
// Works for project page images (.shot) and for galleries kept in a <template id="gallery-NAME">.
const lb = document.getElementById("lightbox");
if (lb) {
  const lbImg = document.getElementById("lb-img"), lbCap = document.getElementById("lb-cap");
  let items = [], current = 0, opener = null;
  const show = i => {
    current = (i + items.length) % items.length;
    const it = items[current];
    lbImg.src = it.src; lbImg.alt = it.alt; lbCap.textContent = it.cap;
  };
  const open = (list, i, btn) => {
    items = list; opener = btn; lb.classList.toggle("single", list.length < 2);
    show(i); lb.hidden = false; document.getElementById("lb-close").focus();
  };
  const shots = [...document.querySelectorAll(".shot button")];
  shots.forEach((btn, i) => btn.addEventListener("click", () => {
    open(shots.map(b => {
      const img = b.querySelector("img"), cap = b.closest(".shot").querySelector("figcaption");
      return { src: img.currentSrc || img.src, alt: img.alt, cap: cap ? cap.textContent : "" };
    }), i, btn);
  }));
  document.querySelectorAll("[data-gallery]").forEach(btn => btn.addEventListener("click", () => {
    const t = document.getElementById("gallery-" + btn.dataset.gallery);
    if (!t) return;
    open([...t.content.querySelectorAll("img")].map(im => ({ src: im.getAttribute("src"), alt: im.alt, cap: im.dataset.cap || "" })), 0, btn);
  }));
  const close = () => { lb.hidden = true; if (opener) opener.focus(); };
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", () => show(current - 1));
  document.getElementById("lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  // Touch: swipe left or right to step, swipe down to close
  let tx = 0, ty = 0;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    else if (dy > 80 && dy > Math.abs(dx)) close();
  });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
}

// Fade tiles and project images in as they scroll into view (the CSS skips this for visitors who prefer less motion).
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".piece, .project-body .shot").forEach(el => { el.classList.add("reveal"); io.observe(el); });
}

// Header: tucks away while scrolling down, comes back as soon as you scroll up
const head = document.querySelector("header");
if (head) {
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    head.classList.toggle("scrolled", y > 10);
    if (Math.abs(y - lastY) < 6) return;
    head.classList.toggle("tucked", y > lastY && y > 120 && (!lb || lb.hidden));
    lastY = y;
  }, { passive: true });
}
