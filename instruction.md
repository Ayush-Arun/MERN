# CineVault Environment Variables Guide

## Backend (.env)
File location: `backend/.env`

```ini
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cinevault
JWT_ACCESS_SECRET=Zl9a7Qp2w3XkGk6jQ8F0Fh5QbFzU9o4t3a6vZqP1WmE=
JWT_REFRESH_SECRET=Yp4rT2n9e8LqV6sJ3uXc5B7kM0hD1fWzR8tN4aC9sEo=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
TMDB_API_KEY=3b5b8da61073fa7055ba05490f27cc60
TMDB_BASE_URL=https://api.themoviedb.org/3
TMDB_IMAGE_BASE=https://image.tmdb.org/t/p/w500
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=1ms24cs052@msrit.edu
SMTP_PASS=iiae oiyi kbsw xdiz
```

## Frontend (.env)
File location: `frontend/.env`

```ini
VITE_API_URL=http://localhost:5000/api
```
