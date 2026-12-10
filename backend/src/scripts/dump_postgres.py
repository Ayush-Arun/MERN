import psycopg2
import json
import datetime
from decimal import Decimal

def json_serial(obj):
    if isinstance(obj, (datetime.date, datetime.datetime)):
        return obj.isoformat()
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError(f"Type {type(obj)} not serializable")

conn = psycopg2.connect(
    dbname='cinevault',
    user='postgres',
    password='Ninja#@3.14',
    host='localhost',
    port=5432
)
cur = conn.cursor()

# 1. Fetch Users
print("Fetching users...")
cur.execute("SELECT id, username, email, password_hash, role FROM users")
users = []
for row in cur.fetchall():
    users.append({
        'id': row[0],
        'username': row[1],
        'email': row[2],
        'password': row[3],
        'role': row[4]
    })
print(f"Loaded {len(users)} users.")

# 2. Fetch Theatres
print("Fetching theatres...")
cur.execute("SELECT id, name, city, state, supported_formats FROM theatres")
theatres = []
theatre_lookup = {}
for row in cur.fetchall():
    t_obj = {
        'id': row[0],
        'name': row[1],
        'city': row[2],
        'state': row[3] or '',
        'supportedFormats': row[4] or '2D, 3D'
    }
    theatres.append(t_obj)
    theatre_lookup[row[0]] = t_obj
print(f"Loaded {len(theatres)} theatres.")

# 3. Fetch Genres map
print("Fetching genres...")
cur.execute("""
    SELECT mg.movie_id, g.id as genre_id, g.name as genre_name 
    FROM movie_genres mg 
    JOIN genres g ON mg.genre_id = g.id
""")
movie_genres = {}
for mid, gid, gname in cur.fetchall():
    if mid not in movie_genres:
        movie_genres[mid] = []
    movie_genres[mid].append({'id': gid, 'name': gname})

# 4. Fetch Cast map
print("Fetching cast...")
cur.execute("""
    SELECT mc.movie_id, p.id as person_id, p.name as person_name, 
           p.profile_photo_url, mc.character_name, mc.character_type, mc.screen_time_minutes
    FROM movie_cast mc 
    JOIN people p ON mc.person_id = p.id 
    ORDER BY mc.movie_id, mc.id
""")
movie_cast = {}
for mid, pid, pname, photo, cname, ctype, stime in cur.fetchall():
    if mid not in movie_cast:
        movie_cast[mid] = []
    # Clean profile photo url
    p_photo = photo or ''
    if p_photo and not p_photo.startswith('http'):
        p_photo = f"https://image.tmdb.org/t/p/w500{p_photo}"
        
    movie_cast[mid].append({
        'id': pid,
        'person_id': pid,
        'person_name': pname,
        'name': pname,
        'character_name': cname or 'Supporting Cast',
        'character_type': ctype or 'Supporting',
        'profile_photo_url': p_photo,
        'screen_time_minutes': stime or 0
    })
print(f"Loaded cast for {len(movie_cast)} movies.")

# 5. Fetch OTT map
print("Fetching OTT platforms...")
cur.execute("""
    SELECT mo.movie_id, o.id as platform_id, o.name as platform_name, o.logo_url
    FROM movie_ott mo 
    JOIN ott_platforms o ON mo.platform_id = o.id
""")
movie_ott = {}
for mid, pid, pname, logo in cur.fetchall():
    if mid not in movie_ott:
        movie_ott[mid] = []
    logo_src = logo or ''
    if logo_src and not logo_src.startswith('http'):
        logo_src = f"https://image.tmdb.org/t/p/w500{logo_src}"
    movie_ott[mid].append({
        'id': pid,
        'name': pname,
        'logoUrl': logo_src,
        'logo_url': logo_src,
        'streamingUrl': '',
        'available_from': ''
    })

