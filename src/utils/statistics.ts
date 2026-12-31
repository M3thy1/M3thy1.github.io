export function calendarHalf(
	year: number,
	start: 0 | 6,
	days: Map<string, string[]>,
) {
	const day = new Date(Date.UTC(year, start, 1));
	const end = Date.UTC(year, start + 6, 1);
	// Lay out weeks in columns, starting with Monday.
	const cells: ({ date: string; titles: string[] } | null)[] = Array(
		(day.getUTCDay() + 6) % 7,
	).fill(null);
	while (day.getTime() < end) {
		const date = day.toISOString().slice(0, 10);
		cells.push({ date, titles: days.get(date) ?? [] });
		day.setUTCDate(day.getUTCDate() + 1);
	}
	return cells;
}

export function frequency(names: string[]) {
	const counts = new Map<string, number>();
	for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
	return [...counts].sort((a, b) => b[1] - a[1]);
}
