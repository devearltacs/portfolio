CREATE TABLE `app_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`year` text NOT NULL,
	`category` text NOT NULL,
	`summary` text NOT NULL,
	`role` text NOT NULL,
	`client` text DEFAULT '' NOT NULL,
	`duration` text DEFAULT '' NOT NULL,
	`services` text DEFAULT '[]' NOT NULL,
	`pattern` text NOT NULL,
	`body` text DEFAULT '[]' NOT NULL,
	`url` text DEFAULT '' NOT NULL,
	`repository` text DEFAULT '' NOT NULL,
	`published` integer DEFAULT true NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);--> statement-breakpoint
CREATE INDEX `projects_published_idx` ON `projects` (`published`);--> statement-breakpoint
CREATE INDEX `projects_sort_order_idx` ON `projects` (`sort_order`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_expires_at_idx` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`description` text NOT NULL,
	`email` text NOT NULL,
	`location` text DEFAULT '' NOT NULL,
	`availability` text DEFAULT '' NOT NULL,
	`site_url` text DEFAULT '' NOT NULL,
	`socials` text DEFAULT '[]' NOT NULL,
	`show_hero` integer DEFAULT true NOT NULL,
	`show_marquee` integer DEFAULT true NOT NULL,
	`show_projects` integer DEFAULT true NOT NULL,
	`show_about` integer DEFAULT true NOT NULL,
	`show_business_card` integer DEFAULT true NOT NULL,
	`show_contact` integer DEFAULT true NOT NULL,
	`show_social_links` integer DEFAULT true NOT NULL,
	`show_availability` integer DEFAULT true NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);