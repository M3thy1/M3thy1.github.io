import type {
	ExpressiveCodeConfig,
	FriendLink,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
	title: "沫希Mossy",
	subtitle: "沫希的摸鱼区",
	lang: "zh_CN", // Language code, e.g. 'en', 'zh_CN', 'ja', etc.
	themeColor: {
		hue: 250, // Default hue for the theme color, from 0 to 360. e.g. red: 0, teal: 200, cyan: 250, pink: 345
		fixed: false, // Hide the theme color picker for visitors
	},
	banner: {
		enable: false,
		src: "assets/images/demo-banner.png", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
		position: "center", // Equivalent to object-position, only supports 'top', 'center', 'bottom'. 'center' by default
		credit: {
			enable: false, // Display the credit text of the banner image
			text: "", // Credit text to be displayed
			url: "", // (Optional) URL link to the original artwork or artist's page
		},
	},
	toc: {
		enable: true, // Display the table of contents on the right side of the post
		depth: 2, // Maximum heading depth to show in the table, from 1 to 3
	},
	favicon: [
		// Leave this array empty to use the default favicon
		// {
		//   src: '/favicon/icon.png',    // Path of the favicon, relative to the /public directory
		//   theme: 'light',              // (Optional) Either 'light' or 'dark', set only if you have different favicons for light and dark mode
		//   sizes: '32x32',              // (Optional) Size of the favicon, set only if you have favicons of different sizes
		// }
	],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		LinkPreset.Archive,
		{ name: "实验室", url: "/lab/" },
		{ name: "统计", url: "/stats/" },
		LinkPreset.About,
		LinkPreset.Friends,
		// {
		// 	name: "GitHub",
		// 	url: "https://github.com/saicaca/fuwari", // Internal links should not include the base path, as it is automatically added
		// 	external: true, // Show an external link icon and will open in a new tab
		// },
	],
};
export const selfLink = {
    name: "沫希的摸鱼区",
    url: "https://m3thy1.github.io/",
    description: "和我一起认识世界吧～",
    avatar: "https://m3thy1.github.io/avatar.jpg"
};
export const selfLinkYaml = Object.entries(selfLink)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n");
// Add entries with name and url, plus an optional description and avatar.
// Avatar paths follow the same convention as profileConfig.avatar.
export const friendLinks: FriendLink[] = [
	{
		"name": "杨焱の个人页站点",
		"url": "https://yangyanot.top/",
		"description": "一只小猫的个人介绍页",
		"avatar": "https://yangyanot.top/images/Avatar.jpg"
	},
];

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/mossy.jpg", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
	name: "沫希Mossy",
	bio: "和我一起认识世界吧～",
	links: [
		{
			name: "Twitter",
			icon: "fa6-brands:twitter", // Visit https://icones.js.org/ for icon codes
			// You will need to install the corresponding icon set if it's not already included
			// `pnpm add @iconify-json/<icon-set-name>`
			url: "https://x.com/m3thy1_ovo",
		},
		{
			name: "Steam",
			icon: "fa6-brands:steam",
			url: "https://store.steampowered.com",
		},
		{
			name: "GitHub",
			icon: "fa6-brands:github",
			url: "https://github.com/M3thy1",
		},
	],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
	// Note: Some styles (such as background color) are being overridden, see the astro.config.mjs file.
	// Please select a dark theme, as this blog theme currently only supports dark background color
	theme: "github-dark",
};
