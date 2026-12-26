"use strict";

import "adaptive-extender/core";
import { Deferred, Descendant, Field, Model, Nullable, URI, Version } from "adaptive-extender/core";

//#region Activity
export interface ActivityDiscriminator extends GitHubActivityDiscriminator, SpotifyActivityDiscriminator, PinterestActivityDiscriminator, SteamActivityDiscriminator, StackOverflowActivityDiscriminator, TelegramActivityDiscriminator, NpmActivityDiscriminator, SoundCloudActivityDiscriminator {
}

export interface ActivityScheme {
	$type: keyof ActivityDiscriminator;
	platform: string;
	timestamp: number;
}

@Descendant(Deferred(_ => GitHubPushActivity))
@Descendant(Deferred(_ => GitHubReleaseActivity))
@Descendant(Deferred(_ => GitHubWatchActivity))
@Descendant(Deferred(_ => GitHubCreateTagActivity))
@Descendant(Deferred(_ => GitHubCreateBranchActivity))
@Descendant(Deferred(_ => GitHubCreateRepositoryActivity))
@Descendant(Deferred(_ => GitHubDeleteTagActivity))
@Descendant(Deferred(_ => GitHubDeleteBranchActivity))
@Descendant(Deferred(_ => GitHubForkActivity))
@Descendant(Deferred(_ => GitHubIssueOpenActivity))
@Descendant(Deferred(_ => GitHubIssueCloseActivity))
@Descendant(Deferred(_ => GitHubPullRequestOpenActivity))
@Descendant(Deferred(_ => GitHubPullRequestMergeActivity))
@Descendant(Deferred(_ => GitHubPullRequestCloseActivity))
@Descendant(Deferred(_ => GitHubPublicActivity))
@Descendant(Deferred(_ => SpotifyLikeActivity))
@Descendant(Deferred(_ => PinterestImagePinActivity))
@Descendant(Deferred(_ => PinterestVideoPinActivity))
@Descendant(Deferred(_ => SteamAchievementActivity))
@Descendant(Deferred(_ => SteamScreenshotActivity))
@Descendant(Deferred(_ => StackOverflowQuestionActivity))
@Descendant(Deferred(_ => StackOverflowAnswerActivity))
@Descendant(Deferred(_ => TelegramTextPostActivity))
@Descendant(Deferred(_ => TelegramMediaPostActivity))
@Descendant(Deferred(_ => NpmPublishActivity))
@Descendant(Deferred(_ => SoundCloudUploadActivity))
@Descendant(Deferred(_ => SoundCloudLikeActivity))
export abstract class Activity extends Model {
	@Field(String, { name: "platform" })
	platform: string;

	@Field(Date.AsTimestamp, { name: "timestamp" })
	timestamp: Date;

	constructor();
	constructor(platform: string, timestamp: Date);
	constructor(platform?: string, timestamp?: Date) {
		if (platform === undefined || timestamp === undefined) {
			super();
			return;
		}

		super();
		if (new.target === Activity) throw new TypeError("Unable to create an instance of an abstract class");
		this.platform = platform;
		this.timestamp = timestamp;
	}

	static earlier(first: Activity, second: Activity): number {
		return second.timestamp.valueOf() - first.timestamp.valueOf();
	}

	static isSame(first: Activity, second: Activity): boolean {
		if (first.platform !== second.platform) return false;
		if (first.timestamp.valueOf() !== second.timestamp.valueOf()) return false;
		return true;
	}
}
//#endregion

//#region GitHub activity
export interface GitHubActivityDiscriminator extends GitHubPushActivityDiscriminator, GitHubReleaseActivityDiscriminator, GitHubWatchActivityDiscriminator, GitHubCreateActivityDiscriminator, GitHubDeleteActivityDiscriminator, GitHubForkActivityDiscriminator, GitHubIssueActivityDiscriminator, GitHubPullRequestActivityDiscriminator, GitHubPublicActivityDiscriminator {
}

export interface GitHubActivityScheme extends ActivityScheme {
	$type: keyof GitHubActivityDiscriminator;
	username: string;
	url: string;
	repository: string;
}

@Descendant(Deferred(_ => GitHubPushActivity))
@Descendant(Deferred(_ => GitHubReleaseActivity))
@Descendant(Deferred(_ => GitHubWatchActivity))
@Descendant(Deferred(_ => GitHubCreateTagActivity))
@Descendant(Deferred(_ => GitHubCreateBranchActivity))
@Descendant(Deferred(_ => GitHubCreateRepositoryActivity))
@Descendant(Deferred(_ => GitHubDeleteTagActivity))
@Descendant(Deferred(_ => GitHubDeleteBranchActivity))
@Descendant(Deferred(_ => GitHubForkActivity))
@Descendant(Deferred(_ => GitHubIssueOpenActivity))
@Descendant(Deferred(_ => GitHubIssueCloseActivity))
@Descendant(Deferred(_ => GitHubPullRequestOpenActivity))
@Descendant(Deferred(_ => GitHubPullRequestMergeActivity))
@Descendant(Deferred(_ => GitHubPullRequestCloseActivity))
@Descendant(Deferred(_ => GitHubPublicActivity))
export abstract class GitHubActivity extends Activity {
	@Field(String, { name: "username" })
	username: string;

