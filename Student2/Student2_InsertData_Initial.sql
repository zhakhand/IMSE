----------------------- USER  -----------------------------------
INSERT INTO user (id, username, email, password, join_date) VALUES
(101, 'alan_merf',  'alan@gmail.com',  'kas42313r3', '2026-04-05'),
(102, 'maxmann',  'maxmann@gmail.com',  '98u31hkjjd', '2026-04-02'),
(103, 'likatik', 'likatik@gmail.com', 'jd442jb66a', '2026-04-10');

----------------------- LISTENER ---------------------------------
INSERT INTO listener (user_id, region, premium_status) VALUES
(101, 'Europe',         1),
(102, 'North America',  0),
(103, 'Europe',         1);

----------------------- PLAYLIST ----------------------------------
INSERT INTO playlist (id, name, description, is_public, creator) VALUES
(201, 'Party 2025', 'Party songs from 2025', 1, 101),
(202, 'Gym Mix',   'Energetic songs for training',   0, 102),
(203, 'Pomodoro',    'Background music for studying',  1, 103);

---------------------- PLAYLIST-SONG -----------------------------
INSERT INTO playlist_song (playlist_id, song_id) VALUES
(201, 1),
(201, 2),
(202, 2),
(202, 3),
(203, 1);
