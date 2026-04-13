SELECT 
    s.title AS SongTitle, 
    a.title AS AlbumTitle, 
    COUNT(sa.artist_id) AS ContributorCount,
    GROUP_CONCAT(u.username SEPARATOR ', ') AS Contributors
FROM song s
JOIN album a ON s.album_id = a.id
JOIN song_artist sa ON s.id = sa.song_id
JOIN user u ON sa.artist_id = u.id
GROUP BY s.id, s.title, a.title
HAVING COUNT(sa.artist_id) > 1
ORDER BY a.title ASC, s.title ASC;