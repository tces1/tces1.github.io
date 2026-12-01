const OWNER = "tces1";
const API_URL = `https://api.github.com/users/${OWNER}/repos?per_page=100&sort=updated`;

const curated = {
  "docker-internals": {
    title: "Docker 原理全链路图谱",
    category: "Container Runtime",
    description: "从 docker CLI 一路深入 dockerd、containerd、runc、namespaces 与 cgroups。",
    tags: ["Docker", "containerd", "OCI", "Linux"],
    priority: 1,
  },
  "k8s-crd-internals": {
    title: "Kubernetes CRD 原理",
    category: "Cloud Native",
    description: "理解 CRD、控制器、调谐循环与 Kubernetes API 扩展机制。",
    tags: ["Kubernetes", "CRD", "Controller"],
    priority: 2,
  },
  Kafka_mq_intro: {
    title: "Kafka vs RabbitMQ",
    category: "Messaging Systems",
    description: "从安装和运行原理到典型应用与运维管理，对比两类消息系统。",
    tags: ["Kafka", "RabbitMQ", "Messaging"],
    priority: 3,
  },
  "gitlab-ci-tutorial": {
    title: "GitLab CI/CD 完整教程",
    category: "Delivery Pipeline",
    description: "Runner、YAML、缓存、制品、测试、镜像、部署、安全和运维的一体化教程。",
    tags: ["GitLab CI", "Runner", "DevOps"],
    priority: 4,
  },
  "leetcode-animations": {
    title: "LeetCode 算法动画",
    category: "Algorithms",
    description: "用可交互动画观察复杂算法的状态变化，而不只是背诵最终代码。",
    tags: ["Algorithms", "Animation", "LeetCode"],
    priority: 5,
  },
  "python-interview-top100": {
    title: "Python 面试 Top 100",
    category: "Language Guide",
    description: "系统整理 Python 高频面试主题、示例与知识边界。",
    tags: ["Python", "Interview", "Guide"],
    priority: 6,
  },
  "ros-learning": {
    title: "ROS 学习地图",
    category: "Robotics",
    description: "面向机器人开发的 ROS 概念、工具与实践学习入口。",
    tags: ["ROS", "Robotics", "Learning"],
    priority: 7,
  },
};

const fallbackProjects = Object.entries(curated).map(([name, details]) => ({
  name,
  html_url: `https://github.com/${OWNER}/${name}`,
  homepage: `https://${OWNER}.github.io/${name}/`,
  description: details.description,
  language: "HTML",
  stargazers_count: 0,
  updated_at: null,
  has_pages: true,
  topics: details.tags,
}));

const palette = [
  "126, 231, 216",
  "155, 140, 255",
  "255, 184, 107",
  "104, 182, 255",
  "255, 121, 168",
  "179, 229, 114",
  "240, 134, 255",
  "255, 221, 117",
];

const grid = document.querySelector("#project-grid");
const search = document.querySelector("#project-search");
const emptyState = document.querySelector("#empty-state");
const count = document.querySelector("#project-count");
const countTop = document.querySelector("#project-count-top");
const syncText = document.querySelector("#sync-text");
const syncState = document.querySelector(".sync-state");
const sourceStatus = document.querySelector("#source-status");
const focusLabel = document.querySelector("#focus-label");
const localTime = document.querySelector("#local-time");
const glow = document.querySelector(".cursor-glow");

let projects = [];

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function projectDetails(repo) {
  const override = curated[repo.name] || {};
  return {
    ...repo,
    title: override.title || repo.name.replaceAll("-", " ").replaceAll("_", " "),
    category: override.category || repo.language || "Web Project",
    description:
      override.description ||
      repo.description ||
      "一个已发布的交互式技术项目，点击进入查看完整内容。",
    tags: override.tags || repo.topics?.slice(0, 4) || [repo.language || "Web"],
    priority: override.priority ?? 999,
    pageUrl: repo.homepage || `https://${OWNER}.github.io/${repo.name}/`,
  };
}

