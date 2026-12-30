export default function componentStyles() {
	return {
		name: "component-styles",
		apply: "serve",
		configureServer(server) {
			server.middlewares.use(async (request, _response, next) => {
				const match = request.url?.match(
					/^(\/src\/[^?]+\.(astro|svelte))\?(.+)$/,
				);
				if (!match) return next();
				const [, pathname, component, query] = match;

				const normalizedQuery = query.replaceAll("&amp;", "&");
				const params = new URLSearchParams(normalizedQuery);
				if (params.get("type") !== "style" || !params.has(component)) {
					return next();
				}

				request.url = `${pathname}?${normalizedQuery}`;
				if (
					component === "svelte" &&
					!params.has("raw") &&
					!params.has("direct") &&
					!params.has("url")
				) {
					// The Svelte loader reads virtual styles from the component's compile cache.
					try {
						await server.environments.client.transformRequest(pathname);
					} catch (error) {
						return next(error);
					}
				}
				next();
			});
		},
	};
}
