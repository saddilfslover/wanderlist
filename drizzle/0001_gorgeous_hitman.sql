CREATE TABLE `places` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`country` varchar(100),
	`city` varchar(100),
	`placeType` enum('city','cafe','landmark','nature','beach','museum','other') NOT NULL DEFAULT 'city',
	`isVisited` boolean NOT NULL DEFAULT false,
	`visitedAt` timestamp,
	`imageUrl` text,
	`costTransport` decimal(10,2) DEFAULT '0',
	`costAccommodation` decimal(10,2) DEFAULT '0',
	`costTickets` decimal(10,2) DEFAULT '0',
	`costOther` decimal(10,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `places_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `savingsEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`goalId` int NOT NULL,
	`userId` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`note` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `savingsEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `savingsGoals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`placeId` int NOT NULL,
	`targetAmount` decimal(10,2) NOT NULL,
	`savedAmount` decimal(10,2) NOT NULL DEFAULT '0',
	`currency` varchar(3) NOT NULL DEFAULT 'RUB',
	`isCompleted` boolean NOT NULL DEFAULT false,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `savingsGoals_id` PRIMARY KEY(`id`),
	CONSTRAINT `savingsGoals_placeId_unique` UNIQUE(`placeId`)
);
