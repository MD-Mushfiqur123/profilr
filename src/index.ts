#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "fs";
import { resolve } from "path";
import { Command } from "commander";
import chalk from "chalk";
import { createInterface } from "readline";

const program = new Command();

program
  .name("profilr")
  .description("Generate a beautiful GitHub profile README in seconds.")
  .version("1.0.0")
  .option("-u, --username <username>", "GitHub username")
  .option("-o, --output <path>", "Output path (default: ./README.md)")
  .option("-y, --yes", "Skip prompts, use defaults")
  .action(async (options) => {
    const username = options.username || (await ask("GitHub username: "));
    const output = options.output || "./README.md";

    console.log(chalk.cyan(`\n  profilr — generating profile for ${username}\n`));

    const includeStats = options.yes || (await confirm("Include GitHub stats?"));
    const includeLanguages = options.yes || (await confirm("Include top languages?"));
    const includeBlog = options.yes || (await confirm("Include blog/personal site?"));
    const includeSocial = options.yes || (await confirm("Include social links?"));
    const includeTech = options.yes || (await confirm("Include tech stack?"));
    const style = options.yes ? "modern" : await choose("Choose style:", ["modern", "minimal", "retro"]);

    const blog = includeBlog ? await ask("Blog URL (optional): ") : "";
    const twitter = includeSocial ? await ask("Twitter/X username (optional): ") : "";
    const linkedin = includeSocial ? await ask("LinkedIn username (optional): ") : "";
    const website = includeSocial ? await ask("Website URL (optional): ") : "";

    const techStack = includeTech ? await ask("Tech stack (comma separated, e.g. TypeScript,React,Node): ") : "";
    const techs = techStack ? techStack.split(",").map((s: string) => s.trim()).filter(Boolean) : [];

    const readme = generateReadme({
      username,
      blog,
      twitter,
      linkedin,
      website,
      techs,
      includeStats,
      includeLanguages,
      style: style as "modern" | "minimal" | "retro",
    });

    mkdirSync(resolve(output).replace(/[^/\\]*$/, ""), { recursive: true });
    writeFileSync(resolve(output), readme, "utf-8");

    console.log(chalk.green(`  ✓ Profile README saved to ${resolve(output)}\n`));
    console.log(chalk.dim("  Next steps:"));
    console.log(chalk.dim("  1. Create a repo named: " + chalk.white(`${username}/${username}`)));
    console.log(chalk.dim("  2. Add this README.md as the main file"));
    console.log(chalk.dim("  3. It will appear on your GitHub profile!\n"));
  });

program.parse();

