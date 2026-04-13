SELECT 
    s.title AS SongTitle, 
    a.title AS AlbumTitle, 
    a.release_date AS ReleaseDate,
    GROUP_CONCAT(u.username SEPARATOR ', ') AS AllCollaborators
FROM song s
JOIN album a ON s.album_id = a.id
JOIN song_artist sa ON s.id = sa.song_id
JOIN user u ON sa.artist_id = u.id
WHERE s.id IN (
    SELECT sa_sub.song_id 
    FROM song_artist sa_sub
    JOIN user u_sub ON sa_sub.artist_id = u_sub.id
    WHERE u_sub.username = 'metroboomin'
)
GROUP BY s.id, s.title, a.title, a.release_date
HAVING COUNT(sa.artist_id) > 1
ORDER BY a.release_date DESC, a.title ASC, s.title ASC;