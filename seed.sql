USE spotify;

-- 1. Create Users
INSERT INTO user (username, email, password, follower_count) VALUES 
('music_lover_99', 'listener1@example.com', 'hashedpwd1', 12),
('taylor_swift', 'taylor@example.com', 'hashedpwd2', 5000000),
('indie_rocker_xyz', 'rocker@example.com', 'hashedpwd3', 15000);

-- 2. Create Listeners and Singers (using the user IDs from above)
INSERT INTO listener (user_id, region, premium_status) VALUES 
(1, 'North America', 1),
(3, 'Europe', 0);

INSERT INTO singer (user_id, artist_bio, verified_status) VALUES 
(2, 'Award-winning pop sensation.', 1),
(3, 'Up and coming indie rock artist.', 0);

-- 3. Create Genres
INSERT INTO genre (name) VALUES 
('Pop'), 
('Rock'), 
('Indie');

-- 4. Create Songs (duration in seconds)
INSERT INTO song (title, duration, bpm) VALUES 
('Summer Vibes', 180, 120),
('Midnight Drive', 210, 105),
('Guitar Smash', 195, 140);

-- 5. Link Songs to Artists
INSERT INTO song_artist (song_id, singer_id) VALUES 
(1, 2), -- Taylor Swift sings Summer Vibes
(2, 2), -- Taylor Swift sings Midnight Drive
(3, 3); -- Indie Rocker sings Guitar Smash

-- 6. Create Albums
INSERT INTO album (title, release_date, genre_id) VALUES 
('The Pop Era', '2023-05-15', 1),
('Garage Days', '2024-01-20', 2);

-- 7. Link Albums to Artists and Songs
INSERT INTO album_artist (album_id, singer_id) VALUES 
(1, 2), -- The Pop Era is by Taylor Swift
(2, 3); -- Garage Days is by Indie Rocker

INSERT INTO album_song (album_id, song_id) VALUES 
(1, 1), (1, 2), -- Pop Era contains Summer Vibes and Midnight Drive
(2, 3);         -- Garage Days contains Guitar Smash