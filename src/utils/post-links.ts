import type { CollectionEntry } from "astro:content";
import { getPostUrlBySlug } from "./url-utils";
import { buildWikiGraph } from "./wiki-links";

export async function getPostLinks(posts: CollectionEntry<"posts">[]) {
	const notes = await Promise.all(
		posts.map(async (post) => {
			const { headings, remarkPluginFrontmatter: meta } = await post.render();
			return {
				id: post.id,
				slug: post.slug,
				title: post.data.title,
				aliases: post.data.aliases,
				headings,
				links: (meta.wikiLinks ?? []) as string[],
				blocks: (meta.wikiBlocks ?? []) as string[],
			};
		}),
	);
	return buildWikiGraph(notes, getPostUrlBySlug);
}
