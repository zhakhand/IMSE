SELECT
    u.username,
    l.region,
    p.name AS playlist_name,
    p.is_public,
    COUNT(s.id) AS song_count,
    COALESCE(SUM(s.duration), 0) AS total_duration
FROM user u
JOIN listener l
    ON u.id = l.user_id
JOIN playlist p
    ON u.id = p.user_id
LEFT JOIN playlist_song ps
    ON p.id = ps.playlist_id
LEFT JOIN song s
    ON ps.song_id = s.id
WHERE l.region = 'Europe'
GROUP BY
    u.id,
    u.username,
    l.region,
    p.id,
    p.name,
    p.is_public
ORDER BY p.id DESC;
