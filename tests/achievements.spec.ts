import { test, expect } from '@playwright/test';

const SLUGS = [
	'algomania-3',
	'tensor-2026',
	'ieee-cs-iampro-2025',
	'kalpana-2025',
	'hack-o-ween-2025',
	'leetcode-1337',
	'vosd-drive',
	'tedx-speaker',
	'docker-pr-51670',
	'grafana-pathfinder-2555',
	'mariadb-docker-721',
	'mariadb-connector-nodejs-367-369',
	'mariadb-connector-j-247',
	'mariadb-ai-plugins-106',
	'nginx-gateway-fabric-pr-6379',
	'postmanlabs-httpbin-768',
	'systemd-pr-45296',
] as const;

/** Cards that open a link menu instead of a detail page. */
const MENU_SLUGS = [
	'algomania-3',
	'tensor-2026',
	'kalpana-2025',
	'hack-o-ween-2025',
	'leetcode-1337',
	'vosd-drive',
	'tedx-speaker',
	'docker-pr-51670',
	'grafana-pathfinder-2555',
	'mariadb-docker-721',
	'mariadb-connector-nodejs-367-369',
	'mariadb-connector-j-247',
	'mariadb-ai-plugins-106',
	'nginx-gateway-fabric-pr-6379',
	'postmanlabs-httpbin-768',
	'systemd-pr-45296',
] as const;

/** Everything else still has a long-form page. */
const DETAIL_SLUGS = SLUGS.filter((slug) => !(MENU_SLUGS as readonly string[]).includes(slug));

test('achievements index groups every achievement into sections', async ({ page }) => {
	await page.goto('/achievements');

	await expect(page.getByRole('heading', { name: 'achievements', level: 1 })).toBeVisible();

	const cards = page.locator('.card');
	await expect(cards).toHaveCount(SLUGS.length);

	// Five categories, each with a heading. University has its own page.
	const groups = page.locator('.group');
	await expect(groups).toHaveCount(5);

	for (const label of [
		'hackathons',
		'competitive programming',
		'community',
		'open source',
		'research',
	]) {
		await expect(page.getByRole('heading', { name: label, level: 2 })).toBeVisible();
	}

	await expect(
		page.getByRole('heading', { name: 'university & extracurriculars', level: 2 }),
	).toHaveCount(0);
});

test('open-source cards rank depth first and keep MariaDB non-target merges last', async ({
	page,
}) => {
	await page.goto('/achievements');

	const group = page.locator('section[aria-labelledby="group-open-source"]');
	const titles = await group.locator('.card').evaluateAll((cards) =>
		cards.map((card) => card.querySelector('h3 > *')?.textContent?.trim() ?? ''),
	);

	expect(titles).toEqual([
		'systemd/systemd #45296',
		'nginx/nginx-gateway-fabric #6379',
		'MariaDB/mariadb-docker #721',
		'mariadb-corporation/ai-plugins #106',
		'postmanlabs/httpbin #768',
		'grafana/grafana-pathfinder-app #2555',
		'docker/docker #51670',
		'mariadb-corporation/mariadb-connector-nodejs #367 & #369',
		'mariadb-corporation/mariadb-connector-j #247',
	]);
});

test('group headings show only the title, with the count and blurb kept out of view', async ({ page }) => {
	await page.goto('/achievements');

	const head = page.locator('.group-head').first();

	// Only the heading is visible; the count and blurb are clipped to 1x1.
	await expect(head.getByRole('heading', { level: 2 })).toBeVisible();
	await expect(head.locator('.sr-only')).toHaveCount(2);

	const hidden = await head.locator('.sr-only').evaluateAll((els) =>
		els.map((el) => {
			const box = el.getBoundingClientRect();
			return { width: box.width, height: box.height, text: el.textContent ?? '' };
		}),
	);

	for (const item of hidden) {
		expect(item.width).toBeLessThanOrEqual(1);
		expect(item.height).toBeLessThanOrEqual(1);
	}

	// The text is still in the DOM for crawlers.
	expect(hidden.map((item) => item.text)).toEqual(['02', 'time-boxed builds, judged.']);

	// Nothing else renders in the header row.
	await expect(head.locator('.group-count')).toHaveCount(0);
	await expect(head.locator('.group-blurb')).toHaveCount(0);
});

test('university group headings hide their count and blurb too', async ({ page }) => {
	await page.goto('/university');

	const head = page.locator('.group-head').first();
	await expect(head.getByRole('heading', { level: 2 })).toBeVisible();
	await expect(head.locator('.sr-only')).toHaveCount(2);

	const hidden = await head.locator('.sr-only').evaluateAll((els) =>
		els.map((el) => {
			const box = el.getBoundingClientRect();
			return { width: box.width, height: box.height };
		}),
	);

	for (const item of hidden) {
		expect(item.width).toBeLessThanOrEqual(1);
		expect(item.height).toBeLessThanOrEqual(1);
	}
});

