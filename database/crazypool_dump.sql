-- MySQL dump 10.13  Distrib 8.0.41, for Linux (x86_64)
--
-- Host: localhost    Database: crazypool
-- ------------------------------------------------------
-- Server version	8.0.41-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `Activities`
--

DROP TABLE IF EXISTS `Activities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Activities` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `activity_type` enum('registration','login','quiz','assignment','admin') NOT NULL,
  `description` varchar(255) NOT NULL,
  `pool_id` int DEFAULT NULL,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activities_user` (`user_id`),
  KEY `idx_activities_pool` (`pool_id`),
  KEY `idx_activities_timestamp` (`timestamp`),
  CONSTRAINT `Activities_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `Activities_ibfk_2` FOREIGN KEY (`pool_id`) REFERENCES `Pools` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Activities`
--

LOCK TABLES `Activities` WRITE;
/*!40000 ALTER TABLE `Activities` DISABLE KEYS */;
/*!40000 ALTER TABLE `Activities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Lockers`
--

DROP TABLE IF EXISTS `Lockers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Lockers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pool_id` int NOT NULL,
  `locker_number` varchar(10) NOT NULL,
  `is_assigned` tinyint(1) DEFAULT '0',
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pool_id` (`pool_id`,`locker_number`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `Lockers_ibfk_1` FOREIGN KEY (`pool_id`) REFERENCES `Pools` (`id`) ON DELETE CASCADE,
  CONSTRAINT `Lockers_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=254 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Lockers`
--

LOCK TABLES `Lockers` WRITE;
/*!40000 ALTER TABLE `Lockers` DISABLE KEYS */;
INSERT INTO `Lockers` VALUES (114,22,'B1',1,33),(115,22,'B2',0,NULL),(116,22,'B3',0,NULL),(117,22,'B4',0,NULL),(118,22,'B5',0,NULL),(119,22,'B6',0,NULL),(120,22,'B7',0,NULL),(121,22,'B8',0,NULL),(122,22,'B9',0,NULL),(123,22,'B10',0,NULL),(124,22,'B11',0,NULL),(125,22,'B12',0,NULL),(126,22,'B13',0,NULL),(127,22,'B14',0,NULL),(128,22,'B15',0,NULL),(129,22,'B16',0,NULL),(130,22,'B17',0,NULL),(131,22,'B18',0,NULL),(132,22,'B19',0,NULL),(133,22,'B20',0,NULL),(134,22,'B21',0,NULL),(135,22,'B22',0,NULL),(136,22,'B23',0,NULL),(137,22,'B24',0,NULL),(138,22,'B25',0,NULL),(139,22,'B26',0,NULL),(140,22,'B27',0,NULL),(141,22,'B28',0,NULL),(142,22,'B29',0,NULL),(143,22,'B30',0,NULL),(144,22,'B31',0,NULL),(145,22,'B32',0,NULL),(146,22,'B33',0,NULL),(147,22,'B34',0,NULL),(148,22,'B35',0,NULL),(149,22,'B36',0,NULL),(150,22,'B37',0,NULL),(151,22,'B38',0,NULL),(152,22,'B39',0,NULL),(153,22,'B40',0,NULL),(154,22,'B41',0,NULL),(155,22,'B42',0,NULL),(156,22,'B43',0,NULL),(157,22,'B44',0,NULL),(158,22,'B45',0,NULL),(159,22,'B46',0,NULL),(160,22,'B47',0,NULL),(161,22,'B48',0,NULL),(162,22,'B49',0,NULL),(163,22,'B50',0,NULL),(164,22,'B51',0,NULL),(165,22,'B52',0,NULL),(166,22,'B53',0,NULL),(167,22,'B54',0,NULL),(168,22,'B55',0,NULL),(169,22,'B56',0,NULL),(170,22,'B57',0,NULL),(171,22,'B58',0,NULL),(172,22,'B59',0,NULL),(173,22,'B60',0,NULL),(174,22,'B61',0,NULL),(175,22,'B62',0,NULL),(176,22,'B63',0,NULL),(177,22,'B64',0,NULL),(178,22,'B65',0,NULL),(179,22,'B66',0,NULL),(180,22,'B67',0,NULL),(181,22,'B68',0,NULL),(182,22,'B69',0,NULL),(183,22,'B70',0,NULL),(184,22,'B71',0,NULL),(185,22,'B72',0,NULL),(186,22,'B73',0,NULL),(187,22,'B74',0,NULL),(188,22,'B75',0,NULL),(189,22,'B76',0,NULL),(190,22,'B77',0,NULL),(191,22,'B78',0,NULL),(192,22,'B79',0,NULL),(193,22,'B80',0,NULL),(194,22,'B81',0,NULL),(195,22,'B82',0,NULL),(196,22,'B83',0,NULL),(197,22,'B84',0,NULL),(198,22,'B85',0,NULL),(199,22,'B86',0,NULL),(200,22,'B87',0,NULL),(201,22,'B88',0,NULL),(202,22,'B89',0,NULL),(203,22,'B90',0,NULL),(204,22,'B91',0,NULL),(205,22,'B92',0,NULL),(206,22,'B93',0,NULL),(207,22,'B94',0,NULL),(208,22,'B95',0,NULL),(209,22,'B96',0,NULL),(210,22,'B97',0,NULL),(211,22,'B98',0,NULL),(212,22,'B99',0,NULL),(213,22,'B100',1,7),(214,18,'B1',1,14),(215,18,'B2',1,15),(216,18,'B3',1,16),(217,18,'B4',1,17),(218,18,'B5',1,18),(219,18,'B6',0,NULL),(220,22,'A1',1,30),(221,22,'A2',1,32),(222,22,'A3',0,NULL),(223,22,'A4',0,NULL),(224,22,'A5',0,NULL),(225,22,'A6',0,NULL),(226,22,'A7',0,NULL),(227,22,'A8',0,NULL),(228,22,'A9',0,NULL),(229,22,'A10',1,31),(230,21,'C1',1,26),(231,21,'C2',1,28),(232,21,'C3',1,29),(233,21,'C4',0,NULL),(234,21,'C5',0,NULL),(235,21,'C6',0,NULL),(236,21,'C7',0,NULL),(237,21,'C8',0,NULL),(238,21,'C9',0,NULL),(239,21,'C10',1,27),(240,20,'D1',1,23),(241,20,'D2',1,24),(242,20,'D3',1,25),(243,20,'D4',0,NULL),(244,19,'E1',1,19),(245,19,'E2',1,21),(246,19,'E3',1,22),(247,19,'E4',0,NULL),(248,19,'E5',0,NULL),(249,19,'E6',0,NULL),(250,19,'E7',0,NULL),(251,19,'E8',0,NULL),(252,19,'E9',0,NULL),(253,19,'E10',1,20);
/*!40000 ALTER TABLE `Lockers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MemberCards`
--

DROP TABLE IF EXISTS `MemberCards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MemberCards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `pool_id` int NOT NULL,
  `locker_id` int NOT NULL,
  `issue_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `expiry_date` timestamp NULL DEFAULT ((now() + interval 1 year)),
  `card_number` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `card_number` (`card_number`),
  KEY `user_id` (`user_id`),
  KEY `pool_id` (`pool_id`),
  KEY `locker_id` (`locker_id`),
  CONSTRAINT `MemberCards_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `MemberCards_ibfk_2` FOREIGN KEY (`pool_id`) REFERENCES `Pools` (`id`) ON DELETE CASCADE,
  CONSTRAINT `MemberCards_ibfk_3` FOREIGN KEY (`locker_id`) REFERENCES `Lockers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MemberCards`
--

LOCK TABLES `MemberCards` WRITE;
/*!40000 ALTER TABLE `MemberCards` DISABLE KEYS */;
INSERT INTO `MemberCards` VALUES (12,7,22,213,'2025-04-26 10:25:07','2026-04-26 10:25:07','CP-VQIUMX'),(13,14,18,214,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-8B7934'),(14,15,18,215,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-A72D54'),(15,16,18,216,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-313500'),(16,17,18,217,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-612272'),(17,18,18,218,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-BD16E7'),(18,19,19,244,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-009E2C'),(19,20,19,253,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-9E963A'),(20,21,19,245,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-4C4B51'),(21,22,19,246,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-DD66E5'),(22,23,20,240,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-1A2526'),(23,24,20,241,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-792827'),(24,25,20,242,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-CD285E'),(25,26,21,230,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-85C27B'),(26,27,21,239,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-137272'),(27,28,21,231,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-C69279'),(28,29,21,232,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-51F48E'),(29,30,22,220,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-55049E'),(30,31,22,229,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-150459'),(31,32,22,221,'2025-04-26 14:45:51','2026-04-26 14:45:51','CP-9049F1'),(32,33,22,114,'2025-04-28 05:40:56','2026-04-28 05:40:56','CP-GN4MQ4');
/*!40000 ALTER TABLE `MemberCards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Pools`
--

DROP TABLE IF EXISTS `Pools`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pools` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `address` varchar(255) NOT NULL,
  `description` text,
  `capacity` int NOT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `level_required` int DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Pools`
--

LOCK TABLES `Pools` WRITE;
/*!40000 ALTER TABLE `Pools` DISABLE KEYS */;
INSERT INTO `Pools` VALUES (18,'Bukit Jalil National Aquatic Centre','National Aquatic Centre, KL Sports City, Bukit Jalil, 57000 Kuala Lumpur, Wilayah Persekutuan, Malaysia','An Olympic-standard aquatic centre featuring a 50 m × 25 m competition pool with 10 lanes, an international-standard diving pool with multiple platforms, and a training pool with a moveable floor system.',6,'http://146.59.147.72:3000/images/pools/bukit-jalil-national-aquatic-centre-1745643503708-963970461.jpg',35),(19,'Sultan Abdul Halim Aquatic Centre','Jalan Stadium, à proximité du Darul Aman Stadium et de l’Hôtel Seri Malaysia, 05100 Alor Setar, Kedah, Malaysia','A state-run aquatic centre with a 50 m × 25 m, 9-lane pool and a separate 5 m-deep diving pool, serving local community programs and regional competitions.',5,'http://146.59.147.72:3000/images/pools/sultan-abdul-halim-aquatic-centre-1745643579631-203598184.jpg',15),(20,'Sarawak State Aquatic Centre','Jalan Diplomatik, Petra Jaya, 93050 Kuching, Sarawak, Malaysia','A modern FINA-compliant complex housing Olympic-size competition and diving pools, plus leisure and warm-up pools, used for events like the World Para Swimming Championships.',4,'http://146.59.147.72:3000/images/pools/sarawak-state-aquatic-centre-1745643610080-120305998.jpg',25),(21,'Piscine Molitor','13 Rue Nungesser et Coli, 75016 Paris, France','An iconic Art Deco pool complex opened in 1929, featuring indoor and outdoor heated pools renowned for its design and leisure offerings.',5,'http://146.59.147.72:3000/images/pools/piscine-molitor-1745643645883-987685303.jpg',5),(22,'Beijing National Aquatics Center (“Water Cube”)','Olympic Park, 11 East Tianchen Road, Chaoyang District, Beijing, China','An award-winning architectural marvel with a 50 m × 25 m, 10-lane pool and diving facilities, originally built for the 2008 Olympics and later converted into a public water park.',5,'http://146.59.147.72:3000/images/pools/beijing-national-aquatics-center-1745643698141-766438025.jpg',40);
/*!40000 ALTER TABLE `Pools` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `TestResults`
--

DROP TABLE IF EXISTS `TestResults`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `TestResults` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `score` int NOT NULL,
  `level_determined` varchar(50) NOT NULL,
  `preferences` text,
  `completion_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `TestResults_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `TestResults`
--

LOCK TABLES `TestResults` WRITE;
/*!40000 ALTER TABLE `TestResults` DISABLE KEYS */;
INSERT INTO `TestResults` VALUES (9,7,45,'Whale','{}','2025-04-24 18:55:15'),(11,14,16,'Dolphin','{}','2025-04-26 14:45:51'),(12,15,37,'Whale','{}','2025-04-26 14:45:51'),(13,16,17,'Dolphin','{}','2025-04-26 14:45:51'),(14,17,34,'Whale','{}','2025-04-26 14:45:51'),(15,18,32,'Whale','{}','2025-04-26 14:45:51'),(16,19,9,'Turtle','{}','2025-04-26 14:45:51'),(17,20,6,'Turtle','{}','2025-04-26 14:45:51'),(18,21,27,'Shark','{}','2025-04-26 14:45:51'),(19,22,31,'Whale','{}','2025-04-26 14:45:51'),(20,23,44,'Octopus','{}','2025-04-26 14:45:51'),(21,24,20,'Shark','{}','2025-04-26 14:45:51'),(22,25,36,'Whale','{}','2025-04-26 14:45:51'),(23,26,5,'Turtle','{}','2025-04-26 14:45:51'),(24,27,45,'Octopus','{}','2025-04-26 14:45:51'),(25,28,27,'Shark','{}','2025-04-26 14:45:51'),(26,29,35,'Whale','{}','2025-04-26 14:45:51'),(27,30,7,'Turtle','{}','2025-04-26 14:45:51'),(28,31,25,'Shark','{}','2025-04-26 14:45:51'),(29,32,30,'Whale','{}','2025-04-26 14:45:51'),(30,33,28,'Shark','{}','2025-04-28 05:40:56');
/*!40000 ALTER TABLE `TestResults` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Users`
--

DROP TABLE IF EXISTS `Users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(100) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `date_of_birth` date NOT NULL,
  `photo_id` int DEFAULT '1',
  `user_type` enum('member','admin') DEFAULT 'member',
  `creation_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Users`
--

LOCK TABLES `Users` WRITE;
/*!40000 ALTER TABLE `Users` DISABLE KEYS */;
INSERT INTO `Users` VALUES (7,'admin','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','admin@crazypool.com','Admin','Admin','2000-01-01',5,'admin','2025-04-24 05:39:14'),(14,'crystal.clark390','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','crystal.clark@example.com','Crystal','Clark','1989-03-24',5,'member','2025-04-26 14:45:51'),(15,'gertrude.surfer340','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','gertrude.surfer@example.com','Gertrude','Surfer','1984-01-11',7,'member','2025-04-26 14:45:51'),(16,'prudence.gillwater593','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','prudence.gillwater@example.com','Prudence','Gillwater','2002-12-16',7,'member','2025-04-26 14:45:51'),(17,'eunice.walker444','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','eunice.walker@example.com','Eunice','Walker','1984-08-15',6,'member','2025-04-26 14:45:51'),(18,'pearl.williams104','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','pearl.williams@example.com','Pearl','Williams','1966-11-16',1,'member','2025-04-26 14:45:51'),(19,'keith.nageur717','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','keith.nageur@example.com','Keith','Nageur','2007-01-01',1,'member','2025-04-26 14:45:51'),(20,'clarence.dufour664','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','clarence.dufour@example.com','Clarence','Dufour','1991-01-03',3,'member','2025-04-26 14:45:51'),(21,'jack.walker894','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','jack.walker@example.com','Jack','Walker','2005-08-04',5,'member','2025-04-26 14:45:51'),(22,'fleur.sailor590','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','fleur.sailor@example.com','Fleur','Sailor','1999-04-03',3,'member','2025-04-26 14:45:51'),(23,'keith.poisson895','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','keith.poisson@example.com','Keith','Poisson','1971-09-03',2,'member','2025-04-26 14:45:51'),(24,'ray.sullivan131','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','ray.sullivan@example.com','Ray','Sullivan','1990-12-17',1,'member','2025-04-26 14:45:51'),(25,'crystal.butler433','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','crystal.butler@example.com','Crystal','Butler','2005-02-19',6,'member','2025-04-26 14:45:51'),(26,'howard.foster220','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','howard.foster@example.com','Howard','Foster','2005-11-09',7,'member','2025-04-26 14:45:51'),(27,'keith.brown570','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','keith.brown@example.com','Keith','Brown','1978-11-13',4,'member','2025-04-26 14:45:51'),(28,'roland.poisson159','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','roland.poisson@example.com','Roland','Poisson','1975-09-06',7,'member','2025-04-26 14:45:51'),(29,'bertha.droplet936','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','bertha.droplet@example.com','Bertha','Geule','1984-01-17',6,'member','2025-04-26 14:45:51'),(30,'reed.thompson376','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','reed.thompson@example.com','Reed','Thompson','1997-05-03',3,'member','2025-04-26 14:45:51'),(31,'eugene.pataugeoire541','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','eugene.pataugeoire@example.com','Eugene','Pataugeoire','2007-08-26',7,'member','2025-04-26 14:45:51'),(32,'sterling.splash489','$2b$10$2JV9RtmxjKjxGVsdl9x53O08hVpeOjPcLJWpQqQxhuo08m7r8Qw7u','sterling.splash@example.com','Sterling','Splash','1985-05-04',5,'member','2025-04-26 14:45:51'),(33,'marc_alexis_com','$2b$10$k8yeoHvPEG.iUjtlg9Mbg.l.DGYQhdMYTz6lLZtUdiFV9veQw3bK.','compte@marc-alexis.com','Marc-Alexis','Manso-Peters','2003-08-12',4,'member','2025-04-28 05:38:40');
/*!40000 ALTER TABLE `Users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-04-28  5:47:30
