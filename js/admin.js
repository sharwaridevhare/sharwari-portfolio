document.addEventListener("DOMContentLoaded", async () => {
  const loginView = document.getElementById("login-view");
  const dashView = document.getElementById("dashboard-view");

  // Check active session
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    loginView.classList.add("hidden");
    dashView.classList.remove("hidden");
    initDashboard();
  }

  // Login Handler
  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      document.getElementById("login-error").textContent = error.message;
    } else {
      location.reload();
    }
  });

  // Logout Handler
  document.getElementById("logout-btn").addEventListener("click", async () => {
    await sb.auth.signOut();
    location.reload();
  });
});

function showToast(msg) {
  const toast = document.getElementById("admin-toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3000);
}

async function uploadFile(fileInput, folder) {
  const file = fileInput.files[0];
  if (!file) return null;
  const filePath = `${folder}/${Date.now()}_${file.name}`;
  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(filePath, file);
  if (error) {
    alert("File upload failed: " + error.message);
    return null;
  }
  const { data } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

async function initDashboard() {
  await loadAdminProfile();
  await renderAdminLists();

  // Save Profile
  document.getElementById("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const updates = {
      name: document.getElementById("p-name").value.trim(),
      title: document.getElementById("p-title").value.trim(),
      academic_identity: document.getElementById("p-academic").value.trim(),
      location: document.getElementById("p-location").value.trim(),
      headline: document.getElementById("p-headline").value.trim(),
      intro1: document.getElementById("p-intro1").value.trim(),
      intro2: document.getElementById("p-intro2").value.trim(),
      email: document.getElementById("p-email").value.trim(),
      github_url: document.getElementById("p-github").value.trim(),
      linkedin_url: document.getElementById("p-linkedin").value.trim()
    };

    const heroUrl = await uploadFile(document.getElementById("p-hero-file"), "photos");
    const aboutUrl = await uploadFile(document.getElementById("p-about-file"), "photos");
    const resumeUrl = await uploadFile(document.getElementById("p-resume-file"), "resumes");

    if (heroUrl) updates.hero_photo_url = heroUrl;
    if (aboutUrl) updates.about_photo_url = aboutUrl;
    if (resumeUrl) updates.resume_url = resumeUrl;

    await sb.from("profile").update(updates).eq("id", 1);
    showToast("Profile updated successfully!");
  });

  // Add Education
  document.getElementById("edu-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await sb.from("education").insert([{
      degree: document.getElementById("edu-degree").value.trim(),
      institution: document.getElementById("edu-school").value.trim(),
      board_or_period: document.getElementById("edu-period").value.trim()
    }]);
    e.target.reset();
    showToast("Education added!");
    renderAdminLists();
  });

  // Add Skill
  document.getElementById("skill-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await sb.from("skills").insert([{
      category: document.getElementById("skill-category").value,
      name: document.getElementById("skill-name").value.trim(),
      level: document.getElementById("skill-level").value.trim()
    }]);
    e.target.reset();
    showToast("Skill added!");
    renderAdminLists();
  });

  // Add Experience
  document.getElementById("exp-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await sb.from("experience").insert([{
      organization: document.getElementById("exp-org").value.trim(),
      role: document.getElementById("exp-role").value.trim(),
      duration: document.getElementById("exp-duration").value.trim(),
      description: document.getElementById("exp-desc").value.trim()
    }]);
    e.target.reset();
    showToast("Experience added!");
    renderAdminLists();
  });

  // Add Project
  document.getElementById("proj-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const screenshotUrl = await uploadFile(document.getElementById("proj-file"), "projects");
    await sb.from("projects").insert([{
      title: document.getElementById("proj-title").value.trim(),
      category: document.getElementById("proj-category").value.trim(),
      description: document.getElementById("proj-desc").value.trim(),
      problem_statement: document.getElementById("proj-problem").value.trim(),
      solution: document.getElementById("proj-solution").value.trim(),
      technologies: document.getElementById("proj-tech").value.trim(),
      github_url: document.getElementById("proj-github").value.trim(),
      live_url: document.getElementById("proj-live").value.trim(),
      screenshot_url: screenshotUrl || ""
    }]);
    e.target.reset();
    showToast("Project added!");
    renderAdminLists();
  });

  // Add Certification
  document.getElementById("cert-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileUrl = await uploadFile(document.getElementById("cert-file"), "certificates");
    await sb.from("certifications").insert([{
      title: document.getElementById("cert-title").value.trim(),
      issuer: document.getElementById("cert-issuer").value.trim(),
      issue_date: document.getElementById("cert-date").value.trim(),
      verify_url: document.getElementById("cert-verify").value.trim(),
      file_url: fileUrl || ""
    }]);
    e.target.reset();
    showToast("Certification added!");
    renderAdminLists();
  });

  // Add Achievement
  document.getElementById("ach-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await sb.from("achievements").insert([{
      title: document.getElementById("ach-title").value.trim(),
      date_text: document.getElementById("ach-date").value.trim(),
      description: document.getElementById("ach-desc").value.trim()
    }]);
    e.target.reset();
    showToast("Achievement added!");
    renderAdminLists();
  });
}

