"use strict";

/* CampusHire | vanilla frontend
 *
 * Step 1: homepage, job browsing and login/register dialogs.
 * Jobs below are sample data that mirrors the database seed. When the backend
 * is ready, set API_BASE and replace loadJobs() with a fetch to the jobs endpoint.
 */
const API_BASE = ""; // e.g. "http://localhost:8080/api" in the backend phase

const SAMPLE_JOBS = [
    { id: 1, title: "Backend Engineer (Java / Spring Boot)", company: "Nimbus Cloud Technologies", location: "Bengaluru", mode: "Hybrid",
      type: "FULL_TIME", pay: "₹8–12 LPA", skills: ["Java", "Spring Boot", "SQL", "REST APIs"], daysLeft: 20 },
    { id: 2, title: "DevOps Engineering Intern", company: "Nimbus Cloud Technologies", location: "Remote", mode: "Remote",
      type: "INTERNSHIP", pay: "₹25,000–30,000 / month", skills: ["Docker", "Linux", "Git"], daysLeft: 15 },
    { id: 3, title: "Frontend Developer (React)", company: "BlueOrbit Software", location: "Pune", mode: "On-site",
      type: "FULL_TIME", pay: "₹6–9 LPA", skills: ["JavaScript", "React", "HTML/CSS"], daysLeft: 25 },
    { id: 4, title: "Angular Developer Intern", company: "BlueOrbit Software", location: "Pune", mode: "Hybrid",
      type: "INTERNSHIP", pay: "₹15,000–20,000 / month", skills: ["Angular", "TypeScript", "HTML/CSS"], daysLeft: 10 },
    { id: 5, title: "Data Analyst", company: "Finlytics", location: "Mumbai", mode: "On-site",
      type: "FULL_TIME", pay: "₹7–10 LPA", skills: ["SQL", "Excel", "Power BI"], daysLeft: 18 },
    { id: 6, title: "Machine Learning Intern", company: "Finlytics", location: "Remote", mode: "Remote",
      type: "INTERNSHIP", pay: "₹30,000–40,000 / month", skills: ["Python", "Machine Learning"], daysLeft: 3 }
];

const $ = (selector, root = document) => root.querySelector(selector);

/* Build elements with textContent only, so data never becomes markup. */
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

/* ---------- Jobs ---------- */
const searchInput = $("#jobSearch");
const typeSelect = $("#jobType");
const jobList = $("#jobList");
const jobCount = $("#jobCount");
const jobEmpty = $("#jobEmpty");

function loadJobs() {
    return SAMPLE_JOBS; // swap for fetch(`${API_BASE}/jobs`) later
}

function jobRow(job) {
    const row = el("article", job.type === "INTERNSHIP" ? "job internship" : "job");

    const info = el("div");
    info.append(el("h3", "", job.title), el("p", "company", job.company));

    const meta = el("div", "meta");
    meta.append(
        el("span", "type", job.type === "INTERNSHIP" ? "Internship" : "Full-time"),
        el("span", "", `${job.location} (${job.mode})`),
        el("span", "", job.pay)
    );

    const skills = el("ul", "skills");
    job.skills.forEach(name => skills.append(el("li", "", name)));
    info.append(meta, skills);

    const urgent = job.daysLeft <= 7;
    const deadline = el("span", urgent ? "deadline urgent" : "deadline", `Closes in ${job.daysLeft} days`);
    const apply = el("button", "", "Apply");
    apply.type = "button";
    apply.addEventListener("click", () => openAuth("login", `Log in to apply for ${job.title}.`));

    const side = el("div", "job-side");
    side.append(deadline, apply);

    row.append(info, side);
    return row;
}

function renderJobs() {
    const query = searchInput.value.trim().toLowerCase();
    const type = typeSelect.value;

    const matches = loadJobs().filter(job => {
        const haystack = [job.title, job.company, job.location, ...job.skills].join(" ").toLowerCase();
        return (!type || job.type === type) && (!query || haystack.includes(query));
    });

    jobList.replaceChildren(...matches.map(jobRow));
    jobCount.textContent = `${matches.length} ${matches.length === 1 ? "opening" : "openings"}`;
    jobEmpty.hidden = matches.length > 0;
}

function searchAndScroll() {
    renderJobs();
    $("#jobs").scrollIntoView();
}

searchInput.addEventListener("input", renderJobs);
typeSelect.addEventListener("change", renderJobs);
$("#searchBtn").addEventListener("click", searchAndScroll);
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchAndScroll();
});
$("#clearFilters").addEventListener("click", () => {
    searchInput.value = "";
    typeSelect.value = "";
    renderJobs();
});

/* ---------- Mobile menu ---------- */
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");

menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
});
navLinks.addEventListener("click", event => {
    if (event.target.closest("a")) {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    }
});

/* ---------- Login / register dialogs (opened by #login and #register) ---------- */
const dialogs = { login: $("#login"), register: $("#register") };

function openAuth(name, note) {
    const noteBox = $("#loginNote");
    noteBox.textContent = note || "";
    noteBox.hidden = !note;
    if (location.hash !== `#${name}`) {
        location.hash = name; // hashchange handler opens the dialog
    } else if (!dialogs[name].open) {
        dialogs[name].showModal();
    }
}

function syncDialogsWithHash() {
    const name = location.hash.slice(1);
    for (const [key, dialog] of Object.entries(dialogs)) {
        if (key === name && !dialog.open) dialog.showModal();
        else if (key !== name && dialog.open) dialog.close();
    }
}

for (const dialog of Object.values(dialogs)) {
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close(); // click on the backdrop
    });
    dialog.addEventListener("close", () => {
        if (location.hash === `#${dialog.id}`) {
            history.replaceState(null, "", location.pathname + location.search);
        }
        $(".form-status", dialog).textContent = "";
        $("#loginNote").hidden = true;
    });
    $("[data-close]", dialog).addEventListener("click", () => dialog.close());
}

window.addEventListener("hashchange", syncDialogsWithHash);

/* ---------- Form validation (client side only for now) ---------- */
function validate(form) {
    const status = $(".form-status", form);
    status.className = "form-status";
    for (const field of form.elements) {
        if (field.willValidate) field.removeAttribute("aria-invalid");
    }
    const bad = [...form.elements].find(field => field.willValidate && !field.checkValidity());
    if (bad) {
        bad.setAttribute("aria-invalid", "true");
        status.textContent = bad.validity.valueMissing
            ? `Enter your ${bad.labels[0].textContent.toLowerCase()}.`
            : bad.type === "email" ? "Enter a valid email address."
            : "Use at least 8 characters for the password.";
        bad.focus();
        return false;
    }
    return true;
}

function handleSubmit(form, message) {
    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!validate(form)) return;
        const status = $(".form-status", form);
        status.className = "form-status ok";
        status.textContent = message(form);
        form.reset();
    });
}

handleSubmit($("#loginForm"), () => "Login will work once the backend is connected.");
handleSubmit($("#registerForm"), form =>
    `Thanks, ${$("#regName", form).value.trim().split(" ")[0]}. Registration will work once the backend is connected.`);

/* ---------- Start ---------- */
renderJobs();
syncDialogsWithHash();