	@Field(URI, { name: "url" })
	url: URI;

	@Field(String, { name: "repository" })
	repository: string;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === GitHubActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.username = username;
		this.url = url;
		this.repository = repository;
	}
}
//#endregion
//#region GitHub push activity
export interface GitHubPushActivityDiscriminator {
	"GitHubPushActivity": GitHubPushActivity;
}

export interface GitHubPushActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubPushActivityDiscriminator;
	sha: string;
}

export class GitHubPushActivity extends GitHubActivity {
	@Field(String, { name: "sha" })
	sha: string;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, sha: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, sha?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || sha === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		this.sha = sha;
	}
}
//#endregion
//#region GitHub release activity
export interface GitHubReleaseActivityDiscriminator {
	"GitHubReleaseActivity": GitHubReleaseActivity;
}

export interface GitHubReleaseActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubReleaseActivityDiscriminator;
	title: string;
	tag_name: string;
	is_prerelease: boolean;
}

export class GitHubReleaseActivity extends GitHubActivity {
	@Field(String, { name: "title" })
	title: string;

	@Field(String, { name: "tag_name" })
	tagName: string;

	@Field(Boolean, { name: "is_prerelease" })
	isPrerelease: boolean;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, title: string, tagName: string, isPrerelease: boolean);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, title?: string, tagName?: string, isPrerelease?: boolean) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || title === undefined || tagName === undefined || isPrerelease === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		this.title = title;
		this.tagName = tagName;
		this.isPrerelease = isPrerelease;
	}
}
//#endregion
//#region GitHub watch activity
export interface GitHubWatchActivityDiscriminator {
	"GitHubWatchActivity": GitHubWatchActivity;
}

export interface GitHubWatchActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubWatchActivityDiscriminator;
}

export class GitHubWatchActivity extends GitHubActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
	}
}
//#endregion
//#region GitHub public activity
export interface GitHubPublicActivityDiscriminator {
	"GitHubPublicActivity": GitHubPublicActivity;
}

export interface GitHubPublicActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubPublicActivityDiscriminator;
}

export class GitHubPublicActivity extends GitHubActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
	}
}
//#endregion
//#region GitHub create activity
export interface GitHubCreateActivityDiscriminator extends GitHubCreateTagActivityDiscriminator, GitHubCreateBranchActivityDiscriminator, GitHubCreateRepositoryActivityDiscriminator {
}

export interface GitHubCreateActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubCreateActivityDiscriminator;
	name: string;
}

@Descendant(Deferred(_ => GitHubCreateTagActivity))
@Descendant(Deferred(_ => GitHubCreateBranchActivity))
@Descendant(Deferred(_ => GitHubCreateRepositoryActivity))
export abstract class GitHubCreateActivity extends GitHubActivity {
	@Field(String, { name: "name" })
	name: string;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		if (new.target === GitHubCreateActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.name = name;
	}
}
//#endregion
//#region GitHub create tag activity
export interface GitHubCreateTagActivityDiscriminator {
	"GitHubCreateTagActivity": GitHubCreateTagActivity;
}

export interface GitHubCreateTagActivityScheme extends GitHubCreateActivityScheme {
	$type: keyof GitHubCreateTagActivityDiscriminator;
}

export class GitHubCreateTagActivity extends GitHubCreateActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, name);
	}
}
//#endregion
//#region GitHub create branch activity
export interface GitHubCreateBranchActivityDiscriminator {
	"GitHubCreateBranchActivity": GitHubCreateBranchActivity;
}

export interface GitHubCreateBranchActivityScheme extends GitHubCreateActivityScheme {
	$type: keyof GitHubCreateBranchActivityDiscriminator;
}

export class GitHubCreateBranchActivity extends GitHubCreateActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, name);
	}
}
//#endregion
//#region GitHub create repository activity
export interface GitHubCreateRepositoryActivityDiscriminator {
	"GitHubCreateRepositoryActivity": GitHubCreateRepositoryActivity;
}

export interface GitHubCreateRepositoryActivityScheme extends GitHubCreateActivityScheme {
	$type: keyof GitHubCreateRepositoryActivityDiscriminator;
}

export class GitHubCreateRepositoryActivity extends GitHubCreateActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, name);
	}
}
//#endregion
//#region GitHub delete activity
export interface GitHubDeleteActivityDiscriminator extends GitHubDeleteTagActivityDiscriminator, GitHubDeleteBranchActivityDiscriminator {
}