test('achievement cards stay compact: icon, name, one-line summary', async ({ page }) => {
	await page.goto('/achievements');

	const card = page.locator('.card').first();
	await expect(card.locator('.card-bar')).toBeVisible();
	await expect(card.locator('.card-icon')).toBeVisible();
	await expect(card.locator('.card-summary')).toBeVisible();

	// Tags and long copy belong on the detail page, not on the card.
	await expect(card.locator('.stack')).toHaveCount(0);
	await expect(card.locator('.card-more')).toHaveCount(0);
});

test('card descriptions stay in the DOM but out of the visible layout', async ({ page }) => {
	await page.goto('/achievements');

	const descriptions = page.locator('.card-description');
	expect(await descriptions.count()).toBeGreaterThan(0);

	// Every description is clipped to 1x1, like the group counts and blurbs.
	const boxes = await descriptions.evaluateAll((els) =>
		els.map((el) => {
			const box = el.getBoundingClientRect();
			return { width: box.width, height: box.height, text: el.textContent ?? '' };
		}),
	);

	for (const box of boxes) {
		expect(box.width).toBeLessThanOrEqual(1);
		expect(box.height).toBeLessThanOrEqual(1);
		expect(box.text.length).toBeGreaterThan(0);
	}

	// The text is still crawlable, and marked up as a schema.org description.
	const algomania = page.locator('.card').filter({ hasText: 'Algomania 3.0' }).first();
	await expect(algomania.locator('.card-description')).toHaveAttribute(
		'itemprop',
		'description',
	);
	await expect(algomania.locator('.card-description')).toContainText('110 teams entered');
	await expect(algomania).toHaveAttribute('itemtype', 'https://schema.org/CreativeWork');
});

test('achievement cards show the date and span the full width', async ({ page }) => {
	await page.goto('/achievements');

	const cards = page.locator('.card');
	await expect(cards.first().locator('.card-dates')).toBeVisible();
	await expect(
		cards.filter({ hasText: 'Algomania 3.0' }).locator('.card-dates'),
	).toHaveText('March 2026');

	// One card per row, like the university directory.
	const columns = await page
		.locator('.group ul')
		.first()
		.evaluate((el) => getComputedStyle(el).gridTemplateColumns);
	expect(columns.split(' ')).toHaveLength(1);

	const listWidth = await page
		.locator('.group ul')
		.first()
		.evaluate((el) => el.getBoundingClientRect().width);
	const cardWidth = await cards.first().evaluate((el) => el.getBoundingClientRect().width);
	expect(Math.abs(listWidth - cardWidth)).toBeLessThanOrEqual(1);
});

test('clicking a page-menu card opens a dialog with its activity description', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Research Intern' }).click();

	// Still on the index; the page is reached through the dialog.
	await expect(page).toHaveURL(/\/achievements$/);

	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	// The page is offered first, before the external links.
	const first = menu.locator('.menu-list a').first();
	await expect(first).toHaveText(/Activity Description/);
	await expect(first).toHaveAttribute('href', '/achievements/ieee-cs-iampro-2025');

	await first.click();

	await expect(page).toHaveURL(/\/achievements\/ieee-cs-iampro-2025$/);
	await expect(page.getByRole('heading', { name: 'Research Intern', level: 1 })).toBeVisible();
	await expect(page.getByText('IEEE Computer Society IAMPro 2025 Batch')).toBeVisible();
	await expect(page.locator('.prose p').first()).toBeVisible();
});

test('university page lists every role as a linkedin-style entry', async ({ page }) => {
	await page.goto('/university');

	await expect(page.getByRole('heading', { name: 'university', level: 1 })).toBeVisible();

	const cards = page.locator('.card');
	await expect(cards).toHaveCount(5);

	const club = cards.filter({ hasText: 'The Alcoding Club' });
	await expect(club.getByRole('heading', { level: 3 })).toHaveText('Club Head');
	await expect(club.locator('.card-org')).toHaveText('The Alcoding Club');
	await expect(club.locator('.card-dates')).toHaveText('September 2024 — April 2025');

	const course = cards.filter({ hasText: 'PESU I/O' });
	await expect(course.getByRole('heading', { level: 3 })).toHaveText('Subject Matter Expert (SME)');
	await expect(course.locator('.card-org')).toHaveText('PESU I/O');
	await expect(course.locator('.card-dates')).toHaveText('August — November 2025');

	const intern = cards.filter({ hasText: 'cRAIS' });
	await expect(intern.getByRole('heading', { level: 3 })).toHaveText('Robotics Intern');
	await expect(intern.locator('.card-org')).toHaveText(
		'cRAIS (Center for Robotics Automation and Intelligent Systems)',
	);
	await expect(intern.locator('.card-dates')).toHaveText('June — July 2025');

	const ras = cards.filter({ hasText: 'TAMS' });
	await expect(ras.getByRole('heading', { level: 3 })).toHaveText('IEEE RAS Speaker');
	await expect(ras.locator('.card-org')).toHaveText('TAMS (The Amateur Manager and Scientist)');

	// The old label column and the separate department line are both gone.
	await expect(page.locator('.card-role-label')).toHaveCount(0);
	await expect(page.locator('.card-dept')).toHaveCount(0);
});

