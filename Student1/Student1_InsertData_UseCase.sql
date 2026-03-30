INSERT INTO user (username, email, password) VALUES
('david_na', 'david@test.com', 'pass4');

INSERT INTO listener (user_id, region, premium_status) VALUES
(4, 'North America', 0);

INSERT INTO playlist (user_id, name, description) VALUES
(4, 'Liked Songs', 'Default Playlist');