export interface GitHubDeleteActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubDeleteActivityDiscriminator;
	name: string;
}

@Descendant(Deferred(_ => GitHubDeleteTagActivity))
@Descendant(Deferred(_ => GitHubDeleteBranchActivity))
export abstract class GitHubDeleteActivity extends GitHubActivity {
	@Field(String, { name: "name" })
	name: string;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		if (new.target === GitHubDeleteActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.name = name;
	}
}
//#endregion
//#region GitHub delete tag activity
export interface GitHubDeleteTagActivityDiscriminator {
	"GitHubDeleteTagActivity": GitHubDeleteTagActivity;
}

export interface GitHubDeleteTagActivityScheme extends GitHubDeleteActivityScheme {
	$type: keyof GitHubDeleteTagActivityDiscriminator;
}

export class GitHubDeleteTagActivity extends GitHubDeleteActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, name);
	}
}
//#endregion
//#region GitHub delete branch activity
export interface GitHubDeleteBranchActivityDiscriminator {
	"GitHubDeleteBranchActivity": GitHubDeleteBranchActivity;
}

export interface GitHubDeleteBranchActivityScheme extends GitHubDeleteActivityScheme {
	$type: keyof GitHubDeleteBranchActivityDiscriminator;
}

export class GitHubDeleteBranchActivity extends GitHubDeleteActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, name: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, name?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || name === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, name);
	}
}
//#endregion
//#region GitHub fork activity
export interface GitHubForkActivityDiscriminator {
	"GitHubForkActivity": GitHubForkActivity;
}

export interface GitHubForkActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubForkActivityDiscriminator;
	fork_url: string;
	fork_name: string;
}

export class GitHubForkActivity extends GitHubActivity {
	@Field(URI, { name: "fork_url" })
	urlFork: URI;

	@Field(String, { name: "fork_name" })
	forkName: string;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, urlFork: URI, forkName: string);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, urlFork?: URI, forkName?: string) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || urlFork === undefined || forkName === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		this.urlFork = urlFork;
		this.forkName = forkName;
	}
}
//#endregion
//#region GitHub issue activity
export interface GitHubIssueActivityDiscriminator extends GitHubIssueOpenActivityDiscriminator, GitHubIssueCloseActivityDiscriminator {
}

export interface GitHubIssueActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubIssueActivityDiscriminator;
	number: number;
	title: string;
	issue_url: string;
}

@Descendant(Deferred(_ => GitHubIssueOpenActivity))
@Descendant(Deferred(_ => GitHubIssueCloseActivity))
export abstract class GitHubIssueActivity extends GitHubActivity {
	@Field(Number, { name: "number" })
	number: number;

	@Field(String, { name: "title" })
	title: string;

	@Field(URI, { name: "issue_url" })
	urlIssue: URI;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlIssue: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlIssue?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlIssue === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		if (new.target === GitHubIssueActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.number = number;
		this.title = title;
		this.urlIssue = urlIssue;
	}
}
//#endregion
//#region GitHub issue open activity
export interface GitHubIssueOpenActivityDiscriminator {
	"GitHubIssueOpenActivity": GitHubIssueOpenActivity;
}

export interface GitHubIssueOpenActivityScheme extends GitHubIssueActivityScheme {
	$type: keyof GitHubIssueOpenActivityDiscriminator;
}

export class GitHubIssueOpenActivity extends GitHubIssueActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlIssue: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlIssue?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlIssue === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, number, title, urlIssue);
	}
}
//#endregion
//#region GitHub issue close activity
export interface GitHubIssueCloseActivityDiscriminator {
	"GitHubIssueCloseActivity": GitHubIssueCloseActivity;
}

export interface GitHubIssueCloseActivityScheme extends GitHubIssueActivityScheme {
	$type: keyof GitHubIssueCloseActivityDiscriminator;
}

export class GitHubIssueCloseActivity extends GitHubIssueActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlIssue: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlIssue?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlIssue === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, number, title, urlIssue);
	}
}
//#endregion
//#region GitHub pull request activity
export interface GitHubPullRequestActivityDiscriminator extends GitHubPullRequestOpenActivityDiscriminator, GitHubPullRequestMergeActivityDiscriminator, GitHubPullRequestCloseActivityDiscriminator {
}

export interface GitHubPullRequestActivityScheme extends GitHubActivityScheme {
	$type: keyof GitHubPullRequestActivityDiscriminator;
	number: number;
	title: string;
	request_url: string;
}

@Descendant(Deferred(_ => GitHubPullRequestOpenActivity))
@Descendant(Deferred(_ => GitHubPullRequestMergeActivity))
@Descendant(Deferred(_ => GitHubPullRequestCloseActivity))
export abstract class GitHubPullRequestActivity extends GitHubActivity {
	@Field(Number, { name: "number" })
	number: number;