test('robotics internship opens a menu with its linkedin post', async ({ page }) => {
	await page.goto('/university');

	await page.getByRole('button', { name: 'Robotics Intern, cRAIS (Center for Robotics Automation and Intelligent Systems)' }).click();

	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	const hrefs = await menu
		.locator('.menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
	expect(hrefs).toContain('https://lnkd.in/p/d3vHPJZd');
});

test('robotics internship no longer has a detail page', async ({ page }) => {
	const response = await page.goto('/university/crais-robotics-intern');
	expect(response?.status()).toBe(404);
});

test('university cards open a dialog that links to their detail pages', async ({ page }) => {
	await page.goto('/university');

	await page.getByRole('button', { name: 'Club Head, The Alcoding Club' }).click();

	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	const description = menu.getByRole('link', { name: /Activity Description/ });
	await expect(description).toHaveAttribute('href', '/university/alcoding-club-head');

	await description.click();

	await expect(page).toHaveURL(/\/university\/alcoding-club-head$/);
	await expect(page.getByRole('heading', { name: 'The Alcoding Club', level: 1 })).toBeVisible();
	await expect(page.locator('.prose p').first()).toBeVisible();
});

test('IAMPro has a research detail page with three gallery slots', async ({ page }, testInfo) => {
	await page.goto('/achievements/ieee-cs-iampro-2025');
	await expect(page.getByRole('heading', { name: 'Research Intern', level: 1 })).toBeVisible();
	await expect(page.locator('.thumb')).toHaveCount(3);

	// Real photographs, not the generated placeholders. The URLs are
	// fingerprinted and format-negotiated by astro:assets, so assert on the
	// source file name rather than the emitted path.
	const sources = await page
		.locator('.thumb img')
		.evaluateAll((els) => els.map((el) => decodeURIComponent(el.getAttribute('src') ?? '')));
	expect(sources).toHaveLength(3);
	expect(sources[0]).toContain('certificate');
	expect(sources[1]).toContain('pic1');
	expect(sources[2]).toContain('pic2');

	testInfo.project.name === 'mobile' && testInfo.skip();

	await page.locator('.thumb').first().click();
	await expect
		.poll(() => page.locator('dialog.lightbox').evaluate((dialog) => (dialog as HTMLDialogElement).open))
		.toBe(true);
	await expect(page.locator('[data-caption-text]')).toHaveText(
		'Certificate issued by the IEEE Computer Society Bangalore chapter confirming the internship under the IAMPro 2025 batch.',
	);
});

test('IAMPro folds tags and stack into metadata instead of visible pills', async ({ page }) => {
	await page.goto('/achievements/ieee-cs-iampro-2025');

	await expect(page.locator('#tags')).toHaveCount(0);
	await expect(page.locator('#stack')).toHaveCount(0);
	await expect(page.locator('#highlights')).toHaveCount(0);

	const keywords = await page
		.locator('meta[name="keywords"]')
		.getAttribute('content');
	expect(keywords).toContain('iampro');
	expect(keywords).toContain('Blockchain');
});

test('IAMPro links Ankith Khaitan to his LinkedIn profile', async ({ page }) => {
	await page.goto('/achievements/ieee-cs-iampro-2025');

	const link = page.getByRole('link', { name: 'Ankith Khaitan' });
	await expect(link).toHaveAttribute('href', 'https://www.linkedin.com/in/ankithkhaitan/');
	await expect(page.getByText('Dr. Venugopal N.')).toBeVisible();
});

test('hackathon cards show a gold or silver medal instead of the result text', async ({ page }) => {
	await page.goto('/achievements');

	const gold = page.locator('.card-icon[data-medal="gold"]');
	const silver = page.locator('.card-icon[data-medal="silver"]');

	await expect(gold).toHaveCount(3);
	await expect(silver).toHaveCount(1);

	// Every hackathon now has links, so the result text is replaced by buttons.
	await expect(page.getByText('first place')).toHaveCount(0);
	await expect(page.getByText('second place')).toHaveCount(0);
});

test('first place uses a trophy and second place uses a medal', async ({ page }) => {
	await page.goto('/achievements');

	// Lucide marks each glyph with a `lucide-<name>` class on the svg.
	const gold = page.locator('.card-icon[data-medal="gold"] svg');
	const silver = page.locator('.card-icon[data-medal="silver"] svg');

	await expect(gold).toHaveCount(3);
	await expect(silver).toHaveCount(1);

	for (const icon of await gold.all()) {
		await expect(icon).toHaveClass(/lucide-trophy/);
	}
	await expect(silver).toHaveClass(/lucide-medal/);

	// The colour scheme still separates the two placements.
	await expect(gold.first()).toHaveCSS('color', 'rgb(229, 165, 10)');
	await expect(silver).toHaveCSS('color', 'rgb(197, 197, 197)');
});

test('the vosd card uses a dog icon and the tedx card uses an atom', async ({ page }) => {
	await page.goto('/achievements');

	const vosd = page.locator('.card').filter({ hasText: 'VOSD Newspaper Drive' }).first();
	await expect(vosd.locator('.card-icon svg')).toHaveClass(/lucide-dog/);

	const tedx = page.locator('.card').filter({ hasText: 'TEDx Speaker' }).first();
	await expect(tedx.locator('.card-icon svg')).toHaveClass(/lucide-atom/);
});

test('the tedx card describes the quantum physics talk', async ({ page }) => {
	await page.goto('/achievements');

	const tedx = page.locator('.card').filter({ hasText: 'TEDx Speaker' }).first();
	await expect(tedx.locator('.card-summary')).toHaveText('a talk on quantum physics at TEDxSNSCE.');
	// The crawlable description carries the talk title and year.
	await expect(tedx.locator('.card-description')).toContainText('Magic of Quantum Physics');
	await expect(tedx.locator('.card-description')).toContainText('TEDxSNSCE');
});

test('hackathon cards carry grayscale link buttons in the headerbar', async ({ page }) => {
	await page.goto('/achievements');

	// Kalpana has two links, so it exercises the multi-button case.
	const card = page.locator('.card').filter({ hasText: 'IEEE Kalpana 2025' }).first();
	const actions = card.locator('.card-action');

	expect(await actions.count()).toBeGreaterThanOrEqual(2);
	await expect(actions.first()).toHaveAttribute('target', '_blank');

	// Grayscale, not the green accent.
	const color = await actions.first().evaluate((el) => getComputedStyle(el).color);
	expect(color).toBe('rgb(138, 138, 138)');
});

test('clicking a hackathon card opens a link menu instead of navigating', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Algomania 3.0' }).click();

	// Still on the index.
	await expect(page).toHaveURL(/\/achievements$/);

	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();
	await expect(menu.locator('.menu-title')).toHaveText('Algomania 3.0');

	const links = menu.locator('.menu-list a');
	expect(await links.count()).toBeGreaterThanOrEqual(2);
	await expect(links.first()).toHaveAttribute('target', '_blank');

	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
});

