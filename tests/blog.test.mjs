import assert from "node:assert/strict";
import { test } from "node:test";

test("wiki links only collect text references and hide paragraph block IDs", async () => {
	const { remarkWikiLinks } = await import(
		"../src/plugins/remark-wiki-links.ts"
	);
	const text = (value) => ({ type: "text", value });
	const paragraph = {
		type: "paragraph",
		children: [
			text("看 [[SFT]] 和 [[ml/PG.md#标题|梯度]]。"),
			{ type: "inlineCode", value: "[[inline]]" },
			{ type: "link", url: "/", children: [text("[[label]]")] },
			{ type: "inlineMath", value: "[[math]]" },
			text("![[cover.png]] ^lemma-1"),
		],
	};
	const tree = {
		type: "root",
		children: [paragraph, { type: "code", value: "[[code]]" }],
	};
	const frontmatter = {};
	remarkWikiLinks()(tree, { data: { astro: { frontmatter } } });
	assert.deepEqual(frontmatter.wikiLinks, ["SFT", "ml/PG.md#标题"]);
	assert.equal(paragraph.data.hProperties.id, "block-lemma-1");
	assert.deepEqual(frontmatter.wikiBlocks, ["lemma-1"]);
	assert.ok(JSON.stringify(paragraph).includes('"梯度"'));
});

test("wiki graph resolves titles, paths, aliases, headings and blocks without duplicate or self edges", async () => {
	const { buildWikiGraph } = await import("../src/utils/wiki-links.ts");
	const note = (slug, title, links = []) => ({
		id: slug + ".md",
		slug,
		title,
		links,
		headings: [],
		blocks: [],
		aliases: [],
	});
	const a = note("intro", "导读", [
		"SFT",
		"学习/softmax.md#交叉熵",
		"微调#^loss",
		"#一",
		"missing",
		"SFT#缺少",
		"监督微调",
		"学习/softmax",
	]);
	a.headings = [{ text: "一", slug: "一" }];
	const b = { ...note("sft", "监督微调"), aliases: ["微调"], blocks: ["loss"] };
	const c = {
		...note("学习/softmax", "概率"),
		headings: [{ text: "交叉熵", slug: "entropy" }],
	};
	const graph = buildWikiGraph([a, b, c], (slug) => "/posts/" + slug + "/");
	assert.deepEqual(graph.get("intro").hrefs, [
		"/posts/sft/",
		"/posts/学习/softmax/#entropy",
		"/posts/sft/#block-loss",
		"#一",
		null,
		null,
		"/posts/sft/",
		"/posts/学习/softmax/",
	]);
	assert.deepEqual(
		graph.get("intro").outgoing.map((p) => p.slug),
		["sft", "学习/softmax"],
	);
	assert.deepEqual(
		graph.get("sft").incoming.map((p) => p.slug),
		["intro"],
	);
	assert.equal(graph.get("intro").incoming.length, 0);
});

test("ambiguous names need paths and relative names resolve in nested folders", async () => {
	const { buildWikiGraph } = await import("../src/utils/wiki-links.ts");
	const notes = ["guide/start", "a/post", "b/post", "guide/end"].map(
		(slug) => ({
			id: slug + ".md",
			slug,
			title: slug,
			links: [],
			headings: [],
			aliases: [],
			blocks: [],
		}),
	);
	notes[0].links = ["post", "../a/post", "./end", "b/post.md"];
	const graph = buildWikiGraph(notes, (slug) => "/" + slug);
	assert.deepEqual(graph.get("guide/start").hrefs, [
		null,
		"/a/post",
		"/guide/end",
		"/b/post",
	]);
});

test("publication heatmap handles leap years and multiple posts on the same day", async () => {
	const { calendarHalf } = await import("../src/utils/statistics.ts");
	const days = new Map([["2024-02-29", ["A", "B"]]]);
	const first = calendarHalf(2024, 0, days).filter(Boolean);
	const second = calendarHalf(2024, 6, days).filter(Boolean);
	assert.equal(first.length + second.length, 366);
	assert.deepEqual(first[59].titles, ["A", "B"]);
	assert.equal(second.at(-1).date, "2024-12-31");
	assert.equal(calendarHalf(2023, 0, days)[0], null);
});

test("RSS wiki links use the same targets, without modifying inline code", async () => {
	const { default: MarkdownIt } = await import("markdown-it");
	const { rssWikiLinks } = await import("../src/plugins/rss-wiki-links.ts");
	const parser = new MarkdownIt().use(rssWikiLinks);
	const html = parser.render("看 [[SFT|监督微调]] 与 `[[SFT]]`。", {
		wiki: new Map([["SFT", "https://example.org/posts/sft/"]]),
	});
	assert.match(
		html,
		/<a href="https:\/\/example.org\/posts\/sft\/">监督微调<\/a>/,
	);
	assert.match(html, /<code>\[\[SFT\]\]<\/code>/);
});

test("escaped wiki links and embeds remain literal", async () => {
	const { remarkWikiLinks } = await import(
		"../src/plugins/remark-wiki-links.ts"
	);
	const value = "\\[[SFT]] ![[PG]] [[VI]]";
	const frontmatter = {};
	const tree = {
		type: "root",
		children: [
			{
				type: "paragraph",
				children: [{ type: "text", value: value.slice(1) }],
			},
		],
	};
	remarkWikiLinks()(tree, { value, data: { astro: { frontmatter } } });
	assert.deepEqual(frontmatter.wikiLinks, ["VI"]);
});

test("nested wiki headings pick the right subsection of a repeated heading", async () => {
	const { buildWikiGraph } = await import("../src/utils/wiki-links.ts");
	const note = {
		id: "note.md",
		slug: "note",
		title: "Note",
		aliases: [],
		blocks: [],
		links: ["#第二节#结论", "#不存在#结论"],
		headings: [
			{ depth: 2, text: "第一节", slug: "第一节" },
			{ depth: 3, text: "结论", slug: "结论" },
			{ depth: 2, text: "第二节", slug: "第二节" },
			{ depth: 3, text: "结论#", slug: "结论-1" },
		],
	};
	const graph = buildWikiGraph([note], (slug) => "/posts/" + slug + "/");
	assert.deepEqual(graph.get("note").hrefs, ["#结论-1", null]);
});
