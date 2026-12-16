import esc from "escape-html";
import { loadContent } from "./content.mjs";
const data = await loadContent();
import fs from "node:fs";
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
const a = (url, label, cls = "") =>
  `<a class="${cls}" href="${esc(url)}">${label}</a>`;
const tag = (txt) => `<span>${esc(txt)}</span>`;
const nav = (current) =>
  `<header class="site-header"><div class="header-inner"><a href="/" class="brand" aria-label="${esc(data.name)} home">MK<span>.</span></a><nav aria-label="Main navigation" id="navigation">${[
    ["/work/", "Work"],
    ["/about/", "About"],
    ["/contact/", "Contact"],
  ]
    .map(
      ([url, label]) =>
        `<a href="${url}" ${current === label ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join(
      "",
    )}</nav><div class="header-actions"><label class="theme-picker"><span class="sr-only">Colour theme</span><select id="theme-select" aria-label="Colour theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select><span aria-hidden="true">⌄</span></label><button class="menu-button" aria-controls="navigation" aria-expanded="false">Menu</button></div></div></header>`;
const footer = `<footer class="site-footer wrap"><a href="/" class="footer-name">${esc(data.name)}<span>Full-stack engineer · Indore, India</span></a><div>${a(data.github, "GitHub")}${a(data.linkedin, "LinkedIn")}${a("mailto:" + data.email, "Email")}</div><p class="body-copy">Thoughtfully built. Always evolving.</p></footer>`;
const contactBand = `<section class="contact-band"><div class="wrap contact-inner"><div><p class="eyebrow">A conversation is a good start</p><h2>Have something<br>worth <em>building?</em></h2></div>${a("/contact/", "Let’s talk", "button button-light")}</div></section>`;
function shell(title, description, current, body) {
  return `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><title>${esc(title)}</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><script>(function(){var p='system';try{p=localStorage.getItem('portfolio-theme')||'system'}catch(e){}document.documentElement.dataset.theme=p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;document.documentElement.dataset.preference=p})()</script><link rel="stylesheet" href="/style.css?v=project-depth-v1"><script src="/site.js?v=project-depth-v1" defer></script></head><body><a class="skip-link" href="#main">Skip to content</a>${nav(current)}<main id="main">${body}</main>${footer}</body></html>`;
}
function visual(p) {
  if (!["hrms-erp", "jobweaver", "schema-reaper"].includes(p.slug)) {
    return workflow({ ...p, workflow: p.workflow || [["Context", p.context], ["My contribution", p.ownership]] });
  }
  if (p.slug === "hrms-erp")
    return `<div class="project-art erp-art" aria-label="Illustrative overview of HRMS ERP workflows"><div class="art-top"><span>HRMS ERP / OPERATIONS</span><span class="art-small">Workflow overview</span></div><div class="erp-heading">One connected<br><em>working day.</em></div><div class="erp-modules"><div><span class="module-symbol">◎</span><strong>People</strong><small>Employee self-service</small></div><div><span class="module-symbol">≋</span><strong>Attendance</strong><small>Records & reconciliation</small></div><div><span class="module-symbol">▤</span><strong>Payroll</strong><small>Finance & reporting</small></div></div><div class="art-bottom">HR · PAYROLL · FINANCE<span>Concept illustration</span></div></div>`;
  if (p.slug === "jobweaver")
    return `<div class="project-art job-art" aria-label="Illustration of the JobWeaver discovery, review and application workflow"><div class="art-top"><span>JOBWEAVER</span><span class="art-small">A considered next step</span></div><div class="job-cards"><div class="paper paper-back"><small>DISCOVER</small><strong>Find the<br>right fit.</strong><span class="paper-line"></span><span class="paper-line short"></span></div><div class="paper paper-front"><small>REVIEW & PREPARE</small><strong>Your experience.<br>Your story.</strong><span class="paper-line"></span><span class="paper-line short"></span><span class="paper-stamp">Grounded in your facts</span></div></div><div class="art-bottom">DISCOVER · REVIEW · TRACK<span>Concept illustration</span></div></div>`;
  return `<div class="project-art schema-art" aria-label="Illustration of the evidence sources used by schema_reaper"><div class="art-top"><span>schema_reaper</span><span class="art-small">Evidence, then decisions</span></div><div class="code-report"><div><span>01</span><p class="body-copy">Database signals<small>Start with observed evidence</small></p><b>+</b></div><div><span>02</span><p class="body-copy">Static analysis<small>Add application context</small></p><b>+</b></div><div><span>03</span><p class="body-copy">Runtime signals<small>Optional supporting evidence</small></p><b>+</b></div><footer>Review recommendations<span>Human judgement</span></footer></div><div class="art-bottom">RUBY · RAILS · PRISM AST<span>Concept illustration</span></div></div>`;
}
function feature(p, i) {
  return `<article class="project-feature ${i % 2 ? "reverse" : ""}"><a class="visual-link" href="/work/${p.slug}/" aria-label="Read the ${esc(p.title)} case study">${visual(p)}</a><div class="project-copy"><p class="eyebrow">${esc(p.category)}</p><h3>${esc(p.title)}</h3><p class="project-summary">${esc(p.summary)}</p><p class="role body-copy">${esc(p.role)}</p><div class="tags">${p.stack.map(tag).join("")}</div>${a("/work/" + p.slug + "/", "Read the case study", "text-link")}</div></article>`;
}
function projectCard(p) {
  return `<article class="project-entry filter-item" data-category="${p.kind}"><p class="eyebrow">${esc(p.category)}</p><h2>${a("/work/" + p.slug + "/", esc(p.title))}</h2><p class="entry-summary">${esc(p.summary)}</p><p class="entry-role">${esc(p.role)}</p><ul class="entry-highlights">${p.highlights.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><div class="tags">${p.stack.slice(0, 4).map(tag).join("")}</div>${a("/work/" + p.slug + "/", "Explore " + esc(p.title), "text-link")}</article>`;
}
function workflow(p) {
  return `<section class="workflow-panel" aria-label="${esc(p.title)} scope overview"><div class="workflow-label"><p class="eyebrow">Scope at a glance</p><span>Workflow outline</span></div><div class="workflow-grid">${p.workflow.map(([h, b]) => `<div><h2>${esc(h)}</h2><p class="body-copy">${esc(b)}</p></div>`).join("")}</div></section>`;
}
const openSource = data.projects.find((project) => project.slug === "schema-reaper");
const featured = data.projects.filter((project) => project !== openSource).slice(0, 2);
const widerWork = `<section class="wrap section wider-work"><div class="section-heading"><div><p class="eyebrow">Across more domains</p><h2>There’s more<br>to the <em>work.</em></h2></div><p class="body-copy">Community platforms, live commerce,<br>AI systems and developer workflows.</p></div><div class="work-directory">${data.projects
  .filter((project) => project !== openSource && !featured.includes(project))
  .map(
    (p) =>
      `<article><p class="eyebrow">${esc(p.category)}</p><h3>${a("/work/" + p.slug + "/", esc(p.title))}</h3><p class="body-copy">${esc(p.summary)}</p>${a("/work/" + p.slug + "/", "Explore the work", "text-link")}</article>`,
  )
  .join(
    "",
  )}</div><div class="directory-footer">${a("/work/", "View all projects & practice", "button")}</div></section>`;