async function loadAdminProfile() {
  const { data } = await sb.from("profile").select("*").eq("id", 1).single();
  if (!data) return;
  document.getElementById("p-name").value = data.name || "";
  document.getElementById("p-title").value = data.title || "";
  document.getElementById("p-academic").value = data.academic_identity || "";
  document.getElementById("p-location").value = data.location || "";
  document.getElementById("p-headline").value = data.headline || "";
  document.getElementById("p-intro1").value = data.intro1 || "";
  document.getElementById("p-intro2").value = data.intro2 || "";
  document.getElementById("p-email").value = data.email || "";
  document.getElementById("p-github").value = data.github_url || "";
  document.getElementById("p-linkedin").value = data.linkedin_url || "";
}

async function deleteItem(table, id) {
  await sb.from(table).delete().eq("id", id);
  showToast("Item deleted.");
  renderAdminLists();
}

async function editSkillLevel(id, currentLevel) {
  const newLevel = prompt("Enter updated skill level (or leave blank):", currentLevel || "");
  if (newLevel === null) return;
  await sb.from("skills").update({ level: newLevel.trim() }).eq("id", id);
  showToast("Skill level updated!");
  renderAdminLists();
}

async function editExperience(id, currentRole, currentDuration, currentDesc) {
  const role = prompt("Edit Role / Title:", currentRole || "");
  if (role === null) return;
  const duration = prompt("Edit Duration / Dates:", currentDuration || "");
  if (duration === null) return;
  const description = prompt("Edit Description:", currentDesc || "");
  if (description === null) return;

  await sb.from("experience").update({
    role: role.trim(),
    duration: duration.trim(),
    description: description.trim()
  }).eq("id", id);
  showToast("Experience updated!");
  renderAdminLists();
}

async function renderAdminLists() {
  const { data: edu } = await sb.from("education").select("*").order("sort_order");
  document.getElementById("admin-edu-list").innerHTML = (edu || []).map(e => `
    <div class="admin-row">
      <span><strong>${e.degree}</strong> — ${e.institution} (${e.board_or_period || ""})</span>
      <button class="btn-danger" onclick="deleteItem('education', ${e.id})">Delete</button>
    </div>
  `).join("");

  const { data: skills } = await sb.from("skills").select("*").order("id");
  document.getElementById("admin-skill-list").innerHTML = (skills || []).map(s => `
    <div class="admin-row">
      <span><strong>[${s.category}]</strong> ${s.name} ${s.level ? `(${s.level})` : ""}</span>
      <div>
        <button class="btn btn-soft btn-sm" onclick="editSkillLevel(${s.id}, '${s.level || ""}')">Edit Level</button>
        <button class="btn-danger" onclick="deleteItem('skills', ${s.id})">Delete</button>
      </div>
    </div>
  `).join("");

  const { data: exp } = await sb.from("experience").select("*").order("id");
  document.getElementById("admin-exp-list").innerHTML = (exp || []).map(x => `
    <div class="admin-row">
      <span><strong>${x.organization}</strong> ${x.role ? `— ${x.role}` : "(Click Edit to add details)"}</span>
      <div>
