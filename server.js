// =========================================================
// SERVER.JS — the Node.js + Express backend for the portfolio
//
// What it does:
//   1. Serves the website files in the /public folder
//   2. GET /api/projects -> sends the project list from data/projects.json
//   3. GET /api/github   -> sends your latest public GitHub repos
//
// Run it:  npm install   (first time only)
//          npm start     then open http://localhost:3000
// =========================================================

const express = require("express");
const path = require("path");
const projects = require("./data/projects.json");

const app = express();
const PORT = process.env.PORT || 3000;

// Your GitHub username (taken from the link on your resume)
const GITHUB_USERNAME = "acusi1";

// 1. Serve everything in /public (index.html, style.css, script.js, resume.pdf).
//    (On Vercel, the /public folder is served automatically instead.)
app.use(express.static(path.join(__dirname, "public")));

// 2. Project list API. To add a project, edit data/projects.json, not this file.
app.get("/api/projects", (req, res) => {
    res.json(projects);
});

// 3. GitHub API: the server asks GitHub for your repos and sends back a short list.
app.get("/api/github", async (req, res) => {
    if (!GITHUB_USERNAME) {
        return res.json([]); // no username yet, so the page just hides this section
    }

    try {
        const url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`;
        const response = await fetch(url, { headers: { "User-Agent": "portfolio-site" } });

        if (!response.ok) {
            throw new Error("GitHub responded with status " + response.status);
        }

        const repos = await response.json();

        // Only send the fields the page needs
        const simplified = repos
            .filter((repo) => !repo.fork)
            .map((repo) => ({
                name: repo.name,
                description: repo.description,
                language: repo.language,
                url: repo.html_url
            }));

        res.json(simplified);
    } catch (error) {
        console.error("GitHub request failed:", error.message);
        res.status(502).json({ error: "Could not load GitHub repos" });
    }
});

// Start the server (Vercel also understands this line)
app.listen(PORT, () => {
    console.log(`Portfolio running at http://localhost:${PORT}`);
});
