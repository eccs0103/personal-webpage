"use strict";

import "adaptive-extender/web";
import { URI, Version } from "adaptive-extender/web";
import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { type ActivityRenderStrategy } from "../services/activity-registry.js";
import { GitHubActivity, GitHubCreateBranchActivity, GitHubCreateRepositoryActivity, GitHubCreateTagActivity, GitHubDeleteBranchActivity, GitHubDeleteTagActivity, GitHubForkActivity, GitHubIssueActivity, GitHubIssueCloseActivity, GitHubIssueOpenActivity, GitHubPublicActivity, GitHubPullRequestActivity, GitHubPullRequestCloseActivity, GitHubPullRequestMergeActivity, GitHubPullRequestOpenActivity, GitHubPushActivity, GitHubReleaseActivity, GitHubWatchActivity, NpmActivity, NpmPublishActivity, SoundCloudActivity, SoundCloudLikeActivity, SoundCloudUploadActivity, SpotifyActivity, SpotifyLikeActivity, StackOverflowActivity, StackOverflowAnswerActivity, StackOverflowQuestionActivity, SteamAchievementActivity, SteamActivity, SteamScreenshotActivity, TelegramActivity, TelegramMediaPostActivity, TelegramTextPostActivity } from "../models/activity.js";
import { TextExpert } from "../services/text-expert.js";
import { GitHubSummaryExpert, type LinkerFunction, type PrinterFunction } from "../services/github-summary-expert.js";
import { Carousel, Counter, Description, ExternalIcon, ExternalLink, LazyImage, type LinkCreationOptions, Showcase, type ShowcaseItem, Textbox } from "./view-builders.js";

