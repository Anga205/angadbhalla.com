/**
 * Achievement catalogue.
 *
 * Every achievement is a card on /achievements and a page at
 * /achievements/<slug>. The listing groups cards by category; the detail page
 * renders the long form plus a gallery.
 *
 * Galleries are declared per entry with `images`. Entries without images
 * simply render no gallery.
 */
import alcoding1 from '../assets/achievements/alcoding-club-head/alcoding1.jpg';
import alcoding2 from '../assets/achievements/alcoding-club-head/alcoding2.jpg';
import iamproCertificate from '../assets/achievements/ieee-cs-iampro-2025/certificate.png';
import iamproPic1 from '../assets/achievements/ieee-cs-iampro-2025/pic1.jpg';
import iamproPic2 from '../assets/achievements/ieee-cs-iampro-2025/pic2.jpg';

export const CATEGORIES = [
	'hackathons',
	'competitive',
	'leadership',
	'community',
	'open-source',
	'research',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
	hackathons: 'hackathons',
	competitive: 'competitive programming',
	leadership: 'university & extracurriculars',
	community: 'community',
	'open-source': 'open source',
	research: 'research',
};

export const CATEGORY_BLURBS: Record<Category, string> = {
	hackathons: 'time-boxed builds, judged.',
	competitive: 'practice, measured over years.',
	leadership: 'roles, organisations, and the work around them.',
	community: 'work that is not about the code.',
	'open-source': 'changes that survived review.',
	research: 'papers turned into working systems.',
};

export type AchievementIcon =
	| 'trophy'
	| 'flask'
	| 'accessibility'
	| 'ghost'
	| 'code'
	| 'leetcode'
	| 'users'
	| 'graduation'
	| 'container'
	| 'heart'
	| 'dog'
	| 'atom'
	| 'git-pull-request';

/** Medal shown in place of the category icon on a hackathon card. */
export type Medal = 'gold' | 'silver';

/** Icon rendered on a card action button. */
export type LinkIcon =
	| 'linkedin'
	| 'info'
	| 'github'
	| 'external'
	| 'code'
	| 'heart'
	| 'youtube'
	| 'leetcode';

export interface AchievementLink {
	label: string;
	href: string;
	icon?: LinkIcon;
}

export interface AchievementDetail {
	/**
	 * Long-form paragraphs, rendered in order. Authored HTML is allowed, so
	 * paragraphs can carry inline links.
	 */
	overview: string[];
	/** Short, scannable bullets. Omit when the overview already covers them. */
	highlights?: string[];
	/** Optional technical stack, rendered as pills. */
	stack?: string[];
}

export interface Achievement {
	slug: string;
	title: string;
	category: Category;
	/** The outcome, e.g. "first place". Rendered as a badge. */
	result: string;
	/**
	 * Hackathons only. Replaces the category icon with a medal and turns the
	 * card into a link menu instead of a detail-page link.
	 */
	medal?: Medal;
	/**
	 * Turns the card into a link menu instead of a detail-page link, without
	 * changing the icon. Use this when an achievement has no long-form page.
	 */
	menu?: boolean;
	/**
	 * Turns the card into a link menu that also offers its detail page as an
	 * "Activity Description" entry. Use this when an achievement has a
	 * long-form page but the card should surface its links first.
	 */
	pageMenu?: boolean;
	/** Human-readable date, e.g. "March 2026". */
	date: string;
	/** ISO date for schema.org, e.g. "2026-03". Falls back to `year`. */
	dateISO?: string;
	/**
	 * Organisation that granted a medal. Only meaningful on `medal` entries;
	 * used to emit an `Award` node on the achievements index.
	 */
	awardedBy?: string;
	/** Sort key and card meta. */
	year: string;
	summary: string;
	/** Organisation the role was held at. Leadership cards only. */
	organization?: string;
	/** The role itself. Rendered as the leadership card heading. */
	position?: string;
	/**
	 * Overrides the detail-page link. Needed when a card is shown on a page
	 * whose detail route does not own it (e.g. a research entry surfaced on
	 * /university but documented under /achievements).
	 */
	href?: string;
	/** Also list this entry on the /university page. */
	alsoUniversity?: boolean;
	/**
	 * Render `tags` (and `detail.stack`) as <meta> keywords and hidden markup
	 * instead of visible sections. Use when the pills add nothing to the page.
	 */
	metaOnly?: boolean;
	/**
	 * Show a live solve count on the card, fetched from the LeetCode API on the
	 * client. The static `result` stays as the fallback until the request lands.
	 */
	liveCount?: boolean;
	description: string;
	tags: string[];
	icon: AchievementIcon;
	links?: AchievementLink[];
	/**
	 * A highlighted note shown as a hover popup on the card. Used for PRs
	 * merged into a non-default branch, where the card can otherwise look
	 * closed without being merged.
	 */
	alert?: string;
	/**
	 * Technical depth within a category, higher first. Ties keep catalogue
	 * order. Used to order the open-source group by substance, not by date.
	 */
	technicalRank?: number;
	/**
	 * Merged into a branch other than the upstream default (for example
	 * MariaDB Corporation's develop). Kept at the bottom of the open-source
	 * group so a PR GitHub shows as merely closed never leads the list.
	 */
	nonTargetMerge?: boolean;
	/** Gallery images. Entries without any simply have no gallery. */
	images?: GalleryImage[];
	detail: AchievementDetail;
}

/** Deepest fix first. Array#sort is stable, so equal ranks keep their order. */
export function compareAchievements(a: Achievement, b: Achievement): number {
	const aBottom = a.nonTargetMerge ? 1 : 0;
	const bBottom = b.nonTargetMerge ? 1 : 0;
	if (aBottom !== bBottom) return aBottom - bBottom;
	return (b.technicalRank ?? 0) - (a.technicalRank ?? 0);
}

/**
 * Replaces only the open-source slots of a list with the same entries in
 * ranked order. Other categories stay exactly where the catalogue put them,
 * so every consumer of ACHIEVEMENTS sees one consistent order.
 */
function orderAchievements(items: Achievement[]): Achievement[] {
	const ranked = items
		.filter((achievement) => achievement.category === 'open-source')
		.sort(compareAchievements);
	let next = 0;
	return items.map((achievement) =>
		achievement.category === 'open-source' ? ranked[next++] : achievement,
	);
}

/**
 * One image in a gallery. The shape is shared with the AngaDrive report, so it
 * lives in `lib/images`; it is imported for local use and re-exported so
 * existing imports from this module keep working.
 */
import type { GalleryImage } from '../lib/images';

export type { GalleryImage };

