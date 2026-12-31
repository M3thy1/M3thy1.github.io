import type { PhrasingContent, Root } from "mdast";
import { SKIP, visit } from "unist-util-visit";

interface WikiFile {
	value?: string | Uint8Array;
	data: { astro: { frontmatter: Record<string, unknown> } };
}

// At this stage Astro doesn't yet know the slugs or headings of other posts.
// Give each reference a local index, resolved once the collection is built.
export function remarkWikiLinks() {
	return (tree: Root, file: WikiFile) => {
		const links: string[] = [];
		const blocks: string[] = [];
		visit(tree, (node, index, parent) => {
			if (node.type === "link" || node.type === "linkReference") return SKIP;
			if (node.type !== "text" || !parent || index === undefined) return;

			if (parent.type === "paragraph" && index === parent.children.length - 1) {
				const block = node.value.match(/(?:^|\s)\^([a-zA-Z0-9-]+)\s*$/);
				if (block && !blocks.includes(block[1])) {
					blocks.push(block[1]);
					node.value = node.value.slice(0, block.index);
					parent.data ??= {};
					parent.data.hProperties = {
						...parent.data.hProperties,
						id: "block-" + block[1],
					};
				}
			}

			if (!node.value.includes("[[")) return;
			const parts: PhrasingContent[] = [];
			const source =
				typeof file.value === "string"
					? file.value.slice(
							node.position?.start.offset,
							node.position?.end.offset,
						)
					: "";
			let cursor = 0;
			let rawCursor = 0;
			for (const match of node.value.matchAll(
				/\[\[([^[\]\n|]+)(?:\|([^[\]\n]*))?\]\]/g,
			)) {
				const rawStart = source.indexOf("[[", rawCursor);
				if (rawStart >= 0) rawCursor = rawStart + 2;
				const target = match[1].trim();
				if (
					!target ||
					source[rawStart - 1] === "\\" ||
					node.value[match.index - 1] === "!"
				)
					continue;

				if (cursor < match.index)
					parts.push({
						type: "text",
						value: node.value.slice(cursor, match.index),
					});
				const label = match[2]?.trim() || target.replace(/^#/, "");
				parts.push({
					type: "link",
					url: "#wiki-ref-" + links.length,
					data: { hName: "wiki-ref" },
					children: [{ type: "text", value: label }],
				});
				links.push(target);
				cursor = match.index + match[0].length;
			}
			if (!parts.length) return;
			if (cursor < node.value.length)
				parts.push({ type: "text", value: node.value.slice(cursor) });
			parent.children.splice(index, 1, ...parts);
			return index + parts.length;
		});
		file.data.astro.frontmatter.wikiLinks = links;
		file.data.astro.frontmatter.wikiBlocks = blocks;
	};
}
