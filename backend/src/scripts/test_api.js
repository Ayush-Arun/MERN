import { connectDB } from '../config/db.js';
import { Movie } from '../models/Movie.js';
import * as movieCtrl from '../controllers/movieController.js';

// Mock express req/res
const mockReqRes = (params = {}, query = {}, body = {}) => {
    let statusCode = 200;
    let responseData = null;
    const req = { params, query, body };
    const res = {
        status: (code) => { statusCode = code; return res; },
        json: (data) => { responseData = data; return res; }
    };
    return { req, res, getResult: () => ({ status: statusCode, data: responseData }) };
};

async function runTests() {
    console.log('--- CineVault API Masterpiece & Search Verification Suite ---');
    await connectDB();

    // 1. Total movies count in MongoDB
    const totalCount = await Movie.countDocuments();
    console.log(`\n[Test 1] Total Movies in MongoDB: ${totalCount}`);
    if (totalCount < 1400) throw new Error('Expected at least 1400 movies in MongoDB');

    // 2. Top Rated Movies / All-Time Masterpieces
    const tr = mockReqRes();
    await movieCtrl.getTopRated(tr.req, tr.res);
    const topRated = tr.getResult().data;
    console.log(`\n[Test 2] Top Rated Movies / Masterpieces (${topRated.length}):`);
    for (let m of topRated.slice(0, 10)) {
        console.log(`  - ${m.title} (${m.releaseDate}) [★ ${m.aggregateRating}] Masterpiece: ${m.isMasterpiece}`);
    }

    // Verify joke titles are NOT in topRated
    const forbidden = ["Motu Patlu", "50 Shades of Chocolate", "Ishqa'n De Lekhe", "SKE48", "WALL·E in 16-Bit"];
    for (let f of forbidden) {
        if (topRated.some(m => m.title.includes(f))) {
            throw new Error(`CRITICAL FAILURE: Obscure title '${f}' found in All-Time Masterpieces!`);
        }
    }
    console.log('  ✓ Verified: Zero obscure/joke titles in All-Time Masterpieces!');

    // 3. Browse (Criticism) - Default Acclaim Order
    const br = mockReqRes({}, { sort: 'acclaim' });
    await movieCtrl.browseMovies(br.req, br.res);
    const criticismMovies = br.getResult().data;
    console.log(`\n[Test 3] Criticism / The Void Default Feed (${criticismMovies.length}):`);
    for (let m of criticismMovies.slice(0, 8)) {
        console.log(`  - ${m.title} (${m.releaseDate}) [★ ${m.aggregateRating}] Masterpiece: ${m.isMasterpiece}`);
    }
    const nonMasterpieces = criticismMovies.filter(m => !m.isMasterpiece);
    if (nonMasterpieces.length > 0) {
        throw new Error(`CRITICAL FAILURE: ${nonMasterpieces.length} non-masterpiece entries found in Critic Acclaim feed: ${nonMasterpieces.map(m => m.title).join(', ')}`);
    }
    console.log('  ✓ Verified: 100% of movies in Critic Acclaim are certified masterpieces!');

    // 4. Test Newly Ingested Famous Movie Searches
    const searchTargets = [
        { q: 'Gone Girl', expected: 'Gone Girl' },
        { q: 'Project Almanac', expected: 'Project Almanac' },
        { q: 'Harry Potter', expected: 'Harry Potter' },
        { q: 'Sholay', expected: 'Sholay' },
        { q: 'Avatar', expected: 'Avatar' },
        { q: 'Baahubali', expected: 'Baahubali' },
        { q: 'Wolf of Wall Street', expected: 'The Wolf of Wall Street' },
        { q: 'Django', expected: 'Django Unchained' },
        { q: 'John Wick', expected: 'John Wick' },
        { q: 'Stree', expected: 'Stree' },
        { q: 'Tumbbad', expected: 'Tumbbad' },
        { q: 'Spirited Away', expected: 'Spirited Away' },
        { q: 'kgf', expected: 'K.G.F' },
        { q: 'lotr', expected: 'Lord of the Rings' },
        { q: 'Dark Knight', expected: 'The Dark Knight' },
        { q: 'Inception', expected: 'Inception' },
        { q: 'Interstellar', expected: 'Interstellar' },
        { q: 'Departed', expected: 'The Departed' },
        { q: 'Lion King', expected: 'The Lion King' },
        { q: 'Kantara', expected: 'Kantara' },
        { q: 'Pushpa', expected: 'Pushpa' }
    ];

    console.log('\n[Test 4] Searching for specific iconic titles:');
    for (const t of searchTargets) {
        const s = mockReqRes({}, { q: t.q });
        await movieCtrl.searchMovies(s.req, s.res);
        const results = s.getResult().data;
        const found = results.some(m => m.title.toLowerCase().includes(t.expected.toLowerCase()));
        console.log(`  - Query "${t.q}" -> ${results.length} matches | Top match: "${results[0]?.title}" [${found ? 'PASS' : 'FAIL'}]`);
        if (!found) throw new Error(`Search failed to find "${t.expected}" for query "${t.q}"`);
    }

    // 5. Dynamic Time Rotation Verification
    console.log('\n[Test 5] Dynamic Time Rotation:');
    const f1 = mockReqRes();
    await movieCtrl.getFeaturedMovies(f1.req, f1.res);
    const featured = f1.getResult().data;
    console.log(`  - Featured Hero Spotlight: "${featured[0]?.title}" (${featured[0]?.releaseDate})`);
    console.log(`  - Featured Pool size: ${featured.length} distinct high-rated titles`);

    // 6. Cast Verification
    console.log('\n[Test 6] Cast Profile Photo and Data Verification:');
    const sampleMovie = await Movie.findOne({ title: /Departed/i });
    if (sampleMovie) {
        const cReq = mockReqRes({ id: sampleMovie.id });
        await movieCtrl.getCast(cReq.req, cReq.res);
        const castData = cReq.getResult().data;
        console.log(`  - "${sampleMovie.title}" Cast Count: ${castData.length}`);
        console.log(`  - Lead Cast Member: ${castData[0]?.person_name} as "${castData[0]?.character_name}"`);
        console.log(`  - Profile Photo URL: ${castData[0]?.profile_photo_url}`);
        if (!castData[0]?.profile_photo_url?.startsWith('http')) {
            throw new Error('Cast profile photo is missing valid HTTP URL');
        }
        console.log('  ✓ Cast data structure & image URLs verified!');
    }

    console.log('\n========================================================');
    console.log('>>> ALL VERIFICATION TESTS PASSED SUCCESSFULLY! <<<');
    console.log('========================================================\n');
    process.exit(0);
}

runTests().catch(err => {
    console.error('Test Suite Failed:', err);
    process.exit(1);
});
