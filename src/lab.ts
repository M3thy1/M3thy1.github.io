export interface Project {
	title: string;
	kind: "小游戏" | "小网页";
	description: string;
	// 留空显示占位卡片。可填站内路径或完整的外部网址。
	url: string;
	cover?: string;
}

export const projects: Project[] = [
	{
		title: "核电站模拟器",
		kind: "小游戏",
		description: "坐进核电站主控室，观察仪表变化，在历史场景中完成值班挑战。",
		url: "http://111.229.70.214/nuclear/",
		cover: "/lab/nuclear.svg",
	},
	{
		title: "小网页",
		kind: "小网页",
		description: "把突如其来的小点子做成能点、能玩的小网页。",
		url: "",
	},
];
