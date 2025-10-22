-- database/activity-tracking.sql
-- -----------------------------------------------------------------------------
-- Centralised activity log for CrazyPool
-- -----------------------------------------------------------------------------
-- 1. TABLE ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Activities (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  activity_type ENUM('registration','login','quiz','assignment','admin') NOT NULL,
  description   VARCHAR(255) NOT NULL,
  pool_id       INT DEFAULT NULL,
  occurred_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id)  ON DELETE CASCADE,
  FOREIGN KEY (pool_id) REFERENCES Pools(id)  ON DELETE SET NULL
);

-- Indices for performance
CREATE INDEX idx_activities_user_id     ON Activities(user_id);
CREATE INDEX idx_activities_pool_id     ON Activities(pool_id);
CREATE INDEX idx_activities_occurred_at ON Activities(occurred_at);

-- 2. TRIGGERS ------------------------------------------------------------------
DELIMITER $$

/* 2.1  User registration ------------------------------------------------------*/
DROP TRIGGER IF EXISTS trg_users_after_insert$$
CREATE TRIGGER trg_users_after_insert
AFTER INSERT ON Users
FOR EACH ROW
BEGIN
  INSERT INTO Activities (user_id, activity_type, description)
  VALUES (NEW.id, 'registration', 'Registered as new member');
END$$

/* 2.2  User login -------------------------------------------------------------*/
--  Assumes column `last_login_at` is UPDATED on successful login.
DROP TRIGGER IF EXISTS trg_users_after_login_update$$
CREATE TRIGGER trg_users_after_login_update
AFTER UPDATE ON Users
FOR EACH ROW
BEGIN
  IF NEW.last_login_at IS NOT NULL
     AND (OLD.last_login_at IS NULL OR NEW.last_login_at <> OLD.last_login_at) THEN
       INSERT INTO Activities (user_id, activity_type, description)
       VALUES (NEW.id, 'login', CONCAT('Logged in at ', NEW.last_login_at));
  END IF;
END$$

/* 2.3  Quiz completion (TestResults) -----------------------------------------*/
DROP TRIGGER IF EXISTS trg_testresults_after_insert$$
CREATE TRIGGER trg_testresults_after_insert
AFTER INSERT ON TestResults
FOR EACH ROW
BEGIN
  INSERT INTO Activities (user_id, activity_type, description)
  VALUES (NEW.user_id,
          'quiz',
          CONCAT('Completed quiz: score ', NEW.score, ' (level ', NEW.level_determined, ')'));
END$$

/* 2.4  Pool assignment (MemberCards) -----------------------------------------*/
DROP TRIGGER IF EXISTS trg_membercards_after_insert$$
CREATE TRIGGER trg_membercards_after_insert
AFTER INSERT ON MemberCards
FOR EACH ROW
BEGIN
  DECLARE v_pool_name  VARCHAR(100);
  DECLARE v_locker_num VARCHAR(10);

  -- Fetch pool name and locker number
  SELECT name INTO v_pool_name FROM Pools   WHERE id = NEW.pool_id;
  SELECT locker_number INTO v_locker_num FROM Lockers WHERE id = NEW.locker_id;

  INSERT INTO Activities (user_id, activity_type, description, pool_id)
  VALUES (NEW.user_id,
          'assignment',
          CONCAT('Assigned to ', v_pool_name, ' – locker #', v_locker_num),
          NEW.pool_id);
END$$

/* 2.5  Example admin action (capacity change) ---------------------------------*/
--  Requires the application to SET @current_user_id before the change or
--  replace CURRENT_USER_ID() with appropriate user reference.
DROP TRIGGER IF EXISTS trg_pools_after_update_capacity$$
CREATE TRIGGER trg_pools_after_update_capacity
AFTER UPDATE ON Pools
FOR EACH ROW
BEGIN
  IF NEW.capacity <> OLD.capacity THEN
     INSERT INTO Activities (user_id, activity_type, description, pool_id)
     VALUES (@current_user_id,
             'admin',
             CONCAT('Changed pool capacity from ', OLD.capacity, ' to ', NEW.capacity),
             NEW.id);
  END IF;
END$$

DELIMITER ;

-- -----------------------------------------------------------------------------
-- SAMPLE QUERY -----------------------------------------------------------------
-- SELECT a.id,
--        a.activity_type,
--        a.description,
--        a.occurred_at,
--        u.first_name,
--        u.last_name,
--        p.name AS pool_name
-- FROM   Activities a
-- JOIN   Users u ON a.user_id = u.id
-- LEFT JOIN Pools p ON a.pool_id = p.id
-- ORDER BY a.occurred_at DESC
-- LIMIT 20;
-- -----------------------------------------------------------------------------
