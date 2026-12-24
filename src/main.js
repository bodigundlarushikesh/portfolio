
import "./style.css";

// ========================================
// MOBILE NAVIGATION
// ========================================

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");

menuToggle?.addEventListener("click", () => {
  if (!navLinks) return;

  const opened = navLinks.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(opened));

  menuToggle.innerHTML = opened
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
});

navLinks?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");

    menuToggle?.setAttribute("aria-expanded", "false");

    if (menuToggle) {
      menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }
  });
});


// ========================================
// SCROLL REVEAL ANIMATION
// ========================================

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((element, index) => {
    element.style.setProperty(
      "--delay",
      `${(index % 4) * 100}ms`
    );

    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}


// ========================================
// TYPING ANIMATION
// ========================================

const typedRole = document.querySelector("#typedRole");

if (typedRole) {
  const roles = [
    "Full Stack Developer",
    "Generative AI Developer",
    "AI Automation Enthusiast"
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeEffect() {
    const currentRole = roles[roleIndex];

    typedRole.textContent = currentRole.substring(0, charIndex);

    if (!deleting) {
      charIndex++;

      if (charIndex > currentRole.length) {
        deleting = true;
        setTimeout(typeEffect, 1300);
        return;
      }
    } else {
      charIndex--;

      if (charIndex < 0) {
        charIndex = 0;
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }

    setTimeout(typeEffect, deleting ? 40 : 80);
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typedRole.textContent = "Full Stack & Generative AI Developer";
  } else {
    typeEffect();
  }
}


// ========================================
// SCROLL PROGRESS BAR
// ========================================

const progressBar = document.querySelector("#progressBar");

window.addEventListener(
  "scroll",
  () => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
  },
  { passive: true }
);


// ========================================
// GITHUB PROJECTS
// ========================================

const githubUsername = "bodigundlarushikesh";

const githubRepos = document.querySelector("#githubRepos");
const githubStats = document.querySelector("#githubStats");
const repoStatus = document.querySelector("#repoStatus");


// ========================================
// PROJECT ICONS
// ========================================

function getProjectIcon(repo) {
  const name = repo.name.toLowerCase();
  const description = (repo.description || "").toLowerCase();
  const project = name + " " + description;

  if (/food|restaurant|kitchen|shopping/.test(project)) {
    return "fa-solid fa-utensils";
  }

  if (/ai|agent|gemini|llm|chatbot|assistant|mcp/.test(project)) {
    return "fa-solid fa-robot";
  }

  if (/learning|course|education|path|student/.test(project)) {
    return "fa-solid fa-graduation-cap";
  }

  if (/movie|film|stream|flix/.test(project)) {
    return "fa-solid fa-film";
  }

  if (/todo|task|list/.test(project)) {
    return "fa-solid fa-list-check";
  }

  if (/portfolio|website|webpage/.test(project)) {
    return "fa-solid fa-globe";
  }

  if (repo.language === "Python") {
    return "fa-brands fa-python";
  }

  if (repo.language === "JavaScript") {
    return "fa-brands fa-js";
  }

  if (repo.language === "HTML") {
    return "fa-brands fa-html5";
  }

  if (repo.language === "CSS") {
    return "fa-brands fa-css3-alt";
  }

  if (repo.language === "Java") {
    return "fa-brands fa-java";
  }

  return "fa-solid fa-code";
}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}


// ========================================
// LOAD GITHUB REPOSITORIES
// ========================================

async function loadGitHubProjects() {
  if (!githubRepos) return;

  try {
    if (repoStatus) {
      repoStatus.textContent = "Loading GitHub projects...";
    }

    const profileResponse = await fetch(
      `https://api.github.com/users/${githubUsername}`
    );

    if (!profileResponse.ok) {
      throw new Error("Unable to load GitHub profile");
    }

    const profile = await profileResponse.json();

    if (githubStats) {
      githubStats.textContent =
        `${profile.public_repos} public repositories · ${profile.followers} followers`;
    }

    // Fetch all repositories
    const repos = [];
    let page = 1;

    while (true) {
      const response = await fetch(
        `https://api.github.com/users/${githubUsername}/repos?type=owner&per_page=100&page=${page}&sort=updated`
      );

      if (!response.ok) {
        throw new Error("Unable to load repositories");
      }

      const data = await response.json();

      repos.push(...data);

      if (data.length < 100) break;

      page++;
    }


    // ========================================
    // FILTER AND SORT PROJECTS
    // ========================================

    const filteredRepos = repos
      .filter(repo =>
        !repo.name.toLowerCase().includes("bodigundla")
      )
      .sort(
        (a, b) =>
          new Date(b.updated_at) - new Date(a.updated_at)
      )
      .slice(2);


    // Check whether projects are available
    if (filteredRepos.length === 0) {
      if (repoStatus) {
        repoStatus.textContent = "No public projects found.";
      }

      githubRepos.innerHTML = "";
      return;
    }


    // Update project count
    if (repoStatus) {
      repoStatus.textContent =
        `Showing ${filteredRepos.length} public projects`;
    }


    // ========================================
    // DISPLAY PROJECT CARDS
    // ========================================

    githubRepos.innerHTML = filteredRepos.map(repo => `
      <article class="project-card">

        <div class="project-icon blue">
          <i class="${getProjectIcon(repo)}"></i>
        </div>

        <div class="project-content">

          <h3>${escapeHTML(repo.name)}</h3>

          <p>
            ${escapeHTML(
              repo.description || "Explore this project on GitHub."
            )}
          </p>

          <div class="tags">

            <span>
              ${escapeHTML(repo.language || "Not specified")}
            </span>

            <span>
              <i class="fa-solid fa-star"></i>
              ${repo.stargazers_count}
            </span>

            <span>
              <i class="fa-solid fa-code-fork"></i>
              ${repo.forks_count}
            </span>

          </div>

          <a
            class="text-link"
            href="${escapeHTML(repo.html_url)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Project
            <i class="fa-solid fa-arrow-up-right-from-square"></i>
          </a>

        </div>

      </article>
    `).join("");

  } catch (error) {
    console.error("GitHub projects error:", error);

    if (repoStatus) {
      repoStatus.textContent =
        "Unable to load projects. Please try again later.";
    }

    githubRepos.innerHTML = `
      <div class="loading-card">
        GitHub projects could not be loaded.
        <br>
        <a
          class="text-link"
          href="https://github.com/${githubUsername}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit GitHub Profile
        </a>
      </div>
    `;
  }
}


// ========================================
// START LOADING PROJECTS
// ========================================

loadGitHubProjects();
