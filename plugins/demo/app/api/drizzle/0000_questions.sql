CREATE TABLE `questions` (
	`seq` int AUTO_INCREMENT NOT NULL,
	`id` varchar(36) NOT NULL,
	`text` varchar(200) NOT NULL,
	`created_at` datetime(3) NOT NULL,
	`result` enum('confirmed','rejected'),
	`note` varchar(1000),
	CONSTRAINT `questions_seq` PRIMARY KEY(`seq`),
	CONSTRAINT `questions_id_unique` UNIQUE(`id`)
);
