----------------- PLAYLIST ------------------------------------
INSERT INTO playlist (id, name, description, is_public, creator)
VALUES
(204, 'Wanna Cry', 'If you have a bad mood', 1, 103);

---------------- PLAYLIST-SONG --------------------------------
INSERT INTO playlist_song (playlist_id, song_id)
VALUES
(204, 1),
(204, 3);
