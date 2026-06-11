----------------------- USER -----------------------------------
INSERT INTO user (id, username, email, password, follower_count) VALUES
(1101, 'alan_merf', 'alan@gmail.com', 'kas42313r3', 0),
(1102, 'maxmann', 'maxmann@gmail.com', '98u31hkjjd', 0),
(1103, 'likatik', 'likatik@gmail.com', 'jd442jb66a', 0);

----------------------- LISTENER ---------------------------------
INSERT INTO listener (user_id, region, premium_status) VALUES
(1101, 'Europe', b'1'),
(1102, 'North America', b'0'),
(1103, 'Europe', b'1');

----------------------- ALBUM ------------------------------------
INSERT INTO album (id, title, release_date, genre) VALUES
(1401, 'Night Drive', '2024-05-10', 'Pop'),
(1402, 'Focus Vol.1', '2023-11-02', 'Lo-Fi');

----------------------- SONG -------------------------------------
INSERT INTO song (id, album_id, title, duration, bpm) VALUES
(1301, 1401, 'Blue Light', 110, 110),
(1302, 1401, 'City Drive', 220, 120),
(1303, 1402, 'Low Moution', 200, 95);

----------------------- PLAYLIST ----------------------------------
INSERT INTO playlist (id, user_id, name, description, is_public) VALUES
(1201, 1101, 'Party 2025', 'Party songs from 2025', b'1'),
(1202, 1102, 'Gym Mix', 'Energetic songs for training', b'0'),
(1203, 1103, 'Pomodoro', 'Background music for studying', b'1');

---------------------- PLAYLIST-SONG -----------------------------
INSERT INTO playlist_song (playlist_id, song_id) VALUES
(1201, 1301),
(1201, 1302),
(1202, 1302),
(1202, 1303),
(1203, 1301);