	@Field(String, { name: "title" })
	title: string;

	@Field(URI, { name: "request_url" })
	urlRequest: URI;

	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlRequest: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlRequest?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlRequest === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository);
		if (new.target === GitHubPullRequestActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.number = number;
		this.title = title;
		this.urlRequest = urlRequest;
	}
}
//#endregion
//#region GitHub pull request open activity
export interface GitHubPullRequestOpenActivityDiscriminator {
	"GitHubPullRequestOpenActivity": GitHubPullRequestOpenActivity;
}

export interface GitHubPullRequestOpenActivityScheme extends GitHubPullRequestActivityScheme {
	$type: keyof GitHubPullRequestOpenActivityDiscriminator;
}

export class GitHubPullRequestOpenActivity extends GitHubPullRequestActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlRequest: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlRequest?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlRequest === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, number, title, urlRequest);
	}
}
//#endregion
//#region GitHub pull request merge activity
export interface GitHubPullRequestMergeActivityDiscriminator {
	"GitHubPullRequestMergeActivity": GitHubPullRequestMergeActivity;
}

export interface GitHubPullRequestMergeActivityScheme extends GitHubPullRequestActivityScheme {
	$type: keyof GitHubPullRequestMergeActivityDiscriminator;
}

export class GitHubPullRequestMergeActivity extends GitHubPullRequestActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlRequest: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlRequest?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlRequest === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, number, title, urlRequest);
	}
}
//#endregion
//#region GitHub pull request close activity
export interface GitHubPullRequestCloseActivityDiscriminator {
	"GitHubPullRequestCloseActivity": GitHubPullRequestCloseActivity;
}

export interface GitHubPullRequestCloseActivityScheme extends GitHubPullRequestActivityScheme {
	$type: keyof GitHubPullRequestCloseActivityDiscriminator;
}

export class GitHubPullRequestCloseActivity extends GitHubPullRequestActivity {
	constructor();
	constructor(platform: string, timestamp: Date, username: string, url: URI, repository: string, number: number, title: string, urlRequest: URI);
	constructor(platform?: string, timestamp?: Date, username?: string, url?: URI, repository?: string, number?: number, title?: string, urlRequest?: URI) {
		if (platform === undefined || timestamp === undefined || username === undefined || url === undefined || repository === undefined || number === undefined || title === undefined || urlRequest === undefined) {
			super();
			return;
		}

		super(platform, timestamp, username, url, repository, number, title, urlRequest);
	}
}
//#endregion

//#region Spotify activity
export interface SpotifyActivityDiscriminator extends SpotifyLikeActivityDiscriminator {
}

export interface SpotifyActivityScheme extends ActivityScheme {
	$type: keyof SpotifyActivityDiscriminator;
}

@Descendant(Deferred(_ => SpotifyLikeActivity))
export abstract class SpotifyActivity extends Activity {
	constructor();
	constructor(platform: string, timestamp: Date);
	constructor(platform?: string, timestamp?: Date) {
		if (platform === undefined || timestamp === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === SpotifyActivity) throw new TypeError("Unable to create an instance of an abstract class");
	}
}
//#endregion
//#region Spotify like activity
export interface SpotifyLikeActivityDiscriminator {
	"SpotifyLikeActivity": SpotifyLikeActivity;
}

export interface SpotifyLikeActivityScheme extends SpotifyActivityScheme {
	$type: keyof SpotifyLikeActivityDiscriminator;
	title: string;
	artists: string[];
	cover: string | null;
	url: string;
}

export class SpotifyLikeActivity extends SpotifyActivity {
	@Field(String, { name: "title" })
	title: string;

	@Field(Array.Of(String), { name: "artists" })
	artists: string[];

	@Field(Nullable.Of(URI), { name: "cover" })
	cover: URI | null;

	@Field(URI, { name: "url" })
	url: URI;

