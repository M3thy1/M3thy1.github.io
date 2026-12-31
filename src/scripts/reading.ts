const bar = document.getElementById("reading-progress")!;
const resumePanel = document.getElementById("reading-resume")!;
let article: HTMLElement | null = null;
let key = "";
let saved = 0;
let dirty = false;
let timer: number | undefined;

// Reading ends when the final paragraph is visible, before the links and footer.
function distance() {
	return article
		? Math.max(
				0,
				window.scrollY +
					article.getBoundingClientRect().bottom -
					window.innerHeight,
			)
		: 0;
}

function fraction() {
	const length = distance();
	return length ? Math.min(1, Math.max(0, window.scrollY / length)) : 1;
}

function update() {
	if (!article) return;
	const progress = fraction();
	bar.style.transform = `scaleX(${progress})`;
	bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
}

function store(value: number) {
	try {
		if (value > 0 && value < 0.99) localStorage.setItem(key, String(value));
		else localStorage.removeItem(key);
	} catch {
		// Reading progress still works if browser storage is disabled.
	}
}

function save() {
	if (!article || !dirty) return;
	dirty = false;
	store(window.scrollY >= 120 ? fraction() : 0);
}

function leave() {
	clearTimeout(timer);
	save();
	observer.disconnect();
	article = null;
	bar.hidden = true;
	resumePanel.hidden = true;
}

const observer = new ResizeObserver(update);
function enter() {
	article = document.querySelector("#post-container .markdown-content");
	if (!article) return;
	key = "mossy:reading:" + location.pathname.replace(/\/?$/, "/");
	saved = 0;
	try {
		saved = Number(localStorage.getItem(key));
	} catch {
		// Storage is optional.
	}
	bar.hidden = false;
	update();
	observer.observe(article);
	if (
		!location.hash &&
		saved > 0 &&
		saved < 0.99 &&
		distance() > 0 &&
		window.scrollY < 120
	) {
		resumePanel.querySelector("strong")!.textContent =
			Math.max(1, Math.round(saved * 100)) + "%";
		resumePanel.hidden = false;
	}
}

resumePanel.querySelector("[data-continue]")!.addEventListener("click", () => {
	resumePanel.hidden = true;
	window.scrollTo({ top: distance() * saved, behavior: "instant" });
});
resumePanel.querySelector("[data-dismiss]")!.addEventListener("click", () => {
	resumePanel.hidden = true;
	store(0);
	window.scrollTo({ top: 0, behavior: "instant" });
});

window.addEventListener(
	"scroll",
	() => {
		if (!article) return;
		update();
		if (!resumePanel.hidden && window.scrollY < 120) return;
		resumePanel.hidden = true;
		dirty = true;
		clearTimeout(timer);
		timer = window.setTimeout(save, 250);
	},
	{ passive: true },
);
window.addEventListener("resize", update);
window.addEventListener("pagehide", leave);
window.addEventListener("pageshow", (event) => {
	if (event.persisted) enter();
});
// Swup can finish replacing the page while its scroll animation is still
// running. Wait for both so that the animation can't erase saved progress.
let scrolling = false;
let pending = false;
document.addEventListener("swup:visit:start", () => {
	pending = false;
	leave();
});
document.addEventListener("swup:scroll:start", () => {
	scrolling = true;
});
document.addEventListener("swup:scroll:end", () => {
	scrolling = false;
	if (pending) {
		pending = false;
		enter();
	}
});
document.addEventListener("swup:visit:end", () => {
	if (scrolling) pending = true;
	else enter();
});
enter();