test('escape closes the link menu', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Tensor 2026' }).click();
	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
});

test('clicking outside the link menu closes it', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Algomania 3.0' }).click();
	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	// Click the backdrop, well away from the dialog box.
	await page.mouse.click(10, 10);
	await expect(menu).toBeHidden();
});

test('clicking inside the link menu keeps it open', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Algomania 3.0' }).click();
	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	await menu.locator('.menu-title').click();
	await expect(menu).toBeVisible();
});

test('the close button dismisses the link menu', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'IEEE Kalpana 2025' }).click();
	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	await menu.locator('[data-close]').click();
	await expect(menu).toBeHidden();
});

test('every menu card opens a menu with its links', async ({ page }) => {
	await page.goto('/achievements');

	for (const title of [
		'Algomania 3.0',
		'Tensor 2026',
		'IEEE Kalpana 2025',
		'Hack-o-ween 2025',
		'LeetCode — 1337+ solved',
		'VOSD Newspaper Drive',
		'TEDx Speaker',
		'docker/docker #51670',
		'grafana/grafana-pathfinder-app #2555',
		'MariaDB/mariadb-docker #721',
		'mariadb-corporation/mariadb-connector-nodejs #367 & #369',
		'mariadb-corporation/mariadb-connector-j #247',
		'mariadb-corporation/ai-plugins #106',
		'nginx/nginx-gateway-fabric #6379',
	]) {
		await page.getByRole('button', { name: title }).click();

		const menu = page.locator('dialog.menu[open]');
		await expect(menu, title).toBeVisible();
		expect(await menu.locator('.menu-list a').count(), title).toBeGreaterThanOrEqual(1);

		await page.keyboard.press('Escape');
		await expect(menu, title).toBeHidden();
	}
});