# 6. Fetch Reviews
print("Fetching reviews...")
cur.execute("""
    SELECT r.id, r.movie_id, r.user_id, r.rating, r.review_title, 
           r.review_body, r.sentiment, r.created_at, u.username
    FROM reviews r 
    LEFT JOIN users u ON r.user_id = u.id
""")
reviews = []
for row in cur.fetchall():
    reviews.append({
        'id': row[0],
        'movieId': row[1],
        'userId': row[2],
        'rating': row[3],
        'reviewTitle': row[4] or '',
        'reviewBody': row[5] or '',
        'sentiment': row[6] or 'POSITIVE',
        'createdAt': row[7].isoformat() if row[7] else '',
        'username': row[8] or 'VERIFIED_AUDIENCE'
    })
print(f"Loaded {len(reviews)} reviews.")

# 7. Fetch Movies
print("Fetching movies...")
cur.execute("""
    SELECT id, tmdb_id, title, original_language, release_date, synopsis, 
           poster_url, trailer_url, age_certificate, status, runtime_minutes, 
           format, production_house, budget, box_office, aggregate_rating, is_masterpiece
    FROM movies
    ORDER BY id
""")
movies = []
movie_lookup = {}
for row in cur.fetchall():
    mid = row[0]
    poster = row[6] or ''
    if poster and not poster.startswith('http'):
        poster = f"https://image.tmdb.org/t/p/w500{poster}"
        
    m_obj = {
        'id': mid,
        'tmdbId': row[1],
        'title': row[2],
        'originalLanguage': row[3] or 'en',
        'releaseDate': row[4].isoformat() if row[4] else '',
        'synopsis': row[5] or '',
        'posterUrl': poster,
        'trailerUrl': row[7] or '',
        'ageCertificate': row[8] or 'UA',
        'status': row[9] or 'Released',
        'runtimeMinutes': row[10],
        'format': row[11] or '2D',
        'productionHouse': row[12] or '',
        'budget': row[13] or 0,
        'boxOffice': row[14] or 0,
        'aggregateRating': float(row[15]) if row[15] is not None else 0.0,
        'isMasterpiece': bool(row[16]) if row[16] is not None else False,
        'genres': movie_genres.get(mid, []),
        'cast': movie_cast.get(mid, []),
        'ottPlatforms': movie_ott.get(mid, [])
    }
    movies.append(m_obj)
    movie_lookup[mid] = m_obj
print(f"Loaded {len(movies)} movies.")

# 8. Fetch Showtimes
print("Fetching showtimes...")
cur.execute("""
    SELECT id, movie_id, theatre_id, show_date, show_time, 
           screen_number, format, language_version, total_seats, available_seats
    FROM showtimes
""")
showtimes = []
for row in cur.fetchall():
    mid = row[1]
    tid = row[2]
    m_info = movie_lookup.get(mid, {})
    t_info = theatre_lookup.get(tid, {})
    showtimes.append({
        'id': row[0],
        'movieId': mid,
        'theatreId': tid,
        'showDate': row[3].isoformat() if row[3] else '',
        'showTime': str(row[4]) if row[4] else '',
        'screenNumber': str(row[5]) if row[5] else '1',
        'format': row[6] or '2D',
        'languageVersion': row[7] or 'English',
        'totalSeats': row[8] or 150,
        'availableSeats': row[9] or 150,
        'theatreName': t_info.get('name', ''),
        'movieTitle': m_info.get('title', ''),
        'posterUrl': m_info.get('posterUrl', ''),
        'city': t_info.get('city', '')
    })
print(f"Loaded {len(showtimes)} showtimes.")

export_data = {
    'users': users,
    'theatres': theatres,
    'showtimes': showtimes,
    'reviews': reviews,
    'movies': movies
}

output_path = r"e:\TechBuild\MERN\MovieRev\backend\src\scripts\postgres_dump.json"
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(export_data, f, default=json_serial, indent=2)

print(f"Exported all data successfully to {output_path}")
