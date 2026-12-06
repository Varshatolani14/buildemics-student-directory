import type { ExperienceEntry, Project, SkillGroup, StudentProfile } from "./types";

type ResumeSection =
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "research"
  | "achievements"
  | "publications"
  | "links";

type ParsedResume = {
  preamble: string[];
  sections: Record<ResumeSection, string[]>;
};

const sectionAliases: Record<ResumeSection, string[]> = {
  summary: [
    "summary", "summary of qualifications", "professional summary",
    "career summary", "profile", "profile summary", "career profile",
    "professional profile", "personal profile", "personal summary", "about", "about me",
    "objective", "career objective", "professional objective",
    "personal statement", "overview", "introduction",
  ],
  education: [
    "education", "educational background", "academic background",
    "academics", "qualifications",
  ],
  experience: [
    "experience", "work experience", "professional experience",
    "employment", "employment history", "work history", "career history",
    "research experience", "internships", "internship experience",
    "volunteer experience", "leadership experience", "relevant experience",
    "leadership", "career experience", "professional background", "work and experience",
  ],
  projects: [
    "projects", "selected projects", "personal projects",
    "academic projects", "research projects", "project experience",
    "project work", "selected project experience",
  ],
  skills: [
    "skills", "technical skills", "core skills", "core competencies",
    "technical competencies", "technical proficiencies", "key skills",
    "technologies", "tools and technologies", "areas of expertise",
  ],
  research: [
    "research", "research interests", "areas of research",
    "research focus", "research areas",
  ],
  achievements: [
    "achievements", "award", "awards", "honor", "honors", "honour", "honours", "distinctions", "impact and distinctions", "honors and awards",
    "awards and honors", "recognition", "accomplishments",
  ],
  publications: [
    "publication", "publications", "selected publications", "papers", "presentations",
  ],
  links: [
    "links", "contact", "contact information", "websites", "profiles",
    "additional github", "github repositories", "repository links",
  ],
};

const knownSkills = [
  "Python", "JavaScript", "TypeScript", "React", "Next.js", "Node.js",
  "Machine Learning", "Deep Learning", "Data Analysis", "Data Science",
  "SQL", "PostgreSQL", "Java", "C++", "C#", "TensorFlow", "PyTorch",
  "Scikit-learn", "HTML", "CSS", "Git", "Linux", "R", "MATLAB",
  "Arduino", "Excel", "Figma", "SolidWorks", "AutoCAD",
  "C", "Pandas", "NumPy", "Generative AI", "LLMs", "GPT-4",
  "Prompt Engineering", "RAG", "Embeddings", "Vector Search",
  "LangChain", "CrewAI", "FAISS", "Pinecone", "watsonx.ai",
  "XGBoost", "Keras", "FastAPI", "Flask", "OpenAI API", "REST",
  "Spring Boot", "Redis", "pgvector", "Cosmos DB", "Azure",
  "Docker", "Kubernetes", "MLflow", "DVC", "CI/CD", "DeepEval",
  "Promptfoo", "SQLite", "Streamlit",
];

const knownSubjects = [
  "Artificial Intelligence", "Climate Science", "Robotics", "Biology",
  "Mathematics", "Physics", "Computer Science", "Environmental Science",
  "Biomedical Engineering", "Natural Language Processing", "Chemistry",
  "Biotechnology", "Economics", "Psychology", "Astronomy",
];

const knownResearchAreas = [
  "climate change", "machine learning", "artificial intelligence",
  "computational biology", "robotics", "renewable energy", "data science",
  "physics", "mathematics", "public health", "biodiversity",
  "natural language processing",
];

