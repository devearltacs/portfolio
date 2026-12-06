export type CoverPattern = 'orbit' | 'grid' | 'wave' | 'type' | 'stack' | 'dots';

export interface SocialLink {
	label: string;
	url: string;
}

export interface DesignSettings {
	showHero: boolean;
	showMarquee: boolean;
	showProjects: boolean;
	showAbout: boolean;
	showBusinessCard: boolean;
	showContact: boolean;
	showSocialLinks: boolean;
	showAvailability: boolean;
}

export interface UserDto {
	id: string;
	name: string;
	email: string;
	createdAt: string;
}

export interface SettingsDto {
	name: string;
	role: string;
	description: string;
	email: string;
	location: string;
	availability: string;
	siteUrl: string;
	socials: SocialLink[];
	design: DesignSettings;
	updatedAt: string;
}

export interface ProjectDto {
	id: string;
	slug: string;
	/** Zero-padded position derived from sort order, e.g. "01". */
	index: string;
	title: string;
	year: string;
	category: string;
	summary: string;
	role: string;
	client: string;
	duration: string;
	services: string[];
	pattern: CoverPattern;
	body: string[];
	url: string;
	repository: string;
	published: boolean;
	featured: boolean;
	sortOrder: number;
	createdAt: string;
	updatedAt: string;
}

/** Everything a public site needs in a single request. */
export interface PublicSitePayload {
	/** False until the first admin account has been created. */
	initialized: boolean;
	settings: SettingsDto;
	projects: ProjectDto[];
}

export interface ApiErrorBody {
	error: {
		code: string;
		message: string;
		issues?: Array<{ path: string; message: string }>;
	};
}