/**
 * Images for one achievement. Galleries are declared explicitly in the data,
 * so an entry with no `images` simply renders no gallery.
 */
export function galleryFor(images?: GalleryImage[]): GalleryImage[] {
	return images ?? [];
}

export const ACHIEVEMENTS: Achievement[] = orderAchievements([
	{
		slug: 'algomania-3',
		title: 'Algomania 3.0',
		category: 'competitive',
		result: 'first place',
		medal: 'gold',
		date: 'March 2026',
		dateISO: '2026-03',
		awardedBy: 'EncodeAI, PES University',
		year: '2026',
		summary: 'an intercollegiate coding contest.',
		description:
			'A multi-stage contest: online prelims, then head-to-head cycles offline. 110 teams entered, 40 qualified, 8 reached the final.',
		tags: [
			'hackerrank',
			'competitive-programming',
			'algorithms',
			'graphs',
			'dynamic-programming',
			'inter-college',
			'encodeai',
			'team-of-3',
		],
		icon: 'trophy',
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/dCpnrydT', icon: 'linkedin' },
			{ label: 'event listing', href: 'https://events.pes.edu/11437/', icon: 'info' },
		],
		detail: {
			overview: [
				'Algomania 3.0 is an inter-collegiate competitive programming contest hosted by EncodeAI at PES University. Drawing inspiration from the ICPC-style team contest format, it brought together teams from multiple universities to compete in a series of algorithmic problem-solving rounds. The contest tested participants\' ability to devise efficient algorithms, write correct implementations, and solve challenging problems under tight time constraints.',
				'The competition began with an online preliminary round on HackerRank, followed by an offline main event featuring short, head-to-head coding rounds. With problems ranging from LeetCode Medium to Hard, success required strong algorithmic fundamentals, strategic problem selection, efficient team coordination, and quick implementation.',
			],
			highlights: [
				'440 competitors from PES RR, PES EC, BMS, RV and IIIT Bangalore.',
				'Top 40 teams qualified for the offline round; top 8 reached the final.',
				'40-minute sprints followed by a two-hour finale.',
				'First place, with internship offers from the title sponsor for top performers.',
			],
		},
	},
	{
		slug: 'tensor-2026',
		title: 'Tensor 2026',
		category: 'research',
		result: 'first place',
		medal: 'gold',
		date: 'March 2026',
		dateISO: '2026-03',
		awardedBy: 'Team ARCH, PES University',
		year: '2026',
		summary: 'A state-level research hackathon hosted by Team Arch.',
		description:
			'Organisers handed out 40+ research papers instead of problem statements. We picked three and built a cybersecurity log monitoring tool around them.',
		tags: [
			'graphrag',
			'semantic-caching',
			'multi-agent',
			'llm',
			'cybersecurity',
			'log-analysis',
			'knowledge-graph',
			'state-level',
			'research',
		],
		icon: 'flask',
		links: [
			{
				label: 'my linkedin post',
				href: 'https://www.linkedin.com/posts/anga_yesterday-my-team-won-first-place-in-the-activity-7449086916655902720-YYcF',
				icon: 'linkedin',
			},
		],
		detail: {
			overview: [
				'Tensor replaced problem statements with a stack of research papers. Teams read, chose, and had to turn the ideas into something that ran before the clock stopped. We took three: GraphRAG, semantic caching, and difficulty-aware tool dispatching.',
				'The result was a log monitoring tool for application security logs. Logs are ingested into a graph where entities are nodes and relationships are edges, so a single incident spread across hundreds of lines becomes one connected shape. A bucket classifier splits queries into broad overviews and narrow incident lookups, then a node-selection agent picks the subgraph worth passing to the response step.',
			],
			highlights: [
				'Graph generation from an existing log file, plus incremental graph building for new entries.',
				'Bucket classifier routing queries by width versus depth.',
				'Node selection agent narrowing context before generation.',
				'GraphRAG response step grounded in retrieved relationships, not raw model recall.',
			],
			stack: ['Python', 'GraphRAG', 'LLM agents', 'Neo4j'],
		},
	},
	{
		slug: 'ieee-cs-iampro-2025',
		title: 'Research Intern',
		category: 'research',
		result: 'research intern',
		date: 'April 1 - September 30, 2025',
		year: '2025',
		summary: 'IEEE Computer Society IAMPro 2025 Batch',
		description: 'IEEE Computer Society IAMPro 2025 Batch',
		organization: 'IEEE Computer Society IAMPro 2025 Batch',
		position: 'Research Intern',
		alsoUniversity: true,
		href: '/achievements/ieee-cs-iampro-2025',
		pageMenu: true,
		metaOnly: true,
		tags: ['ieee', 'iampro', 'research', 'blockchain', 'internship', 'mentorship'],
		icon: 'flask',
		images: [
			{
				src: iamproCertificate,
				alt: 'IAMPro 2025 internship certificate issued by the IEEE Computer Society Bangalore chapter.',
				caption:
					'Certificate issued by the IEEE Computer Society Bangalore chapter confirming the internship under the IAMPro 2025 batch.',
			},
			{
				src: iamproPic1,
				alt: 'Angad Bhalla on the left and Dr. Venugopal N. on the right.',
				caption: 'Me (left) and Dr. Venugopal N. (right).',
			},
			{
				src: iamproPic2,
				alt: 'Ankith Khaitan on the left, Dr. Venugopal N. in the middle, and Angad Bhalla on the right.',
				caption: 'Ankith Khaitan (left), Dr. Venugopal N. (middle), and me (right).',
			},
		],
		detail: {
			overview: [
				'IEEE Computer Society IAMPro 2025 was a six-month internship and mentorship programme run by the IEEE Computer Society Bangalore chapter. I joined as an intern from 1 April 2025 to 30 September 2025 through my membership in the IEEE Computer Society student chapter at PES University.',
				'I worked under the mentorship of Dr. Venugopal N. alongside <a href="https://www.linkedin.com/in/ankithkhaitan/" target="_blank" rel="noreferrer">Ankith Khaitan</a>. The internship centred on a research project investigating how software could be implemented on a blockchain-based architecture, giving me the chance to explore the trade-offs between distributed systems, trust, and practical software design.',
			],
			stack: ['Blockchain', 'Distributed systems', 'Software architecture'],
		},
	},
	{
		slug: 'kalpana-2025',
		title: 'IEEE Kalpana 2025',
		category: 'hackathons',
		result: 'first place',
		medal: 'gold',
		date: 'February 2025',
		dateISO: '2025-02',
		awardedBy: 'IEEE PES Student Branch',
		year: '2025',
		summary: 'an ASL interpreter on a Raspberry Pi.',
		description: 'Hack-for-Humanity themed 24 hour hackathon',
		tags: [
			'raspberry-pi',
			'computer-vision',
			'asl',
			'accessibility',
			'edge-inference',
			'24-hour',
			'ieee',
			'hack-for-humanity',
			'python',
		],
		icon: 'accessibility',
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/dU9XYBv8', icon: 'linkedin' },
			{ label: 'event report', href: 'https://news.pes.edu/11747/', icon: 'info' },
		],
		detail: {
			overview: [
				'Kalpana ran under the theme "Hack for Humanity", which changes what judges reward. Novelty alone was not enough; the project had to plausibly help someone. We built an American Sign Language interpreter that runs entirely on a Raspberry Pi.',
				'The hardware choice was the design decision. A Pi is cheap, portable, and runs inference locally, so the system does not need a desktop or a cloud round trip. That made it something a clinic could actually put on a counter.',
			],
			highlights: [
				'Real-time ASL recognition on constrained hardware.',
				'Local inference \u2014 no cloud dependency, no per-request cost.',
				'Validated with a hospital receptionist and a clinician before the final pitch.',
				'First place across AI/ML, IoT, hardware, and robotics entries.',
			],
			stack: ['Python', 'OpenCV', 'MediaPipe', 'Raspberry Pi'],
		},
	},
	{
		slug: 'hack-o-ween-2025',
		title: 'Hack-o-ween 2025',
		category: 'hackathons',
		result: 'second place',
		medal: 'silver',
		date: 'October 2025',
		dateISO: '2025-10',
		awardedBy: 'ARCH, Department of AI & ML, PES University',
		year: '2025',
		summary: '24 hour Halloween-themed hackathon hosted by the Department of AI/ML.',
		description:
			'A Halloween-themed 24-hour hackathon. We built a GraphRAG-based cybersecurity tool that discovers connections between log entries produced by different monitoring tools.',
		tags: [
			'24-hour',
			'arch-pesu',
			'prototyping',
			'team-of-4',
			'hackathon',
			'ai-ml',
			'graphrag',
			'cybersecurity',
			'log-analysis',
		],
		icon: 'ghost',
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/ddgcuhat', icon: 'linkedin' },
			{ label: 'event listing', href: 'https://events.pes.edu/11310/', icon: 'info' },
		],
		detail: {
			overview: [
				'Hack-o-ween is a 24-hour hackathon run by ARCH, the technical club of the CSE (AI & ML) department at PESU. The format is unforgiving: scope has to be decided early, because anything left to the last six hours does not ship.',
				'We built a GraphRAG-based cybersecurity tool. It ingests log entries from several different existing monitoring tools and builds a graph over them, so connections between entries that live in separate systems become visible instead of staying buried in unrelated files.',
				'We finished second. The useful part was not the placement but the rehearsal of a specific skill \u2014 cutting a feature list down to the one thing that has to work, and getting that one thing working.',
			],
			highlights: [
				'24-hour build window, four-person team.',
				'GraphRAG-based tool surfacing connections across logs from different monitoring tools.',
				'Scope locked in the first few hours; integration started early.',
				'Second place.',
			],
			stack: ['GraphRAG', 'LLM agents', 'Python'],
		},
	},
	{
		slug: 'leetcode-1337',
		title: 'LeetCode \u2014 1337+ solved',
		category: 'competitive',
		result: '1337+ solved',
		date: 'October 2026',
		year: '2026',
		summary:
			"Not that quantity and quality are the same thing, but it's an achievement of consistency. This number currently sits at 1337+ solves",
		description:
			"Not that quantity and quality are the same thing, but it's an achievement of consistency. This number currently sits at 1337+ solves",
		tags: [
			'leetcode',
			'dsa',
			'dynamic-programming',
			'graphs',
			'trees',
			'binary-search',
			'greedy',
			'rating-2112',
			'consistency',
		],
		icon: 'leetcode',
		menu: true,
		liveCount: true,
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/d9qKKzf9', icon: 'linkedin' },
			{ label: 'my leetcode profile', href: 'https://leetcode.com/u/Anga205', icon: 'leetcode' },
		],
		detail: {
			overview: [
				'1,337 problems solved on LeetCode, reached on 29 October 2026, with a contest rating of 2,112. The number is a joke about "leet"; the practice behind it is not.',
				'Solve counts are a weak signal on their own. What actually accumulates is pattern recognition \u2014 seeing that an unfamiliar problem is a shortest-path problem wearing a costume, or that a constraint of 10^5 rules out the obvious quadratic. That is the part worth keeping.',
			],
			highlights: [
				'Sustained practice across arrays, graphs, trees, DP, greedy, and binary search.',
				'Contest rating 2,112.',
				'Second on a public university competitive programming leaderboard at the time.',
			],
			stack: ['C++', 'Python'],
		},
	},
	{
		slug: 'alcoding-club-head',
		title: 'The Alcoding Club',
		category: 'leadership',
		organization: 'The Alcoding Club',
		position: 'Club Head',
		result: 'club head',
		date: 'September 2024 \u2014 April 2025',
		year: '2025',
		summary: 'The Competitive Programming Club of PES University',
		description:
			'Weekly HackerRank contests, monthly problem sets, workshops, and Terrathon 4.0 \u2014 the club\u2019s flagship 24-hour hackathon.',
		tags: [
			'leadership',
			'competitive-programming',
			'problem-setting',
			'terrathon',
			'hackerrank',
			'mentorship',
			'event-ops',
			'pesu',
		],
		icon: 'users',
		pageMenu: true,
		metaOnly: true,
		links: [
			{
				label: 'Club page',
				href: 'https://clubs.pes.edu/the-alcoding-club/about/',
				icon: 'info',
			},
			{
				label: 'Docker Workshop',
				href: 'https://www.linkedin.com/posts/alcoding_docker-containerization-alcodingclub-activity-7355439380456501248-air3',
				icon: 'linkedin',
			},
			{
				label: 'Club instagram',
				href: 'https://www.instagram.com/p/C_mwH_PykE7/?img_index=2',
				icon: 'external',
			},
			{
				label: 'Terrathon 4.0',
				href: 'https://www.linkedin.com/posts/alcoding_terrathon4-hackathon-sustainability-activity-7312160071730221056--2IU',
				icon: 'linkedin',
			},
		],
		images: [
			{
				src: alcoding1,
				alt: 'The Alcoding Club core team at PES University, the competitive programming club Angad Bhalla headed from 2024 to 2025.',
				caption: 'All the members of The Alcoding Club.',
			},
			{
				src: alcoding2,
				alt: 'The student team that hosted the Containerization with Docker workshop at PES University, organised by The Alcoding Club.',
				caption: 'The team responsible for hosting the Containerization with Docker workshop.',
			},
		],
		detail: {
			overview: [
				'The Alcoding Club is the Competitive Programming Club of PES University. I joined in January 2024 as a member of the technical team, where my work was mostly problem-setting and writing test cases for the monthly coding contests we hosted. That taught me a lot about the optimisation and contest-thinking side of competitive programming, well beyond just DSA \u2014 it was my first real exposure to that experience.',
				'During my time on the Problem Setting Team, I also helped organise the club\u2019s flagship 24-hour hackathon, Terrathon 3.0, the university\u2019s largest sustainability-themed hackathon, run in collaboration with the Changemakers\u2019 Society.',
				'When I became Head of the club in September 2024, I was one of very few second years to have become a club head that quickly, so I had a lot of figuring out to do. Luckily my <a href="https://www.instagram.com/p/C_mwH_PykE7" target="_blank" rel="noreferrer">core team</a> had some very talented people.',
				'The first event I hosted was the <a href="https://www.instagram.com/p/DA3IL5wzAKc" target="_blank" rel="noreferrer">October coding contest</a>. It was very early in my time as club head, and since a lot of the club had graduated or left and fresh recruitments were not done yet, I remember pulling all-nighters almost every night before the contests \u2014 setting up the contest, creating questions, making test cases. Huge thanks to <a href="https://www.linkedin.com/in/hashir-shaikh-9603a629a/" target="_blank" rel="noreferrer">Hashir Shaikh</a> and <a href="https://www.linkedin.com/in/munis-shafiq/" target="_blank" rel="noreferrer">Munis Shafiq</a> for pitching in and helping me set questions. We were understaffed, but we pulled it off.',
				'Usually around November every year, the Google Developer Student Club (GDSC) at PES University hosts a Docker workshop. During my year, 2024, that club was inactive because of some minor handover issues, so Hackerspace ECC hosted the workshop at EC Campus and my club pitched in to host it on the main campus (<a href="https://www.instagram.com/p/DCMXNCGNU0M" target="_blank" rel="noreferrer">Docker workshop post</a>). It was an interesting experience in event organisation and my first exposure to the operations side of event management: booking the venue, organising food, getting event permissions, managing the budget, and getting the speaker, <a href="https://www.linkedin.com/in/pranavjeet-naidu/" target="_blank" rel="noreferrer">Pranavjeet Naidu</a>, a member of the open source community at PES.',
				'The final event I hosted as club head was <a href="https://www.instagram.com/p/DHDHBApSLRI/" target="_blank" rel="noreferrer">Terrathon 4.0</a>, the club\u2019s flagship 24-hour hackathon. It was its own kind of fun: as club head there was a surprising amount of technical work in running a hackathon, mostly data science to manage spreadsheets of budgets, registrations, and volunteers. It was one of the few times I got to put my Python data-management skills to work.',
				"All in all, during my time as club head, We conducted 6 coding contests, 2 workshops and 1 hackathon (in collaboration with the Changemakers\u2019 Society).",
			],
			stack: ['HackerRank', 'C++', 'Python', 'Docker'],
		},
	},
	{
		slug: 'pesu-io-course',
		title: 'SME @ PESU I/O',
		category: 'leadership',
		organization: 'PESU I/O',
		position: 'Subject Matter Expert (SME)',
		result: 'instructor',
		date: 'August \u2014 November 2025',
		year: '2025',
		summary: 'taught DSA and contest strategy to 55 students.',
		description:
			'A peer-taught course under PESU I/O, Slot 20. Built around pattern recognition and constraint reading rather than algorithm recitation.',
		tags: [
			'teaching',
			'dsa',
			'curriculum',
			'contest-strategy',
			'pesu-io',
			'55-students',
			'peer-learning',
		],
		icon: 'graduation',
		menu: true,
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/djZQkwFF', icon: 'linkedin' },
			{
				label: 'youtube video',
				href: 'https://www.youtube.com/watch?v=FTFoN2CjIGQ',
				icon: 'youtube',
			},
		],
		detail: {
			overview: [
				'PESU I/O is the university\u2019s peer-to-peer teaching programme: students teaching students, for credit and for the practice of explaining things. I taught the competitive programming slot to a class of 55.',
				'The curriculum deliberately avoided "here is Dijkstra, memorise it". The useful skill is recognising which tool a problem is asking for, and reading constraints as a hint about the intended complexity. So the sessions were built around pattern recognition and worked examples, not algorithm recitation.',
			],
			highlights: [
				'55 students across a full semester.',
				'Covered DSA fundamentals through advanced contest techniques.',
				'Focused on intuition, pattern recognition, and performance-oriented implementation.',
			],
			stack: ['C++', 'Python'],
		},
	},
	{
		slug: 'crais-robotics-intern',
		title: 'Robotics Intern @ cRAIS',
		category: 'leadership',
		organization: 'cRAIS (Center for Robotics Automation and Intelligent Systems)',
		position: 'Robotics Intern',
		result: 'intern',
		date: 'June \u2014 July 2025',
		year: '2025',
		summary: 'worked on the Remote Robotics (ReRo) team.',
		description:
			'A robotics internship with the Remote Robotics (ReRo) team at cRAIS, the Center for Robotics Automation and Intelligent Systems. Built a ReRo robot that can be driven remotely through a web interface. The internship came through membership of the IEEE Robotics and Automation Society student committee at PES University.',
		tags: ['crais', 'robotics', 'rero', 'internship', 'ieee', 'ras', 'teleoperation'],
		icon: 'container',
		menu: true,
		links: [
			{
				label: 'my linkedin post',
				href: 'https://lnkd.in/p/d3vHPJZd',
				icon: 'linkedin',
			},
		],
		detail: {
			overview: [
				'I worked as a robotics intern at cRAIS (Center for Robotics Automation and Intelligent Systems) on the Remote Robotics (ReRo) team. The opportunity came through my membership of the IEEE Robotics and Automation Society student committee at PES University.',
				'On the ReRo team I built a remote robotics robot: a machine that can be driven and operated over the network through a web interface rather than from a local controller.',
			],
			highlights: [
				'Built a ReRo (remote robotics) robot controlled through a web interface.',
				'Joined through the IEEE RAS student committee at PES University.',
			],
			stack: ['Robotics', 'Remote operation', 'Web interface'],
		},
	},
	{
		slug: 'ieee-ras-speaker',
		title: 'IEEE RAS Speaker',
		category: 'leadership',
		organization: 'TAMS (The Amateur Manager and Scientist)',
		position: 'IEEE RAS Speaker',
		result: 'speaker',
		date: 'August 2025',
		year: '2025',
		summary: 'spoke on robotics at a TAMS session.',
		description:
			'An introductory talk on robotics and electrical engineering for the IEEE Robotics and Automation Society chapter, hosted by TAMS. Aimed at a younger audience, the session was built to introduce students to robotics as a field rather than to teach a specific technique.',
		tags: ['ieee', 'ras', 'robotics', 'speaker', 'tams', 'electrical-engineering', 'outreach'],
		icon: 'users',
		menu: true,
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/deWbmV4m', icon: 'linkedin' },
		],
		detail: {
			overview: [
				'I spoke at an IEEE Robotics and Automation Society (RAS) session hosted by TAMS (The Amateur Manager and Scientist).',
				'The talk covered the basics of robotics and electrical engineering. It was pitched at a younger audience and built as an introduction to robotics as a field: what the discipline actually involves, and why it is worth getting into.',
			],
			highlights: [
				'Introductory talk on robotics and electrical engineering.',
				'Delivered to a younger audience at an IEEE RAS session hosted by TAMS.',
			],
		},
	},
	{
		slug: 'vosd-drive',
		title: 'VOSD Newspaper Drive',
		category: 'community',
		result: 'completed',
		date: 'February 2026',
		year: '2026',
		summary: 'a solo drive funding stray dog rescue.',
		description:
			'Door to door, one stack of newspapers at a time, for Voice of Stray Dogs. The lesson was less about logistics and more about how fast you can explain why something matters.',
		tags: [
			'community',
			'vosd',
			'animal-welfare',
			'fundraising',
			'solo',
			'outreach',
			'bangalore',
		],
		icon: 'dog',
		menu: true,
		links: [
			{ label: 'my linkedin post', href: 'https://lnkd.in/p/dHbNECk9', icon: 'linkedin' },
			{ label: 'voice of stray dogs', href: 'https://www.vosd.in/', icon: 'heart' },
		],
		detail: {
			overview: [
				'A solo newspaper collection drive for Voice of Stray Dogs, one of India\u2019s larger stray rescue operations. Newspapers get sold by weight; the proceeds fund rescue and medical care. The mechanism is simple, which means the difficulty is entirely in the asking.',
				'Three things came out of it. Prospecting is unglamorous and volume matters more than comfort. The value proposition has to land in one or two sentences, or the door closes. And trust beats persuasion \u2014 people gave because the intent read as genuine, not because the pitch was good.',
			],
			highlights: [
				'Run solo, end to end, with no team or budget.',
				'Collected and handed over to VOSD for resale by weight.',
				'44,000+ views on the write-up.',
			],
		},
	},
	{
		slug: 'tedx-speaker',
		title: 'TEDx Speaker',
		category: 'community',
		organization: 'TEDxSNSCE',
		result: 'speaker',
		date: 'August 25, 2017',
		year: '2017',
		summary: 'a talk on quantum physics at TEDxSNSCE.',
		description:
			'"Magic of Quantum Physics", a TEDx talk delivered at TEDxSNSCE in 2017.',
		tags: ['tedx', 'speaker', 'talk', 'community', 'quantum-physics', 'physics'],
		icon: 'atom',
		menu: true,
		links: [
			{
				label: 'youtube video',
				href: 'https://www.youtube.com/watch?v=GSN9b3AIITw',
				icon: 'youtube',
			},
			{
				label: 'amrita foundation feature',
				href: 'https://amritafoundation.wordpress.com/tag/angad-bhalla/',
				icon: 'external',
			},
		],
		detail: {
			overview: [
				'"Magic of Quantum Physics" is a TEDx talk delivered at TEDxSNSCE in 2017.',
			],
			highlights: ['Talk title: "Magic of Quantum Physics".', 'Delivered at TEDxSNSCE in 2017.'],
		},
	},
	{
		slug: 'grafana-pathfinder-2555',
		title: 'grafana/grafana-pathfinder-app #2555',
		technicalRank: 40,
		category: 'open-source',
		result: 'merged',
		date: 'November 2026',
		dateISO: '2026-11',
		year: '2026',
		summary: 'a merged i18n key-parity fix for pt-BR.',
		description:
			'Restored pt-BR key parity with en-US in grafana-pathfinder-app: 9 missing keys added as empty-string stubs that fall back to en-US, 5 obsolete contextPanel keys removed, and 14 resolved exceptions pruned from parity-baseline.json.',
		tags: [
			'open-source',
			'grafana',
			'i18n',
			'pt-br',
			'localization',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/grafana/grafana-pathfinder-app/pull/2555',
				icon: 'github',
			},
		],
		detail: {
			overview: [
				'grafana-pathfinder-app enforces translation parity between locales. pt-BR had drifted: 9 keys present in en-US were missing, and 5 contextPanel keys no longer existed upstream. The fix adds the 9 missing keys as empty strings, so they fall back to en-US at runtime, and removes the 5 obsolete ones.',
				'The 14 resolved exceptions are then pruned from parity-baseline.json, leaving pt-BR with no baseline entries. No translated wording, English source, or UI behaviour changed. Closes #2538, refs #2412.',
			],
			highlights: [
				'9 missing pt-BR keys added as empty-string stubs, falling back to en-US.',
				'5 obsolete contextPanel keys removed.',
				'14 resolved exceptions pruned from parity-baseline.json.',
				'No translated wording, English source, or UI behaviour changed.',
			],
			stack: ['JSON', 'i18n', 'Git'],
		},
	},
	{
		slug: 'mariadb-docker-721',
		title: 'MariaDB/mariadb-docker #721',
		technicalRank: 70,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged pre-flight check rejecting MARIADB_USER=root before database initialization.',
		description:
			'Reject MARIADB_USER=root (and legacy MYSQL_USER=root) early in docker_verify_minimum_env() with an actionable error pointing to the correct root-password variables. Includes a regression test verifying non-zero exit, the error message, and that the datadir is not created. Merged into the next branch.',
		tags: [
			'open-source',
			'mariadb',
			'docker',
			'shell',
			'containerization',
			'database-init',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/MariaDB/mariadb-docker/pull/721',
				icon: 'github',
			},
		],
		detail: {
			overview: [
				'Setting MARIADB_USER=root (or the legacy MYSQL_USER=root) made docker_setup_db() attempt CREATE USER \'root\'@\'%\' during database initialization. Root already exists, so initialization aborted before /docker-entrypoint-initdb.d scripts ran. With auto-restart policies, containers looped on a half-initialized datadir and silently skipped init scripts forever.',
				'The fix adds a pre-flight check in docker_verify_minimum_env() that rejects the username early with an actionable error pointing to MARIADB_ROOT_PASSWORD, MARIADB_ROOT_PASSWORD_HASH, MARIADB_ALLOW_EMPTY_ROOT_PASSWORD, and MARIADB_RANDOM_ROOT_PASSWORD. A regression test, mariadb_user_root_rejected, verifies the non-zero exit, the error message, and that the datadir is not created. The same approach was taken in docker-library/mysql#749 for the official MySQL image. 18 files changed: the source entrypoint, the test, and 16 generated version entrypoints. Merged into the next branch.',
			],
			highlights: [
				'Rejects MARIADB_USER=root before database initialization.',
				'Actionable error points to the four supported root-password variables.',
				'Regression test verifies non-zero exit, error message, and no datadir.',
				'18 files changed: source entrypoint, test, and 16 generated version entrypoints.',
				'Merged into the next branch; same approach as docker-library/mysql#749.',
			],
			stack: ['Shell', 'Docker', 'MariaDB', 'Git'],
		},
	},
	{
		slug: 'mariadb-ai-plugins-106',
		title: 'mariadb-corporation/ai-plugins #106',
		technicalRank: 60,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged test-runner fix that reports an all-skipped suite as SKIPPED.',
		description:
			'run_tests.py reported suites where every test was skipped as PASSED, because pytest exits 0 in that case. The runner now reads each suite\'s JUnit XML and reports SKIPPED (all tests skipped), excluding xfailed tests, with the exit code unchanged. Merged into main.',
		tags: [
			'open-source',
			'mariadb',
			'python',
			'pytest',
			'testing',
			'junit-xml',
			'ci',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/mariadb-corporation/ai-plugins/pull/106',
				icon: 'github',
			},
			{
				label: 'merge commit',
				href: 'https://github.com/mariadb-corporation/ai-plugins/commit/462e1cbee1495b040d2cf19a0aae28ec36a88fac',
				icon: 'code',
			},
		],
		detail: {
			overview: [
				'The test runner reported a suite as PASSED whenever pytest exited 0, but pytest also exits 0 when every test in a suite is skipped. That masked runs where nothing actually executed, for example a Pi with no reachable provider or OpenCode without auth. The problem was already written down in the project\'s gotchas file.',
				'The fix adds an _all_skipped() helper that parses each suite\'s JUnit XML report, sums the tests and skipped counts, and subtracts xfailed tests, which did run. Missing or unparseable reports fall back to the previous PASSED behaviour, and stale reports are deleted before each run so an old file cannot influence the summary. The process exit code is unchanged. 3 files changed: the runner, 80 lines of new static tests, and the gotchas entry. Merged into main.',
			],
			highlights: [
				'All-skipped suites now report SKIPPED (all tests skipped) instead of PASSED.',
				'JUnit XML is the source of truth; missing or malformed reports fall back to PASSED.',
				'xfailed tests are excluded, since they did run.',
				'Stale JUnit reports are deleted before each suite run.',
				'Exit code unchanged; 6 new static tests; 3 files changed.',
			],
			stack: ['Python', 'pytest', 'JUnit XML', 'Git'],
		},
	},
	{
		slug: 'docker-pr-51670',
		title: 'docker/docker #51670',
		technicalRank: 10,
		category: 'open-source',
		result: 'merged',
		date: 'December 2025',
		year: '2025',
		summary: 'fixed a typo in the Docker name generator, released in 29.2.0.',
		description:
			'Corrected "Poincar\u00e9 Price" to "Poincar\u00e9 Prize" in names-generator.go. Small change, real review process, merged and released in Docker 29.2.0.',
		tags: [
			'open-source',
			'docker',
			'go',
			'merged',
			'v29.2.0',
			'upstream',
			'pull-request',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/docker/docker/pull/51670',
				icon: 'github',
			},
		],
		detail: {
			overview: [
				'names-generator.go is the file behind every unnamed container. Docker names containers after scientists and hackers, and the list has been carried forward since the 0.7.x era. One entry described C\u00e9dric Villani as a "Poincar\u00e9 Price" laureate.',
				'The change is one word. The point is the process around it: finding the file in a large Go repository, making a focused change, opening a pull request that a maintainer will actually read, and getting it merged. It was merged and released in Docker 29.2.0.',
			],
			highlights: [
				'Opened as #51670, approved by a Docker maintainer, merged.',
				'Merged and released in Docker 29.2.0.',
				'290 of 294 CI checks passing at review time.',
			],
			stack: ['Go', 'Git'],
		},
	},
	{
		slug: 'mariadb-connector-nodejs-367-369',
		title: 'mariadb-corporation/mariadb-connector-nodejs #367 & #369',
		technicalRank: 80,
		nonTargetMerge: true,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'two merged fixes: BigInt bulk batching and a connection pool leak.',
		description:
			'#367 fixes a silent BigInt batching regression in bulk execute (CONJS-396); #369 fixes a connection pool leak under MySQL Router (issue #363). Both merged into develop.',
		tags: [
			'open-source',
			'mariadb',
			'nodejs',
			'javascript',
			'bulk-execute',
			'bigint',
			'connection-pool',
			'mysql-router',
			'performance',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'PR #367',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/367',
				icon: 'github',
			},
			{
				label: 'commit #367',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2978d5dc2b8ac081653bf8ef08169220e2bcef9d',
				icon: 'code',
			},
			{
				label: 'PR #369',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/369',
				icon: 'github',
			},
			{
				label: 'commit #369',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2666699159f609c3108f642e5bcb998a5a388f52',
				icon: 'code',
			},
		],
		alert:
			'Both PRs were merged into a non-target branch. Although they may appear closed without being merged, the merge commits confirm they were accepted.',
		detail: {
			overview: [
				'Two fixes landed in mariadb-connector-nodejs, both merged into develop. #367 (CONJS-396) corrected a silent BigInt batching regression in BatchBulk bulk execute: the header builder emitted FieldType.NEWDECIMAL for BigInt values >= 2^63 while the same-header checker expected VAR_STRING, flushing one packet per row. A single-line fix aligns the checker to NEWDECIMAL, with a unit test covering the 2^63 boundary and 20/20 CI checks passing.',
				'#369 (issue #363) fixed a connection pool leak under MySQL Router, where threadId = 0 for every client caused key collisions in the active-connection object. Replacing it with a Set keyed by connection object identity eliminated all collision classes. Verified with a focused reproduction and 307 unit tests, 20/20 CI checks.',
			],
			highlights: [
				'#367: single-line fix aligning the same-header checker to FieldType.NEWDECIMAL; wire format unchanged.',
				'#367: unit test covers the 2^63 BigInt boundary; 20/20 CI checks.',
				'#369: Set keyed by connection object identity replaces the threadId-keyed object.',
				'#369: focused reproduction and 307 unit tests; 20/20 CI checks.',
				'Both merged into develop; Jira CONJS-396 and issue #363.',
			],
			stack: ['JavaScript', 'Node.js', 'MariaDB', 'Git'],
		},
	},
	{
		slug: 'mariadb-connector-j-247',
		title: 'mariadb-corporation/mariadb-connector-j #247',
		technicalRank: 75,
		nonTargetMerge: true,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged fractional-seconds precision fix in getString() (CONJ-1385).',
		description:
			'Fixed data corruption in ResultSet.getString() for DATETIME(n)/TIMESTAMP(n) and TIME(n): fractions with leading zeros such as .001 came back as .1000. Scaled microseconds by 10^(6-decimals) before padding, with regression tests on text and binary protocols. Merged into develop.',
		tags: [
			'open-source',
			'mariadb',
			'java',
			'jdbc',
			'fractional-seconds',
			'datetime',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-j/pull/247',
				icon: 'github',
			},
			{
				label: 'commit',
				href: 'https://github.com/mariadb-corporation/mariadb-connector-j/commit/3515f3f51c3e0f48961c1941a0060afa29b93e98',
				icon: 'code',
			},
		],
		alert:
			'This PR was merged into a non-target branch. Although GitHub may display it as closed rather than merged, the merge confirmation is documented in the PR discussion.',
		detail: {
			overview: [
				'ResultSet.getString() returned corrupted fractional seconds for DATETIME(n)/TIMESTAMP(n) (n=1..5, both protocols) and TIME(n) (n=1..5, binary protocol). Stored fractions with leading zeros, for example .001, came back as .1000 — roughly ten times too large. The string decoders passed 6-digit microseconds to a zero-padding helper that treated column decimals as a minimum width; leading zeros exceeded the width, so values were printed unscaled.',
				'The fix scales microseconds by 10^(6-decimals) before padding, matching the existing DateTimeException fallback and the algorithm Connector/C used for CONC-168 in 2016. Regression tests cover .001, .029, .099, and .100 on text and binary protocols. 25/25 CI checks passed and the full 2232-test suite is green. Jira: CONJ-1385. Merged into develop.',
			],
			highlights: [
				'Fixed corrupted fractional seconds in getString() for DATETIME(n), TIMESTAMP(n), and TIME(n).',
				'Root cause: 6-digit microseconds passed to a width-based zero-padding helper.',
				'Fix scales by 10^(6-decimals) before padding, matching Connector/C (CONC-168).',
				'Regression tests cover .001, .029, .099, .100 on text and binary protocols.',
				'25/25 CI checks; full 2232-test suite passes. Jira CONJ-1385; merged into develop.',
			],
			stack: ['Java', 'JDBC', 'MariaDB', 'Git'],
		},
	},
	{
		slug: 'nginx-gateway-fabric-pr-6379',
		title: 'nginx/nginx-gateway-fabric #6379',
		technicalRank: 90,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged fix that keeps generated NGINX config byte-stable to avoid unnecessary reloads.',
		description:
			'Sorted the port keys in portPathRules.buildServers() and the SnippetsFilter keys in buildSnippetsForContext() so identical inputs produce byte-identical http.conf on every graph rebuild. That stops the agent from reloading NGINX and sending GOAWAY to in-flight HTTP/2 and gRPC connections when nothing changed. Merged into main; closes #6375.',
		tags: [
			'open-source',
			'nginx',
			'nginx-gateway-fabric',
			'go',
			'determinism',
			'config-generation',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/nginx/nginx-gateway-fabric/pull/6379',
				icon: 'github',
			},
			{
				label: 'merge commit',
				href: 'https://github.com/nginx/nginx-gateway-fabric/commit/3454194d7b028ed4ee0950c5b55b1c9f7a49f4ad',
				icon: 'code',
			},
		],
		detail: {
			overview: [
				'NGINX Gateway Fabric generates http.conf from the Gateway API graph on every rebuild. Two builders iterated Go maps without sorting: portPathRules.buildServers() grouped server blocks by listener port, and buildSnippetsForContext() emitted include lines for SnippetsFilters in the same context. Go randomizes map iteration order, so identical inputs produced byte-different config on each rebuild. The agent detected a config change and reloaded NGINX, closing in-flight HTTP/2 and gRPC connections with GOAWAY even though nothing had changed. This is the same class of issue already fixed for other map-derived config in #5486, #5625, and #5805.',
				'The fix sorts the port keys before building server groups and sorts the SnippetsFilter keys by namespace and name before building includes. The existing per-port hostname sort is preserved, and no configuration semantics, defaults, or reload behaviour change. Two order-sensitive unit tests call both builders repeatedly and assert the full output order; the port test uses two hostnames per port after review feedback. go test with -count=100, the full unit suite, and gofmt all pass. The PR was reviewed by NutsaB and salonichf5, with lint formatting folded into the original commit, and merged into main with 43 CI checks green.',
			],
			highlights: [
				'Sorted listener port keys before building server groups in portPathRules.buildServers().',
				'Sorted SnippetsFilter keys by namespace/name before building includes in buildSnippetsForContext().',
				'Preserved the existing hostname sort within each port; no config semantics or reload behaviour changed.',
				'Order-sensitive tests run 20 times and assert the full (port, hostname) sequence, plus -count=100.',
				'Merged into main after two approvals with 43 CI checks green; closes #6375.',
			],
			stack: ['Go', 'NGINX', 'Gateway API', 'Git'],
		},
	},
	{
		slug: 'postmanlabs-httpbin-768',
		title: 'postmanlabs/httpbin #768',
		technicalRank: 50,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged fix returning 400 instead of 500 for zero-count redirects.',
		description:
			'GET /redirect/0, /relative-redirect/0 and /absolute-redirect/0 hit assert n > 0 in httpbin/core.py, turning caller input into a 500. Replaced the assertions with a 400 through the existing error_response helper and added a regression test covering all three endpoints. Merged into master.',
		tags: [
			'open-source',
			'postman',
			'httpbin',
			'python',
			'flask',
			'http',
			'error-handling',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/postmanlabs/httpbin/pull/768',
				icon: 'github',
			},
		],
		detail: {
			overview: [
				'httpbin exposes three redirect endpoints that take a hop count: /redirect/n, /relative-redirect/n and /absolute-redirect/n. A count of zero is caller input, but each handler began with assert n > 0, so requesting /redirect/0 aborted in the assertion and returned a 500. The server error implied the service was at fault when the request was simply invalid.',
				'The fix replaces each assertion with an early error_response(400, "redirect count must be > 0"), reusing the helper httpbin already uses for other bad requests. Behaviour for n >= 1 is unchanged. A regression test requests zero from all three endpoints and asserts a 400 for each. Two files changed, +12/-3, no new dependencies; 131 tests passed with one skipped on Python 3.13, and all six CI checks were green. Merged into master.',
			],
			highlights: [
				'Zero-count redirects returned 500 because assert n > 0 treated client input as a server fault.',
				'All three handlers now return a 400 through the existing error_response helper.',
				'Behaviour for n >= 1 is unchanged; no new dependencies.',
				'Regression test covers /redirect/0, /relative-redirect/0 and /absolute-redirect/0.',
				'131 passed, 1 skipped on Python 3.13; 6/6 CI checks green; merged into master.',
			],
			stack: ['Python', 'Flask', 'HTTP', 'Git'],
		},
	},
	{
		slug: 'systemd-pr-45296',
		title: 'systemd/systemd #45296',
		technicalRank: 100,
		category: 'open-source',
		result: 'merged',
		date: 'December 2026',
		dateISO: '2026-12',
		year: '2026',
		summary: 'a merged resolver fix for EDNS0 NXDOMAIN replies with no SOA record.',
		description:
			'Some servers answer EDNS0 queries with an authoritative NXDOMAIN carrying no SOA record, while the same query without EDNS0 returns NOERROR. systemd-resolved treated the NXDOMAIN as final, so later lookups kept failing. The fix retries once at a lower feature level over UDP, reusing the SERVFAIL clamp machinery, and only remembers the downgrade when the retry succeeds. Merged into main for the next release.',
		tags: [
			'open-source',
			'systemd',
			'systemd-resolved',
			'dns',
			'edns0',
			'nxdomain',
			'dnssec',
			'c',
			'bug-fix',
			'pull-request',
			'merged',
			'upstream',
		],
		icon: 'git-pull-request',
		menu: true,
		links: [
			{
				label: 'pull request',
				href: 'https://github.com/systemd/systemd/pull/45296',
				icon: 'github',
			},
			{
				label: 'issue #45276',
				href: 'https://github.com/systemd/systemd/issues/45276',
				icon: 'external',
			},
		],
		detail: {
			overview: [
				'systemd-resolved negotiates EDNS0 and the DO bit with each upstream, and clamps the feature level down when a server rejects them. Some servers answer an EDNS0 query with an authoritative NXDOMAIN that carries no SOA record, while the very same query without EDNS0 returns NOERROR. resolved accepted the NXDOMAIN as a valid answer, never downgraded, and every subsequent lookup against that server failed the same way.',
				'The change recognises that specific reply and retries it once at a lower feature level, jumping straight to plain UDP because only one retry is allowed and stepping one level at a time would stop at EDNS0. It reuses the existing SERVFAIL clamp machinery, applies only over UDP and only when the reply carries no EDNS0 EDE (an EDE proves EDNS0 works), and stays out of the way under strict DNSSEC. The downgrade is made permanent only if the retry succeeds; NXDOMAIN-driven clamps are never stored on the server, so one authoritative answer behind a recursive upstream cannot pin it at plain UDP for hours. The retry also ignores stale cache, which would otherwise mask the NXDOMAIN the caller is entitled to. Regression tests in test-dns-transaction.c cover the EDNS0 and DO cases, EDE-bearing replies, and stale-cache behaviour. Fixes #45276; merged into main for the next release. Four files changed, +342/-13.',
			],
			highlights: [
				'Empty NXDOMAIN at an EDNS0 level over UDP is retried once at a lower feature level instead of being accepted as final.',
				'Jumps straight to plain UDP; TCP/DoT levels and strict DNSSEC are unaffected.',
				'Replies carrying an EDE are left alone because EDE proves EDNS0 works.',
				'Downgrade is remembered only when the retry succeeds, and NXDOMAIN clamps never demote the server.',
				'The retry skips stale cache so the NXDOMAIN reaches the caller.',
				'Regression coverage in test-dns-transaction.c; fixes #45276; merged into main for the next release.',
			],
			stack: ['C', 'systemd-resolved', 'DNS', 'DNSSEC', 'Git'],
		},
	},
]);

