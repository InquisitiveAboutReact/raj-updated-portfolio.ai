export type VisitorPersona = 'recruiter' | 'engineering' | 'executive' | 'architect';

export interface PersonaConfig {
  id: VisitorPersona;
  label: string;
  roleTitle: string;
  headlineEmphasis: string;
  focusSummary: string;
  highlightedMetrics: string[];
  recommendedPrompts: string[];
}

export const PERSONA_CONFIGS: Record<VisitorPersona, PersonaConfig> = {
  recruiter: {
    id: 'recruiter',
    label: 'Recruiter & Talent',
    roleTitle: 'Talent Acquisition & Executive Hiring',
    headlineEmphasis: 'Role compatibility, verified credentials, and 18+ years of enterprise delivery proof.',
    focusSummary:
      'Prioritizes JD skill alignment, Oracle Cloud Fusion & Anthropic Claude certifications, and steady leadership progression across IBM, Cognizant, and TCS.',
    highlightedMetrics: ['JD Fit Median', 'CV Downloads', 'Verified Credentials'],
    recommendedPrompts: [
      'Summarize Raja’s 18+ years across TCS, Cognizant, and IBM',
      'What Oracle HCM & Anthropic Claude certifications does he hold?',
      'Which roles did he lead in Payments and Retail domains?',
    ],
  },
  engineering: {
    id: 'engineering',
    label: 'Engineering Lead',
    roleTitle: 'UI Architecture & Full-Stack Engineering',
    headlineEmphasis: 'React micro-frontends, SSR/CSR Webpack fundamentals, and resilient RAG/CI pipelines.',
    focusSummary:
      'Prioritizes hands-on frontend architecture, Node.js/Express service design, multi-branch CI/CD discipline, and real production debugging.',
    highlightedMetrics: ['Architecture Focus', 'Copilot Queries', 'Code & Articles'],
    recommendedPrompts: [
      'Explain his React CSR/SSR hybrid architecture and Next.js work',
      'How did he debug the custom MCP server across Vercel and Render?',
      'What is in his production RAG chatbot and n8n benchmark?',
    ],
  },
  executive: {
    id: 'executive',
    label: 'Program Executive',
    roleTitle: 'Global Delivery & Stakeholder Governance',
    headlineEmphasis: '360° program ownership for MAANG payments, global retail, and Oracle Cloud teams.',
    focusSummary:
      'Prioritizes risk mitigation, multi-team SAFe/Agile governance, client escalation ownership, and Oracle Apps practice building.',
    highlightedMetrics: ['Delivery Ownership', 'Global Teams', 'Engagement Depth'],
    recommendedPrompts: [
      'Describe Raja’s leadership for the MAANG Payments domain program',
      'How does he manage global distributed teams and client stakeholders?',
      'Tell me about his Oracle Cloud Fusion HCM & Payroll delivery work',
    ],
  },
  architect: {
    id: 'architect',
    label: 'AI & Cloud Architect',
    roleTitle: 'Applied GenAI, MCP & Agentic Workflows',
    headlineEmphasis: 'Model Context Protocol servers, grounded RAG retrieval, and containerized n8n/Ollama agents.',
    focusSummary:
      'Prioritizes practical LLM evaluation, deterministic scoring vs probabilistic generation, MCP transports, and OCI/Azure cloud architecture.',
    highlightedMetrics: ['AI Lab Activity', 'MCP Protocol', 'Sandbox Executions'],
    recommendedPrompts: [
      'Compare JEV Emulator vs Ollama + Wiki API in his n8n benchmark',
      'How is the live MCP server structured for Cursor, Claude, and Gemini?',
      'What OCI Enterprise AI and Anthropic Architect credentials does he hold?',
    ],
  },
};

