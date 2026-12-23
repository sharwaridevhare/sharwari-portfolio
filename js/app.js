document.addEventListener("DOMContentLoaded", async () => {
  // Mobile Menu Toggle
  const toggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
  }

  // Day / Night Mode Toggle (Defaults to Day Mode)
  const themeBtn = document.getElementById("theme-toggle");
  if (localStorage.getItem("portfolio-theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeBtn.textContent = "☀️";
  }
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
  });

  // Load Supabase Updates Safely
  if (typeof sb !== "undefined") {
    await Promise.all([
      loadProfile(),
      loadEducation(),
      loadSkills(),
      loadProjects(),
      loadCertifications()
    ]);
  }
});

async function loadProfile() {
  const { data } = await sb.from("profile").select("*").eq("id", 1).single();
  if (!data) return;

  if (data.name) {
    document.getElementById("nav-name").textContent = data.name;
    document.getElementById("hero-name").textContent = data.name;
    document.getElementById("footer-name").textContent = data.name;
  }
  if (data.title) document.getElementById("hero-title").textContent = data.title;
  if (data.academic_identity) document.getElementById("hero-academic").textContent = data.academic_identity;
  if (data.headline) document.getElementById("hero-headline").textContent = `"${data.headline}"`;
  if (data.location) document.getElementById("hero-location").textContent = data.location;
  if (data.intro1) document.getElementById("about-intro1").textContent = data.intro1;
  if (data.intro2) document.getElementById("about-intro2").textContent = data.intro2;
  if (data.hero_photo_url) document.getElementById("hero-photo").src = data.hero_photo_url;
  if (data.about_photo_url) document.getElementById("about-photo").src = data.about_photo_url;

  const email = data.email || "sharwaridevhare@gmail.com";
  const emailEl = document.getElementById("contact-email");
  emailEl.href = `mailto:${email}`;
  emailEl.textContent = `✉️ ${email}`;

  const githubUrl = data.github_url || "https://github.com";
  document.getElementById("contact-github").href = githubUrl;
  document.getElementById("hero-github-btn").href = githubUrl;

  const linkedinUrl = data.linkedin_url || "https://linkedin.com";
  document.getElementById("contact-linkedin").href = linkedinUrl;
  document.getElementById("hero-linkedin-btn").href = linkedinUrl;

  const resumeUrl = data.resume_url || "assets/resume.pdf";
  document.getElementById("contact-resume").href = resumeUrl;
  document.getElementById("hero-resume-btn").href = resumeUrl;
}

async function loadEducation() {
  const { data } = await sb.from("education").select("*").order("sort_order", { ascending: true });
  const container = document.getElementById("education-list");
  if (!data || data.length === 0) return;

  container.innerHTML = data.map(item => `
    <div class="card">
      <h3>${item.degree}</h3>
      <p><strong>${item.institution}</strong></p>
      ${item.board_or_period ? `<p class="card-meta">${item.board_or_period}</p>` : ""}
    </div>
  `).join("");
}

async function loadSkills() {
  const categories = [
    "Programming",
    "Data Analysis & Visualization",
    "Machine Learning",
    "Deep Learning & Neural Networks",
    "Generative AI & Agentic AI",
    "MLOps & AI Deployment",
    "Databases & Developer Tools",
    "Web Development"
  ];

  const { data } = await sb.from("skills").select("*").order("id", { ascending: true });
  if (!data || data.length === 0) return;

  const container = document.getElementById("skills-categories");
  container.innerHTML = categories.map((cat, index) => {
    const items = data.filter(s => s.category === cat);
    if (items.length === 0) return "";
    const body = items.map(s => `<span class="skill-tag">${s.name}${s.level ? `<span class="skill-level">(${s.level})</span>` : ""}</span>`).join("");

    return `
      <div class="skill-box">
        <h3>${index + 1}. ${cat}</h3>
        <div class="skill-tags">${body}</div>
      </div>
    `;
  }).join("");
}

async function loadProjects() {
  const { data } = await sb.from("projects").select("*").order("id", { ascending: false });
  const container = document.getElementById("projects-list");
  if (!data || data.length === 0) return;

  container.innerHTML = data.map(p => `
    <div class="card">
      ${p.screenshot_url ? `<img src="${p.screenshot_url}" alt="${p.title}" class="project-img" />` : ""}
      ${p.category ? `<span class="mini-tag">${p.category}</span>` : ""}
      <h3>${p.title}</h3>
      ${p.description ? `<p>${p.description}</p>` : ""}
      ${p.problem_statement ? `<p><strong>Problem:</strong> ${p.problem_statement}</p>` : ""}
      ${p.solution ? `<p><strong>Solution:</strong> ${p.solution}</p>` : ""}
      ${p.technologies ? `<div class="tag-row">${p.technologies.split(",").map(t => `<span class="mini-tag">${t.trim()}</span>`).join("")}</div>` : ""}
      <div class="link-row">
        ${p.github_url ? `<a href="${p.github_url}" target="_blank">GitHub Repo →</a>` : ""}
        ${p.live_url ? `<a href="${p.live_url}" target="_blank">Live Demo →</a>` : ""}
      </div>
    </div>
  `).join("");
}

async function loadCertifications() {
  const { data } = await sb.from("certifications").select("*").order("id", { ascending: false });
  const container = document.getElementById("certifications-list");
  if (!data || data.length === 0) return;

  container.innerHTML = data.map(c => `
    <div class="card">
      <h3>${c.title}</h3>
      <p class="card-meta">${c.issuer}${c.issue_date ? ` • ${c.issue_date}` : ""}</p>
      <div class="link-row">
        ${c.file_url ? `<a href="${c.file_url}" target="_blank">View Certificate →</a>` : ""}
        ${c.verify_url ? `<a href="${c.verify_url}" target="_blank">Verify Credential →</a>` : ""}
      </div>
    </div>
  `).join("");
}
