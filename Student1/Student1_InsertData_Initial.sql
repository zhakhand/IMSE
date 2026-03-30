INSERT INTO user (username, email, password) VALUES
('alice_na', 'alice@test.com', 'pass1'),
('bob_eu', 'bob@test.com', 'pass2'),
('charlie_na', 'charlie@test.com', 'pass3');

INSERT INTO listener (user_id, region, premium_status) VALUES
(1, 'North America', 1),
(2, 'Europe', 0),
(3, 'North America', 0);

INSERT INTO playlist (user_id, name, description) VALUES
(1, 'Workout', 'Gym'),
(1, 'Chill', 'Relaxing'),
(2, 'Party', 'Weekend'),
(3, 'Focus', 'Study');