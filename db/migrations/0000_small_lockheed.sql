CREATE TABLE `assignments` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`classId` bigint unsigned NOT NULL,
	`sectionId` bigint unsigned NOT NULL,
	`subjectId` bigint unsigned NOT NULL,
	`teacherId` bigint unsigned NOT NULL,
	`dueDate` date NOT NULL,
	`maxMarks` int NOT NULL DEFAULT 100,
	`status` enum('active','closed','draft') NOT NULL DEFAULT 'active',
	`attachments` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `attendance` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`studentId` bigint unsigned NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`sectionId` bigint unsigned NOT NULL,
	`date` date NOT NULL,
	`status` enum('present','absent','late') NOT NULL,
	`remarks` varchar(255),
	`markedBy` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attendance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classSubjectTeachers` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`sectionId` bigint unsigned NOT NULL,
	`subjectId` bigint unsigned NOT NULL,
	`teacherId` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `classSubjectTeachers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(20) NOT NULL,
	`numericLevel` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `classes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`eventDate` date NOT NULL,
	`eventType` enum('academic','sports','cultural','holiday','other') NOT NULL DEFAULT 'other',
	`createdBy` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `feeStructure` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`feeType` enum('tuition','exam','activity','transport','library','laboratory','sports','other') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`frequency` enum('monthly','quarterly','half_yearly','annual') NOT NULL DEFAULT 'annual',
	`academicYear` varchar(10) NOT NULL,
	`dueDate` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `feeStructure_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gallery` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`eventId` bigint unsigned NOT NULL,
	`title` varchar(200),
	`fileUrl` varchar(500) NOT NULL,
	`fileType` enum('image','video') NOT NULL DEFAULT 'image',
	`uploadedBy` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gallery_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `marks` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`resultId` bigint unsigned NOT NULL,
	`studentId` bigint unsigned NOT NULL,
	`marksObtained` int NOT NULL,
	`grade` varchar(5),
	`remarks` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `marks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`senderId` bigint unsigned NOT NULL,
	`recipientRole` enum('admin','teacher') NOT NULL DEFAULT 'admin',
	`subject` varchar(200) NOT NULL,
	`message` text NOT NULL,
	`messageType` enum('general','fee_issue','academic','transport','complaint','other') NOT NULL DEFAULT 'general',
	`status` enum('new','read','replied','resolved') NOT NULL DEFAULT 'new',
	`parentId` bigint unsigned,
	`reply` text,
	`repliedBy` bigint unsigned,
	`repliedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `noticeReads` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`noticeId` bigint unsigned NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`readAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `noticeReads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notices` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`priority` enum('normal','important','emergency') NOT NULL DEFAULT 'normal',
	`targetAudience` enum('all','teachers','students','parents','class') NOT NULL DEFAULT 'all',
	`targetClassId` bigint unsigned,
	`postedBy` bigint unsigned NOT NULL,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parents` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`occupation` varchar(100),
	`address` text NOT NULL,
	`emergencyContact` varchar(20) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `parents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`studentFeeId` bigint unsigned NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`paymentDate` date NOT NULL,
	`paymentMode` enum('cash','cheque','online','upi') NOT NULL,
	`transactionId` varchar(100),
	`receiptNumber` varchar(50) NOT NULL,
	`notes` text,
	`collectedBy` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `payments_receiptNumber_unique` UNIQUE(`receiptNumber`)
);
--> statement-breakpoint
CREATE TABLE `results` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`examName` varchar(100) NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`sectionId` bigint unsigned NOT NULL,
	`subjectId` bigint unsigned NOT NULL,
	`teacherId` bigint unsigned NOT NULL,
	`maxMarks` int NOT NULL,
	`examDate` date,
	`academicYear` varchar(10) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `results_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sections` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`name` varchar(10) NOT NULL,
	`classTeacherId` bigint unsigned,
	`roomNumber` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `studentFees` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`studentId` bigint unsigned NOT NULL,
	`feeStructureId` bigint unsigned NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`paidAmount` decimal(10,2) NOT NULL DEFAULT '0',
	`status` enum('paid','partial','unpaid') NOT NULL DEFAULT 'unpaid',
	`dueDate` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studentFees_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`parentId` bigint unsigned NOT NULL,
	`rollNumber` varchar(20) NOT NULL,
	`admissionNumber` varchar(30) NOT NULL,
	`classId` bigint unsigned NOT NULL,
	`sectionId` bigint unsigned NOT NULL,
	`admissionDate` date NOT NULL,
	`dateOfBirth` date NOT NULL,
	`gender` enum('male','female','other') NOT NULL,
	`bloodGroup` enum('a+','a-','b+','b-','ab+','ab-','o+','o-'),
	`address` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `students_id` PRIMARY KEY(`id`),
	CONSTRAINT `students_admissionNumber_unique` UNIQUE(`admissionNumber`)
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(50) NOT NULL,
	`code` varchar(20) NOT NULL,
	`department` enum('science','mathematics','english','hindi','social_science','computer','arts','physical_education','music','other'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subjects_id` PRIMARY KEY(`id`),
	CONSTRAINT `subjects_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `submissions` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`assignmentId` bigint unsigned NOT NULL,
	`studentId` bigint unsigned NOT NULL,
	`submissionText` text,
	`attachments` json,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`marksObtained` int,
	`feedback` text,
	`status` enum('submitted','graded','late') NOT NULL DEFAULT 'submitted',
	CONSTRAINT `submissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`employeeId` varchar(20) NOT NULL,
	`department` enum('science','mathematics','english','hindi','social_science','computer','arts','physical_education','music','other'),
	`qualification` varchar(255),
	`joinDate` date NOT NULL,
	`specialization` varchar(100),
	`address` text,
	`emergencyContact` varchar(20),
	`subjects` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `teachers_id` PRIMARY KEY(`id`),
	CONSTRAINT `teachers_employeeId_unique` UNIQUE(`employeeId`)
);
--> statement-breakpoint
CREATE TABLE `transportNotices` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`routeId` bigint unsigned,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`noticeType` enum('delay','route_change','breakdown','general','emergency') NOT NULL,
	`effectiveFrom` timestamp NOT NULL,
	`effectiveTill` timestamp,
	`createdBy` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transportNotices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transportRoutes` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`routeNumber` varchar(20) NOT NULL,
	`routeName` varchar(100) NOT NULL,
	`driverName` varchar(100),
	`driverContact` varchar(20),
	`vehicleNumber` varchar(20),
	`capacity` int,
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transportRoutes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transportStops` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`routeId` bigint unsigned NOT NULL,
	`stopName` varchar(100) NOT NULL,
	`stopOrder` int NOT NULL,
	`arrivalTime` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `transportStops_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`unionId` varchar(255),
	`name` varchar(100) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20),
	`password` varchar(255) NOT NULL DEFAULT '',
	`role` enum('admin','teacher','student','parent') NOT NULL DEFAULT 'student',
	`avatar` varchar(255),
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	`lastSignInAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_unionId_unique` UNIQUE(`unionId`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
