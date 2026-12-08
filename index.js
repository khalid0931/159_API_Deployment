require('dotenv').config();

const express = require('express');
const connectDatabase = require('./config/db');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        databaseUrlConfigured: Boolean(
            process.env.POSTGRES_URL ||
            process.env.DATABASE_URL
        ),
        databaseVariablesConfigured: Boolean(
            process.env.DB_USER &&
            process.env.DB_PASS &&
            process.env.DB_NAME &&
            process.env.DB_HOST
        )
    });
});

let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
    try {
        if (!databaseReady) {
            if (!databasePromise) {
                databasePromise = connectDatabase();
            }

            await databasePromise;
            databaseReady = true;
        }

        next();
    } catch (error) {
        console.error('Database initialization failed:', error.message);

        databasePromise = null;

        return res.status(500).json({ error: 'Database initialization failed' });
    }
});

app.use("/api", require("./routes/api"));

if (require.main === module) {
    databasePromise = connectDatabase();
    databasePromise
        .then(() => {
            databaseReady = true;
            app.listen(port, () => {
                console.log(`Server is running on http://localhost:${port}`);
            });
        })
        .catch((error) => {
            console.error('Database initialization failed:', error.message);
            process.exitCode = 1;
        });
}

module.exports = app;