//#region GitHub render strategy
export class GitHubRenderStrategy implements ActivityRenderStrategy<GitHubActivity> {
	#renderCommits(pushes: readonly GitHubPushActivity[]): ReactElement | null {
		if (pushes.length < 1) return null;
		const [{ url, sha }] = pushes;
		const count = new Set(pushes.map(push => push.sha)).size;
		const path = count > 1 ? "commits" : "commit";
		return <Counter icon="commit" url={new URI(`${url}/${path}/${sha}`)} title={`${count} commit${TextExpert.getPluralSuffix(count)}`} count={count} />;
	}

	#renderBadge(url: URI, name: string, disabled: boolean): ReactElement {
		const version = Version.tryParse(name);
		const classes = version === null ? "version-badge font-smaller-3" : `version-badge font-smaller-3 bump-${TextExpert.getBump(version)}`;
		return <ExternalLink key={name} url={new URI(`${url}/releases/tag/${name}`)} text={name} disabled={disabled} translate="no" className={classes} />;
	}

	#renderBranches(entries: readonly GitHubActivity[]): ReactElement | null {
		const labels: Map<string, string> = new Map();
		for (const activity of entries) {
			if (activity instanceof GitHubCreateBranchActivity) labels.set(activity.name, labels.get(activity.name) ?? `Started working on "${activity.name}"`);
			else if (activity instanceof GitHubDeleteBranchActivity) labels.set(activity.name, labels.get(activity.name) ?? `Finished working on "${activity.name}"`);
		}
		if (labels.size < 1) return null;
		const [{ url }] = entries;
		return <Counter icon="branch" url={new URI(`${url}/branches`)} title={Array.from(labels.values()).join("\n")} count={labels.size} />;
	}

	#renderRequests(entries: readonly GitHubActivity[]): ReactElement | null {
		const requests = entries.filter(activity => activity instanceof GitHubPullRequestActivity);
		if (requests.length < 1) return null;
		const labels: Map<number, string> = new Map();
		for (const activity of requests) {
			const { number, title } = activity;
			if (activity instanceof GitHubPullRequestOpenActivity) labels.set(number, labels.get(number) ?? `Opened pull request ${title}`);
			else if (activity instanceof GitHubPullRequestMergeActivity) labels.set(number, labels.get(number) ?? `Merged pull request ${title}`);
			else if (activity instanceof GitHubPullRequestCloseActivity) labels.set(number, labels.get(number) ?? `Closed pull request ${title} without merging`);
		}
		const [{ url, urlRequest }] = requests;
		const target = labels.size > 1 ? new URI(`${url}/pulls?q=is:pr`) : urlRequest;
		return <Counter icon="request" url={target} title={Array.from(labels.values()).join("\n")} count={labels.size} />;
	}

	#renderIssues(entries: readonly GitHubActivity[]): ReactElement | null {
		const issues = entries.filter(activity => activity instanceof GitHubIssueActivity);
		if (issues.length < 1) return null;
		const labels: Map<number, string> = new Map();
		for (const activity of issues) {
			const { number, title } = activity;
			if (activity instanceof GitHubIssueOpenActivity) labels.set(number, labels.get(number) ?? `Flagged a new issue ${title}`);
			else if (activity instanceof GitHubIssueCloseActivity) labels.set(number, labels.get(number) ?? `Resolved issue ${title}`);
		}
		const [{ url, urlIssue }] = issues;
		const target = labels.size > 1 ? new URI(`${url}/issues?q=is:issue`) : urlIssue;
		return <Counter icon="issue" url={target} title={Array.from(labels.values()).join("\n")} count={labels.size} />;
	}

	#renderForks(entries: readonly GitHubActivity[]): ReactElement | null {
		const forks = entries.filter(activity => activity instanceof GitHubForkActivity);
		if (forks.length < 1) return null;
		const [{ url, urlFork }] = forks;
		const target = forks.length > 1 ? new URI(`${url}/forks`) : urlFork;
		return <Counter icon="fork" url={target} title={forks.map(fork => `Forked into ${fork.forkName}`).join("\n")} count={forks.length} />;
	}

	#renderRepository(repository: string, entries: readonly GitHubActivity[]): ReactElement {
		const [{ url }] = entries;
		const pushes: GitHubPushActivity[] = [];
		const badges: Map<string, ReactElement> = new Map();
		let watched = false;
		let published = false;
		let created = false;

		// The buffer runs newest first; badges read oldest to newest, like npm versions.
		for (const activity of entries.toReversed()) {
			if (activity instanceof GitHubPushActivity) pushes.unshift(activity);
			else if (activity instanceof GitHubWatchActivity) watched = true;
			else if (activity instanceof GitHubPublicActivity) published = true;
			else if (activity instanceof GitHubCreateRepositoryActivity) created = true;
			else if (activity instanceof GitHubReleaseActivity) badges.set(activity.tagName, this.#renderBadge(url, activity.tagName, false));
			else if (activity instanceof GitHubCreateTagActivity) badges.set(activity.name, this.#renderBadge(url, activity.name, false));
			else if (activity instanceof GitHubDeleteTagActivity) badges.set(activity.name, this.#renderBadge(url, activity.name, true));
		}

		return (
			<li key={repository} className="contents" translate="yes">
				<span className="repository-cell flex alt-center with-gap small-gap" translate="no">
					{watched && <span className="icon in-line star" title="Bookmarked" translate="no" />}
					{created && <span className="icon in-line created" title="Initiated this new repository" translate="no" />}
					{published && <span className="icon in-line public" title="Made this repository public" translate="no" />}
					<ExternalLink url={url} text={repository} translate="no" className="repository-name" />
				</span>
				<span className="commit-cell" translate="no">{this.#renderCommits(pushes)}</span>
				<span className="badge-cell flex wrap alt-center with-gap small-gap" translate="no">
					{this.#renderBranches(entries)}
					{this.#renderRequests(entries)}
					{this.#renderIssues(entries)}
					{this.#renderForks(entries)}
					{Array.from(badges.values())}
				</span>
			</li>
		);
	}

	#link(url: URI, options: Partial<LinkCreationOptions>): ReactElement {
		const { text, disabled, translate } = options;
		return <ExternalLink url={url} text={text} disabled={disabled} translate={translate === false ? "no" : "yes"} />;
	}

	#print(nodes: ReactNode[], strings: TemplateStringsArray, ...values: any[]): void {
		for (let index = 0; index < strings.length; index++) {
			nodes.push(<Fragment key={nodes.length}>{strings[index]}</Fragment>);
			if (index >= values.length) continue;
			const value = values[index];
			nodes.push(<Fragment key={nodes.length}>{isValidElement(value) ? value : String(value)}</Fragment>);
		}
	}

	#renderCollection(activities: readonly GitHubActivity[]): ReactElement {
		const expert = new GitHubSummaryExpert(activities);
		const linker: LinkerFunction = this.#link.bind(this);
		const context = expert.build(linker);
		const template = expert.choose();
		const nodes: ReactNode[] = [];
		const printer: PrinterFunction = this.#print.bind(this, nodes);
		template(printer, context);

		const groups: Map<string, GitHubActivity[]> = new Map();
		for (const activity of activities) {
			const group = groups.get(activity.repository);
			if (group === undefined) groups.set(activity.repository, [activity]);
			else group.push(activity);
		}

		const items: ReactElement[] = [];
		for (const [repository, entries] of groups) {
			items.push(this.#renderRepository(repository, entries));
		}

		return (
			<div className="content" translate="yes">
				<details className="github-collection" open translate="yes">
					<summary translate="yes">{nodes}</summary>
					<ul className="collection-content" translate="yes">{items}</ul>
				</details>
			</div>
		);
	}

	render(buffer: readonly GitHubActivity[]): ReactElement {
		return this.#renderCollection(buffer);
	}
}
//#endregion
//#region Npm render strategy
export class NpmRenderStrategy implements ActivityRenderStrategy<NpmActivity> {
	#renderPackage(name: string, entries: readonly NpmPublishActivity[]): ReactElement {
		const sorted = entries.toSorted((left, right) => Version.compare(left.version, right.version));

		let description: string | null = null;
		const badges: ReactElement[] = [];
		for (const entry of sorted) {
			badges.push(<ExternalLink key={badges.length} url={entry.url} text={entry.version.toString()} translate="no" className={`version-badge font-smaller-3 bump-${TextExpert.getBump(entry.version)}`} />);
			if (entry.description !== null) description = entry.description;
		}

		return (
			<li key={name} className="flex column with-gap small-gap" translate="yes">
				<div className="title-row flex wrap with-gap small-gap" translate="yes">
					<ExternalLink url={new URI(`https://www.npmjs.com/package/${name}`)} text={name} translate="no" className="package-name" />
					{badges}
				</div>
				{description !== null && <Description text={description} />}
			</li>
		);
	}

	#renderCollection(activities: readonly NpmPublishActivity[]): ReactElement {
		const groups: Map<string, NpmPublishActivity[]> = new Map();
		for (const activity of activities) {
			const group = groups.get(activity.package);
			if (group === undefined) groups.set(activity.package, [activity]);
			else group.push(activity);
		}

		const items: ReactElement[] = [];
		for (const [name, entries] of groups) {
			items.push(this.#renderPackage(name, entries));
		}

		return (
			<div className="content" translate="yes">
				<details className="npm-collection" open translate="yes">
					<summary translate="yes">{`Updated ${groups.size} package${TextExpert.getPluralSuffix(groups.size)}`}</summary>
					<ul className="collection-content" translate="yes">{items}</ul>
				</details>
			</div>
		);
	}

	render(buffer: readonly NpmActivity[]): ReactElement {
		const publishes: NpmPublishActivity[] = [];
		for (const activity of buffer) {
			if (activity instanceof NpmPublishActivity) publishes.push(activity);
		}

		return this.#renderCollection(publishes);
	}
}
//#endregion
//#region SoundCloud render strategy
export class SoundCloudRenderStrategy implements ActivityRenderStrategy<SoundCloudActivity> {
	static #patternUpsizeQuery: RegExp = /-large(?=\.\w+$)/;

	static #upsize(query: string): string {
		return query.replace(SoundCloudRenderStrategy.#patternUpsizeQuery, "-t500x500");
	}

	#renderCover(activity: SoundCloudActivity): ReactElement {
		const { title, artwork, avatar } = activity;
		const image = artwork ?? avatar;
		if (image === null) return <div className="depth rounded soundcloud-cover placeholder flex center" translate="no">♪</div>;
		return <LazyImage url={new URI(SoundCloudRenderStrategy.#upsize(image.href))} text={`'${title}' artwork`} translate="no" className="rounded soundcloud-cover" />;
	}

	#renderTrack(activity: SoundCloudActivity, message: string): ReactElement {
		const { title, publisher, url } = activity;
		return (
			<>
				<Textbox text={message} />
				<div className="flex with-gap" translate="yes">
					{this.#renderCover(activity)}
					<div className="flex column" translate="yes">
						<strong translate="no">{title}</strong>
						<Description text={publisher} translate="no" />
						<ExternalLink url={url} text="Listen on SoundCloud " className="with-block-padding font-smaller-3"><ExternalIcon /></ExternalLink>
					</div>
				</div>
			</>
		);
	}

	#renderSingle(activity: SoundCloudActivity): ReactElement | null {
		if (activity instanceof SoundCloudUploadActivity) return this.#renderTrack(activity, "Published new track");
		if (activity instanceof SoundCloudLikeActivity) return this.#renderTrack(activity, "Published track, that has been added to music collection");
		return null;
	}

	render(buffer: readonly SoundCloudActivity[]): ReactElement {
		return <div className="content flex column with-gap" translate="yes">{buffer.map((activity, index) => <Fragment key={index}>{this.#renderSingle(activity)}</Fragment>)}</div>;
	}
}
//#endregion
//#region Spotify render strategy
export class SpotifyRenderStrategy implements ActivityRenderStrategy<SpotifyActivity> {
	#renderCover(activity: SpotifyLikeActivity): ReactElement {
		const { title, cover } = activity;
		if (cover === null) return <span className="spotify-cover placeholder rounded flex center" translate="no">♪</span>;
		return <LazyImage url={cover} text={`'${title}' cover`} translate="no" className="rounded spotify-cover" />;
	}

	#renderTrack(activity: SpotifyLikeActivity): ReactElement {
		const { title, artists, url, timestamp } = activity;
		const authors = artists.join(", ");
		return (
			<div key={timestamp.valueOf()} title={`${title} — ${authors}`} className="spotify-track flex column" translate="yes">
				{this.#renderCover(activity)}
				<ExternalLink url={url} text={title} translate="no" className="track-title" />
				<Description text={authors} translate="no" className="font-smaller-2" />
			</div>
		);
	}

	render(buffer: readonly SpotifyActivity[]): ReactElement {
		const tracks: ReactElement[] = [];
		for (const activity of buffer) {
			if (activity instanceof SpotifyLikeActivity) tracks.push(this.#renderTrack(activity));
		}

		return (
			<div className="content flex column with-gap" translate="yes">
				<Textbox text="Added to music collection" />
				<div className="spotify-tracks flex wrap with-gap" translate="yes">{tracks}</div>
			</div>
		);
	}
}
//#endregion
//#region Stack Overflow render strategy
export class StackOverflowRenderStrategy implements ActivityRenderStrategy<StackOverflowActivity> {
	static #decorate(divBody: HTMLDivElement | null): void {
		if (divBody === null) return;
		for (const code of divBody.getElements(HTMLElement, "pre code")) code.classList.add("font-smaller-2");
		for (const code of divBody.getElements(HTMLElement, "code")) code.translate = false;
	}

	#renderScorePanel(isSuccessful: boolean, score: number, views: number): ReactElement {
		const classes = isSuccessful ? "score-panel flex column alt-center main-center status-success" : "score-panel flex column alt-center main-center";
		let viewsFormatted: string | null = null;
		if (!Number.isNaN(views)) viewsFormatted = new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short" }).format(views).toLowerCase();
		return (
			<div className={classes} translate="yes">
				<Textbox text={score.toString()} translate="no" className="value font-larger-4" />
				{viewsFormatted !== null && <Description text={`${viewsFormatted} views`} className="view-count font-smaller-3" />}
			</div>
		);
	}

	#renderTags(tags: readonly string[]): ReactElement | null {
		if (tags.length < 1) return null;
		return (
			<div className="tags-list flex with-gap" translate="no">
				{tags.map(tag => <ExternalLink key={tag} url={new URI(`https://ru.stackoverflow.com/tags/${tag}`)} text={tag} translate="no" className="tag depth rounded with-padding font-smaller-2" />)}
			</div>
		);
	}

	#renderSummary(isSuccessful: boolean, score: number, views: number, context: string, title: string, url: URI, tags: readonly string[]): ReactElement {
		return (
			<summary className="flex with-gap" translate="yes">
				{this.#renderScorePanel(isSuccessful, score, views)}
				<div className="summary-content" translate="yes">
					{context}
					<ExternalLink url={url} text={title} className="entry-title" />
					<Description text="Click to expand" className="expand-hint font-smaller-3" />
					{this.#renderTags(tags)}
				</div>
			</summary>
		);
	}

	#renderBody(htmlContent: string): ReactElement {
		return <div ref={StackOverflowRenderStrategy.#decorate} className="entry-body markup font-smaller-1" translate="yes" dangerouslySetInnerHTML={{ __html: htmlContent }} />;
	}

	#renderQuestion(activity: StackOverflowQuestionActivity): ReactElement {
		const { title, score, tags, isAnswered, body, url, views } = activity;
		return (
			<details className="stack-overflow-entry" translate="yes">
				{this.#renderSummary(isAnswered, score, views, "Asked question: ", title, url, tags)}
				{this.#renderBody(body)}
			</details>
		);
	}

	#renderAnswer(activity: StackOverflowAnswerActivity): ReactElement {
		const { title, score, isAccepted, body, url } = activity;
		return (
			<details className="stack-overflow-entry" translate="yes">
				{this.#renderSummary(isAccepted, score, NaN, "Answer to: ", title, url, [])}
				{this.#renderBody(body)}
			</details>
		);
	}

	#renderSingle(activity: StackOverflowActivity): ReactElement | null {
		if (activity instanceof StackOverflowQuestionActivity) return this.#renderQuestion(activity);
		if (activity instanceof StackOverflowAnswerActivity) return this.#renderAnswer(activity);
		return null;
	}

	render(buffer: readonly StackOverflowActivity[]): ReactElement {
		return <div className="content flex column with-gap" translate="yes">{buffer.map((activity, index) => <Fragment key={index}>{this.#renderSingle(activity)}</Fragment>)}</div>;
	}
}
//#endregion
//#region Steam render strategy
export class SteamRenderStrategy implements ActivityRenderStrategy<SteamActivity> {
	static #append<T extends SteamActivity>(groups: Map<string, T[]>, activity: T): void {
		const group = groups.get(activity.game);
		if (group === undefined) groups.set(activity.game, [activity]);
		else group.push(activity);
	}

	#renderCover(activity: SteamAchievementActivity): ReactElement {
		const { game, webpage, cover } = activity;
		if (cover === null) return <ExternalLink url={webpage} text={game} translate="no" className="showcase-lead steam-cover placeholder rounded flex center" />;
		return (
			<ExternalLink url={webpage} title={game} translate="no" className="showcase-lead steam-cover rounded">
				<LazyImage url={cover} text="" translate="no" className="steam-cover-halo" />
				<LazyImage url={cover} text={`${game} icon`} translate="no" className="rounded steam-cover-icon" />
			</ExternalLink>
		);
	}

	#renderIcon(activity: SteamAchievementActivity): ReactElement {
		const { title, icon } = activity;
		if (icon === null) return <span className="icon star steam-icon" translate="no" />;
		return <LazyImage url={icon} text={`'${title}' icon`} translate="no" className="rounded steam-icon" />;
	}

	#renderCaption(activity: SteamAchievementActivity): ReactElement {
		const { title, description, url } = activity;
		return (
			<>
				<span translate="yes">{"Earned \""}<ExternalLink url={url} text={title} translate="no" />{"\""}</span>
				{description !== null && !String.isWhitespace(description) && <Description text={description} />}
			</>
		);
	}

	#renderAchievements(achievements: readonly SteamAchievementActivity[]): ReactElement {
		const items: ShowcaseItem[] = achievements.map(activity => ({ thumbnail: this.#renderIcon(activity), caption: this.#renderCaption(activity), label: activity.title }));
		return <Showcase lead={this.#renderCover(achievements[0])} items={items} />;
	}

	#renderScreenshotSlide(activity: SteamScreenshotActivity): ReactElement {
		const { title, url, game } = activity;
		return (
			<ExternalLink url={url} className="screenshot-card">
				<LazyImage url={url} text={title ?? `Screenshot from ${game}`} className="steam-screenshot" />
				{title !== null && <div className="caption-overlay font-smaller-3" translate="yes"><Textbox text={title} /></div>}
			</ExternalLink>
		);
	}

	#renderGallery(screenshots: readonly SteamScreenshotActivity[]): ReactElement {
		const { game, webpage } = screenshots[0];
		const count = screenshots.length;
		const slides = screenshots.map(screenshot => this.#renderScreenshotSlide(screenshot));
		return (
			<div className="steam-group flex column with-gap" translate="yes">
				<div className="group-header" translate="yes">{"Uploaded "}<Textbox text={`${TextExpert.getIndefiniteCardinal(count)} screenshot${TextExpert.getPluralSuffix(count)}`} />{" from "}<ExternalLink url={webpage} text={game} translate="no" /></div>
				<Carousel slides={slides} />
			</div>
		);
	}

	render(buffer: readonly SteamActivity[]): ReactElement {
		const achievements: Map<string, SteamAchievementActivity[]> = new Map();
		const screenshots: Map<string, SteamScreenshotActivity[]> = new Map();
		for (const activity of buffer) {
			if (activity instanceof SteamAchievementActivity) SteamRenderStrategy.#append(achievements, activity);
			else if (activity instanceof SteamScreenshotActivity) SteamRenderStrategy.#append(screenshots, activity);
		}

		const items: ReactElement[] = [];
		for (const [game, group] of achievements) items.push(<Fragment key={`achievements ${game}`}>{this.#renderAchievements(group)}</Fragment>);
		for (const [game, group] of screenshots) items.push(<Fragment key={`screenshots ${game}`}>{this.#renderGallery(group.toReversed())}</Fragment>);
		return <div className="content flex column with-gap" translate="yes">{items}</div>;
	}
}
//#endregion
//#region Telegram render strategy
export class TelegramRenderStrategy implements ActivityRenderStrategy<TelegramActivity> {
	#urlProxy: Readonly<URI>;
	#isPageFirst: boolean = true;

	constructor(urlProxy: Readonly<URI>) {
		this.#urlProxy = urlProxy;
	}

	#buildUrlMedia(idMessage: number): URI {
		return new URI(String(idMessage), this.#urlProxy);
	}

	#renderText(activity: TelegramTextPostActivity): ReactElement {
		return <Textbox text={activity.text} className="telegram-text" />;
	}

	#renderPhotoSlide(photo: TelegramMediaPostActivity, isFirst: boolean): ReactElement {
		const { idMessage, description } = photo;
		const url = this.#buildUrlMedia(idMessage);
		return (
			<ExternalLink url={url} className="telegram-photo-card">
				<LazyImage url={url} text={description ?? "Telegram photo"} fetchPriority={isFirst ? "high" : undefined} loading={isFirst ? "eager" : "lazy"} className="telegram-photo" />
				{description !== null && <div className="caption-overlay font-smaller-3" translate="yes"><Textbox text={description} /></div>}
			</ExternalLink>
		);
	}

	#renderPhotoGroup(photos: TelegramMediaPostActivity[]): ReactElement {
		const slides = photos.map((photo, index) => {
			const isSlideFirst = this.#isPageFirst && index === 0;
			if (isSlideFirst) this.#isPageFirst = false;
			return this.#renderPhotoSlide(photo, isSlideFirst);
		});
		return <Carousel slides={slides} />;
	}

	#renderAnimation(activity: TelegramMediaPostActivity): ReactElement {
		const { idMessage, description } = activity;
		const urlMedia = this.#buildUrlMedia(idMessage);
		return (
			<figure className="telegram-media" translate="yes">
				<video src={String(urlMedia)} preload="auto" translate="no" loop muted autoPlay playsInline className="telegram-gif" />
				{description !== null && <Description text={description} className="telegram-caption" />}
			</figure>
		);
	}

	#renderVideo(activity: TelegramMediaPostActivity): ReactElement {
		const { idMessage, description } = activity;
		const urlMedia = this.#buildUrlMedia(idMessage);
		return (
			<figure className="telegram-media" translate="yes">
				<video src={String(urlMedia)} preload="auto" translate="no" controls className="telegram-video" />
				{description !== null && <Description text={description} className="telegram-caption" />}
			</figure>
		);
	}

	#renderAudio(activity: TelegramMediaPostActivity): ReactElement {
		const { idMessage, description } = activity;
		const urlMedia = this.#buildUrlMedia(idMessage);
		return (
			<>
				<audio src={String(urlMedia)} preload="auto" translate="no" controls className="telegram-audio" />
				{description !== null && <Description text={description} />}
			</>
		);
	}

	#renderDocument(activity: TelegramMediaPostActivity): ReactElement {
		const { idMessage, fileName, description } = activity;
		const urlMedia = this.#buildUrlMedia(idMessage);
		return (
			<>
				<ExternalLink url={urlMedia} download={fileName} className="telegram-document rounded with-padding flex with-gap alt-center depth">
					<span className="icon" translate="no" />
					<Textbox text={fileName} translate="no" />
				</ExternalLink>
				{description !== null && <Description text={description} />}
			</>
		);
	}

	#renderMedia(activity: TelegramMediaPostActivity): ReactElement | null {
		const { mediaType } = activity;

		if (mediaType === "animation") return this.#renderAnimation(activity);
		if (mediaType === "video") return this.#renderVideo(activity);
		if (mediaType === "audio") return this.#renderAudio(activity);
		if (mediaType === "document") return this.#renderDocument(activity);
		return null;
	}

	#renderSingle(activity: TelegramActivity): ReactElement | null {
		if (activity instanceof TelegramTextPostActivity) return this.#renderText(activity);
		if (activity instanceof TelegramMediaPostActivity) {
			if (activity.mediaType === "photo") return this.#renderPhotoGroup([activity]);
			return this.#renderMedia(activity);
		}
		return null;
	}

	#renderCollection(activities: readonly TelegramActivity[]): ReactElement {
		const items: ReactElement[] = [];
		for (let index = 0; index < activities.length; index++) {
			const activity = activities[index];

			if (activity instanceof TelegramTextPostActivity) {
				items.push(<Fragment key={index}>{this.#renderSingle(activity)}</Fragment>);
				continue;
			}

			if (!(activity instanceof TelegramMediaPostActivity) || activity.mediaType !== "photo") {
				items.push(<Fragment key={index}>{this.#renderSingle(activity)}</Fragment>);
				continue;
			}

			if (activity instanceof TelegramMediaPostActivity) {
				const key = index;
				const group: TelegramMediaPostActivity[] = [activity];

				while (index + 1 < activities.length) {
					const next = activities[index + 1];
					if (!(next instanceof TelegramMediaPostActivity) || next.mediaType !== "photo") break;
					group.unshift(next);
					index++;
				}
				group.sort((photo1, photo2) => photo1.idMessage - photo2.idMessage);
				items.push(<Fragment key={key}>{this.#renderPhotoGroup(group)}</Fragment>);
			}
		}
		return <div className="content flex column with-gap" translate="yes">{items}</div>;
	}

	render(buffer: readonly TelegramActivity[]): ReactElement {
		if (buffer.length > 1) return this.#renderCollection(buffer);
		return <div className="content" translate="yes">{this.#renderSingle(buffer[0])}</div>;
	}
}
//#endregion