test('leetcode card uses the leetcode mark and links to the post and profile', async ({ page }) => {
	await page.goto('/achievements');

	const card = page.locator('.card').filter({ hasText: 'LeetCode' }).first();
	await expect(card.locator('.card-icon svg')).toBeVisible();

	await page.getByRole('button', { name: 'LeetCode — 1337+ solved' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/d9qKKzf9');
	expect(hrefs).toContain('https://leetcode.com/u/Anga205');
});

test('the leetcode profile link uses the leetcode mark, not the external icon', async ({ page }) => {
	await page.goto('/achievements');

	const card = page.locator('.card').filter({ hasText: 'LeetCode' }).first();
	const profile = card.getByRole('link', { name: 'my leetcode profile' });

	// The LeetCode mark is a filled path; lucide's ExternalLink is stroked.
	await expect(profile.locator('svg[fill="currentColor"]')).toHaveCount(1);
	await expect(profile.locator('svg[stroke="currentColor"]')).toHaveCount(0);
});

test('the leetcode card shows the exact solve count in its summary', async ({ page }) => {
	await page.route('https://leetcode-api-faisalshohag.anga.codes/**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({ totalSolved: 1414 }),
		}),
	);

	await page.goto('/achievements');

	const summary = page.locator('[data-leetcode-summary]');
	await expect(summary).toHaveText(
		"Not that quantity and quality are the same thing, but it's an achievement of consistency. This number currently sits at 1,414 solves",
	);
	await expect(summary).toBeVisible();
});

test('the leetcode summary is not rounded or floored', async ({ page }) => {
	await page.route('https://leetcode-api-faisalshohag.anga.codes/**', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({ totalSolved: 1356 }),
		}),
	);

	await page.goto('/achievements');

	await expect(page.locator('[data-leetcode-summary]')).toHaveText(/sits at 1,356 solves$/);
});

test('the leetcode summary falls back to 1337+ when the api fails', async ({ page }) => {
	await page.route('https://leetcode-api-faisalshohag.anga.codes/**', (route) => route.abort());

	await page.goto('/achievements');

	// The static sentence carries the fallback, and the title keeps the joke.
	await expect(page.getByRole('button', { name: 'LeetCode — 1337+ solved' })).toBeVisible();
	await expect(page.locator('[data-leetcode-summary]')).toHaveText(/sits at 1337\+ solves$/);
});

test('page-menu cards list their activity description and every related link', async ({ page }) => {
	await page.goto('/university');

	await page.getByRole('button', { name: 'Club Head, The Alcoding Club' }).click();
	const menu = page.locator('dialog.menu[open]');
	await expect(menu).toBeVisible();

	const hrefs = await menu
		.locator('.menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs[0]).toBe('/university/alcoding-club-head');
	expect(hrefs).toContain('https://clubs.pes.edu/the-alcoding-club/about/');
	expect(hrefs).toContain(
		'https://www.linkedin.com/posts/alcoding_docker-containerization-alcodingclub-activity-7355439380456501248-air3',
	);
	expect(hrefs).toContain(
		'https://www.linkedin.com/posts/alcoding_terrathon4-hackathon-sustainability-activity-7312160071730221056--2IU',
	);
	expect(hrefs).toContain('https://www.instagram.com/p/C_mwH_PykE7/?img_index=2');
});

test('page-menu cards carry an activity description icon in the headerbar', async ({ page }) => {
	await page.goto('/university');

	const club = page.locator('.card').filter({ hasText: 'The Alcoding Club' }).first();
	const description = club.getByRole('link', { name: 'Activity Description' });
	await expect(description).toHaveAttribute('href', '/university/alcoding-club-head');
	await expect(description).toHaveAttribute('title', 'Activity Description');

	// The research intern card has no external links, so the icon replaces the
	// result text in its headerbar.
	const intern = page.locator('.card').filter({ hasText: 'IAMPro 2025 Batch' }).first();
	await expect(intern.locator('.card-result')).toHaveCount(0);
	await expect(intern.getByRole('link', { name: 'Activity Description' })).toHaveAttribute(
		'href',
		'/achievements/ieee-cs-iampro-2025',
	);
});

test('algomania sits under competitive programming, not hackathons', async ({ page }) => {
	await page.goto('/achievements');

	const competitive = page.getByRole('region', { name: 'competitive programming' });
	await expect(competitive.getByRole('button', { name: 'Algomania 3.0' })).toBeVisible();
	await expect(competitive.getByRole('button', { name: 'LeetCode — 1337+ solved' })).toBeVisible();

	const hackathons = page.getByRole('region', { name: 'hackathons' });
	await expect(hackathons.getByRole('button', { name: 'Algomania 3.0' })).toHaveCount(0);
});

test('Tensor and IAMPro sit under research', async ({ page }) => {
	await page.goto('/achievements');

	const research = page.getByRole('region', { name: 'research' });
	await expect(research.getByRole('button', { name: 'Tensor 2026' })).toBeVisible();
	await expect(
		research.getByRole('button', { name: 'Research Intern' }),
	).toBeVisible();
});

test('hack-o-ween links to its linkedin post and event listing', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'Hack-o-ween 2025' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/ddgcuhat');
	expect(hrefs).toContain('https://events.pes.edu/11310/');
});

