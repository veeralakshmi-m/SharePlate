CREATE DATABASE IF NOT EXISTS shareplate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shareplate;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('donor','ngo','volunteer','admin') NOT NULL DEFAULT 'ngo',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS donations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  donor_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  category ENUM('Veg','Non-Veg') NOT NULL,
  servings INT NOT NULL,
  pickup_address VARCHAR(255) NOT NULL,
  photo_url VARCHAR(1000),
  expiry_at DATETIME NOT NULL,
  status ENUM('available','claimed','completed','expired') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_donation_donor FOREIGN KEY (donor_id) REFERENCES users(id),
  INDEX idx_donation_status_expiry(status,expiry_at)
);

CREATE TABLE IF NOT EXISTS claims (
  id INT AUTO_INCREMENT PRIMARY KEY,
  donation_id INT NOT NULL UNIQUE,
  claimer_id INT NOT NULL,
  status ENUM('requested','picked_up','delivered','cancelled') NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_claim_donation FOREIGN KEY (donation_id) REFERENCES donations(id),
  CONSTRAINT fk_claim_user FOREIGN KEY (claimer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message VARCHAR(500) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_notification_user(user_id,is_read)
);

-- Create the first admin using the registration endpoint, then promote the account:
-- UPDATE users SET role='admin' WHERE email='admin@example.com';
