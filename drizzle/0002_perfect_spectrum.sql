CREATE TABLE `email_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`emailKey` varchar(100) NOT NULL,
	`label` varchar(200) NOT NULL,
	`subject` varchar(500) NOT NULL,
	`bodyHtml` text NOT NULL,
	`sigName` varchar(200) NOT NULL,
	`sigTitle` varchar(200) NOT NULL,
	`sigPhone` varchar(50) NOT NULL,
	`sigEmail` varchar(320) NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `email_settings_emailKey_unique` UNIQUE(`emailKey`)
);
