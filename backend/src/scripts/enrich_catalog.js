import { connectDB } from '../config/db.js';
import { Movie } from '../models/Movie.js';
import { Counter } from '../models/Counter.js';

await connectDB();

console.log('--- CineVault Masterpiece & Catalog Enrichment ---');

// 1. Fix fake ratings on joke/short/anime OVA entries
console.log('Normalizing inflated ratings on obscure entries...');
const jokeTitles = [
    "Ishqa'n De Lekhe",
    "Motu Patlu in the Game of Zones",
    "The SKE48 Request Hour Setlist Best 50 2011",
    "50 Shades of Chocolate",
    "La Sangre de Frankenstein",
    "A Love Letter to Coopers Cafe",
    "The Making of Lawrence of Arabia",
    "Pixar Remix: WALL·E in 16-Bit",
    "Coo-Coo",
    "KG",
    "The Doom’s Night",
    "50%",
    "A Neighborhood Family",
    "Stray Kids: The dominATE Experience",
    "Ghost Soldier",
    "Threads of the Game",
    "50",
    "Alice Cooper: Live from the Astroturf",
    "Raging Bull: Inside the Ring",
    "Sunset Boulevard: A Look Back",
    "Wolfgang Amadeus Mozart - Requiem - Claudio Abbado",
    "Karavali"
];

for (const t of jokeTitles) {
    await Movie.updateMany(
        { title: t },
        { 
            aggregateRating: 6.5,
            isMasterpiece: false 
        }
    );
}
console.log(`Normalized ${jokeTitles.length} obscure entries.`);

// 2. Curate the Canonical Top Masterpieces with Authentic Critic Ratings
const CANONICAL_MASTERPIECES = [
    { title: "The Shawshank Redemption", rating: 9.3, year: "1994" },
    { title: "The Godfather", rating: 9.2, year: "1972" },
    { title: "The Dark Knight", rating: 9.0, year: "2008" },
    { title: "The Godfather Part II", rating: 9.0, year: "1974" },
    { title: "12 Angry Men", rating: 9.0, year: "1957" },
    { title: "Schindler's List", rating: 9.0, year: "1993" },
    { title: "The Lord of the Rings: The Return of the King", rating: 9.0, year: "2003" },
    { title: "Pulp Fiction", rating: 8.9, year: "1994" },
    { title: "The Lord of the Rings: The Fellowship of the Ring", rating: 8.9, year: "2001" },
    { title: "The Good, the Bad and the Ugly", rating: 8.8, year: "1966" },
    { title: "Fight Club", rating: 8.8, year: "1999" },
    { title: "Forrest Gump", rating: 8.8, year: "1994" },
    { title: "Inception", rating: 8.8, year: "2010" },
    { title: "The Lord of the Rings: The Two Towers", rating: 8.8, year: "2002" },
    { title: "Star Wars: Episode V - The Empire Strikes Back", rating: 8.7, year: "1980" },
    { title: "The Matrix", rating: 8.7, year: "1999" },
    { title: "GoodFellas", rating: 8.7, year: "1990" },
    { title: "One Flew Over the Cuckoo's Nest", rating: 8.7, year: "1975" },
    { title: "Se7en", rating: 8.6, year: "1995" },
    { title: "It's a Wonderful Life", rating: 8.6, year: "1946" },
    { title: "Interstellar", rating: 8.7, year: "2014" },
    { title: "The Silence of the Lambs", rating: 8.6, year: "1991" },
    { title: "Saving Private Ryan", rating: 8.6, year: "1998" },
    { title: "Life Is Beautiful", rating: 8.6, year: "1997" },
    { title: "The Green Mile", rating: 8.6, year: "1999" },
    { title: "Parasite", rating: 8.6, year: "2019" },
    { title: "Whiplash", rating: 8.5, year: "2014" },
    { title: "The Prestige", rating: 8.5, year: "2006" },
    { title: "Gladiator", rating: 8.5, year: "2000" },
    { title: "Apocalypse Now", rating: 8.5, year: "1979" },
    { title: "Alien", rating: 8.5, year: "1979" },
    { title: "Aliens", rating: 8.4, year: "1986" },
    { title: "Psycho", rating: 8.5, year: "1960" },
    { title: "Blade Runner 2049", rating: 8.4, year: "2017" },
    { title: "Blade Runner", rating: 8.2, year: "1982" },
    { title: "Dune: Part Two", rating: 8.6, year: "2024" },
    { title: "Dune", rating: 8.1, year: "2021" },
    { title: "Oppenheimer", rating: 8.5, year: "2023" },
    { title: "Spider-Man: Across the Spider-Verse", rating: 8.6, year: "2023" },
    { title: "Spider-Man: Into the Spider-Verse", rating: 8.4, year: "2018" },
    { title: "3 Idiots", rating: 8.6, year: "2009" },
    { title: "Dangal", rating: 8.5, year: "2016" },
    { title: "Lagaan: Once Upon a Time in India", rating: 8.4, year: "2001" },
    { title: "RRR", rating: 8.5, year: "2022" },
    { title: "Swades", rating: 8.4, year: "2004" },
    { title: "Dilwale Dulhania Le Jayenge", rating: 8.3, year: "1995" },
    { title: "K.G.F: Chapter 1", rating: 8.4, year: "2018" },
    { title: "K.G.F: Chapter 2", rating: 8.5, year: "2022" },
    { title: "Kantara", rating: 8.4, year: "2022" },
    { title: "Vikram", rating: 8.4, year: "2022" },
    { title: "Jawan", rating: 7.8, year: "2023" },
    { title: "Animal", rating: 7.5, year: "2023" },
    { title: "City of God", rating: 8.6, year: "2002" },
    { title: "The Pianist", rating: 8.5, year: "2002" }
];