	constructor();
	constructor(platform: string, timestamp: Date, title: string, artists: string[], cover: URI | null, url: URI);
	constructor(platform?: string, timestamp?: Date, title?: string, artists?: string[], cover?: URI | null, url?: URI) {
		if (platform === undefined || timestamp === undefined || title === undefined || artists === undefined || cover === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		this.title = title;
		this.artists = artists;
		this.cover = cover;
		this.url = url;
	}
}
//#endregion

//#region Pinterest activity
export interface PinterestActivityDiscriminator extends PinterestPinActivityDiscriminator {
}

export interface PinterestActivityScheme extends ActivityScheme {
	$type: keyof PinterestActivityDiscriminator;
}

@Descendant(Deferred(_ => PinterestImagePinActivity))
@Descendant(Deferred(_ => PinterestVideoPinActivity))
export abstract class PinterestActivity extends Activity {
	constructor();
	constructor(platform: string, timestamp: Date);
	constructor(platform?: string, timestamp?: Date) {
		if (platform === undefined || timestamp === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === PinterestActivity) throw new TypeError("Unable to create an instance of an abstract class");
	}
}
//#endregion
//#region Pinterest pin activity
export interface PinterestPinActivityDiscriminator extends PinterestImagePinActivityDiscriminator, PinterestVideoPinActivityDiscriminator {
}

export interface PinterestPinActivityScheme extends PinterestActivityScheme {
	$type: keyof PinterestPinActivityDiscriminator;
	content: string;
	width: number;
	height: number;
	title: string | null;
	description: string | null;
	board: string;
	url: string;
}

@Descendant(Deferred(_ => PinterestImagePinActivity))
@Descendant(Deferred(_ => PinterestVideoPinActivity))
export abstract class PinterestPinActivity extends PinterestActivity {
	@Field(URI, { name: "content" })
	content: URI;

	@Field(Number, { name: "width" })
	width: number;

	@Field(Number, { name: "height" })
	height: number;

	@Field(Nullable.Of(String), { name: "title" })
	title: string | null;

	@Field(Nullable.Of(String), { name: "description" })
	description: string | null;

	@Field(String, { name: "board" })
	board: string;

	@Field(URI, { name: "url" })
	url: URI;

	constructor();
	constructor(platform: string, timestamp: Date, content: URI, width: number, height: number, title: string | null, description: string | null, board: string, url: URI);
	constructor(platform?: string, timestamp?: Date, content?: URI, width?: number, height?: number, title?: string | null, description?: string | null, board?: string, url?: URI) {
		if (platform === undefined || timestamp === undefined || content === undefined || width === undefined || height === undefined || title === undefined || description === undefined || board === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === PinterestPinActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.content = content;
		this.width = width;
		this.height = height;
		this.title = title;
		this.description = description;
		this.board = board;
		this.url = url;
	}
}
//#endregion
//#region Pinterest image pin activity
export interface PinterestImagePinActivityDiscriminator {
	"PinterestImagePinActivity": PinterestImagePinActivity;
}

export interface PinterestImagePinActivityScheme extends PinterestPinActivityScheme {
	$type: keyof PinterestImagePinActivityDiscriminator;
}

export class PinterestImagePinActivity extends PinterestPinActivity {
	constructor();
	constructor(platform: string, timestamp: Date, content: URI, width: number, height: number, title: string | null, description: string | null, board: string, url: URI);
	constructor(platform?: string, timestamp?: Date, content?: URI, width?: number, height?: number, title?: string | null, description?: string | null, board?: string, url?: URI) {
		if (platform === undefined || timestamp === undefined || content === undefined || width === undefined || height === undefined || title === undefined || description === undefined || board === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp, content, width, height, title, description, board, url);
	}
}
//#endregion
//#region Pinterest video pin activity
export interface PinterestVideoPinActivityDiscriminator {
	"PinterestVideoPinActivity": PinterestVideoPinActivity;
}

export interface PinterestVideoPinActivityScheme extends PinterestPinActivityScheme {
	$type: keyof PinterestVideoPinActivityDiscriminator;
}

export class PinterestVideoPinActivity extends PinterestPinActivity {
	constructor();
	constructor(platform: string, timestamp: Date, content: URI, width: number, height: number, title: string | null, description: string | null, board: string, url: URI);
	constructor(platform?: string, timestamp?: Date, content?: URI, width?: number, height?: number, title?: string | null, description?: string | null, board?: string, url?: URI) {
		if (platform === undefined || timestamp === undefined || content === undefined || width === undefined || height === undefined || title === undefined || description === undefined || board === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp, content, width, height, title, description, board, url);
	}
}
//#endregion

//#region Steam activity
export interface SteamActivityDiscriminator extends SteamAchievementActivityDiscriminator, SteamScreenshotActivityDiscriminator {
}

export interface SteamActivityScheme extends ActivityScheme {
	$type: keyof SteamActivityDiscriminator;
	game: string;
	webpage: string;
}

@Descendant(Deferred(_ => SteamAchievementActivity))
@Descendant(Deferred(_ => SteamScreenshotActivity))
export abstract class SteamActivity extends Activity {
	@Field(String, { name: "game" })
	game: string;

	@Field(URI, { name: "webpage" })
	webpage: URI;

	constructor();
	constructor(platform: string, timestamp: Date, game: string, webpage: URI);
	constructor(platform?: string, timestamp?: Date, game?: string, webpage?: URI) {
		if (platform === undefined || timestamp === undefined || game === undefined || webpage === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === SteamActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.game = game;
		this.webpage = webpage;
	}
}
//#endregion
//#region Steam achievement activity
export interface SteamAchievementActivityDiscriminator {
	"SteamAchievementActivity": SteamAchievementActivity;
}

export interface SteamAchievementActivityScheme extends SteamActivityScheme {
	$type: keyof SteamAchievementActivityDiscriminator;
	icon: string | null;
	title: string;
	description: string | null;
	url: string;
	cover: string | null;
}

export class SteamAchievementActivity extends SteamActivity {
	@Field(Nullable.Of(URI), { name: "icon" })
	icon: URI | null;

