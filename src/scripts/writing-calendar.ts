class WritingCalendar extends HTMLElement {
	connectedCallback() {
		const select = this.querySelector("select");
		const choose = (day?: HTMLElement) => {
			const date = day?.dataset.day;
			for (const post of this.querySelectorAll<HTMLElement>("[data-date]")) {
				post.hidden = post.dataset.date !== date;
			}
			this.querySelector<HTMLElement>("[data-hint]")!.hidden = !!date;
			this.querySelector('[aria-pressed="true"]')?.setAttribute(
				"aria-pressed",
				"false",
			);
			day?.querySelector("button")?.setAttribute("aria-pressed", "true");
		};
		if (select)
			select.onchange = () => {
				for (const panel of this.querySelectorAll<HTMLElement>("[data-year]")) {
					panel.hidden = panel.dataset.year !== select.value;
				}
				choose();
			};
		this.onclick = (event) => {
			if (!(event.target instanceof Element)) return;
			const day =
				event.target.closest<HTMLElement>("[data-day] button")?.parentElement;
			if (day) choose(day);
		};
	}
}
customElements.define("writing-calendar", WritingCalendar);
