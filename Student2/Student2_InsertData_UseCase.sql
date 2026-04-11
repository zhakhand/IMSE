----------------- PLAYLIST ------------------------------------
INSERT INTO playlist (id, user_id, name, description, is_public)
VALUES
(1204, 1103, 'Wanna Cry', 'If you have a bad mood', b'1');

---------------- PLAYLIST-SONG --------------------------------
INSERT INTO playlist_song (playlist_id, song_id)
VALUES
(1204, 1301),
(1204, 1303);
