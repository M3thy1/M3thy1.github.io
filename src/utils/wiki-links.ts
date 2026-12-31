import { posix } from "node:path";

type Reference = { slug: string; title: string };
interface Note extends Reference {
	id: string;
	links: string[];
	aliases: string[];
	headings: { text: string; slug: string; depth: number }[];
	blocks: string[];
}

export interface WikiLinks {
	targets: string[];
	hrefs: (string | null)[];
	outgoing: Reference[];
	incoming: Reference[];
}

const key = (name: string) => name.normalize().trim().toLowerCase();
const nameOf = (path: string) =>
	key(path).replace(/\.md$/, "").replace(/^\//, "");

function findAnchor(note: Note, sections: string[]) {
	const anchor = sections[0].trim();
	if (anchor.startsWith("^")) {
		const block = anchor.slice(1);
		return note.blocks.includes(block) ? "block-" + block : undefined;
	}

	// Each subsequent heading must be inside the preceding section.
	let index = -1;
	let depth = 0;
	for (const name of sections.map(key)) {
		let found = false;
		while (++index < note.headings.length) {
			const heading = note.headings[index];
			if (heading.depth <= depth) return;
			// rehype-autolink-headings appends the visible # to Astro's text.
			if (
				key(heading.text.replace(/#$/, "")) === name ||
				key(heading.slug) === name
			) {
				depth = heading.depth;
				found = true;
				break;
			}
		}
		if (!found) return;
	}
	return note.headings[index]?.slug;
}

export function buildWikiGraph(
	notes: Note[],
	postUrl: (slug: string) => string,
) {
	const graph = new Map<string, WikiLinks>();
	const paths = new Map<string, Note | null>();
	const names = new Map<string, Note | null>();

	function register(index: typeof paths, name: string, note: Note) {
		if (!name) return;
		// Never guess which of two same-named notes the author meant.
		index.set(name, index.has(name) && index.get(name) !== note ? null : note);
	}

	for (const note of notes) {
		graph.set(note.slug, {
			targets: note.links,
			hrefs: [],
			outgoing: [],
			incoming: [],
		});
		for (const path of [nameOf(note.id), nameOf(note.slug)]) {
			register(paths, path, note);
			register(names, posix.basename(path), note);
		}
		for (const name of [note.title, ...note.aliases])
			register(names, key(name), note);
	}

	for (const source of notes) {
		const page = graph.get(source.slug)!;
		const seen = new Set<string>();
		for (const target of source.links) {
			const [path, ...sections] = target.split("#");
			const name = nameOf(path);
			const relative = posix.join(posix.dirname(nameOf(source.id)), name);
			const note = !name
				? source
				: (paths.get(relative) ?? paths.get(name) ?? names.get(name));
			if (!note) {
				page.hrefs.push(null);
				continue;
			}

			let fragment = "";
			if (sections.length) {
				const id = findAnchor(note, sections);
				if (!id) {
					page.hrefs.push(null);
					continue;
				}
				fragment = "#" + id;
			}
			page.hrefs.push(
				(note === source && fragment ? "" : postUrl(note.slug)) + fragment,
			);
			if (note === source || seen.has(note.slug)) continue;
			seen.add(note.slug);
			page.outgoing.push({ slug: note.slug, title: note.title });
			graph
				.get(note.slug)!
				.incoming.push({ slug: source.slug, title: source.title });
		}
	}
	return graph;
}