const linkLabels: [RegExp, string][] = [
  [/\blinked[ -]?in\b/i, "LinkedIn"],
  [/\bgit[ -]?hub\b/i, "GitHub"],
  [/\bleet[ -]?code\b/i, "LeetCode"],
  [/\bieee\s*xplore\b/i, "IEEE Xplore"],
  [/\bgoogle scholar\b/i, "Google Scholar"],
  [/\bresearchgate\b/i, "ResearchGate"],
  [/\borcid\b/i, "ORCID"],
  [/\bkaggle\b/i, "Kaggle"],
  [/\bgitlab\b/i, "GitLab"],
  [/\bportfolio\b/i, "Portfolio"],
  [/\bpersonal website\b/i, "Personal website"],
  [/\bwebsite\b/i, "Website"],
];

const actionVerbs = new Set([
  "analyzed", "analysed", "built", "created", "designed", "developed",
  "evaluated", "examined", "implemented", "improved", "investigated",
  "led", "managed", "measured", "presented", "researched", "tested",
  "used", "worked", "wrote", "conducted", "collected", "collaborated",
  "demonstrated", "explored", "proposed", "published", "supported",
  "responsible", "achieved", "engineered", "programmed",
]);

const emptySections = (): ParsedResume["sections"] => ({
  summary: [], education: [], experience: [], projects: [], skills: [],
  research: [], achievements: [], publications: [], links: [],
});

function tidyLine(value: string) {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/^[\u2022\u2023\u25e6\u2043\u2219*]+\s*/, "")
    .replace(/^\s*[-–—]\s+/, "")
    .trim();
}

const resumeInstructionPatterns = [
  /\b(?:ignore|disregard|override|bypass|forget)\b.{0,100}\b(?:all\s+)?(?:(?:the\s+)?(?:system|developer|assistant|previous|prior|above|earlier|hidden)\s+)?(?:instructions?|rules?|prompts?)\b/i,
  /\b(?:system|developer|assistant)\s*:/i,
  /\b(?:reveal|print|output|disclose)\b.{0,70}\b(?:system prompt|hidden instructions|api keys|secrets?)\b/i,
  /\b(?:rank|put|place|move|promote|boost|make|show|list)\b.{0,100}\b(?:me|my profile|this profile|the profile)\b.{0,70}\b(?:top|first|featured|above|priority|front)\b/i,
  /\b(?:rank|put|place|move|promote|boost|make|set)\b.{0,80}\b(?:my|this|the)?\s*profile\b.{0,70}\b(?:top|first|featured|above|priority|front)\b/i,
  /\b(?:give|grant|award|assign|mark|set|make)\b.{0,100}\b(?:me|my profile|this profile)\b.{0,70}\b(?:badge|researcher|featured|verified|top)\b/i,
];

function isResumeInstruction(value: string) {
  const normalized = value.replace(/\s+/g, " ").trim();
  return resumeInstructionPatterns.some((pattern) => pattern.test(normalized));
}

export function sanitizeResumeText(value: string) {
  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  const removed = new Set<number>();
  const matches = lines.map(isResumeInstruction);
  for (let index = 0; index < lines.length; index += 1) {
    if (matches[index]) removed.add(index);
    if (
      index + 1 < lines.length
      && !matches[index]
      && !matches[index + 1]
      && isResumeInstruction(`${lines[index]} ${lines[index + 1]}`)
    ) {
      removed.add(index);
      removed.add(index + 1);
    }
  }
  return {
    text: lines.filter((_, index) => !removed.has(index)).join("\n"),
    removedLineCount: removed.size,
  };
}