	@Field(String, { name: "title" })
	title: string;

	@Field(Nullable.Of(String), { name: "description" })
	description: string | null;

	@Field(URI, { name: "url" })
	url: URI;

	@Field(Nullable.Of(URI), { name: "cover" })
	cover: URI | null = null;

	constructor();
	constructor(platform: string, timestamp: Date, game: string, webpage: URI, icon: URI | null, title: string, description: string | null, url: URI, cover: URI | null);
	constructor(platform?: string, timestamp?: Date, game?: string, webpage?: URI, icon?: URI | null, title?: string, description?: string | null, url?: URI, cover?: URI | null) {
		if (platform === undefined || timestamp === undefined || game === undefined || webpage === undefined || icon === undefined || title === undefined || description === undefined || url === undefined || cover === undefined) {
			super();
			return;
		}

		super(platform, timestamp, game, webpage);
		this.icon = icon;
		this.title = title;
		this.description = description;
		this.url = url;
		this.cover = cover;
	}
}
//#endregion
//#region Steam screenshot activity
export interface SteamScreenshotActivityDiscriminator {
	"SteamScreenshotActivity": SteamScreenshotActivity;
}

export interface SteamScreenshotActivityScheme extends SteamActivityScheme {
	$type: keyof SteamScreenshotActivityDiscriminator;
	url: string;
	title: string | null;
}

export class SteamScreenshotActivity extends SteamActivity {
	@Field(URI, { name: "url" })
	url: URI;

	@Field(Nullable.Of(String), { name: "title" })
	title: string | null;

	constructor();
	constructor(platform: string, timestamp: Date, game: string, webpage: URI, url: URI, title: string | null);
	constructor(platform?: string, timestamp?: Date, game?: string, webpage?: URI, url?: URI, title?: string | null) {
		if (platform === undefined || timestamp === undefined || game === undefined || webpage === undefined || url === undefined || title === undefined) {
			super();
			return;
		}

		super(platform, timestamp, game, webpage);
		this.url = url;
		this.title = title;
	}
}
//#endregion

//#region Stack overflow activity
export interface StackOverflowActivityDiscriminator extends StackOverflowQuestionActivityDiscriminator, StackOverflowAnswerActivityDiscriminator {
}

export interface StackOverflowActivityScheme extends ActivityScheme {
	$type: keyof StackOverflowActivityDiscriminator;
	title: string;
	body: string;
	score: number;
	url: string;
}

@Descendant(Deferred(_ => StackOverflowQuestionActivity))
@Descendant(Deferred(_ => StackOverflowAnswerActivity))
export abstract class StackOverflowActivity extends Activity {
	@Field(String, { name: "title" })
	title: string;

	@Field(String, { name: "body" })
	body: string;

	@Field(Number, { name: "score" })
	score: number;

	@Field(URI, { name: "url" })
	url: URI;

	constructor();
	constructor(platform: string, timestamp: Date, title: string, body: string, score: number, url: URI);
	constructor(platform?: string, timestamp?: Date, title?: string, body?: string, score?: number, url?: URI) {
		if (platform === undefined || timestamp === undefined || title === undefined || body === undefined || score === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === StackOverflowActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.title = title;
		this.body = body;
		this.score = score;
		this.url = url;
	}
}
//#endregion
//#region Stack overflow question activity
export interface StackOverflowQuestionActivityDiscriminator {
	"StackOverflowQuestionActivity": StackOverflowQuestionActivity;
}

export interface StackOverflowQuestionActivityScheme extends StackOverflowActivityScheme {
	$type: keyof StackOverflowQuestionActivityDiscriminator;
	tags: string[];
	views: number;
	is_answered: boolean;
}

export class StackOverflowQuestionActivity extends StackOverflowActivity {
	@Field(Array.Of(String), { name: "tags" })
	tags: string[];

	@Field(Number, { name: "views" })
	views: number;

	@Field(Boolean, { name: "is_answered" })
	isAnswered: boolean;

