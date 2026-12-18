// =========================================================
// SCRIPT.JS — runs in the browser
//   1. Footer year
//   2. Mobile menu
//   3. Load projects from the Node server (/api/projects)
//   4. Load GitHub repos from the Node server (/api/github)
//   5. Fade-in sections + highlight the current nav link
// =========================================================

// Where to get data from. The Node server (server.js) provides these.
const PROJECTS_URL = "/api/projects";
const GITHUB_URL = "/api/github";

// 1. Put the current year in the footer automatically
document.getElementById("year").textContent = new Date().getFullYear();

// 2. Mobile menu: open/close when the hamburger is clicked
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", function () {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

// Close the menu after tapping a link (on phones)
navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", false);
    });
});

// Safety helper: turns characters like < and > into plain text,
// so data from a file or API can never break the page's HTML.
function escapeHTML(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// 3. Ask the server for the projects and build one card per project
async function loadProjects() {
    const grid = document.getElementById("project-grid");

    try {
        const response = await fetch(PROJECTS_URL);
        if (!response.ok) throw new Error("Status " + response.status);
        const projects = await response.json();

        grid.innerHTML = projects.map(function (project) {
            const tags = project.tags.map((tag) => `<li>${escapeHTML(tag)}</li>`).join("");
            const link = project.link
                ? `<div class="project-links"><a href="${escapeHTML(project.link)}" target="_blank">${escapeHTML(project.linkText || "View")} →</a></div>`
                : "";

            return `
                <article class="project-card">
                    <div class="project-icon">${escapeHTML(project.icon)}</div>
                    <h3>${escapeHTML(project.title)}</h3>
                    <p>${escapeHTML(project.description)}</p>
                    <ul class="tags">${tags}</ul>
                    ${link}
                </article>`;
        }).join("");
    } catch (error) {
        console.error("Could not load projects:", error);
        grid.innerHTML = `<p class="loading">Projects couldn't load. Is the Node server running? (npm start)</p>`;
    }
}

// 4. Ask the server for GitHub repos. If there are none, the section stays hidden.
async function loadGitHubRepos() {
    try {
        const response = await fetch(GITHUB_URL);
        if (!response.ok) return;
        const repos = await response.json();
        if (repos.length === 0) return;

        document.getElementById("repo-list").innerHTML = repos.map(function (repo) {
            return `
                <li>
                    <a href="${escapeHTML(repo.url)}" target="_blank">${escapeHTML(repo.name)}</a>
                    <span class="repo-lang">${escapeHTML(repo.language || "")}</span>
                    <p>${escapeHTML(repo.description || "")}</p>
                </li>`;
        }).join("");

        document.getElementById("github-section").hidden = false;
    } catch (error) {
        // No server or no internet: just leave the section hidden
    }
}

loadProjects();
loadGitHubRepos();

// 5. Fade sections in as you scroll down to them
const sections = document.querySelectorAll(".section");

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");

            // Highlight the matching nav link
            navLinks.querySelectorAll("a").forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
            });
        }
    });
}, { threshold: 0.2 });

sections.forEach(function (section) {
    section.classList.add("reveal");
    observer.observe(section);
});
