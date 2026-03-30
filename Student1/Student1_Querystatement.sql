SELECT 
    u.username,
    l.region,
    u.join_date AS most_recent_signup,
    (SELECT p.name FROM playlist p WHERE p.user_id = u.id ORDER BY p.id DESC LIMIT 1) AS newest_playlist,
    COUNT(p_count.id) AS total_user_playlists
FROM user u
JOIN listener l ON u.id = l.user_id
JOIN playlist p_count ON u.id = p_count.user_id
WHERE l.region = 'North America'
GROUP BY u.id, u.username, l.region, u.join_date
ORDER BY u.join_date DESC
LIMIT 1;