const counterEndpoint = "https://bsz.saop.cc/api";
const numberFormat = new Intl.NumberFormat(document.documentElement.lang);

interface ViewCounts {
	page_pv?: number;
	site_pv?: number;
}

interface PageView {
	url: string;
	counts?: ViewCounts;
}

let currentView: PageView | undefined;

function renderCounts(counts?: ViewCounts) {
	for (const counter of document.querySelectorAll<HTMLElement>(
		"[data-view-count]",
	)) {
		const value = counter.querySelector("[data-view-count-value]");
		const count =
			counter.dataset.viewCount === "site" ? counts?.site_pv : counts?.page_pv;
		const formatted =
			typeof count === "number" && Number.isSafeInteger(count) && count >= 0
				? numberFormat.format(count)
				: "";
		if (value) value.textContent = formatted;
		counter.hidden = !formatted;
	}
}

async function trackPageView() {
	const url = document.querySelector<HTMLElement>("main[data-view-url]")
		?.dataset.viewUrl;
	if (!url || new URL(url).origin !== window.location.origin) return;

	// Swup can replace the content for a filter change on the same page.
	if (currentView?.url === url) {
		renderCounts(currentView.counts);
		return;
	}

	const view: PageView = { url };
	currentView = view;
	renderCounts();

	try {
		const response = await fetch(counterEndpoint, {
			method: "POST",
			headers: { "x-bsz-referer": url },
			credentials: "omit",
			referrerPolicy: "no-referrer",
			redirect: "error",
			keepalive: true,
		});
		if (response.status !== 200) return;

		const { success, data } = await response.json();
		if (success === true && currentView === view) {
			view.counts = data;
			renderCounts(view.counts);
		}
	} catch {
		// Browsing still works when the counter service is unavailable.
	}
}

document.addEventListener("swup:page:view", trackPageView);
window.addEventListener("pageshow", (event) => {
	if (event.persisted) {
		currentView = undefined;
		void trackPageView();
	}
});
void trackPageView();