export function getAchievement(slug: string): Achievement | undefined {
	return ACHIEVEMENTS.find((achievement) => achievement.slug === slug);
}

/**
 * Cards that open a link menu rather than navigating to a detail page.
 * Medal cards always do; others opt in with `menu: true` or `pageMenu: true`.
 */
export function opensMenu(achievement: Achievement): boolean {
	return Boolean(achievement.medal) || Boolean(achievement.menu) || Boolean(achievement.pageMenu);
}

/**
 * Entries with a long-form page. `pageMenu` cards keep their page; it is only
 * reachable through the menu's "Activity Description" entry.
 */
export function hasDetailPage(achievement: Achievement): boolean {
	return !achievement.medal && !achievement.menu;
}

/**
 * University & extracurriculars live on their own page (/university), so the
 * achievements index excludes them.
 */
export const UNIVERSITY_ACHIEVEMENTS = ACHIEVEMENTS.filter(
	(achievement) => achievement.category === 'leadership' || achievement.alsoUniversity,
);

export const ACHIEVEMENT_INDEX = ACHIEVEMENTS.filter(
	(achievement) => achievement.category !== 'leadership',
);

export const DETAIL_ACHIEVEMENTS = ACHIEVEMENT_INDEX.filter(hasDetailPage);

export const UNIVERSITY_DETAIL_ACHIEVEMENTS = UNIVERSITY_ACHIEVEMENTS.filter(
	(achievement) => hasDetailPage(achievement) && !achievement.href,
);

export interface AchievementGroup {
	category: Category;
	label: string;
	blurb: string;
	items: Achievement[];
}

/** Achievements bucketed by category, in CATEGORIES order, empty groups dropped. */
export function groupByCategory(): AchievementGroup[] {
	return CATEGORIES.map((category) => ({
		category,
		label: CATEGORY_LABELS[category],
		blurb: CATEGORY_BLURBS[category],
		items: ACHIEVEMENT_INDEX.filter((achievement) => achievement.category === category),
	})).filter((group) => group.items.length > 0);
}