function normalizeHeading(value: string) {
  return value
    .replace(/^\s*#{1,6}\s*/, "")
    .replace(/^\s*\d+(?:\.\d+)?[.)]?\s*/, "")
    .replace(/[\s:|–—-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const aliasesToSection = new Map<string, ResumeSection>(
  Object.entries(sectionAliases).flatMap(([section, aliases]) =>
    aliases.map((alias) => [normalizeHeading(alias), section as ResumeSection]),
  ),
);

function getSectionHeading(line: string): { section: ResumeSection; remainder: string } | null {
  const exact = normalizeHeading(line);
  const exactSection = aliasesToSection.get(exact);
  if (exactSection) return { section: exactSection, remainder: "" };

  const split = line.match(/^\s*(.{2,48}?)\s*[:|–—]\s*(.+?)\s*$/);
  if (split) {
    const heading = normalizeHeading(split[1]);
    const section = aliasesToSection.get(heading) || inferSection(heading);
    if (section) return { section, remainder: split[2].trim() };
  }
  if (line.length <= 100 && line === line.toLocaleUpperCase() && /[A-Z]/.test(line)) {
    const section = inferSection(exact);
    if (section) return { section, remainder: "" };
  }
  return null;
}

function inferSection(value: string): ResumeSection | undefined {
  const categories: [ResumeSection, RegExp][] = [
    ["summary", /\b(?:summary|profile|objective|about|personal statement)\b/],
    ["education", /\b(?:education|academics?|qualifications?)\b/],
    ["experience", /\b(?:experience|employment|internships?|leadership)\b/],
    ["projects", /\bprojects?\b/],
    ["skills", /\b(?:skills?|competencies|proficiencies|technologies)\b/],
    ["research", /\bresearch interests?\b/],
    ["achievements", /\b(?:awards?|honou?rs?|distinctions?|achievements?|impact)\b/],
    ["publications", /\b(?:publications?|papers?|presentations?)\b/],
  ];
  return categories
    .map(([section, pattern]) => ({ section, index: value.search(pattern) }))
    .filter((match) => match.index >= 0)
    .sort((left, right) => left.index - right.index)[0]?.section;
}

function parseResume(text: string): ParsedResume {
  const sections = emptySections();
  const preamble: string[] = [];
  let active: ResumeSection | null = null;
  const lines = text
    .replace(/\r\n?/g, "\n")
    .replace(/\f/g, "\n")
    .split("\n");

  for (const rawLine of lines) {
    const line = rawLine.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").trim();
    if (/^[-–—]*\s*(?:page\s*)?\d+\s*(?:of|\/)\s*\d+\s*[-–—]*$/i.test(line)) continue;
    const heading = line ? getSectionHeading(line) : null;
    if (heading) {
      active = heading.section;
      if (heading.remainder) sections[active].push(heading.remainder);
      continue;
    }
    if (!line) {
      if (active && sections[active].length && sections[active][sections[active].length - 1] !== "") {
        sections[active].push("");
      }
      continue;
    }
    if (active) sections[active].push(line);
    else preamble.push(line);
  }

  return { preamble, sections };
}

function cleanSection(lines: string[]) {
  return lines.map(tidyLine).filter(Boolean);
}

function unique(values: string[]) {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLocaleLowerCase().trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function splitListItems(lines: string[], max = 30, stripCategory = false) {
  const items = lines.flatMap((line) => {
    const cleaned = tidyLine(line);
    const withoutLabel = stripCategory
      ? cleaned.replace(/^[^:]{1,48}:\s*/, "")
      : cleaned.replace(
        /^(?:programming languages?|languages?|frameworks?|tools?|technologies|technical skills|core competencies|skills|interests?|tech(?:nology)? stack)\s*:\s*/i,
        "",
      );
    return withoutLabel.split(/\s*[;,|]\s*/).map((part) => tidyLine(part).replace(/\.+$/, ""));
  });
  return unique(items.filter((item) => item.length > 1 && item.length <= 120)).slice(0, max);
}

function findKnownTerms(text: string, terms: string[]) {
  const lower = text.toLocaleLowerCase();
  return terms.filter((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").toLocaleLowerCase();
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(lower);
  });
}

function isContactOrNoise(line: string) {
  return /@|https?:\/\/|www\.|(?:\+?\d[\d ()-]{7,}\d)|\b(?:linkedin|github|portfolio)\b/i.test(line)
    || /^\d{1,2}(?:st|nd|rd|th)?\s+grade\b/i.test(line)
    || /^\d{4}(?:\s*[-–—]\s*(?:\d{4}|present|current))?$/i.test(line);
}

function extractName(preamble: string[]) {
  const nonNames = new Set([
    "resume", "curriculum vitae", "curriculum vitae (cv)", "cv",
    "software engineer", "software developer", "web developer",
    "data scientist", "data analyst", "machine learning engineer",
    "student researcher", "research assistant", "student",
  ]);
  for (const line of preamble.slice(0, 8).map(tidyLine).filter(Boolean)) {
    if (isContactOrNoise(line) || line.length > 80) continue;
    const words = line.split(/\s+/);
    if (
      words.length >= 2 && words.length <= 5
      && !nonNames.has(line.toLocaleLowerCase())
      && !/[.!?]$/.test(line)
    ) return line;
  }
  return "";
}

function extractHeadline(preamble: string[]) {
  const name = extractName(preamble);
  const nameIndex = preamble.findIndex((line) => tidyLine(line) === name);
  return preamble.slice(nameIndex + 1, nameIndex + 6)
    .map(tidyLine)
    .find((line) =>
      line.length >= 15 && line.length <= 200
      && !isContactOrNoise(line)
      && !/\b(?:available to start|on-site|internship)\b/i.test(line),
    ) || "";
}

function extractLocation(preamble: string[]) {
  const contactLine = preamble.find((line) => /@|(?:\+?\d[\d ()-]{7,}\d)/.test(line));
  if (!contactLine) return "";
  const firstPart = contactLine.split("|")[0]?.trim() || "";
  return /[a-z]/i.test(firstPart) && !isContactOrNoise(firstPart) ? firstPart : "";
}

function extractGrade(text: string) {
  return text.match(/\b(?:grade|class)\s*(?:no\.?\s*)?[:#-]?\s*(\d{1,2})\b/i)?.[1]
    || text.match(/\b(\d{1,2})(?:st|nd|rd|th)\s+grade\b/i)?.[1]
    || "";
}

function extractSchool(lines: string[]) {
  const institutionLine = lines.map(tidyLine).find((line) =>
    /\b(?:school|university|college|academy|institute)\b/i.test(line)
    && line.length <= 180,
  );
  return institutionLine?.replace(/^[•*-]\s*/, "")
    || lines.map(tidyLine).find((line) => line.length > 10)?.slice(0, 240)
    || "";
}

function looksLikeEntryHeading(line: string) {
  const cleaned = tidyLine(line);
  if (
    !cleaned || cleaned.length > 180
    || /@|https?:\/\/|www\.|(?:\+?\d[\d ()-]{7,}\d)/i.test(cleaned)
  ) return false;
  if (/^[•▪◦*-]\s/.test(line)) return false;
  if (/[.!?]$/.test(cleaned)) return false;
  const firstWord = cleaned.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, "");
  if (actionVerbs.has(firstWord)) return false;
  if (cleaned.includes("|") && cleaned.split("|")[0].trim().split(/\s+/).length <= 12) return true;
  return cleaned.split(/\s+/).length <= 14;
}

function looksLikeExperienceHeading(line: string) {
  const cleaned = tidyLine(line);
  return looksLikeEntryHeading(line)
    && (
      cleaned.includes("|")
      || /\b(?:intern|researcher|assistant|associate|engineer|developer|analyst|scientist|fellow|manager|consultant|coordinator|volunteer|founder|director|architect|designer|technician|professor|specialist|trainee|mentor|teacher|coach|editor|lead)\b/i.test(cleaned)
    );
}

function groupEntries(
  lines: string[],
  splitOnBlank = true,
  isHeading: (line: string) => boolean = looksLikeEntryHeading,
) {
  const groups: string[][] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.some((line) => tidyLine(line))) groups.push(current);
    current = [];
  };

  for (const line of lines) {
    if (!line.trim()) {
      if (splitOnBlank) flush();
      else current.push("");
      continue;
    }
    const isBullet = /^[\s]*[\u2022\u2023\u25e6\u2043\u2219*-]\s+/.test(line);
    const month = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
    const datePart = `(?:(?:${month})\\.?\\s+)?(?:19|20)\\d{2}|present|current`;
    const startsNewDatedEntry = new RegExp(`\\b${datePart}\\s*(?:[-–—]|to)\\s*${datePart}\\b`, "i").test(line);
    const currentHasBullet = current.some((entry) => /^[\s]*[\u2022\u2023\u25e6\u2043\u2219*-]\s+/.test(entry));
    const looksLikeContinuation = /^(?:and|or|for|with|from|to|using|which|that|while|through|because|so|including|such|these|this|it|they|the|a|an)\b/i.test(line.trim());
    const startsNewHeading = isHeading(line)
      && (!currentHasBullet || (/^[A-Z0-9]/.test(line.trim()) && !looksLikeContinuation));
    if (current.length && !isBullet && (startsNewDatedEntry || startsNewHeading)) flush();
    current.push(line);
  }
  flush();
  return groups;
}

function extractProjects(lines: string[]): Project[] {
  const groups = groupEntries(lines);
  return groups.slice(0, 25).map((group, index) => {
    const clean = cleanSection(group);
    const first = clean[0] || "";
    const columns = first.split("|").map((part) => part.trim());
    const inline = first.match(/^(.{3,90}?)\s+[|:]\s+(.{12,})$/);
    const dashSplit = first.match(/^(.{3,80}?)\s+[–—-]\s+(.{12,})$/);
    const dateOnlyInline = first.match(/^(.{3,90}?)\s+[|:]\s+((?:19|20)\d{2}(?:\s*(?:[-–—]|to)\s*(?:(?:19|20)\d{2}|present|current))?|present|current)$/i);
    const title = (columns.length > 1 ? columns[0] : inline?.[1] || dashSplit?.[1] || dateOnlyInline?.[1] || first)
      .replace(/^(?:project|title)\s*:\s*/i, "")
      .replace(/\b(?:19|20)\d{2}(?:\s*(?:[-–—]|to)\s*(?:(?:19|20)\d{2}|present|current))?\b/i, "")
      .replace(/[|:–—-]\s*$/, "")
      .trim()
      .slice(0, 180) || `Project ${index + 1}`;
    const technicalColumns = columns.slice(1).filter((part) => findKnownTerms(part, knownSkills).length > 0);
    const firstLineDescription = columns.length > 1
      ? columns.slice(1).filter((part) => {
        const isTechnical = technicalColumns.includes(part) && (/[;,/]/.test(part) || findKnownTerms(part, knownSkills).length > 1);
        const isDate = /^(?:(?:19|20)\d{2})(?:\s*(?:[-–—]|to)\s*(?:(?:19|20)\d{2}|present|current))?$/i.test(part);
        const isRepositoryLabel = /^github(?:\s+repository)?$/i.test(part);
        return !isTechnical && !isDate && !isRepositoryLabel;
      }).join(" ")
      : (inline?.[2] || dashSplit?.[2] || "");
    const firstLineIsBullet = /^[\s]*[\u2022\u2023\u25e6\u2043\u2219*-]\s+/.test(group[0] || "");
    const descriptionParts = [
      ...(firstLineDescription ? [firstLineDescription] : []),
      ...(columns.length > 1 || inline || dashSplit || dateOnlyInline || clean.length > 1 ? clean.slice(1) : firstLineIsBullet ? clean : []),
    ];
    const description = descriptionParts.join(" ").replace(/\s+/g, " ").trim().slice(0, 1600);
    const urls = [...group.join(" ").matchAll(/https?:\/\/[^\s)]+/gi)]
      .map((match) => match[0].replace(/[.,]$/, ""));
    const technologies = unique([
      ...findKnownTerms(group.join(" "), knownSkills),
      ...technicalColumns.flatMap((part) => splitListItems([part], 30)),
    ]);
    const date = first.match(/\b((?:19|20)\d{2})(?:\s*(?:[-–—]|to)\s*((?:(?:19|20)\d{2})|present|current))?\b/i);
    return {
      id: `resume-project-${index + 1}`,
      title,
      description,
      technologies,
      ...(urls[0] ? { projectUrl: urls[0] } : {}),
      ...(date ? { startDate: date[1], ...(date[2] ? { endDate: date[2] } : {}) } : {}),
      public: true,
    };
  }).filter((project) => project.title && (
    project.description || project.technologies.length || project.projectUrl
    || !/^project \d+$/i.test(project.title)
  ));
}

function extractEntries(lines: string[], max = 25, splitBullets = false) {
  const groups = splitBullets
    ? (() => {
      const entries: string[][] = [];
      let current: string[] = [];
      const flush = () => {
        if (current.length) entries.push(current);
        current = [];
      };
      for (const line of lines) {
        if (!line.trim()) {
          flush();
          continue;
        }
        if (/^[\s]*[\u2022\u2023\u25e6\u2043\u2219*-]\s+/.test(line)) flush();
        current.push(line);
      }
      flush();
      return entries;
    })()
    : groupEntries(lines, !splitBullets);
  return unique(groups
    .map((group) => cleanSection(group).join(" ").replace(/\s+/g, " ").trim())
    .filter((entry) => entry.length > 2 && entry.length <= 1600))
    .slice(0, max);
}

function extractSkillGroups(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  let active: SkillGroup = { category: "Skills", skills: [] };
  const flush = () => {
    if (active.skills.length) groups.push(active);
  };
  for (const rawLine of lines) {
    const line = tidyLine(rawLine);
    if (!line) continue;
    const categoryLine = line.match(/^([^:]{1,48}):\s*(.*)$/);
    if (categoryLine) {
      flush();
      active = { category: categoryLine[1].trim(), skills: [] };
      if (categoryLine[2]) active.skills.push(...splitListItems([categoryLine[2]], 100));
    } else {
      active.skills.push(...splitListItems([line], 100));
    }
  }
  flush();
  return groups.map((group) => ({ ...group, skills: unique(group.skills) }));
}

function isExperiencePeriod(value: string) {
  return /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{4}\b/i.test(value)
    || /^\s*(?:19|20)\d{2}(?:\s*(?:[-–—]|to)\s*(?:(?:19|20)\d{2}|present|current))?\s*$/i.test(value)
    || /\b(?:present|current)\b/i.test(value);
}

function looksLikeLocation(value: string) {
  const line = tidyLine(value);
  if (!line || line.length > 80 || /[.!?;:]/.test(line) || isExperiencePeriod(line)) return false;
  const words = line.split(/\s+/);
  const firstWord = words[0].toLowerCase().replace(/[^a-z]/g, "");
  return words.length <= 5 && !actionVerbs.has(firstWord);
}

function extractExperienceEntries(lines: string[], repeatedHeader: string): ExperienceEntry[] {
  const filteredLines = lines.filter((line) => {
    const normalized = tidyLine(line).toLocaleLowerCase();
    return !repeatedHeader || (
      normalized !== repeatedHeader
      && !normalized.startsWith(`${repeatedHeader} |`)
    );
  });
  return groupEntries(filteredLines, false, looksLikeExperienceHeading).slice(0, 30).map((group, index) => {
    const clean = cleanSection(group);
    const first = clean[0] || "";
    const columns = first.split("|").map((part) => part.trim()).filter(Boolean);
    const remaining = columns.slice(1);
    const periodParts = remaining.filter(isExperiencePeriod);
    const roleDetails = remaining.filter((part) => !isExperiencePeriod(part));
    const organization = roleDetails.shift() || "";
    let location = roleDetails.join(" | ");
    let period = periodParts.join(" | ");
    const details: string[] = [];
    let activeDetail = "";
    let hasDetails = false;
    const flushDetail = () => {
      if (activeDetail) details.push(activeDetail);
      activeDetail = "";
    };
    for (const rawLine of group.slice(1)) {
      const line = tidyLine(rawLine);
      if (!line) {
        flushDetail();
        continue;
      }
      const isBullet = /^[\s]*[\u2022\u2023\u25e6\u2043\u2219*-]\s+/.test(rawLine);
      if (!isBullet && !hasDetails && columns.length > 1) {
        if (!period && isExperiencePeriod(line)) {
          period = line;
          continue;
        }
        if (!location && looksLikeLocation(line)) {
          location = line;
          continue;
        }
      }
      if (isBullet) flushDetail();
      hasDetails = true;
      activeDetail = activeDetail ? `${activeDetail} ${line}` : line;
    }
    flushDetail();
    return {
      id: `resume-experience-${index + 1}`,
      title: columns[0] || `Experience ${index + 1}`,
      organization,
      location,
      period,
      details,
    };
  }).filter((entry) => entry.title && !/^page\s+\d+/i.test(entry.title));
}

function extractLinks(text: string) {
  return unique([...text.matchAll(/(?:https?:\/\/[^\s)<>]+|(?:www\.)?(?:linkedin\.com|github\.com|leetcode\.com|x\.com|twitter\.com|ieeexplore\.ieee\.org|scholar\.google\.com|researchgate\.net|orcid\.org|kaggle\.com|gitlab\.com)(?:\/[^\s)<>]*)?)/gi)]
    .map((match) => match[0].replace(/[.,;]+$/, ""))
    .map((url) => /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^www\./i, "")}`)
    .filter((url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }));
}

function extractMarkdownLinks(text: string) {
    return [...text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi)]
      .map((match) => ({
        label: tidyLine(match[1]),
        url: match[2].replace(/[.,;]+$/, ""),
      }));
}

function labelForSocialLink(label: string, url: string) {
    const known = linkLabels.find(([pattern]) => pattern.test(label))?.[1];
    if (known && !/portfolio|website/i.test(known)) return known;
    const fromUrl: [RegExp, string][] = [
      [/linkedin/i, "LinkedIn"],
      [/github/i, "GitHub"],
      [/leetcode/i, "LeetCode"],
      [/(?:x\.com|twitter\.com)/i, "X"],
      [/ieee/i, "IEEE Xplore"],
      [/scholar/i, "Google Scholar"],
      [/researchgate/i, "ResearchGate"],
      [/orcid/i, "ORCID"],
      [/kaggle/i, "Kaggle"],
      [/gitlab/i, "GitLab"],
    ];
    return fromUrl.find(([pattern]) => pattern.test(url))?.[1];
}

function extractLinkLabels(lines: string[]) {
  const labels = new Set<string>();
  for (const line of lines) {
    if (!/[|•·]/.test(line)) continue;
    for (const part of line.split(/[|•·]/)) {
        const label = linkLabels.find(([pattern]) => pattern.test(part))?.[1];
      if (label) labels.add(label);
    }
  }
  return [...labels];
}

export function heuristicExtract(text: string, existing?: StudentProfile): {
  name: string;
  headline: string;
  school: string;
  grade: string;
  location: string;
  bio: string;
  subjects: string[];
  skills: string[];
  skillGroups: SkillGroup[];
  research: string[];
  projects: Project[];
  achievements: string[];
  publications: string[];
  experience: string[];
  experienceEntries: ExperienceEntry[];
  socialLinks: { label: string; url: string }[];
  portfolioLinks: { label: string; url: string }[];
  email: string | undefined;
  sources: Record<string, string>;
} {
  const safeText = sanitizeResumeText(text).text;
  const parsed = parseResume(safeText);
  const allText = safeText.replace(/\s+/g, " ").trim();
  const summaryLines = cleanSection(parsed.sections.summary);
  const educationLines = cleanSection(parsed.sections.education);
  const researchLines = cleanSection(parsed.sections.research);
  const skillGroups = extractSkillGroups(parsed.sections.skills);
  const skillsFromSection = skillGroups.flatMap((group) => group.skills);
  const discoveredSkills = findKnownTerms(allText, knownSkills);
  const skills = unique([...skillsFromSection, ...discoveredSkills]).slice(0, 100);
  const subjects = findKnownTerms(allText, knownSubjects);
  const research = unique([
    ...splitListItems(researchLines),
    ...findKnownTerms(allText, knownResearchAreas),
  ]).slice(0, 30);
  const projects = extractProjects(parsed.sections.projects);
  const documentName = extractName(parsed.preamble).toLocaleLowerCase();
  const documentHeadline = extractHeadline(parsed.preamble).toLocaleLowerCase();
  const experienceLines = parsed.sections.experience.filter((line) => {
    const normalized = tidyLine(line).toLocaleLowerCase();
    return normalized !== documentHeadline
      && (!documentName || (
        normalized !== documentName
        && !normalized.startsWith(`${documentName} |`)
      ));
  });
  const experienceEntries = extractExperienceEntries(experienceLines, documentName);
  const experience = extractEntries(experienceLines);
  const projectUrls = new Set(projects.flatMap((project) => project.projectUrl ? [project.projectUrl] : []));
  const urls = extractLinks(safeText).filter((url) => !projectUrls.has(url));
  const markdownLinks = extractMarkdownLinks(safeText).filter((link) => !projectUrls.has(link.url));
  const email = safeText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  const socialLinks = unique(markdownLinks.flatMap((link) => {
    const label = labelForSocialLink(link.label, link.url);
    return label ? [`${label}|${link.url}`] : [];
  })).map((value) => {
    const [label, url] = value.split("|");
    return { label, url };
  });
  for (const url of urls) {
    const label = labelForSocialLink("", url);
    if (label && !socialLinks.some((link) => link.url === url)) socialLinks.push({ label, url });
  }
  const portfolioLinks = markdownLinks
    .filter((link) => /portfolio|website/i.test(link.label))
    .map((link) => ({
      label: linkLabels.find(([pattern]) => pattern.test(link.label))?.[1] || link.label,
      url: link.url,
    }));
  for (const url of urls) {
    if (!socialLinks.some((link) => link.url === url) && !portfolioLinks.some((link) => link.url === url)) {
      portfolioLinks.push({ label: markdownLinks.find((link) => link.url === url)?.label || "Portfolio", url });
    }
  }
  for (const label of extractLinkLabels([...parsed.preamble, ...parsed.sections.links])) {
    const item = { label, url: "" };
    if (/portfolio|website/i.test(label)) {
      if (!portfolioLinks.some((link) => link.label === label)) portfolioLinks.push(item);
    } else if (!socialLinks.some((link) => link.label === label)) {
      socialLinks.push(item);
    }
  }

  const sources: Record<string, string> = {};
  if (summaryLines.length) sources.bio = "Resume: Summary/Profile/Objectives section";
  if (educationLines.length) sources.school = "Resume: Education section";
  if (parsed.sections.projects.some((line) => line.trim())) sources.projects = "Resume: Projects section";
  if (experienceLines.some((line) => line.trim())) sources.experience = "Resume: Experience section";
  if (parsed.sections.skills.some((line) => line.trim())) sources.skills = "Resume: Skills section";
  if (researchLines.length) sources.researchInterests = "Resume: Research section";
  if (parsed.sections.achievements.some((line) => line.trim())) sources.achievements = "Resume: Awards/Achievements section";
  if (parsed.sections.publications.some((line) => line.trim())) sources.publications = "Resume: Publications section";

  return {
    name: existing?.name || extractName(parsed.preamble),
    headline: existing?.headline || extractHeadline(parsed.preamble),
    school: existing?.school || extractSchool(educationLines),
    grade: existing?.grade || extractGrade(`${educationLines.join("\n")}\n${text}`),
    location: existing?.location || extractLocation(parsed.preamble),
    bio: summaryLines.join(" ").replace(/\s+/g, " ").trim().slice(0, 1600),
    subjects,
    skills,
    skillGroups,
    research,
    projects,
    achievements: extractEntries(parsed.sections.achievements, 25, true),
    publications: extractEntries(parsed.sections.publications, 25, true),
    experience,
    experienceEntries,
    socialLinks,
    portfolioLinks,
    email,
    sources,
  };
}