	constructor();
	constructor(platform: string, timestamp: Date, title: string, body: string, score: number, url: URI, tags: string[], views: number, isAnswered: boolean);
	constructor(platform?: string, timestamp?: Date, title?: string, body?: string, score?: number, url?: URI, tags?: string[], views?: number, isAnswered?: boolean) {
		if (platform === undefined || timestamp === undefined || title === undefined || body === undefined || score === undefined || url === undefined || tags === undefined || views === undefined || isAnswered === undefined) {
			super();
			return;
		}

		super(platform, timestamp, title, body, score, url);
		this.tags = tags;
		this.views = views;
		this.isAnswered = isAnswered;
	}
}
//#endregion
//#region Stack overflow answer activity
export interface StackOverflowAnswerActivityDiscriminator {
	"StackOverflowAnswerActivity": StackOverflowAnswerActivity;
}

export interface StackOverflowAnswerActivityScheme extends StackOverflowActivityScheme {
	$type: keyof StackOverflowAnswerActivityDiscriminator;
	is_accepted: boolean;
}

export class StackOverflowAnswerActivity extends StackOverflowActivity {
	@Field(Boolean, { name: "is_accepted" })
	isAccepted: boolean;

	constructor();
	constructor(platform: string, timestamp: Date, title: string, body: string, score: number, url: URI, isAccepted: boolean);
	constructor(platform?: string, timestamp?: Date, title?: string, body?: string, score?: number, url?: URI, isAccepted?: boolean) {
		if (platform === undefined || timestamp === undefined || title === undefined || body === undefined || score === undefined || url === undefined || isAccepted === undefined) {
			super();
			return;
		}

		super(platform, timestamp, title, body, score, url);
		this.isAccepted = isAccepted;
	}
}
//#endregion

//#region Telegram activity
export interface TelegramActivityDiscriminator extends TelegramTextPostActivityDiscriminator, TelegramMediaPostActivityDiscriminator {
}

export interface TelegramActivityScheme extends ActivityScheme {
	$type: keyof TelegramActivityDiscriminator;
	channel_id: number;
	message_id: number;
}

@Descendant(Deferred(_ => TelegramTextPostActivity))
@Descendant(Deferred(_ => TelegramMediaPostActivity))
export abstract class TelegramActivity extends Activity {
	@Field(Number, { name: "channel_id" })
	idChannel: number;

	@Field(Number, { name: "message_id" })
	idMessage: number;

	constructor();
	constructor(platform: string, timestamp: Date, idChannel: number, idMessage: number);
	constructor(platform?: string, timestamp?: Date, idChannel?: number, idMessage?: number) {
		if (platform === undefined || timestamp === undefined || idChannel === undefined || idMessage === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === TelegramActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.idChannel = idChannel;
		this.idMessage = idMessage;
	}
}
//#endregion
//#region Telegram text post activity
export interface TelegramTextPostActivityDiscriminator {
	"TelegramTextPostActivity": TelegramTextPostActivity;
}

export interface TelegramTextPostActivityScheme extends TelegramActivityScheme {
	$type: keyof TelegramTextPostActivityDiscriminator;
	text: string;
}

export class TelegramTextPostActivity extends TelegramActivity {
	@Field(String, { name: "text" })
	text: string;

	constructor();
	constructor(platform: string, timestamp: Date, idChannel: number, idMessage: number, text: string);
	constructor(platform?: string, timestamp?: Date, idChannel?: number, idMessage?: number, text?: string) {
		if (platform === undefined || timestamp === undefined || idChannel === undefined || idMessage === undefined || text === undefined) {
			super();
			return;
		}

		super(platform, timestamp, idChannel, idMessage);
		this.text = text;
	}
}
//#endregion
//#region Telegram media post activity
export interface TelegramMediaPostActivityDiscriminator {
	"TelegramMediaPostActivity": TelegramMediaPostActivity;
}

export interface TelegramMediaPostActivityScheme extends TelegramActivityScheme {
	$type: keyof TelegramMediaPostActivityDiscriminator;
	file_name: string;
	media_type: string;
	description: string | null;
}

export class TelegramMediaPostActivity extends TelegramActivity {
	@Field(String, { name: "file_name" })
	fileName: string;

	@Field(String, { name: "media_type" })
	mediaType: string;

	@Field(Nullable.Of(String), { name: "content" })
	description: string | null;

	constructor();
	constructor(platform: string, timestamp: Date, idChannel: number, idMessage: number, fileName: string, mediaType: string, description: string | null);
	constructor(platform?: string, timestamp?: Date, idChannel?: number, idMessage?: number, fileName?: string, mediaType?: string, description?: string | null) {
		if (platform === undefined || timestamp === undefined || idChannel === undefined || idMessage === undefined || fileName === undefined || mediaType === undefined || description === undefined) {
			super();
			return;
		}

		super(platform, timestamp, idChannel, idMessage);
		this.fileName = fileName;
		this.mediaType = mediaType;
		this.description = description;
	}
}
//#endregion

//#region Npm activity
export interface NpmActivityDiscriminator extends NpmPublishActivityDiscriminator {
}

export interface NpmActivityScheme extends ActivityScheme {
	$type: keyof NpmActivityDiscriminator;
}

@Descendant(Deferred(_ => NpmPublishActivity))
export abstract class NpmActivity extends Activity {
	constructor();
	constructor(platform: string, timestamp: Date);
	constructor(platform?: string, timestamp?: Date) {
		if (platform === undefined || timestamp === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === NpmActivity) throw new TypeError("Unable to create an instance of an abstract class");
	}
}
//#endregion
//#region Npm publish activity
export interface NpmPublishActivityDiscriminator {
	"NpmPublishActivity": NpmPublishActivity;
}

export interface NpmPublishActivityScheme extends NpmActivityScheme {
	$type: keyof NpmPublishActivityDiscriminator;
	package: string;
	version: string;
	description: string | null;
	url: string;
}

export class NpmPublishActivity extends NpmActivity {
	@Field(String, { name: "package" })
	package: string;