const home = `<section class="hero wrap"><div class="hero-copy"><p class="eyebrow intro-label">${esc(data.name)} <span>Full-stack engineer</span></p><h1>Thoughtful<br>engineering.<br><em>Useful</em> products.</h1><p class="hero-description">I build web applications, developer tools and AI-powered products—with care for the details that make them work.</p><div class="hero-actions">${a("/work/", "Explore my work", "button")}${a("/contact/", "Get in touch", "quiet-link")}</div><p class="hero-meta">Ruby on Rails <span>/</span> React <span>/</span> Python</p></div><div class="portrait-stage"><img class="hero-portrait" src="/assets/mitanshu-portrait-brush-v3.png" width="1184" height="1328" alt="Painted portrait of ${esc(data.name)}, with charcoal and blue brushwork" fetchpriority="high"></div><a href="#selected-work" class="scroll-cue">Discover the work below<span aria-hidden="true">│</span></a></section><section class="selected-work wrap section" id="selected-work"><div class="section-heading"><div><p class="eyebrow">Selected work</p><h2>Real problems.<br><em>Considered solutions.</em></h2></div><p class="body-copy">A selection of production systems,<br>independent products and open-source work.</p></div>${featured.map(feature).join("")}</section>${openSource ? `<section class="opensource-section"><div class="wrap section"><div class="section-heading"><div><p class="eyebrow">Built for fellow developers</p><h2>The work behind<br><em>the work.</em></h2></div><p class="body-copy">Tools that help us ask better questions<br>about the software we maintain.</p></div>${feature(openSource, 0)}</div></section>` : ""}${widerWork}<section class="about-teaser wrap section"><p class="eyebrow">Beyond the stack</p><div><h2>I care about what<br>happens <em>after it ships.</em></h2><p class="body-copy">My work spans business operations, community platforms, commerce and AI. I enjoy connecting the interface people use with the systems that keep it dependable.</p>${a("/about/", "More about my approach", "text-link")}</div></section>${contactBand}`;
const work = `<section class="page-heading wrap"><p class="eyebrow">Projects & professional practice</p><h1>Different problems.<br>The same <em>care.</em></h1><p class="body-copy">Explore the products, platforms and tools I’ve worked on, with the context, my contribution and the technical work behind each.</p><p class="work-count body-copy">${data.projects.length} work ${data.projects.length === 1 ? "story" : "stories"}</p></section><section class="wrap work-catalogue"><div class="filters" role="group" aria-label="Filter projects"><button data-filter="all" aria-pressed="true">All work</button><button data-filter="production" aria-pressed="false">Web applications</button><button data-filter="ai" aria-pressed="false">Applied AI</button><button data-filter="opensource" aria-pressed="false">Open source</button><button data-filter="tooling" aria-pressed="false">Developer tools</button><button data-filter="evaluation" aria-pressed="false">AI evaluation</button></div><p class="sr-only" id="filter-status" aria-live="polite"></p><div class="project-catalogue-grid">${data.projects.map(projectCard).join("")}</div></section><section class="wrap section additional-work"><p class="eyebrow">Additional project experience</p><h2>Making complex data<br><em>visible.</em></h2>${data.additional_work.map((p) => `<article><div><h3>${esc(p.title)}</h3><p class="role body-copy">${esc(p.role)}</p></div><p class="body-copy">${esc(p.summary)}</p></article>`).join("")}</section>${contactBand}`;
const about = `<section class="about-intro wrap page-heading"><div><p class="eyebrow">The person behind the work</p><h1>Curious by nature.<br>An engineer<br><em>by practice.</em></h1><p class="body-copy">I’m Mitanshu, a full-stack engineer based in Indore, India. I work across product interfaces, backend systems and the space where AI can make everyday work more useful.</p></div><div class="about-portrait"><img src="/assets/mitanshu-portrait-brush-v3.png" alt="Editorial portrait of ${esc(data.name)}" width="1184" height="1328"></div></section><section class="wrap section approach"><p class="eyebrow">How I work</p><h2>From understanding<br>to <em>ownership.</em></h2><div class="approach-grid"><article><h3>Understand the workflow.</h3><p class="body-copy">Start with the people, the existing process and the constraints. The right data model begins with the right questions.</p></article><article><h3>Connect the whole product.</h3><p class="body-copy">Work across APIs, interfaces, background jobs and integrations so each feature fits the system around it.</p></article><article><h3>Make it maintainable.</h3><p class="body-copy">Use testing, clear boundaries and evidence from real behaviour to support the next change as well as the current one.</p></article></div></section><section class="experience-section"><div class="wrap section experience-grid"><div><p class="eyebrow">Experience</p><h2>Built through<br><em>practice.</em></h2></div><div class="timeline"><article><p class="eyebrow">March 2023 – present</p><h3>Shriffle Technologies</h3><p class="role body-copy">Current role: Senior Software Developer</p><p class="body-copy">Production web applications across HR and payroll, community platforms and social commerce. Responsibilities span backend development, interfaces, integrations and feature delivery.</p><p class="experience-links body-copy">${a("/work/hrms-erp/", "HRMS ERP", "text-link")} ${a("/work/nowincluded/", "NowIncluded", "text-link")} ${a("/work/flixoolive/", "Flixoolive", "text-link")}</p></article><article><p class="eyebrow">Professional contract</p><h3>AI model evaluation</h3><p class="role body-copy">Through Turing</p><p class="body-copy">Coding-agent evaluation, failing-test diagnosis, tool-use tasks and rubric development, alongside trainer and calibration responsibilities.</p>${a("/work/ai-model-evaluation/", "Explore my evaluation work", "text-link")}</article><article><p class="eyebrow">2019 – 2023</p><h3>Bachelor of Technology</h3><p class="body-copy">SKITM, Indore</p></article></div></div></section><section class="wrap section mentoring-section"><p class="eyebrow">Beyond delivery</p><h2>Sharing what<br>I <em>learn.</em></h2><div class="mentoring-grid"><article><h3>Team leadership</h3><p class="body-copy">Led team Overcortex on OneBrain, connecting product requirements and architecture decisions with reviews, CI and deployment.</p>${a("/work/onebrain/", "Explore OneBrain", "text-link")}</article><article><h3>Agent skills & QA</h3><p class="body-copy">Delivered a 25-slide talk on AI efficiency with agent skills and set up a shared team repository with seven skills. Built reusable PR review and sanity-testing workflows.</p>${a("/work/ship-brief/", "Explore Ship Brief", "text-link")}</article><article><h3>Mentoring</h3><p class="body-copy">Created Ruby training material, reasoning exercises and a multi-file Inventory Management System project for a junior developer. Explored Ruby memory management with ObjectSpace and GC diagnostics.</p></article></div></section><section class="wrap section stack-section"><p class="eyebrow">Tools of the trade</p><h2>A stack in service<br>of the <em>problem.</em></h2><div class="stack-groups"><div><h3>Applications</h3><p class="body-copy">Ruby on Rails · React · TypeScript · Python · FastAPI · Hotwire</p></div><div><h3>Data & workflows</h3><p class="body-copy">PostgreSQL · Redis · Sidekiq · REST APIs · WebSockets</p></div><div><h3>Quality & delivery</h3><p class="body-copy">RSpec · Git · GitHub Actions · Docker · Cloud deployment</p></div></div></section>${contactBand}`;
const contact = `<section class="contact-page wrap page-heading"><p class="eyebrow">Get in touch</p><h1>Good work starts<br>with a <em>conversation.</em></h1><p class="body-copy">Have a role, a project or an engineering problem in mind? Tell me a little about it.</p><div class="contact-email"><a href="mailto:${esc(data.email)}">${esc(data.email)}</a><button id="copy-email" data-email="${esc(data.email)}" aria-label="Copy email address">Copy email</button></div><p class="copy-status body-copy" id="copy-status" role="status"></p><div class="contact-options"><a href="mailto:${esc(data.email)}?subject=Let%E2%80%99s%20discuss%20a%20role"><span>For teams hiring</span><h2>Let’s discuss a role.</h2><p class="body-copy">Share the team, the role and what you’re building.</p></a><a href="mailto:${esc(data.email)}?subject=Let%E2%80%99s%20discuss%20a%20project"><span>For project enquiries</span><h2>Let’s discuss the work.</h2><p class="body-copy">Share the problem, scope and the timeline you have in mind.</p></a></div><div class="contact-links">${a(data.linkedin, "LinkedIn", "text-link")}${a(data.github, "GitHub", "text-link")}</div></section>`;
function caseStudy(p) {
  const next =
    data.projects[(data.projects.indexOf(p) + 1) % data.projects.length];
  return `<section class="case-heading wrap page-heading">${a("/work/", "All work", "back-link")}<p class="eyebrow">${esc(p.category)}</p><h1>${esc(p.title)}</h1><p class="case-subtitle body-copy">${esc(p.headline)}</p><p class="case-intro body-copy">${esc(p.summary)}</p><div class="case-meta"><div><span>My role</span><strong>${esc(p.role)}</strong></div><div><span>${p.kind === "evaluation" ? "Tools & focus" : "Stack & tools"}</span><strong>${esc(p.stack.join(" · "))}</strong></div></div></section><div class="wrap case-art">${p.workflow ? workflow(p) : visual(p)}</div><section class="case-body wrap section"><aside><p class="eyebrow">In this story</p><a href="#context">The context</a><a href="#ownership">My contribution</a><a href="#decisions">Technical work</a><a href="#outcome">The outcome</a></aside><div class="case-prose"><section id="context"><p class="eyebrow">The context</p><h2>Where it <em>started.</em></h2><p class="body-copy">${esc(p.context)}</p></section><section id="ownership"><p class="eyebrow">My contribution</p><h2>What I <em>owned.</em></h2><p class="body-copy">${esc(p.ownership)}</p><ul class="contribution-highlights">${p.highlights.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section><section id="decisions"><p class="eyebrow">Technical work</p><h2>Inside the <em>implementation.</em></h2><div class="technical-details">${p.details.map(([h, b]) => `<article><h3>${esc(h)}</h3><p class="body-copy">${esc(b)}</p></article>`).join("")}</div></section><section id="outcome"><p class="eyebrow">The outcome</p><h2>What came <em>together.</em></h2><p class="body-copy">${esc(p.outcome)}</p>${p.link ? a(p.link, esc(p.linkLabel || "Visit project"), "button") : ""}</section></div></section><section class="next-project wrap"><p class="eyebrow">Keep exploring</p><a href="/work/${next.slug}/"><h2>${esc(next.title)}</h2><span>Explore the next story</span></a></section>`;
}
const publishedSlugs = new Set(data.projects.map((project) => project.slug));
// Output paths are fixed page routes or project slugs validated by loadContent.
function write(path, html) {
  html = html.replace(/<a\b[^>]*href="\/work\/([^"/]+)\/"[^>]*>([\s\S]*?)<\/a>/g,
    (link, slug, label) => publishedSlugs.has(slug) ? link : label);

  fs.mkdirSync("dist/" + path, { recursive: true });
  fs.writeFileSync("dist/" + path + "/index.html", html);
}
write(
  "",
  shell(
    `${data.name} — Full-stack engineer`,
    `Web applications, developer tools and AI-powered products. Explore selected work by ${data.name}.`,
    "Home",
    home,
  ),
);
write(
  "work",
  shell(
    `Work — ${data.name}`,
    "Projects and technical case studies across HRMS ERP, digital health, social commerce, applied AI and developer tooling.",
    "Work",
    work,
  ),
);
write(
  "about",
  shell(
    `About — ${data.name}`,
    "My approach, experience and the tools behind the work.",
    "About",
    about,
  ),
);
write(
  "contact",
  shell(
    `Contact — ${data.name}`,
    "Get in touch about engineering roles and project enquiries.",
    "Contact",
    contact,
  ),
);
for (const p of data.projects)
  write(
    "work/" + p.slug,
    shell(p.title + ` — ${data.name}`, p.summary, "Work", caseStudy(p)),
  );
