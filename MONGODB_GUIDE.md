# CineVault MongoDB & Database Inspection Guide 🗄️

This guide explains how MongoDB works in this MERN stack project, how it runs on your system, and how to inspect, query, and manage your data using both the **CLI (`mongosh`)** and **GUI (MongoDB Compass)**.

---

## 1. Overview & Automatic Creation

* **Database Name**: `cinevault`
* **Default Port**: `27017`
* **Local Connection URI**: `mongodb://127.0.0.1:27017/cinevault`
* **Do you need to create the database manually?**  
  **No.** In MongoDB, databases and collections are created **automatically** on the first write/insert. Because we already executed the seeder script, the `cinevault` database and all its collections already exist.

---

## 2. Managing the MongoDB Windows Service

MongoDB runs locally in the background as a native Windows service named **`MongoDB`**. It starts automatically whenever your computer boots.

Run these commands in PowerShell (as Administrator for Start/Stop):

```powershell
# Check if MongoDB is running
Get-Service MongoDB

# Start the service (if ever stopped)
Start-Service MongoDB
# Alternative command: net start MongoDB

# Stop the service
Stop-Service MongoDB
# Alternative command: net stop MongoDB

# Restart the service
Restart-Service MongoDB
```

---

## 3. Checking Data via Terminal (`mongosh`)

The official MongoDB Shell (`mongosh`) is installed on your computer.

### Quick One-Liners (Run directly in PowerShell)

#### A. View All Users
```powershell
mongosh cinevault --eval "db.users.find({}, { id: 1, email: 1, username: 1, displayName: 1, role: 1, isVerified: 1 })"
```

#### B. Check All Collections & Document Counts
```powershell
mongosh cinevault --eval "db.getCollectionNames().forEach(c => print(c + ': ' + db[c].countDocuments()))"
```

#### C. View All Movies in the Vault
```powershell
mongosh cinevault --eval "db.movies.find({}, { id: 1, title: 1, aggregateRating: 1, releaseDate: 1 })"
```

#### D. View Theatres by City
```powershell
mongosh cinevault --eval "db.theatres.find({}, { name: 1, city: 1, supportedFormats: 1 })"
```

#### E. View Recent Reviews
```powershell
mongosh cinevault --eval "db.reviews.find({}, { movieId: 1, rating: 1, reviewTitle: 1, sentiment: 1 })"
```

---

### Interactive Shell Mode

To explore MongoDB interactively:

1. Open PowerShell and start the shell:
   ```bash
   mongosh
   ```
2. Switch to the project database:
   ```javascript
   use cinevault
   ```
3. Show all collections:
   ```javascript
   show collections
   ```
4. Run queries on any collection:
   ```javascript
   // 1. Find all users formatted cleanly
   db.users.find().pretty()

   // 2. Find a user by email
   db.users.findOne({ email: "user@cinevault.io" })

   // 3. Find movies with rating >= 8.5
   db.movies.find({ aggregateRating: { $gte: 8.5 } }, { title: 1, aggregateRating: 1 })

   // 4. Count total showtimes
   db.showtimes.countDocuments()

   // 5. Exit the shell
   exit
   ```

---

## 4. Checking Data via GUI (MongoDB Compass)

If you prefer a visual interface (similar to pgAdmin or phpMyAdmin):

1. **Download / Open MongoDB Compass** (Free from [mongodb.com/products/tools/compass](https://www.mongodb.com/products/tools/compass)).
2. Leave the connection string as default:
   ```
   mongodb://localhost:27017
   ```
3. Click **Connect**.
4. In the left navigation sidebar, click the **`cinevault`** database.
5. You will see all collections:
   - `users` — Registered accounts, roles (`admin` or `user`), verification flags.
   - `movies` — Film records, synopsis, ratings, embedded genres, OTT links, and cast.
   - `reviews` — User logs, scores (1-10), sentiments, and review comments.
   - `watchlists` — Bookmarked movie entries tied to user IDs or guest session UUIDs.
   - `theatres` — Theatres across Bangalore, Mumbai, Delhi, and Hyderabad.
   - `showtimes` — Available dates, screen times, formats, and remaining seats.
   - `notifications` — Alerts pushed to users upon new arrivals.
   - `counters` — Auto-increment sequence tracker for integer IDs.
6. Click into any collection to view, filter, insert, edit, or delete records visually.

---

## 5. Seeding & Resetting Data

If you ever want to reset your database to a fresh state with default users and movies, run the seed script:

```bash
cd backend
npm run seed
```

### Default Accounts Created by Seeder:
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@cinevault.io` | `Admin@123` |
| **User** | `user@cinevault.io` | `User@123` |

---

## 6. Common MongoDB Query Cheatsheet

| Task | MongoDB Command (inside `mongosh`) |
| :--- | :--- |
| **List Databases** | `show dbs` |
| **Switch Database** | `use cinevault` |
| **List Collections** | `show collections` |
| **Count Documents** | `db.users.countDocuments()` |
| **Search by Keyword** | `db.movies.find({ title: { $regex: "Blade", $options: "i" } })` |
| **Update a Document** | `db.users.updateOne({ email: "user@cinevault.io" }, { $set: { role: "admin" } })` |
| **Delete a Document** | `db.users.deleteOne({ email: "baduser@test.com" })` |
| **Clear a Collection** | `db.reviews.deleteMany({})` |
| **Drop Whole Database** | `db.dropDatabase()` *(Caution)* |
