INSERT INTO user (id, username, email, password, follower_count) 
VALUES (1337, 'klamar', 'kendrick.lamar@email.com', 'hashedpwd123', 1500000),
(2123, 'travisscott', 'travisscott@email.com', 'hashedpwd456', 2000000),
(3123, 'future', 'future@email.com', 'hashedpwd789', 2500000),
(4412, 'metroboomin', 'metroboomin@email.com', 'hashedpwd012', 3000000);

INSERT INTO artist (user_id, artist_bio, verified_status)
VALUES (1337, 'Kendrick Lamar is an American rapper, songwriter, and producer', 1),
(2123, 'Travis Scott is an American rapper, singer, and record producer', 1),
(3123, 'Future is an American rapper, singer, and songwriter', 1),
(4412, 'Metro Boomin is an American record producer, DJ, and songwriter', 1);

INSERT INTO album (id, title, release_date, genre)
VALUES (1, 'DAMN.', '2017-04-14', 'Hip-Hop'),
(2, "Astroworld", '2018-08-03', 'Hip-Hop'),
(3, 'DS2', '2015-07-17', 'Hip-Hop'),
(4, 'Savage Mode II', '2020-10-02', 'Hip-Hop'),
(5, 'Blue Pill', '2016-10-06', 'Hip-Hop');

INSERT INTO song (id, album_id, title, duration, bpm)
VALUES (1, 1, 'HUMBLE.', 177, 150),
(2, 1, 'DNA.', 185, 155),
(3, 2, 'SICKO MODE', 312, 78),
(4, 2, 'STARGAZING', 230, 120),
(5, 3, 'Where Ya At', 200, 130),
(6, 3, 'F*ck Up Some Commas', 190, 135),
(7, 4, 'Savage Mode', 220, 140),
(8, 4, 'Crown', 195, 135),
(9, 5, 'Blue Pill', 210, 130);

INSERT INTO song_artist (song_id, artist_id)
VALUES (1, 1337),
(2, 1337),
(3, 2123),
(4, 2123),
(5, 3123),
(6, 3123),
(7, 4412),
(8, 4412),
(9, 2123),
(9, 4412);

INSERT INTO album_artist (album_id, artist_id)
VALUES (1, 1337),
(2, 2123),
(3, 3123),
(4, 4412),
(5, 2123),
(5, 4412);