fs.writeFileSync(
  "dist/404.html",
  shell(
    `Page not found — ${data.name}`,
    "This page could not be found.",
    "",
    `<section class="page-heading wrap"><p class="eyebrow">Page not found</p><h1>A small <em>detour.</em></h1><p class="body-copy">That page isn’t here. Let’s get you back to the work.</p>${a("/", "Back to home", "button")}</section>`,
  ),
);
// Preserve existing case-study bookmarks after the product rename.
if (publishedSlugs.has("hrms-erp")) write(
  "work/shriffle-erp",
  shell(
    `HRMS ERP — ${data.name}`,
    "Continue to the HRMS ERP case study.",
    "Work",
    `<section class="page-heading wrap"><h1>HRMS ERP</h1><p class="body-copy">This case study has moved.</p>${a("/work/hrms-erp/", "Read the case study", "button")}</section>`,
  ).replace(
    "</head>",
    '<meta name="robots" content="noindex"><link rel="canonical" href="/work/hrms-erp/"><meta http-equiv="refresh" content="0;url=/work/hrms-erp/"></head>',
  ),
);
fs.writeFileSync("dist/robots.txt", "User-agent: *\nAllow: /\n");
console.log(
  `Built ${data.projects.length} detailed work pages, 4 main pages, a legacy redirect and a 404 page.`,
);