	@Field(Version, { name: "version" })
	version: Version;

	@Field(Nullable.Of(String), { name: "description" })
	description: string | null;

	@Field(URI, { name: "url" })
	url: URI;

	constructor();
	constructor(platform: string, timestamp: Date, name: string, version: Version, description: string | null, url: URI);
	constructor(platform?: string, timestamp?: Date, name?: string, version?: Version, description?: string | null, url?: URI) {
		if (platform === undefined || timestamp === undefined || name === undefined || version === undefined || description === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		this.package = name;
		this.version = version;
		this.description = description;
		this.url = url;
	}
}
//#endregion

//#region SoundCloud activity
export interface SoundCloudActivityDiscriminator extends SoundCloudUploadActivityDiscriminator, SoundCloudLikeActivityDiscriminator {
}

export interface SoundCloudActivityScheme extends ActivityScheme {
	$type: keyof SoundCloudActivityDiscriminator;
	title: string;
	publisher: string;
	artwork: string | null;
	avatar: string | null;
	url: string;
}

@Descendant(Deferred(_ => SoundCloudUploadActivity))
@Descendant(Deferred(_ => SoundCloudLikeActivity))
export abstract class SoundCloudActivity extends Activity {
	@Field(String, { name: "title" })
	title: string;

	@Field(String, { name: "publisher" })
	publisher: string;

	@Field(Nullable.Of(URI), { name: "artwork" })
	artwork: URI | null;

	@Field(Nullable.Of(URI), { name: "avatar" })
	avatar: URI | null;

	@Field(URI, { name: "url" })
	url: URI;

	constructor();
	constructor(platform: string, timestamp: Date, title: string, publisher: string, artwork: URI | null, avatar: URI | null, url: URI);
	constructor(platform?: string, timestamp?: Date, title?: string, publisher?: string, artwork?: URI | null, avatar?: URI | null, url?: URI) {
		if (platform === undefined || timestamp === undefined || title === undefined || publisher === undefined || artwork === undefined || avatar === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp);
		if (new.target === SoundCloudActivity) throw new TypeError("Unable to create an instance of an abstract class");
		this.title = title;
		this.publisher = publisher;
		this.artwork = artwork;
		this.avatar = avatar;
		this.url = url;
	}
}
//#endregion
//#region SoundCloud upload activity
export interface SoundCloudUploadActivityDiscriminator {
	"SoundCloudUploadActivity": SoundCloudUploadActivity;
}

export interface SoundCloudUploadActivityScheme extends SoundCloudActivityScheme {
	$type: keyof SoundCloudUploadActivityDiscriminator;
}

export class SoundCloudUploadActivity extends SoundCloudActivity {
	constructor();
	constructor(platform: string, timestamp: Date, title: string, publisher: string, artwork: URI | null, avatar: URI | null, url: URI);
	constructor(platform?: string, timestamp?: Date, title?: string, publisher?: string, artwork?: URI | null, avatar?: URI | null, url?: URI) {
		if (platform === undefined || timestamp === undefined || title === undefined || publisher === undefined || artwork === undefined || avatar === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp, title, publisher, artwork, avatar, url);
	}
}
//#endregion
//#region SoundCloud like activity
export interface SoundCloudLikeActivityDiscriminator {
	"SoundCloudLikeActivity": SoundCloudLikeActivity;
}

export interface SoundCloudLikeActivityScheme extends SoundCloudActivityScheme {
	$type: keyof SoundCloudLikeActivityDiscriminator;
}

export class SoundCloudLikeActivity extends SoundCloudActivity {
	constructor();
	constructor(platform: string, timestamp: Date, title: string, publisher: string, artwork: URI | null, avatar: URI | null, url: URI);
	constructor(platform?: string, timestamp?: Date, title?: string, publisher?: string, artwork?: URI | null, avatar?: URI | null, url?: URI) {
		if (platform === undefined || timestamp === undefined || title === undefined || publisher === undefined || artwork === undefined || avatar === undefined || url === undefined) {
			super();
			return;
		}

		super(platform, timestamp, title, publisher, artwork, avatar, url);
	}
}
//#endregion