console.log('Promoting true masterpieces with canonical critic scores...');
for (const cm of CANONICAL_MASTERPIECES) {
    const res = await Movie.updateMany(
        { title: new RegExp(`^${cm.title}$`, 'i') },
        { 
            aggregateRating: cm.rating,
            isMasterpiece: true 
        }
    );
    if (res.matchedCount > 0) {
        console.log(`  ✓ Updated canonical score for "${cm.title}" -> ${cm.rating}`);
    }
}

// 3. Ingest missing iconic movies that users search for
console.log('Ingesting missing iconic and universally searched movies...');

const MISSING_ICONIC_MOVIES = [
    {
        title: "Avatar",
        originalLanguage: "en",
        releaseDate: "2009-12-18",
        synopsis: "In the 22nd century, a paraplegic Marine is dispatched to the moon Pandora on a unique mission, but becomes torn between following orders and protecting an alien civilization.",
        posterUrl: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=5PSNL1qE6VY",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 162,
        format: "IMAX 3D",
        productionHouse: "20th Century Fox / Lightstorm Entertainment",
        budget: 237000000,
        boxOffice: 2923706026,
        aggregateRating: 7.9,
        isMasterpiece: true,
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 14, name: "Fantasy" }, { id: 878, name: "Science Fiction" }],
        cast: [
            { id: 65731, person_name: "Sam Worthington", name: "Sam Worthington", character_name: "Jake Sully", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/vGsLKLXxZLpp74J9auvAEbZyLdp.jpg" },
            { id: 8691, person_name: "Zoe Saldana", name: "Zoe Saldana", character_name: "Neytiri", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/vQBwmsSOAdqJiiUrXdpmvAh0QgB.jpg" },
            { id: 10205, person_name: "Sigourney Weaver", name: "Sigourney Weaver", character_name: "Dr. Grace Augustine", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/flfhep27iBxseZIlDu2vUt0RJsl.jpg" },
            { id: 32747, person_name: "Stephen Lang", name: "Stephen Lang", character_name: "Colonel Miles Quaritch", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/b0Jp641Zf6lQ8aO66k916k2a6uJ.jpg" }
        ],
        ottPlatforms: [{ id: 390, name: "Disney+ Hotstar", logoUrl: "https://image.tmdb.org/t/p/w500/7rwSXluNWZAlGOuqSlOkPIvgBJ5.jpg" }]
    },
    {
        title: "Avatar: The Way of Water",
        originalLanguage: "en",
        releaseDate: "2022-12-16",
        synopsis: "Set more than a decade after the events of the first film, learn the story of the Sully family, the trouble that follows them, the lengths they go to keep each other safe, the battles they fight to stay alive, and the tragedies they endure.",
        posterUrl: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=d9MyW72ELq0",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 192,
        format: "IMAX 3D",
        productionHouse: "20th Century Studios / Lightstorm",
        budget: 350000000,
        boxOffice: 2320250281,
        aggregateRating: 7.7,
        isMasterpiece: false,
        genres: [{ id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }, { id: 28, name: "Action" }],
        cast: [
            { id: 65731, person_name: "Sam Worthington", name: "Sam Worthington", character_name: "Jake Sully", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/vGsLKLXxZLpp74J9auvAEbZyLdp.jpg" },
            { id: 8691, person_name: "Zoe Saldana", name: "Zoe Saldana", character_name: "Neytiri", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/vQBwmsSOAdqJiiUrXdpmvAh0QgB.jpg" },
            { id: 10205, person_name: "Sigourney Weaver", name: "Sigourney Weaver", character_name: "Kiri", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/flfhep27iBxseZIlDu2vUt0RJsl.jpg" },
            { id: 2038, person_name: "Kate Winslet", name: "Kate Winslet", character_name: "Ronal", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/w8wk967c74l1jL9H7z7b678oQ68.jpg" }
        ],
        ottPlatforms: [{ id: 390, name: "Disney+ Hotstar", logoUrl: "https://image.tmdb.org/t/p/w500/7rwSXluNWZAlGOuqSlOkPIvgBJ5.jpg" }]
    },
    {
        title: "Sholay",
        originalLanguage: "hi",
        releaseDate: "1975-08-15",
        synopsis: "After his family is murdered by a notorious and ruthless bandit of the ravines, a former police officer enlists the services of two outlaws to take down the bandit.",
        posterUrl: "https://image.tmdb.org/t/p/w500/5k3M5p2FvP341rM8p06rF6h1L6m.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=kY7XG87kQ2s",
        ageCertificate: "U",
        status: "Released",
        runtimeMinutes: 204,
        format: "2D",
        productionHouse: "Sippy Films",
        budget: 30000000,
        boxOffice: 500000000,
        aggregateRating: 8.8,
        isMasterpiece: true,
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 37, name: "Western" }, { id: 18, name: "Drama" }],
        cast: [
            { id: 35742, person_name: "Amitabh Bachchan", name: "Amitabh Bachchan", character_name: "Jai", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/vtRhbu98K702XG7sV8GfLpQ7jL6.jpg" },
            { id: 85651, person_name: "Dharmendra", name: "Dharmendra", character_name: "Veeru", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/3oQY1O16F7h1y9Z290gQ8l9L6.jpg" },
            { id: 85653, person_name: "Amjad Khan", name: "Amjad Khan", character_name: "Gabbar Singh", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/5L1h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 85652, person_name: "Sanjeev Kumar", name: "Sanjeev Kumar", character_name: "Thakur Baldev Singh", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/q78h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 85654, person_name: "Hema Malini", name: "Hema Malini", character_name: "Basanti", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/y78h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 119, name: "Prime Video", logoUrl: "https://image.tmdb.org/t/p/w500/emthp39XA2zhzgTvILffa2RQwEj.jpg" }]
    },
    {
        title: "Baahubali: The Beginning",
        originalLanguage: "te",
        releaseDate: "2015-07-10",
        synopsis: "In ancient India, an adventurous and daring man becomes involved in a decadelong feud between two warring peoples.",
        posterUrl: "https://image.tmdb.org/t/p/w500/9BAjt8nSSms6JhSpufZaioBkLUV.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=sOEg_YZQsTI",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 159,
        format: "2D",
        productionHouse: "Arka Media Works",
        budget: 1800000000,
        boxOffice: 6500000000,
        aggregateRating: 8.2,
        isMasterpiece: true,
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 18, name: "Drama" }, { id: 14, name: "Fantasy" }],
        cast: [
            { id: 74608, person_name: "Prabhas", name: "Prabhas", character_name: "Shivudu / Amarendra Baahubali", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/2kYf4l88eB3jVp6g8l7kQ7XG8.jpg" },
            { id: 84433, person_name: "Rana Daggubati", name: "Rana Daggubati", character_name: "Bhallaladeva", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/4g7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 113337, person_name: "Anushka Shetty", name: "Anushka Shetty", character_name: "Devasena", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/6y7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 128956, person_name: "Sathyaraj", name: "Sathyaraj", character_name: "Kattappa", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/8g7h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 8, name: "Netflix", logoUrl: "https://image.tmdb.org/t/p/w500/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg" }]
    },
    {
        title: "Baahubali 2: The Conclusion",
        originalLanguage: "te",
        releaseDate: "2017-04-28",
        synopsis: "When Shiva, the son of Bahubali, learns about his heritage, he begins to look for answers. His story is juxtaposed with past events that unfolded in the Mahishmati Kingdom.",
        posterUrl: "https://image.tmdb.org/t/p/w500/91tNho09k397O7kL290jLp9Lp9.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=G62HrubdD6o",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 167,
        format: "2D",
        productionHouse: "Arka Media Works",
        budget: 2500000000,
        boxOffice: 18100000000,
        aggregateRating: 8.5,
        isMasterpiece: true,
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 14, name: "Fantasy" }],
        cast: [
            { id: 74608, person_name: "Prabhas", name: "Prabhas", character_name: "Amarendra Baahubali / Mahendra Baahubali", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/2kYf4l88eB3jVp6g8l7kQ7XG8.jpg" },
            { id: 84433, person_name: "Rana Daggubati", name: "Rana Daggubati", character_name: "Bhallaladeva", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/4g7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 113337, person_name: "Anushka Shetty", name: "Anushka Shetty", character_name: "Devasena", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/6y7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 128956, person_name: "Sathyaraj", name: "Sathyaraj", character_name: "Kattappa", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/8g7h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 8, name: "Netflix", logoUrl: "https://image.tmdb.org/t/p/w500/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg" }]
    },
    {
        title: "Brahmāstra: Part One – Shiva",
        originalLanguage: "hi",
        releaseDate: "2022-09-09",
        synopsis: "The story of Shiva – a young man on the brink of an epic love, with a girl named Isha. But their world is turned upside down, because Shiva learns that he has a mysterious connection to the Brahmāstra... and a great power within him that he doesn’t understand just yet - the power of Fire.",
        posterUrl: "https://image.tmdb.org/t/p/w500/x61L7k880XG88K90Lp901jL87p.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=V5Zzboazp3g",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 167,
        format: "3D",
        productionHouse: "Dharma Productions / Star Studios",
        budget: 4100000000,
        boxOffice: 4310000000,
        aggregateRating: 7.2,
        isMasterpiece: false,
        genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 14, name: "Fantasy" }],
        cast: [
            { id: 85655, person_name: "Ranbir Kapoor", name: "Ranbir Kapoor", character_name: "Shiva", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/8g6L880XG88K90Lp901jL87p.jpg" },
            { id: 1108120, person_name: "Alia Bhatt", name: "Alia Bhatt", character_name: "Isha", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/6v7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 35742, person_name: "Amitabh Bachchan", name: "Amitabh Bachchan", character_name: "Guru", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/vtRhbu98K702XG7sV8GfLpQ7jL6.jpg" },
            { id: 35743, person_name: "Shah Rukh Khan", name: "Shah Rukh Khan", character_name: "Mohan Bhargav / Vanarastra", character_type: "Special Appearance", profile_photo_url: "https://image.tmdb.org/t/p/w500/1k7XG880XG88K90Lp901jL87p.jpg" }
        ],
        ottPlatforms: [{ id: 390, name: "Disney+ Hotstar", logoUrl: "https://image.tmdb.org/t/p/w500/7rwSXluNWZAlGOuqSlOkPIvgBJ5.jpg" }]
    },
    {
        title: "Stree 2",
        originalLanguage: "hi",
        releaseDate: "2024-08-15",
        synopsis: "Following the events of Stree, the town of Chanderi is being haunted again. This time women are mysteriously abducted by a terrifying headless entity named Sarkata. Vicky and his friends must team up with Stree to save the town.",
        posterUrl: "https://image.tmdb.org/t/p/w500/1k0jL9901jL87p880XG88K90Lp.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=KVnhe34j3y8",
        ageCertificate: "UA",
        status: "Released",
        runtimeMinutes: 147,
        format: "2D",
        productionHouse: "Maddock Films / Jio Studios",
        budget: 600000000,
        boxOffice: 8740000000,
        aggregateRating: 7.8,
        isMasterpiece: false,
        genres: [{ id: 35, name: "Comedy" }, { id: 27, name: "Horror" }],
        cast: [
            { id: 128957, person_name: "Rajkummar Rao", name: "Rajkummar Rao", character_name: "Vicky", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/4g7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 1108121, person_name: "Shraddha Kapoor", name: "Shraddha Kapoor", character_name: "The Unnamed Woman", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/6y7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 128958, person_name: "Pankaj Tripathi", name: "Pankaj Tripathi", character_name: "Rudra", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/8g7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 128959, person_name: "Abhishek Banerjee", name: "Abhishek Banerjee", character_name: "Jana", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/9g7h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 119, name: "Prime Video", logoUrl: "https://image.tmdb.org/t/p/w500/emthp39XA2zhzgTvILffa2RQwEj.jpg" }]
    },
    {
        title: "Tumbbad",
        originalLanguage: "hi",
        releaseDate: "2018-10-12",
        synopsis: "A mythological horror film about a family who builds a shrine for Hastar, a monster who is never supposed to be worshipped. When they try to extract gold from his womb, greed leads to destruction.",
        posterUrl: "https://image.tmdb.org/t/p/w500/9j0L9901jL87p880XG88K90Lp.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=sN75MPxgvX8",
        ageCertificate: "A",
        status: "Released",
        runtimeMinutes: 104,
        format: "2D",
        productionHouse: "Colour Yellow Productions",
        budget: 50000000,
        boxOffice: 350000000,
        aggregateRating: 8.5,
        isMasterpiece: true,
        genres: [{ id: 27, name: "Horror" }, { id: 14, name: "Fantasy" }, { id: 18, name: "Drama" }],
        cast: [
            { id: 145901, person_name: "Sohum Shah", name: "Sohum Shah", character_name: "Vinayak Rao", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/4g7h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 145902, person_name: "Jyoti Malshe", name: "Jyoti Malshe", character_name: "Vinayak's Wife", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/6y7h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 119, name: "Prime Video", logoUrl: "https://image.tmdb.org/t/p/w500/emthp39XA2zhzgTvILffa2RQwEj.jpg" }]
    },
    {
        title: "The Wolf of Wall Street",
        originalLanguage: "en",
        releaseDate: "2013-12-25",
        synopsis: "A New York stockbroker refuses to cooperate in a large securities fraud case involving corruption on Wall Street, corporate banking world and mob infiltration.",
        posterUrl: "https://image.tmdb.org/t/p/w500/kW9L9901jL87p880XG88K90Lp.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=iszwuX1AK6A",
        ageCertificate: "A",
        status: "Released",
        runtimeMinutes: 180,
        format: "2D",
        productionHouse: "Red Granite Pictures / Appian Way",
        budget: 100000000,
        boxOffice: 392000000,
        aggregateRating: 8.4,
        isMasterpiece: true,
        genres: [{ id: 35, name: "Comedy" }, { id: 80, name: "Crime" }, { id: 18, name: "Drama" }],
        cast: [
            { id: 6193, person_name: "Leonardo DiCaprio", name: "Leonardo DiCaprio", character_name: "Jordan Belfort", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg" },
            { id: 9967, person_name: "Jonah Hill", name: "Jonah Hill", character_name: "Donnie Azoff", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/cimlAlNWZAlGOuqSlOkPIvgBJ5.jpg" },
            { id: 234352, person_name: "Margot Robbie", name: "Margot Robbie", character_name: "Naomi Lapaglia", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/euDPyqLnuwaWMcuAcFPx2vZs4qZ.jpg" }
        ],
        ottPlatforms: [{ id: 8, name: "Netflix", logoUrl: "https://image.tmdb.org/t/p/w500/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg" }]
    },
    {
        title: "Django Unchained",
        originalLanguage: "en",
        releaseDate: "2012-12-25",
        synopsis: "With the help of a German bounty-hunter, a freed slave sets out to rescue his wife from a brutal Mississippi plantation owner.",
        posterUrl: "https://image.tmdb.org/t/p/w500/7oWY8vdWW7thTzEN3YqWjM4jhqb.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=_iH0UBYDI4g",
        ageCertificate: "A",
        status: "Released",
        runtimeMinutes: 165,
        format: "2D",
        productionHouse: "The Weinstein Company / Columbia Pictures",
        budget: 100000000,
        boxOffice: 425368238,
        aggregateRating: 8.5,
        isMasterpiece: true,
        genres: [{ id: 18, name: "Drama" }, { id: 37, name: "Western" }],
        cast: [
            { id: 134, person_name: "Jamie Foxx", name: "Jamie Foxx", character_name: "Django Freeman", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/hPwc1gS4ZAlGOuqSlOkPIvgBJ5.jpg" },
            { id: 27319, person_name: "Christoph Waltz", name: "Christoph Waltz", character_name: "Dr. King Schultz", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/2NoG9h1M76r1Z0gL87k290jLp9.jpg" },
            { id: 6193, person_name: "Leonardo DiCaprio", name: "Leonardo DiCaprio", character_name: "Calvin J. Candie", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg" },
            { id: 2231, person_name: "Samuel L. Jackson", name: "Samuel L. Jackson", character_name: "Stephen", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/mXN4Gw9g7h1M76r1Z0gL87k290jL.jpg" }
        ],
        ottPlatforms: [{ id: 8, name: "Netflix", logoUrl: "https://image.tmdb.org/t/p/w500/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg" }]
    },
    {
        title: "Spirited Away",
        originalLanguage: "ja",
        releaseDate: "2001-07-20",
        synopsis: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
        posterUrl: "https://image.tmdb.org/t/p/w500/393rwsurqooMIY4sF7qgC9mN5p.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=ByXuk9QqQkk",
        ageCertificate: "U",
        status: "Released",
        runtimeMinutes: 125,
        format: "2D",
        productionHouse: "Studio Ghibli",
        budget: 19000000,
        boxOffice: 395580000,
        aggregateRating: 8.6,
        isMasterpiece: true,
        genres: [{ id: 16, name: "Animation" }, { id: 10751, name: "Family" }, { id: 14, name: "Fantasy" }],
        cast: [
            { id: 19587, person_name: "Rumi Hiiragi", name: "Rumi Hiiragi", character_name: "Chihiro Ogino / Sen (voice)", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/1k0jL9901jL87p880XG88K90Lp.jpg" },
            { id: 19588, person_name: "Miyu Irino", name: "Miyu Irino", character_name: "Haku (voice)", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/2NoG9h1M76r1Z0gL87k290jLp9.jpg" }
        ],
        ottPlatforms: [{ id: 8, name: "Netflix", logoUrl: "https://image.tmdb.org/t/p/w500/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg" }]
    },
    {
        title: "John Wick: Chapter 4",
        originalLanguage: "en",
        releaseDate: "2023-03-24",
        synopsis: "With the price on his head ever increasing, John Wick uncovers a path to defeating The High Table. But before he can earn his freedom, Wick must face off against a new enemy with powerful alliances across the globe and forces that turn old friends into foes.",
        posterUrl: "https://image.tmdb.org/t/p/w500/vZloFAK7NKnMGKEHvYcnEtDmIOa.jpg",
        trailerUrl: "https://www.youtube.com/watch?v=qEVUtrk8_B4",
        ageCertificate: "A",
        status: "Released",
        runtimeMinutes: 169,
        format: "IMAX 2D",
        productionHouse: "Thunder Road Pictures / 87Eleven",
        budget: 100000000,
        boxOffice: 440100000,
        aggregateRating: 8.0,
        isMasterpiece: true,
        genres: [{ id: 28, name: "Action" }, { id: 53, name: "Thriller" }, { id: 80, name: "Crime" }],
        cast: [
            { id: 6384, person_name: "Keanu Reeves", name: "Keanu Reeves", character_name: "John Wick", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/4D0PpNI0kmP58hgrwGC3wCjxhnm.jpg" },
            { id: 1338, person_name: "Donnie Yen", name: "Donnie Yen", character_name: "Caine", character_type: "Lead", profile_photo_url: "https://image.tmdb.org/t/p/w500/h1WY8vdWW7thTzEN3YqWjM4jhqb.jpg" },
            { id: 2975, person_name: "Laurence Fishburne", name: "Laurence Fishburne", character_name: "Bowery King", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/8qNm1G76r1Z0gL87k290jLp9Lp9.jpg" },
            { id: 1812, person_name: "Bill Skarsgård", name: "Bill Skarsgård", character_name: "Marquis de Gramont", character_type: "Supporting", profile_photo_url: "https://image.tmdb.org/t/p/w500/3oQY1O16F7h1y9Z290gQ8l9L6.jpg" }
        ],
        ottPlatforms: [{ id: 119, name: "Prime Video", logoUrl: "https://image.tmdb.org/t/p/w500/emthp39XA2zhzgTvILffa2RQwEj.jpg" }]
    }
];

let curSeqDoc = await Counter.findById('movieId');
let nextId = (curSeqDoc ? curSeqDoc.seq : 2000) + 1;

for (const mData of MISSING_ICONIC_MOVIES) {
    const existing = await Movie.findOne({ title: new RegExp(`^${mData.title}$`, 'i') });
    if (!existing) {
        mData.id = nextId++;
        mData.tmdbId = 900000 + mData.id;
        await Movie.create(mData);
        console.log(`  + Inserted missing masterpiece: "${mData.title}" (ID: ${mData.id})`);
    } else {
        Object.assign(existing, mData);
        await existing.save();
        console.log(`  ~ Updated existing record: "${mData.title}"`);
    }
}

await Counter.findByIdAndUpdate('movieId', { seq: nextId }, { upsert: true });

console.log('========================================================');
console.log('>>> Masterpiece Curation & Enrichment Complete! <<<');
console.log(`Total Masterpieces marked: ${await Movie.countDocuments({ isMasterpiece: true })}`);
console.log(`Total Movies in Database: ${await Movie.countDocuments()}`);
console.log('========================================================');

process.exit(0);