function generateReadme(opts: {
  username: string;
  blog: string;
  twitter: string;
  linkedin: string;
  website: string;
  techs: string[];
  includeStats: boolean;
  includeLanguages: boolean;
  style: "modern" | "minimal" | "retro";
}): string {
  const { username, blog, twitter, linkedin, website, techs, includeStats, includeLanguages, style } = opts;

  const greeting = style === "retro" ? "Hey there" : style === "minimal" ? "Hi" : "Hello there";
  const divider = style === "retro" ? "=" : style === "minimal" ? "-" : "—";

  let md = "";

  // Header
  if (style === "modern") {
    md += `<div align="center">\n\n`;
    md += `# 👋 ${greeting}, I'm **${username}**\n\n`;
    if (website) md += `🌐 ${website}\n\n`;
    md += `</div>\n\n`;
    md += `${divider.repeat(40)}\n\n`;
  } else if (style === "retro") {
    md += `\n${divider.repeat(50)}\n`;
    md += `  ${greeting}, traveller! I'm ${username}\n`;
    md += `${divider.repeat(50)}\n\n`;
  } else {
    md += `# ${greeting}! I'm ${username}\n\n`;
  }

  // About
  md += `## 🧑‍💻 About Me\n\n`;
  md += `- 🔭 I'm currently working on exciting projects\n`;
  md += `- 🌱 I'm currently learning new technologies\n`;
  md += `- 💬 Ask me about anything tech-related\n`;
  if (blog) md += `- 📝 I write on [${blog}](${blog})\n`;
  md += `- ⚡ Fun fact: I love open source\n\n`;

  // Tech Stack
  if (techs.length > 0) {
    md += `## 🛠️ Tech Stack\n\n`;
    if (style === "modern") {
      md += `<div align="center">\n\n`;
      for (const tech of techs) {
        md += `  <img src="https://img.shields.io/badge/${tech}-informational?style=flat&logo=${tech.toLowerCase()}&logoColor=white&color=2bbc8a" alt="${tech}" />\n`;
      }
      md += `\n</div>\n\n`;
    } else {
      md += `${techs.map((t) => `- ${t}`).join("\n")}\n\n`;
    }
  }

  // GitHub Stats
  if (includeStats) {
    md += `## 📊 GitHub Stats\n\n`;
    if (style === "modern") {
      md += `<div align="center">\n\n`;
      md += `  <img src="https://github-readme-stats.vercel.app/api?username=${username}&show_icons=true&theme=radical&hide_border=true" width="49%" />\n`;
      md += `  <img src="https://github-readme-streak-stats.herokuapp.com/?user=${username}&theme=radical&hide_border=true" width="49%" />\n`;
      md += `\n</div>\n\n`;
    } else {
      md += `![${username}'s GitHub stats](https://github-readme-stats.vercel.app/api?username=${username}&show_icons=true&theme=radical)\n\n`;
    }
  }

  // Top Languages
  if (includeLanguages) {
    md += `## 🔝 Top Languages\n\n`;
    if (style === "modern") {
      md += `<div align="center">\n\n`;
      md += `  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=${username}&layout=compact&theme=radical&hide_border=true" width="50%" />\n`;
      md += `\n</div>\n\n`;
    } else {
      md += `![Top Languages](https://github-readme-stats.vercel.app/api/top-langs/?username=${username}&layout=compact&theme=radical)\n\n`;
    }
  }

  // Connect
  const hasSocial = twitter || linkedin || website;
  if (hasSocial) {
    md += `## 🤝 Connect with Me\n\n`;
    if (style === "modern") {
      md += `<div align="center">\n\n`;
      if (twitter) md += `  <a href="https://twitter.com/${twitter}"><img src="https://img.shields.io/badge/Twitter-${twitter}-blue?style=flat&logo=twitter" /></a>\n`;
      if (linkedin) md += `  <a href="https://linkedin.com/in/${linkedin}"><img src="https://img.shields.io/badge/LinkedIn-${linkedin}-blue?style=flat&logo=linkedin" /></a>\n`;
      if (website) md += `  <a href="${website}"><img src="https://img.shields.io/badge/Website-%40${encodeURIComponent(website)}-blue?style=flat" /></a>\n`;
      md += `\n</div>\n\n`;
    } else {
      if (twitter) md += `- [Twitter/X](https://twitter.com/${twitter})\n`;
      if (linkedin) md += `- [LinkedIn](https://linkedin.com/in/${linkedin})\n`;
      if (website) md += `- [Website](${website})\n`;
      md += `\n`;
    }
  }

  // Footer
  if (style === "modern") {
    md += `${divider.repeat(40)}\n\n`;
    md += `<div align="center">\n\n`;
    md += `  ⭐️ From [${username}](https://github.com/${username})\n\n`;
    md += `</div>\n`;
  } else if (style === "retro") {
    md += `${divider.repeat(50)}\n`;
    md += `  Thanks for visiting! — ${username}\n`;
    md += `${divider.repeat(50)}\n`;
  }

  return md;
}

// Interactive prompts
function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); resolve(a); }));
}

async function confirm(question: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(chalk.dim(`${question} (Y/n): `), (a) => { rl.close(); resolve(!a || a.toLowerCase() === "y"); }));
}

async function choose(question: string, options: string[]): Promise<string> {
  console.log(chalk.dim(`\n${question}`));
  options.forEach((o, i) => console.log(chalk.dim(`  ${i + 1}. ${o}`)));
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(chalk.dim("Choice (1-3): "), (a) => { rl.close(); const idx = parseInt(a) - 1; resolve(options[idx] || options[0]); }));
}