test('kalpana links to the linkedin post and the event report', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'IEEE Kalpana 2025' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/dU9XYBv8');
	expect(hrefs).toContain('https://news.pes.edu/11747/');
});

test('hackathon achievements no longer have detail pages', async ({ page }) => {
	for (const slug of MENU_SLUGS) {
		const response = await page.goto(`/achievements/${slug}`);
		expect(response?.status(), slug).toBe(404);
	}
});

test('every remaining achievement has a reachable detail page', async ({ page }) => {
	for (const slug of DETAIL_SLUGS) {
		const response = await page.goto(`/achievements/${slug}`);
		expect(response?.status(), slug).toBe(200);
		await expect(page.locator('.head h1')).toBeVisible();
		await expect(page.locator('.crumbs')).toBeVisible();
	}
});

test('detail page gallery opens a lightbox with the image caption', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	const thumbs = page.locator('.thumb');
	await expect(thumbs).toHaveCount(2);
	const sources = await page
		.locator('.thumb img')
		.evaluateAll((els) => els.map((el) => decodeURIComponent(el.getAttribute('src') ?? '')));
	expect(sources).toHaveLength(2);
	expect(sources[0]).toContain('alcoding1');
	expect(sources[1]).toContain('alcoding2');

	await thumbs.first().click();

	const dialog = page.locator('dialog.lightbox');
	await expect(dialog).toBeVisible();
	await expect(dialog.locator('[data-caption-text]')).toHaveText(
		'All the members of The Alcoding Club.',
	);
	await expect(dialog.locator('[data-count]')).toHaveText('01 / 02');

	// Arrow keys advance and wrap.
	await page.keyboard.press('ArrowRight');
	await expect(dialog.locator('[data-count]')).toHaveText('02 / 02');

	await page.keyboard.press('ArrowRight');
	await expect(dialog.locator('[data-count]')).toHaveText('01 / 02');

	// Escape closes the native dialog.
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});

test('detail page gallery sits above the description', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	const gallery = page.locator('#gallery');
	const prose = page.locator('.prose');

	await expect(gallery).toBeVisible();
	await expect(prose).toBeVisible();

	const galleryTop = await gallery.evaluate((el) => el.getBoundingClientRect().top);
	const proseTop = await prose.evaluate((el) => el.getBoundingClientRect().top);
	expect(galleryTop).toBeLessThan(proseTop);
});

