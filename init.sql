CREATE DATABASE IF NOT EXISTS spotify;

USE spotify;

CREATE TABLE IF NOT EXISTS user(
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  follower_count INT DEFAULT 0,
  join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS listener(
  user_id INT PRIMARY KEY,
  region VARCHAR(255) NOT NULL,
  premium_status BIT DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS artist(
  user_id INT PRIMARY KEY,
  artist_bio VARCHAR(255),
  verified_status BIT DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS follow(
  follower_id INT NOT NULL,
  followed_id INT NOT NULL,
  PRIMARY KEY(follower_id, followed_id),
  FOREIGN KEY(follower_id) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY(followed_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS genre(
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS album(
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  release_date DATE NOT NULL,
  genre_id INT NOT NULL,
  FOREIGN KEY(genre_id) REFERENCES genre(id)
);

CREATE TABLE IF NOT EXISTS song(
  id INT AUTO_INCREMENT PRIMARY KEY,
  album_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  duration INT NOT NULL,
  bpm INT NOT NULL,
  FOREIGN KEY(album_id) REFERENCES album(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS song_artist(
  song_id INT NOT NULL,
  artist_id INT NOT NULL,
  PRIMARY KEY(song_id, artist_id),
  FOREIGN KEY(song_id) REFERENCES song(id) ON DELETE CASCADE,
  FOREIGN KEY(artist_id) REFERENCES artist(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS album_artist(
  album_id INT NOT NULL,
  artist_id INT NOT NULL,
  PRIMARY KEY(album_id, artist_id),
  FOREIGN KEY(album_id) REFERENCES album(id) ON DELETE CASCADE,
  FOREIGN KEY(artist_id) REFERENCES artist(user_id) ON DELETE CASCADE
);

-- CREATE TABLE IF NOT EXISTS album_song(
--   album_id INT NOT NULL,
--   song_id INT NOT NULL,
--   PRIMARY KEY(album_id, song_id),
--   FOREIGN KEY(album_id) REFERENCES album(id) ON DELETE CASCADE,
--   FOREIGN KEY(song_id) REFERENCES song(id) ON DELETE CASCADE
-- );

CREATE TABLE IF NOT EXISTS playlist(
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description VARCHAR(255),
  is_public BIT DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS playlist_song(
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  PRIMARY KEY(playlist_id, song_id),
  FOREIGN KEY(playlist_id) REFERENCES playlist(id) ON DELETE CASCADE,
  FOREIGN KEY(song_id) REFERENCES song(id) ON DELETE CASCADE
);

-- CREATE TABLE IF NOT EXISTS subscription_type(
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   name VARCHAR(255) NOT NULL,
--   price DECIMAL(10, 2) NOT NULL
-- );

CREATE TABLE IF NOT EXISTS subscription(
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  billing_fee DECIMAL(10, 2) NOT NULL,
  billing_date DATE NOT NULL,
  listener_id INT UNIQUE NOT NULL,
  payment_status BIT DEFAULT 0,
  FOREIGN KEY(listener_id) REFERENCES listener(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS billing_info(
  id INT AUTO_INCREMENT PRIMARY KEY,
  subscription_id INT UNIQUE NOT NULL,
  last_four_digits VARCHAR(4) NOT NULL,
  last_billing_date DATE NOT NULL,
  next_billing_date DATE NOT NULL,
  FOREIGN KEY(subscription_id) REFERENCES subscription(id) ON DELETE CASCADE
);