function formatDate(value) {
  if (!value) return "STATIC";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function render(items) {
  grid.setAttribute("aria-busy", "false");
  grid.innerHTML = "";

  items.forEach((project, index) => {
    const color = palette[index % palette.length];
    const tags = project.tags
      .slice(0, 4)
      .map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`)
      .join("");

    const card = document.createElement("a");
    card.className = "project-card";
    card.href = project.pageUrl;
    card.dataset.search = [
      project.title,
      project.name,
      project.description,
      project.category,
      ...project.tags,
    ]
      .join(" ")
      .toLowerCase();
    card.style.setProperty("--card-rgb", color);
    card.innerHTML = `
      <div class="card-top">
        <span class="card-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="card-status">ONLINE</span>
      </div>
      <div class="card-body">
        <span class="card-category">${escapeHTML(project.category)}</span>
        <h3>${escapeHTML(project.title)}</h3>
        <p class="project-description">${escapeHTML(project.description)}</p>
        <div class="tags">${tags}</div>
      </div>
      <div class="card-footer">
        <span class="card-meta">
          <span>★ ${Number(project.stargazers_count || 0)}</span>
          <span>UPD ${formatDate(project.updated_at)}</span>
        </span>
        <span class="card-open">OPEN <span aria-hidden="true">↗</span></span>
      </div>
    `;
    bindCardMotion(card);
    grid.append(card);
  });

  updateVisibleCount();
}

function bindCardMotion(card) {
  if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;

  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 5;
    const rotateX = (0.5 - y / rect.height) * 5;
    card.style.setProperty("--rx", `${rotateX}deg`);
    card.style.setProperty("--ry", `${rotateY}deg`);
    card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
    card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "50%");
  });
}

function updateVisibleCount() {
  const cards = [...document.querySelectorAll(".project-card")];
  const visible = cards.filter((card) => !card.hidden).length;
  emptyState.hidden = visible !== 0;
  grid.hidden = visible === 0;
}

function filterProjects() {
  const keyword = search.value.trim().toLowerCase();
  document.querySelectorAll(".project-card").forEach((card) => {
    card.hidden = Boolean(keyword && !card.dataset.search.includes(keyword));
  });
  updateVisibleCount();
}

async function loadProjects() {
  try {
    const response = await fetch(API_URL, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-cache",
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);

    const repos = await response.json();
    projects = repos
      .filter((repo) => repo.has_pages && repo.name !== `${OWNER}.github.io` && !repo.archived)
      .map(projectDetails)
      .sort((a, b) => a.priority - b.priority || new Date(b.updated_at) - new Date(a.updated_at));

    syncText.textContent = `已同步 · ${new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
    sourceStatus.textContent = "GITHUB LIVE";
  } catch (error) {
    projects = fallbackProjects.map(projectDetails).sort((a, b) => a.priority - b.priority);
    syncText.textContent = "GitHub 限流 · 使用本地索引";
    syncState.classList.add("fallback");
    sourceStatus.textContent = "LOCAL FALLBACK";
    console.warn("Project sync failed:", error);
  }

  count.textContent = String(projects.length).padStart(2, "0");
  countTop.textContent = `${projects.length} PROJECTS`;
  render(projects);
}

search.addEventListener("input", filterProjects);

document.querySelectorAll("[data-focus-search]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#projects").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => search.focus(), 450);
  });
});

document.querySelector("[data-clear-search]").addEventListener("click", () => {
  search.value = "";
  filterProjects();
  search.focus();
});

document.querySelector("[data-scroll-top]").addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.addEventListener("keydown", (event) => {
  const isTyping = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
  if (event.key === "/" && !isTyping) {
    event.preventDefault();
    document.querySelector("#projects").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => search.focus(), 400);
  }
  if (event.key === "Escape" && document.activeElement === search) {
    search.value = "";
    filterProjects();
    search.blur();
  }
});

const focusWords = ["SYSTEMS", "PIPELINES", "ALGORITHMS", "INFRASTRUCTURE"];
let focusIndex = 0;
window.setInterval(() => {
  focusIndex = (focusIndex + 1) % focusWords.length;
  focusLabel.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(-5px)" },
      { opacity: 0, transform: "translateY(5px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 500, easing: "ease" },
  );
  focusLabel.textContent = focusWords[focusIndex];
}, 3200);

function updateClock() {
  localTime.textContent = new Date().toLocaleTimeString("zh-CN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
updateClock();
window.setInterval(updateClock, 1000);

if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
    glow.style.opacity = "1";
  });
  document.documentElement.addEventListener("mouseleave", () => {
    glow.style.opacity = "0";
  });
}

function startNetwork() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.querySelector("#network");
  const context = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let nodes = [];
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(25, Math.min(65, Math.floor(width / 24)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() * 1.2 + 0.45,
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);

    nodes.forEach((node, index) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < -20) node.x = width + 20;
      if (node.x > width + 20) node.x = -20;
      if (node.y < -20) node.y = height + 20;
      if (node.y > height + 20) node.y = -20;

      const pointerDistance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
      if (pointerDistance < 150) {
        node.x += (node.x - pointer.x) * 0.002;
        node.y += (node.y - pointer.y) * 0.002;
      }

      context.beginPath();
      context.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      context.fillStyle = "rgba(126, 231, 216, 0.45)";
      context.fill();

      for (let otherIndex = index + 1; otherIndex < nodes.length; otherIndex += 1) {
        const other = nodes[otherIndex];
        const distance = Math.hypot(node.x - other.x, node.y - other.y);
        if (distance < 125) {
          context.beginPath();
          context.moveTo(node.x, node.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(126, 231, 216, ${(1 - distance / 125) * 0.12})`;
          context.lineWidth = 0.6;
          context.stroke();
        }
      }
    });

    window.requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  document.documentElement.addEventListener("mouseleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });

  resize();
  draw();
}

loadProjects();
startNetwork();
window.setInterval(loadProjects, 5 * 60 * 1000);