export const RAJA_PROFILE = {
  name: 'Raja Chatterjee',
  headline: 'Technical Delivery Leader | Enterprise AI & Digital Builder',
  experienceYears: '18+',
  linkedin: 'https://www.linkedin.com/in/rajachatterjee84/',
  github: 'https://github.com/InquisitiveAboutReact',
  credly: 'https://www.credly.com/users/raja-chatterjee.cbb22572/badges/credly',
  trailblazer: 'https://www.salesforce.com/trailblazer/rajachatterjee2024',
  coreSkills: [
    'Oracle HCM Cloud Fusion (HR & US/Global Payroll)',
    'Anthropic Claude & OCI Enterprise AI Architecture',
    'Production RAG Pipelines & Model Context Protocol (MCP)',
    'UI Architecture, React & Micro-Frontend Strategies',
    'Node.js, Express & Full-Stack Cloud Delivery',
    'Docker, Kubernetes & n8n/Ollama Agentic Workflows',
    'AI-Empowered SAFe Agilist & Scaled Agile Delivery Governance',
    'CI/CD Governance & Multi-Branch Deployment',
  ],
  summary:
    'Enterprise cloud and technical delivery leader with 18+ years of experience specializing in global program delivery, Oracle HCM Cloud Fusion, US/Global Payroll flows, modular React UI architecture, and production AI/RAG/MCP systems.',
};

export interface CertificationItem {
  id: string;
  image?: string;
  title: string;
  issuer: string;
  year: string;
  category: 'anthropic' | 'oracle' | 'safe' | 'cloud';
  badgeUrl?: string;
}

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'safe-ai-agilist',
    image: '/assets/aistudio/certified-ai-empowered-safe-agilist_6c2bfaf1.png',
    title: 'Certified AI-Empowered SAFe Agilist',
    issuer: 'Scaled Agile, Inc.',
    year: 'Dec 2026',
    category: 'safe',
    badgeUrl: 'https://www.credly.com/badges/34462148-e595-4c02-be6c-59b0f2555444/public_url',
  },
  {
    id: 'claude-architect-pro',
    image: '/assets/CCAR-P.png',
    title: 'Claude Certified Architect – Professional',
    issuer: 'Issued by Anthropic',
    year: 'Nov 2026',
    category: 'anthropic',
    badgeUrl: 'https://www.credly.com/badges/232bf436-5120-4065-b0db-048cfe93d2e2/public_url',
  },
  {
    id: 'claude-dev-foundations',
    image: '/assets/CCDV-F.png',
    title: 'Claude Certified Developer – Foundations',
    issuer: 'Issued by Anthropic',
    year: 'Nov 2026',
    category: 'anthropic',
    badgeUrl: 'https://www.credly.com/badges/89596a38-4018-4e34-b5b1-2d179ce53fa6/public_url',
  },
  {
    id: 'claude-architect',
    image: '/assets/CCAR-F.png',
    title: 'Claude Certified Architect',
    issuer: 'Issued by Anthropic',
    year: '2026',
    category: 'anthropic',
    badgeUrl: 'https://www.credly.com/badges/42bbffb4-58fb-488f-a0d3-23a2ed2c3abd/public_url',
  },
  {
    id: 'claude-associate',
    image: '/assets/CCAF-O.jpg',
    title: 'Claude Certified Associate',
    issuer: 'Issued by Anthropic',
    year: '2026',
    category: 'anthropic',
    badgeUrl: 'https://www.credly.com/badges/4759eeed-ccb3-4f92-894b-bcbeafd8506b/public_url',
  },
  {
    id: 'oci-ai',
    image: '/assets/oracle-ai-2026.jpg',
    title: 'Oracle Cloud Infrastructure Enterprise AI Professional',
    issuer: 'Oracle University',
    year: '2026',
    category: 'oracle',
  },
  {
    id: 'oracle-payroll',
    image: '/assets/oracle-payroll-2026.jpg',
    title: 'Oracle Payroll Cloud Implementation Professional',
    issuer: 'Oracle University',
    year: '2026',
    category: 'oracle',
  },
  {
    id: 'oracle-hcm',
    image: '/assets/oracle-hr-2025.jpg',
    title: 'Oracle Global Human Resources Cloud Implementation Professional',
    issuer: 'Oracle University',
    year: '2025',
    category: 'oracle',
  },
  {
    id: 'az-300',
    image: '/assets/az-300-badge.svg',
    title: 'Microsoft AZ-300 Azure Architect Technologies',
    issuer: 'Microsoft',
    year: '2020',
    category: 'cloud',
  },
  {
    id: 'itil-v3',
    image: '/assets/itil-v3-badge.svg',
    title: 'ITIL Foundation in IT Service Management',
    issuer: 'AXELOS',
    year: '2015',
    category: 'cloud',
  },
];