test('pesu io links to the linkedin post and the youtube video', async ({ page }) => {
	await page.goto('/university');

	await page.getByRole('button', { name: 'Subject Matter Expert (SME), PESU I/O' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/djZQkwFF');
	expect(hrefs).toContain('https://www.youtube.com/watch?v=FTFoN2CjIGQ');
});

test('ieee ras speaker links to its linkedin post', async ({ page }) => {
	await page.goto('/university');

	await page.getByRole('button', { name: 'IEEE RAS Speaker, TAMS (The Amateur Manager and Scientist)' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/deWbmV4m');
});

test('tedx speaker links to the youtube talk', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'TEDx Speaker' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://www.youtube.com/watch?v=GSN9b3AIITw');
});

test('alcoding club links to the club page and the two event posts', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	const hrefs = await page
		.locator('.actions a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://clubs.pes.edu/the-alcoding-club/about/');
	expect(hrefs).toContain(
		'https://www.linkedin.com/posts/alcoding_docker-containerization-alcodingclub-activity-7355439380456501248-air3',
	);
	expect(hrefs).toContain(
		'https://www.linkedin.com/posts/alcoding_terrathon4-hackathon-sustainability-activity-7312160071730221056--2IU',
	);
	expect(hrefs).toContain('https://www.instagram.com/p/C_mwH_PykE7/?img_index=2');

	// The old containerization 101 short link is gone.
	expect(hrefs).not.toContain('https://lnkd.in/p/d5xg7iKw');

	const actions = page.locator('.actions');
	await expect(actions.getByRole('link', { name: 'Docker Workshop', exact: true })).toBeVisible();
	await expect(actions.getByRole('link', { name: 'Terrathon 4.0', exact: true })).toBeVisible();
});

test('alcoding club folds tags and stack into metadata instead of visible pills', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	await expect(page.locator('#tags')).toHaveCount(0);
	await expect(page.locator('#stack')).toHaveCount(0);

	const keywords = await page.locator('meta[name="keywords"]').getAttribute('content');
	expect(keywords).toContain('terrathon');
	expect(keywords).toContain('Docker');
});

test('containerization workshop is folded into the alcoding club achievement', async ({ page }) => {
	await page.goto('/achievements');

	// No standalone card.
	await expect(page.getByRole('button', { name: 'Containerization 101' })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Containerization 101' })).toHaveCount(0);

	// The Docker workshop is described on the club detail page.
	await page.goto('/university/alcoding-club-head');
	await expect(page.getByText(/Docker workshop/).first()).toBeVisible();
	await expect(page.getByRole('link', { name: 'Pranavjeet Naidu' })).toBeVisible();
});

test('alcoding club page links the people and events it mentions', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	const expected: Array<[string, string]> = [
		['core team', 'https://www.instagram.com/p/C_mwH_PykE7'],
		['October coding contest', 'https://www.instagram.com/p/DA3IL5wzAKc'],
		['Hashir Shaikh', 'https://www.linkedin.com/in/hashir-shaikh-9603a629a/'],
		['Munis Shafiq', 'https://www.linkedin.com/in/munis-shafiq/'],
		['Pranavjeet Naidu', 'https://www.linkedin.com/in/pranavjeet-naidu/'],
		['Terrathon 4.0', 'https://www.instagram.com/p/DHDHBApSLRI/'],
	];

	for (const [name, href] of expected) {
		await expect(page.locator('.prose').getByRole('link', { name }), name).toHaveAttribute(
			'href',
			href,
		);
	}

	// The overview covers the whole tenure, so there is no highlights list.
	await expect(page.locator('#highlights')).toHaveCount(0);
	await expect(page.getByText(/Terrathon 3\.0/)).toBeVisible();
});

test('vosd links to the linkedin post and the vosd site', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'VOSD Newspaper Drive' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://lnkd.in/p/dHbNECk9');
	expect(hrefs).toContain('https://www.vosd.in/');
});

test('docker pull request card links to the docker/docker PR', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'docker/docker #51670' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://github.com/docker/docker/pull/51670');
});

test('grafana pathfinder card links to the grafana-pathfinder-app PR', async ({ page }) => {
	await page.goto('/achievements');

	await page.getByRole('button', { name: 'grafana/grafana-pathfinder-app #2555' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));

	expect(hrefs).toContain('https://github.com/grafana/grafana-pathfinder-app/pull/2555');
});

