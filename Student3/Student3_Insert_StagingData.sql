-- 1. STAGING TABLES
CREATE TABLE IF NOT EXISTS staging_albums(
    title varchar(50),
    genre varchar(50)
);

INSERT INTO staging_albums (title, genre) 
VALUES ('WE DON''T TRUST YOU', 'Hip-Hop');

CREATE TABLE IF NOT EXISTS staging_album_artists(
    album_title varchar(50),
    artist_name varchar(50)
);

CREATE TABLE IF NOT EXISTS staging_songs(
    title varchar(50),
    duration int,
    bpm int,
    album_title varchar(50)
);

INSERT INTO staging_songs (title, duration, bpm, album_title) 
VALUES 
('Like That', 267, 162, 'WE DON''T TRUST YOU'),
('Cinderella', 169, 130, 'WE DON''T TRUST YOU');

CREATE TABLE IF NOT EXISTS staging_song_artists(
    song_title varchar(50),
    artist_name varchar(50),
    album_title varchar(50)
);

INSERT INTO staging_song_artists (song_title, artist_name, album_title) 
VALUES 
('Like That', 'Future', 'WE DON''T TRUST YOU'),
('Like That', 'Metro Boomin', 'WE DON''T TRUST YOU'),
('Like That', 'Kendrick Lamar', 'WE DON''T TRUST YOU'),
('Cinderella', 'Future', 'WE DON''T TRUST YOU'),
('Cinderella', 'Metro Boomin', 'WE DON''T TRUST YOU'),
('Cinderella', 'Travis Scott', 'WE DON''T TRUST YOU');

INSERT INTO staging_album_artists (album_title, artist_name) 
VALUES 
('WE DON''T TRUST YOU', 'Future'),
('WE DON''T TRUST YOU', 'Metro Boomin'),
('WE DON''T TRUST YOU', 'Kendrick Lamar'),
('WE DON''T TRUST YOU', 'Travis Scott');

-- 2. MERGE PROCEDURE

DELIMITER //

CREATE OR REPLACE PROCEDURE student3_Merge_UseCase()
BEGIN
    START TRANSACTION; 

    INSERT INTO album (title, genre)
    SELECT DISTINCT title, genre 
    FROM staging_albums
    ON DUPLICATE KEY UPDATE 
        genre = VALUES(genre); 

    INSERT IGNORE INTO album_artist (album_id, artist_id)
    SELECT a.id, ar.user_id
    FROM staging_album_artists sa
    JOIN album a ON sa.album_title = a.title
    JOIN artist ar ON ar.artist_bio LIKE CONCAT(sa.artist_name, '%');

    INSERT INTO song (title, duration, bpm, album_id)
    SELECT s.title, s.duration, s.bpm, a.id
    FROM staging_songs s
    JOIN album a ON s.album_title = a.title
    ON DUPLICATE KEY UPDATE 
        duration = VALUES(duration), 
        bpm = VALUES(bpm);

    INSERT IGNORE INTO song_artist (song_id, artist_id)
    SELECT s.id, ar.user_id
    FROM staging_song_artists sa
    JOIN album a ON sa.album_title = a.title
    JOIN song s ON sa.song_title = s.title AND s.album_id = a.id
    JOIN artist ar ON ar.artist_bio LIKE CONCAT(sa.artist_name, '%');

    COMMIT;

    TRUNCATE TABLE staging_albums;
    TRUNCATE TABLE staging_album_artists;
    TRUNCATE TABLE staging_songs;
    TRUNCATE TABLE staging_song_artists;

END //


DELIMITER ;

-- 3. CALL THE PROCEDURE
CALL student3_Merge_UseCase();