export interface ArticleItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  image: string;
  url: string;
}

export const TECHNICAL_ARTICLES: ArticleItem[] = [
  {
    id: 'rag-pipeline',
    tag: 'RAG Pipeline',
    title: 'Building a Production RAG Pipeline: From a Fake Chatbot to a Verified, Resilient AI Assistant',
    summary:
      'Replacing keyword-matching chat with real retrieval-augmented generation using React, Node.js, vector retrieval, Groq, and Gemini—engineered to survive upstream failures.',
    image: '/assets/Chatbot-RAG-Pipeline.png',
    url: 'https://medium.com/@i.gooner168/building-a-production-rag-pipeline-from-a-fake-chatbot-to-a-verified-resilient-ai-assistant-1c89dce279c4',
  },
  {
    id: 'custom-mcp',
    tag: 'Custom MCP Server',
    title: 'Why My Portfolio Custom MCP Server Failed on Vercel and Worked on Render',
    summary:
      'A debugging log across Claude, Cursor, VS Code Copilot, and ChatGPT comparing stateful SSE and Streamable HTTP transports on Express.',
    image: '/assets/custom-mcp-server.png',
    url: 'https://medium.com/@i.gooner168/why-my-portfolio-custom-mcp-server-failed-on-vercel-and-worked-on-render-a-debugging-log-across-d2cb2151a07a',
  },
  {
    id: 'n8n-jev-benchmark',
    tag: 'AI & Automation',
    title: "Benchmarking a Direct LLM Call Against an AI Agent in n8n, Inspired by TypeSafe AI's JEV",
    summary:
      'Structural benchmark comparing JEV emulation layers against local Ollama + Wiki retrieval-augmented workflows inside containerized n8n pipelines.',
    image: '/assets/n8n.png',
    url: 'https://medium.com/@i.gooner168/i-benchmarked-a-direct-llm-call-against-an-ai-agent-in-n8n-inspired-by-typesafe-ais-jev-a00281fa762e',
  },
  {
    id: 'vercel-cicd',
    tag: 'DevOps & CI/CD',
    title: 'Technical Deep Dive: Resolving Branch Conflicts & CI Build Failures in Vercel',
    summary:
      'Debugging multi-branch deployments, gh-pages isolation, and deterministic CI environment build rules across production portfolios.',
    image: '/assets/Vercel-Git-cicd.png',
    url: 'https://medium.com/@i.gooner168/technical-deep-dive-resolving-branch-conflicts-ci-build-failures-in-vercel-for-multi-branch-13a20ab27fe8?sharedUserId=i.gooner168',
  },
];

export interface MilestoneItem {
  company: string;
  project?: string;
  role: string;
  period: string;
  domain: string;
  description: string;
  highlights: string[];
}