test('nginx gateway fabric card links to its PR and merge commit with no branch alert', async ({
	page,
}) => {
	await page.goto('/achievements');

	const card = page
		.locator('.card')
		.filter({ hasText: 'nginx/nginx-gateway-fabric #6379' })
		.first();
	await expect(card.locator('.card-tooltip')).toHaveCount(0);
	await expect(card.locator('.card-status--alert')).toHaveCount(0);

	await page.getByRole('button', { name: 'nginx/nginx-gateway-fabric #6379' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
	expect(hrefs).toEqual([
		'https://github.com/nginx/nginx-gateway-fabric/pull/6379',
		'https://github.com/nginx/nginx-gateway-fabric/commit/3454194d7b028ed4ee0950c5b55b1c9f7a49f4ad',
	]);
});

test('mariadb-docker card links only to its PR and has no branch alert', async ({ page }) => {
	await page.goto('/achievements');

	const card = page.locator('.card').filter({ hasText: 'MariaDB/mariadb-docker #721' }).first();
	await expect(card.locator('.card-tooltip')).toHaveCount(0);
	await expect(card.locator('.card-status--alert')).toHaveCount(0);

	await page.getByRole('button', { name: 'MariaDB/mariadb-docker #721' }).click();

	const menu = page.locator('dialog.menu[open]');
	const hrefs = await menu
		.locator('.menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
	expect(hrefs).toEqual(['https://github.com/MariaDB/mariadb-docker/pull/721']);
});

const MARIADB_CORPORATION_PRS = [
	{
		title: 'mariadb-corporation/mariadb-connector-nodejs #367 & #369',
		alert: /Both PRs were merged into a non-target branch/,
		links: [
			'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/367',
			'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2978d5dc2b8ac081653bf8ef08169220e2bcef9d',
			'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/369',
			'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2666699159f609c3108f642e5bcb998a5a388f52',
		],
	},
	{
		title: 'mariadb-corporation/mariadb-connector-j #247',
		alert: /This PR was merged into a non-target branch/,
		links: [
			'https://github.com/mariadb-corporation/mariadb-connector-j/pull/247',
			'https://github.com/mariadb-corporation/mariadb-connector-j/commit/3515f3f51c3e0f48961c1941a0060afa29b93e98',
		],
	},
] as const;

for (const { title, alert, links } of MARIADB_CORPORATION_PRS) {
	test(`${title} shows the Non-Target Merge popup and its links`, async ({ page }) => {
		await page.goto('/achievements');

		const card = page.locator('.card').filter({ hasText: title }).first();
		const badge = card.locator('.card-status--alert');
		const tooltip = card.locator('.card-tooltip');

		await expect(badge).toHaveCount(1);
		await expect(badge).toContainText('Non-Target Merge');
		await expect(tooltip).toHaveCount(1);
		await expect(tooltip).toHaveAttribute('role', 'tooltip');
		await expect(tooltip).toContainText(alert);
		await expect(tooltip).toBeHidden();

		await card.hover();
		await expect(tooltip).toBeVisible();

		await page.getByRole('button', { name: title }).click();

		const menu = page.locator('dialog.menu[open]');
		const hrefs = await menu
			.locator('.menu-list a')
			.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
		for (const link of links) expect(hrefs).toContain(link);
	});
}

test('the merged nodejs card lists its four links without per-PR descriptions', async ({ page }) => {
	await page.goto('/achievements');

	await page
		.getByRole('button', { name: 'mariadb-corporation/mariadb-connector-nodejs #367 & #369' })
		.click();

	const menu = page.locator('dialog.menu[open]');

	// The popup is a flat link list: no grouped sections or blurbs.
	await expect(menu.locator('.menu-group')).toHaveCount(0);
	await expect(menu.locator('.menu-group-description')).toHaveCount(0);

	const hrefs = await menu
		.locator('.menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
	expect(hrefs).toEqual([
		'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/367',
		'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2978d5dc2b8ac081653bf8ef08169220e2bcef9d',
		'https://github.com/mariadb-corporation/mariadb-connector-nodejs/pull/369',
		'https://github.com/mariadb-corporation/mariadb-connector-nodejs/commit/2666699159f609c3108f642e5bcb998a5a388f52',
	]);
});

test('the ai-plugins card links to its PR and merge commit with no branch alert', async ({ page }) => {
	await page.goto('/achievements');

	const card = page.locator('.card').filter({ hasText: 'mariadb-corporation/ai-plugins #106' }).first();
	await expect(card.locator('.card-tooltip')).toHaveCount(0);
	await expect(card.locator('.card-status--alert')).toHaveCount(0);

	await page.getByRole('button', { name: 'mariadb-corporation/ai-plugins #106' }).click();

	const hrefs = await page
		.locator('dialog.menu[open] .menu-list a')
		.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
	expect(hrefs).toEqual([
		'https://github.com/mariadb-corporation/ai-plugins/pull/106',
		'https://github.com/mariadb-corporation/ai-plugins/commit/462e1cbee1495b040d2cf19a0aae28ec36a88fac',
	]);
});

test('lightbox close button dismisses the dialog', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	await page.locator('.thumb').nth(1).click();
	const dialog = page.locator('dialog.lightbox');
	await expect(dialog).toBeVisible();
	await expect(dialog.locator('[data-count]')).toHaveText('02 / 02');

	await dialog.locator('[data-close]').click();
	await expect(dialog).toBeHidden();
});

test('detail page links back to the index', async ({ page }) => {
	await page.goto('/university/alcoding-club-head');

	await page.getByRole('link', { name: /all university/ }).click();
	await expect(page).toHaveURL(/\/university$/);
});

test('achievements pages do not overflow on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 667 });

	for (const route of ['/achievements', '/university', '/university/alcoding-club-head']) {
		await page.goto(route);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		);
		expect(overflow, route).toBeLessThanOrEqual(1);
	}
});

test('achievements index keeps the navigation rail available', async ({ page }) => {
	await page.goto('/achievements');

	await expect(page.locator('#wayfinder')).toBeVisible();
	await expect(page.locator('#wayfinder')).toHaveClass(/is-minimized/);
	await expect(page.locator('[data-destination-link="achievements"]')).toHaveAttribute(
		'aria-current',
		'page',
	);
});
