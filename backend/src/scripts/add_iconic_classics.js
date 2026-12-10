import { connectDB } from '../config/db.js';
import { Movie } from '../models/Movie.js';
import { Counter } from '../models/Counter.js';

await connectDB();

const extraClassics = [
    {
        title: "The Departed",
        originalTitle: "The Departed",
        synopsis: "An undercover cop and a mole in the police attempt to identify each other while infiltrating an Irish gang in South Boston, orchestrated by crime lord Frank Costello.",
        releaseDate: "2006-10-06",
        runtime: 151,
        aggregateRating: 8.5,
        voteCount: 1450000,
        posterUrl: "https://image.tmdb.org/t/p/w500/nT97ifVT2J1yMQmeq20Qblg61T.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/8hL6e7W6v0s57Q4s9vV0a9E0w0G.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=iojhqm0JTW4",
        genres: [{ id: 80, name: "Crime" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
        isMasterpiece: true,
        cast: [
            { id: 6193, name: "Leonardo DiCaprio", character_name: "Billy Costigan", profile_photo_url: "https://image.tmdb.org/t/p/w185/wo2Configuration.jpg" },
            { id: 1892, name: "Matt Damon", character_name: "Colin Sullivan", profile_photo_url: "https://image.tmdb.org/t/p/w185/elSlNg0Wgn1p97k1Fnh7q3z5T1c.jpg" },
            { id: 514, name: "Jack Nicholson", character_name: "Frank Costello", profile_photo_url: "https://image.tmdb.org/t/p/w185/4vE5f3F46YV6y1w7R9E2c1Z5F9s.jpg" },
            { id: 13240, name: "Mark Wahlberg", character_name: "Staff Sgt. Sean Dignam", profile_photo_url: "https://image.tmdb.org/t/p/w185/bTeUd0L9q0F7U6rV1G9n3aB6d7F.jpg" },
            { id: 934, name: "Martin Sheen", character_name: "Oliver Queenan", profile_photo_url: "https://image.tmdb.org/t/p/w185/m2D9V0x8E7s6c5A4b3F2d1E0g9H.jpg" }
        ]
    },
    {
        title: "The Lion King",
        originalTitle: "The Lion King",
        synopsis: "Lion prince Simba and his father are targeted by his bitter uncle, who wants to ascend the throne himself. Simba must face his past and take his rightful place as king.",
        releaseDate: "1994-06-24",
        runtime: 88,
        aggregateRating: 8.5,
        voteCount: 1100000,
        posterUrl: "https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/wz021Y4Qx8Y4e3f2g1h0i9j8k7L.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=lFzVJEksoDY",
        genres: [{ id: 16, name: "Animation" }, { id: 18, name: "Drama" }, { id: 10751, name: "Family" }],
        isMasterpiece: true,
        cast: [
            { id: 70851, name: "Matthew Broderick", character_name: "Adult Simba (voice)", profile_photo_url: "https://image.tmdb.org/t/p/w185/1X7V3A2B1C0D9E8F7G6H5J4K3L2.jpg" },
            { id: 1511, name: "James Earl Jones", character_name: "Mufasa (voice)", profile_photo_url: "https://image.tmdb.org/t/p/w185/2Y8U4X3Z2A1B0C9D8E7F6G5H4J3.jpg" },
            { id: 1229, name: "Jeremy Irons", character_name: "Scar (voice)", profile_photo_url: "https://image.tmdb.org/t/p/w185/3Z9V5Y4A3B2C1D0E9F8G7H6J5K4.jpg" },
            { id: 77808, name: "Nathan Lane", character_name: "Timon (voice)", profile_photo_url: "https://image.tmdb.org/t/p/w185/4A0W6Z5B4C3D2E1F0G9H8J7K6L5.jpg" }
        ]
    },
    {
        title: "Kantara",
        originalTitle: "Kantara",
        synopsis: "When greed paves the way for betrayal, scheming and murder, a young tribal man reluctantly dons the traditions of his ancestors to seek justice against land grabbers in coastal Karnataka.",
        releaseDate: "2022-09-30",
        runtime: 148,
        aggregateRating: 8.3,
        voteCount: 95000,
        posterUrl: "https://image.tmdb.org/t/p/w500/5kO1LqXk3a9s5U3VwY8k1g7jT6M.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/9i7Y0A8Z2B4C3D2E1F0G9H8J7K6.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=8mrVmf239GU",
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
        isMasterpiece: true,
        cast: [
            { id: 1845112, name: "Rishab Shetty", character_name: "Shiva / Kaadubettu Shiva", profile_photo_url: "https://image.tmdb.org/t/p/w185/r1sH4b5Z6A7B8C9D0E1F2G3H4J5.jpg" },
            { id: 2471923, name: "Sapthami Gowda", character_name: "Leela", profile_photo_url: "https://image.tmdb.org/t/p/w185/s2P8t7H4m3I2G1O0w9D8A7b6c5D.jpg" },
            { id: 124567, name: "Kishore Kumar G.", character_name: "Muralidhar (Forest Officer)", profile_photo_url: "https://image.tmdb.org/t/p/w185/k3I8s7H6o5R4e3K2u1M0a9R8t7H.jpg" },
            { id: 198765, name: "Achyuth Kumar", character_name: "Devendra Suttooru", profile_photo_url: "https://image.tmdb.org/t/p/w185/a4C5h6Y7u8T9h0K1u2M3a4R5t6H.jpg" }
        ]
    },
    {
        title: "John Wick",
        originalTitle: "John Wick",
        synopsis: "An ex-hitman comes out of retirement to track down the gangsters who killed his puppy, a final gift from his recently deceased wife, unleashing an unstoppable wave of vengeance.",
        releaseDate: "2014-10-24",
        runtime: 101,
        aggregateRating: 7.9,
        voteCount: 750000,
        posterUrl: "https://image.tmdb.org/t/p/w500/fZPSd91yGE9fCcCe6OoQr6E3Bev.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/umC04Cozevu8nn3JTDJ1pc7PVTn.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=2AUmvWm5ZDQ",
        genres: [{ id: 28, name: "Action" }, { id: 53, name: "Thriller" }, { id: 80, name: "Crime" }],
        isMasterpiece: false,
        cast: [
            { id: 6384, name: "Keanu Reeves", character_name: "John Wick", profile_photo_url: "https://image.tmdb.org/t/p/w185/4D0PpNI0kmP58hgrwGC3wC5x0Ry.jpg" },
            { id: 10993, name: "Michael Nyqvist", character_name: "Viggo Tarasov", profile_photo_url: "https://image.tmdb.org/t/p/w185/q2U7k9M3s0H7z4c9k2b8G4v6b1N.jpg" },
            { id: 529, name: "Willem Dafoe", character_name: "Marcus", profile_photo_url: "https://image.tmdb.org/t/p/w185/ui8e4sgOP2L3XM2GjhE9o1Ag7HG.jpg" },
            { id: 1370, name: "Ian McShane", character_name: "Winston", profile_photo_url: "https://image.tmdb.org/t/p/w185/aY2F5H4e7m4O2f6H8g1Y4c8v1M5.jpg" }
        ]
    },
    {
        title: "Spider-Man: No Way Home",
        originalTitle: "Spider-Man: No Way Home",
        synopsis: "Peter Parker's secret identity is revealed to the entire world. Desperate for help, he turns to Doctor Strange to make the world forget, accidentally fracturing the multiverse.",
        releaseDate: "2021-12-17",
        runtime: 148,
        aggregateRating: 8.2,
        voteCount: 890000,
        posterUrl: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/iQFcwSGbZXMkeyKrxbPnwnRo5fl.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=JfVOs4VSpmA",
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }],
        isMasterpiece: false,
        cast: [
            { id: 1136406, name: "Tom Holland", character_name: "Peter Parker / Spider-Man", profile_photo_url: "https://image.tmdb.org/t/p/w185/2LH5h4R2wB1i7l1K0o9f4H6g1j2.jpg" },
            { id: 505710, name: "Zendaya", character_name: "Michelle 'MJ' Jones", profile_photo_url: "https://image.tmdb.org/t/p/w185/r3A4p1H6r8h4G2v7k9B1C0e8F3d.jpg" },
            { id: 71580, name: "Benedict Cumberbatch", character_name: "Doctor Strange", profile_photo_url: "https://image.tmdb.org/t/p/w185/f4b8F2m6d7K9h4X1c2B0e8f3G4h.jpg" },
            { id: 37625, name: "Andrew Garfield", character_name: "Peter Parker / Spider-Man", profile_photo_url: "https://image.tmdb.org/t/p/w185/8h4K1u7m3A2b9C0d8E7F6g5H4J3.jpg" },
            { id: 2219, name: "Tobey Maguire", character_name: "Peter Parker / Spider-Man", profile_photo_url: "https://image.tmdb.org/t/p/w185/7G3F2m6e1D0c9B8a7F6e5d4C3b2.jpg" }
        ]
    },
    {
        title: "Avengers: Infinity War",
        originalTitle: "Avengers: Infinity War",
        synopsis: "The Avengers and their allies must be willing to sacrifice all in an attempt to defeat the powerful Thanos before his blitz of devastation and ruin puts an end to the universe.",
        releaseDate: "2018-04-27",
        runtime: 149,
        aggregateRating: 8.4,
        voteCount: 1200000,
        posterUrl: "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGKV3hFpyyt.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/bOGkgRGdhrBYJSLpXaxhXVstNsV.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=6ZfuNTqbHE8",
        genres: [{ id: 12, name: "Adventure" }, { id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }],
        isMasterpiece: true,
        cast: [
            { id: 3223, name: "Robert Downey Jr.", character_name: "Tony Stark / Iron Man", profile_photo_url: "https://image.tmdb.org/t/p/w185/5qHNjhtjMD4YWH3fq0lZMBv8xhB.jpg" },
            { id: 16828, name: "Chris Evans", character_name: "Steve Rogers / Captain America", profile_photo_url: "https://image.tmdb.org/t/p/w185/3bOGNsHlrswhyW79uvIHH1V43JI.jpg" },
            { id: 74568, name: "Chris Hemsworth", character_name: "Thor Odinson", profile_photo_url: "https://image.tmdb.org/t/p/w185/jpurJ9jAcLCYjgagqdafZzyznTy.jpg" },
            { id: 16851, name: "Josh Brolin", character_name: "Thanos", profile_photo_url: "https://image.tmdb.org/t/p/w185/1X7V3A2B1C0D9E8F7G6H5J4K3L2.jpg" }
        ]
    },
    {
        title: "The Dark Knight Rises",
        originalTitle: "The Dark Knight Rises",
        synopsis: "Eight years after the Joker's reign of chaos, Batman, aided by the enigmatic Selina Kyle, is forced from his exile to save Gotham City from the brutal terrorist Bane.",
        releaseDate: "2012-07-20",
        runtime: 165,
        aggregateRating: 8.4,
        voteCount: 1800000,
        posterUrl: "https://image.tmdb.org/t/p/w500/85NqddVYR6ZelqR51I2N96Z2Upc.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/xfAcu74DRuW1U11c1Yx10s2g4e5.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=g8evyE9TuYg",
        genres: [{ id: 28, name: "Action" }, { id: 80, name: "Crime" }, { id: 18, name: "Drama" }, { id: 53, name: "Thriller" }],
        isMasterpiece: true,
        cast: [
            { id: 3894, name: "Christian Bale", character_name: "Bruce Wayne / Batman", profile_photo_url: "https://image.tmdb.org/t/p/w185/3bOGNsHlrswhyW79uvIHH1V43JI.jpg" },
            { id: 2524, name: "Tom Hardy", character_name: "Bane", profile_photo_url: "https://image.tmdb.org/t/p/w185/4D0PpNI0kmP58hgrwGC3wC5x0Ry.jpg" },
            { id: 1813, name: "Anne Hathaway", character_name: "Selina Kyle / Catwoman", profile_photo_url: "https://image.tmdb.org/t/p/w185/q2U7k9M3s0H7z4c9k2b8G4v6b1N.jpg" },
            { id: 3895, name: "Michael Caine", character_name: "Alfred Pennyworth", profile_photo_url: "https://image.tmdb.org/t/p/w185/ui8e4sgOP2L3XM2GjhE9o1Ag7HG.jpg" }
        ]
    },
    {
        title: "Pushpa 2: The Rule",
        originalTitle: "Pushpa 2: The Rule",
        synopsis: "Pushpa Raj continues to consolidate his dominance over the red sandalwood smuggling syndicate, clashing violently with SP Bhanwar Singh Shekhawat in an epic battle of egos.",
        releaseDate: "2024-12-05",
        runtime: 198,
        aggregateRating: 7.6,
        voteCount: 78000,
        posterUrl: "https://image.tmdb.org/t/p/w500/ybpzyi5T6c0Fbtk8gU0fWc0e8s3.jpg",
        backdropUrl: "https://image.tmdb.org/t/p/original/9lE0U0g9Y8j7K6L5M4N3o2P1Q0r.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=1kVK0MZlbI4",
        genres: [{ id: 28, name: "Action" }, { id: 53, name: "Thriller" }, { id: 80, name: "Crime" }],
        isMasterpiece: false,
        cast: [
            { id: 74744, name: "Allu Arjun", character_name: "Pushpa Raj", profile_photo_url: "https://image.tmdb.org/t/p/w185/aL7u8A9r2J1u0n0k1L2m3N4o5P6.jpg" },
            { id: 147573, name: "Fahadh Faasil", character_name: "SP Bhanwar Singh Shekhawat", profile_photo_url: "https://image.tmdb.org/t/p/w185/f4H4d7H1F2a3A4s5I6l7M8n9O0p.jpg" },
            { id: 2154401, name: "Rashmika Mandanna", character_name: "Srivalli", profile_photo_url: "https://image.tmdb.org/t/p/w185/r1A2s3H4m5I6k7A8m9A0n1D2a3B.jpg" }
        ]
    }
];

let counter = await Counter.findById('movieId');
if (!counter) {
    const maxDoc = await Movie.findOne().sort({ id: -1 });
    counter = await Counter.create({ _id: 'movieId', seq: maxDoc?.id || 1500 });
}

for (const c of extraClassics) {
    const existing = await Movie.findOne({ title: new RegExp('^' + c.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') });
    if (existing) {
        await Movie.updateOne({ _id: existing._id }, {
            $set: {
                aggregateRating: c.aggregateRating,
                isMasterpiece: c.isMasterpiece,
                posterUrl: c.posterUrl,
                synopsis: c.synopsis,
                cast: c.cast
            }
        });
        console.log(`Updated existing: "${existing.title}" [★ ${c.aggregateRating}]`);
    } else {
        counter.seq += 1;
        await counter.save();
        await Movie.create({
            id: counter.seq,
            tmdbId: 800000 + counter.seq,
            ...c
        });
        console.log(`Created new classic: "${c.title}" [★ ${c.aggregateRating}]`);
    }
}

console.log('Classics injection completed successfully!');
process.exit(0);
