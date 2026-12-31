import type MarkdownIt from "markdown-it";

// The feed uses markdown-it instead of Astro's HTML renderer. Only resolve
// references already identified in the post's Markdown tree.
export function rssWikiLinks(parser: MarkdownIt) {
	parser.inline.ruler.before("link", "wiki-link", (state, silent) => {
		if (
			!state.src.startsWith("[[", state.pos) ||
			state.src[state.pos - 1] === "!"
		)
			return false;
		const match = state.src
			.slice(state.pos)
			.match(/^\[\[([^[\]\n|]+)(?:\|([^[\]\n]*))?\]\]/);
		if (!match) return false;
		const target = match[1].trim();
		const wiki: Map<string, string | null> = state.env.wiki;
		if (!wiki.has(target)) return false;
		if (!silent) {
			const href = wiki.get(target);
			if (href) state.push("link_open", "a", 1).attrSet("href", href);
			state.push("text", "", 0).content =
				match[2]?.trim() || target.replace(/^#/, "");
			if (href) state.push("link_close", "a", -1);
		}
		state.pos += match[0].length;
		return true;
	});
}