export const TIMELINE_MILESTONES: MilestoneItem[] = [
  {
    company: 'Tata Consultancy Services',
    project: 'Global Retail Customer',
    role: 'Technical Delivery Leader & Digital Builder',
    period: 'Jul 2025 – Present',
    domain: 'Global Retail & Cloud',
    description:
      'Leading technical delivery, Oracle Apps capability setup, and platform architecture for a global retail enterprise.',
    highlights: ['Core platform stability & scalability', 'AI-enabled delivery governance', 'Oracle HCM & Cloud strategy'],
  },
  {
    company: 'Tata Consultancy Services',
    project: 'MAANG Company (Payments Domain)',
    role: 'Technical Project Lead',
    period: 'Feb 2023 – Jun 2025',
    domain: 'High-Throughput Payments',
    description:
      'Managed large-scale engineering delivery, cross-functional teams, and mission-critical payment domain workflows.',
    highlights: ['High-throughput payments engineering', 'Distributed engineering leadership', 'SLA & release governance'],
  },
  {
    company: 'Tata Consultancy Services',
    project: 'US-Based Retail Company',
    role: 'Manager – Projects',
    period: 'Apr 2021 – Feb 2023',
    domain: 'Enterprise Retail',
    description:
      'Directed multi-stream program execution, client stakeholder alignment, and predictable release delivery.',
    highlights: ['Multi-team program governance', 'Client stakeholder management', 'Delivery risk mitigation'],
  },
  {
    company: 'Cognizant Technology Solutions',
    project: 'Australian Insurance & UK Education Organizations',
    role: 'Technical Scrum Master & Manager Projects',
    period: 'Jan 2019 – Apr 2021',
    domain: 'Insurance & EdTech',
    description:
      'Defined frontend UI architecture and led Agile/Scrum delivery strategy across international client accounts.',
    highlights: ['Frontend architecture & React strategy', 'Scaled Agile & Kanban delivery', 'Guidewire & enterprise integrations'],
  },
  {
    company: 'IBM India Pvt Ltd',
    role: 'Technical Lead & Full-Stack Engineer',
    period: 'May 2010 – May 2018',
    domain: 'Enterprise Software',
    description:
      'Delivered enterprise-grade web applications, full-stack systems, and technical team leadership across global engagements.',
    highlights: ['8 years enterprise delivery', 'Full-stack web architecture', 'Cross-functional mentoring'],
  },
  {
    company: 'Intelligroup, Sanguine IT Solutions & Hinnovation Research Center',
    role: 'Software Engineer / Programmer',
    period: '2008 – 2010',
    domain: 'Core Web & Systems',
    description:
      'Built foundational web engineering, UI systems, and core application programming skills.',
    highlights: ['Core software development', 'Web engineering foundations', 'System programming'],
  },
];

export const SAMPLE_JDS = [
  {
    id: 'tdm-ui',
    label: 'Senior Technical Delivery Manager & UI Architect',
    content: `Senior Technical Delivery Manager and UI Architect

About the role
We are looking for a senior technical leader to run multi-team delivery programmes and to shape the user interface architecture of our customer-facing platform. You will combine delivery leadership with hands-on front-end architecture and AI-enabled engineering.

Responsibilities
- Lead technical delivery across several Agile teams, owning the roadmap, resourcing, transition planning and executive reporting.
- Act as programme manager for multi-stream delivery, managing escalations and customer relationships.
- Define UI architecture for the platform, including component design, performance and micro-frontend strategy.
- Build and review full-stack features across the UI and Node.js services.
- Introduce generative AI and retrieval-augmented generation workflows into delivery.
- Containerise services and local AI tooling with Docker.
- Work with Oracle Cloud Fusion HCM teams on HR and payroll configuration.

Requirements
- Must have at least 12 years of experience in IT delivery, with 5 years leading technical programmes.
- Must have hands-on UI full stack experience with HTML, CSS, JavaScript, React and Redux.
- Must have experience as a UI architect or consultant on enterprise web applications.
- Must have working knowledge of generative AI and retrieval-augmented generation, and a current Claude certification.
- Must have Docker experience.
- Should have Oracle Cloud Fusion HCM implementation experience.
- Should have Kubernetes, MongoDB or SQL experience.
- Should have Agile delivery experience, including Scrum Master or Scaled Agile practice.
- Should have Guidewire ClaimCenter delivery experience.
- Nice to have: PMP certification.`,
  },
  {
    id: 'ai-delivery',
    label: 'Enterprise AI Architect & Delivery Lead',
    content: `Enterprise AI Architect & Delivery Lead

About the role
We need an experienced AI Delivery Leader to design production RAG systems, Model Context Protocol (MCP) integrations, and enterprise cloud workflows while guiding cross-functional engineering squads.

Responsibilities
- Architect grounded Retrieval-Augmented Generation (RAG) assistants and custom MCP servers for developer tools.
- Lead delivery execution for enterprise cloud platforms including Oracle Cloud Infrastructure (OCI) and React/Node.js applications.
- Benchmark agentic automation workflows (n8n, Docker, local LLMs) against direct inference pipelines.
- Govern CI/CD release reliability and multi-branch deployment workflows.

Requirements
- Must have 15+ years of enterprise IT delivery and architecture leadership.
- Must have hands-on experience building RAG pipelines and MCP servers.
- Must hold Anthropic Claude Architect or OCI Enterprise AI certification.
- Must have React, Node.js, Express, and Docker production experience.
- Should have experience in Payments or Retail enterprise domains.
- Nice to have: Oracle Payroll Cloud implementation experience.`,
  },
];
