export interface KnowledgeChunk {
  id: string;
  category: string;
  tier?: 'primary' | 'secondary';
  lastUsed?: number;
  keywords: string[];
  text: string;
}

export const ALL_CHUNKS: KnowledgeChunk[] = [
  // Certifications
  {
    id: 'cert-oracle-hcm',
    category: 'certification',
    keywords: ['oracle', 'hcm', 'hr', 'human resources', 'cloud', 'fusion', '2025', 'certified'],
    text: 'Oracle Global Human Resources Cloud 2025 Certified Implementation Professional.',
  },
  {
    id: 'cert-oracle-ai',
    category: 'certification',
    keywords: ['oracle', 'oci', 'ai', 'enterprise ai', 'cloud infrastructure', '2026', 'certified'],
    text: 'Oracle Cloud Infrastructure Certified Enterprise AI Professional (2026).',
  },
  {
    id: 'cert-oracle-payroll',
    category: 'certification',
    keywords: ['oracle', 'payroll', 'us payroll', 'global payroll', '2026', 'certified'],
    text: 'Oracle Payroll Cloud 2026 Certified Implementation Professional.',
  },
  {
    id: 'cert-claude',
    category: 'certification',
    keywords: ['claude', 'anthropic', 'architect', 'foundations', '2026', 'ai', 'llm'],
    text: 'Claude Certified Architect – Foundations (2026), issued by Anthropic.',
  },
  {
    id: 'cert-claude-associate',
    category: 'certification',
    keywords: ['claude', 'anthropic', 'associate', 'foundations', '2026', 'ai'],
    text: 'Claude Certified Associate – Foundations (2026), issued by Anthropic.',
  },
  {
    id: 'cert-claude-architect-pro',
    category: 'certification',
    keywords: ['claude', 'anthropic', 'architect', 'professional', '2026', 'ai'],
    text: 'Claude Certified Architect – Professional (Nov 2026), issued by Anthropic.',
  },
  {
    id: 'cert-claude-developer-foundations',
    category: 'certification',
    keywords: ['claude', 'anthropic', 'developer', 'foundations', '2026', 'ai'],
    text: 'Claude Certified Developer – Foundations (Nov 2026), issued by Anthropic.',
  },
  {
    id: 'cert-azure',
    category: 'certification',
    keywords: ['microsoft', 'azure', 'az-300', 'architect', 'cloud', '2020'],
    text: 'Microsoft AZ-300 Azure Architect Technologies (2020).',
  },
  {
    id: 'cert-itil',
    category: 'certification',
    keywords: ['itil', 'service management', 'itsm', '2015', 'foundation'],
    text: 'ITIL Foundation Certificate in IT Service Management (2015).',
  },
  {
    id: 'cert-safe-ai-agilist',
    category: 'certification',
    keywords: ['safe', 'scaled agile', 'agilist', 'safe agilist', 'ai-empowered', 'ai empowered', 'agile', 'ai', '2026', 'certified', 'credly'],
    text: 'Certified AI-Empowered SAFe Agilist (AI Empowered SAFe Agilist, Dec 2026), issued by Scaled Agile, Inc. Public Credly URL: https://www.credly.com/badges/34462148-e595-4c02-be6c-59b0f2555444/public_url',
  },
  {
    id: 'cert-summary',
    category: 'certification',
    keywords: ['certifications', 'certificates', 'credentials', 'badges', 'credly', 'anthropic', 'oracle', 'safe', 'scaled agile', 'azure', 'itil'],
    text: 'Raja Chatterjee holds multiple professional certifications: Certified AI-Empowered SAFe Agilist (Dec 2026, issued by Scaled Agile, Inc.), Oracle Global Human Resources Cloud 2025 Certified Implementation Professional, Oracle Payroll Cloud 2026 Certified Implementation Professional, Oracle Cloud Infrastructure (OCI) Certified Enterprise AI Professional (2026), Claude Certified Architect – Foundations (2026), Claude Certified Associate – Foundations (2026), Claude Certified Architect – Professional (Nov 2026, issued by Anthropic), Claude Certified Developer – Foundations (Nov 2026, issued by Anthropic), Microsoft AZ-300 Azure Architect Technologies (2020), and ITIL Foundation Certificate in IT Service Management (2015).',
  },

  // Skills
  {
    id: 'skill-delivery-leadership',
    category: 'Leadership',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['delivery', 'program management', 'leadership', 'global teams', 'agile', 'safe', 'safe agilist', 'ai empowered', 'risk', 'velocity', 'stakeholder'],
    text: 'Raja is a Technical Delivery Leader with 18+ years of experience and a Certified AI-Empowered SAFe Agilist (Dec 2026). He specializes in Program Management, Technical Project Leadership, and Managing Global Distributed Teams. He is an expert in Agile and Scaled Agile (SAFe) methodologies, focusing on delivery risk summarization and team velocity. Last used: 2026.',
  },
  {
    id: 'skill-tech-stack',
    category: 'Technical Skills',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['full stack', 'ui architecture', 'react', 'node', 'express', 'payments', 'retail', 'high-throughput', 'javascript', 'typescript'],
    text: "Raja's technical expertise includes Full-Stack Cloud Development, UI Architecture, and Enterprise Integration. He is proficient in React, Node.js, and Express. He has a strong background in building high-throughput systems, specifically in the Payments and Retail domains. Last used: 2026.",
  },
  {
    id: 'skill-cloud-ai',
    category: 'Cloud & AI',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['ai', 'gen ai', 'generative ai', 'rag', 'mcp', 'model context protocol', 'oci', 'azure', 'ollama', 'n8n', 'llm', 'gemini', 'claude'],
    text: 'Raja is a certified expert in Cloud and AI. He holds certifications as an Oracle Cloud Infrastructure (OCI) Enterprise AI Professional, Anthropic Claude Certified Architect (Professional & Foundations), and an Azure Architect. He specializes in RAG (Retrieval-Augmented Generation), Model Context Protocol (MCP), and AI-enabled delivery workflows. Last used: 2026.',
  },
  {
    id: 'skill-delivery-tools',
    category: 'Tools & Process',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['cicd', 'ci/cd', 'webpack', 'copilot', 'vercel', 'git', 'governance', 'devops'],
    text: 'Raja focuses on operational excellence using CI/CD pipelines, Webpack optimization, Vercel multi-branch workflows, and AI-driven delivery copilots to reduce technical debt and accelerate time-to-market for enterprise platforms. Last used: 2026.',
  },
  {
    id: 'skill-ui-full-stack',
    category: 'skill',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['html', 'html5', 'css', 'css3', 'javascript', 'react', 'redux', 'node.js', 'express', 'micro-frontend', 'ui', 'frontend'],
    text: 'UI full stack development: HTML5, CSS3, JavaScript, React and Redux on the front end, with Node.js and Express on the back end. Built UI architecture and performance work using React and micro-frontend strategies for modular web applications. Last used: 2026.',
  },
  {
    id: 'skill-docker',
    category: 'skill',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['docker', 'container', 'kubernetes', 'k8s', 'n8n', 'ollama', 'local ai'],
    text: 'Docker container services. Built containerised local AI workflows using Docker, n8n and Ollama. Also worked with Kubernetes (K8S) container services. Last used: 2026.',
  },
  {
    id: 'skill-mcp-server',
    category: 'skill',
    tier: 'secondary',
    lastUsed: 2026,
    keywords: ['mcp', 'model context protocol', 'sse', 'streamable http', 'claude', 'cursor', 'vscode', 'render'],
    text: 'Model Context Protocol (MCP). Built and runs a custom MCP server for his portfolio (/api/mcp and Render deployment) that exposes profile information, certifications, and skills to AI clients over Streamable HTTP and SSE. Last used: 2026.',
  },
  {
    id: 'skill-agile-scrum',
    category: 'skill',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['agile', 'scrum', 'scrum master', 'safe', 'safe agilist', 'ai-empowered', 'ai empowered', 'scaled agile', 'jira', 'confluence', 'mural', 'kanban'],
    text: 'AI-Empowered SAFe Agilist (AI Empowered SAFe Agilist), Scaled Agile (SAFe), Agile delivery, and Scrum. Holds Certified AI-Empowered SAFe Agilist certification (Dec 2026, Scaled Agile, Inc.). Served as Technical Scrum Master and Manager of Projects in 2019-2021, running Agile teams with JIRA, Confluence and MURAL, and using Kanban. Last used: 2026.',
  },
  {
    id: 'skill-oracle-hcm',
    category: 'skill',
    tier: 'primary',
    lastUsed: 2026,
    keywords: ['oracle hcm', 'oracle fusion', 'r13', 'payroll', 'us payroll', 'global payroll', 'absence management', 'fast formula'],
    text: 'Oracle HCM Cloud (Oracle Cloud Fusion HCM R13) implementation, including US and Global Payroll engines, Fast Formula development, and Absence Management configuration. Oracle Global HR Cloud and Oracle Payroll Cloud certified implementation professional. Currently setting up an Oracle Apps practice team. Last used: 2026.',
  },
  {
    id: 'skill-enterprise-products',
    category: 'skill',
    tier: 'secondary',
    lastUsed: 2024,
    keywords: ['sap concur', 'concur', 'guidewire', 'claimcenter', 'itil', 'managed services'],
    text: 'Enterprise product delivery across SAP Concur, Guidewire, ITIL managed services, and enterprise cloud integrations. Last used: 2024.',
  },

  // Experience
  {
    id: 'exp-overall',
    category: 'experience',
    keywords: ['18+', 'years', 'experience', 'technology leadership', 'program delivery', 'cloud architecture'],
    text: 'Raja has 18+ years of experience in technology leadership, program delivery ownership, cloud architecture, and multi-disciplinary software engineering across global teams.',
  },
  {
    id: 'exp-oracle-fusion',
    category: 'experience',
    keywords: ['oracle', 'hcm', 'fusion', 'payroll', 'absence', 'fast formula'],
    text: 'Extensive experience implementing Oracle HCM Cloud Fusion, specifically focused on US Payroll and Global Payroll engines, Fast Formulas, and Absence Management configuration.',
  },
  {
    id: 'exp-delivery-mgmt',
    category: 'experience',
    keywords: ['distributed', 'global teams', 'stakeholder', 'delivery discipline', 'escalation', 'transition'],
    text: 'Proven track record of leading distributed global teams through complex enterprise initiatives, combining delivery discipline with technical depth.',
  },
  {
    id: 'exp-fullstack-cloud',
    category: 'experience',
    keywords: ['full-stack', 'cloud', 'ui frameworks', 'backend', 'ci/cd'],
    text: 'Expertise in full-stack cloud development, integrating modern UI frameworks with robust backend services and CI/CD pipelines.',
  },

  // Companies
  {
    id: 'comp-tcs-current',
    category: 'Current Role',
    keywords: ['tcs', 'tata consultancy services', 'current', 'retail', '2025', '2026', 'delivery leader'],
    text: "Raja's current employer is Tata Consultancy Services (TCS), where he serves as a Technical Delivery Leader and Digital Builder. Since July 2025, he has been leading technical delivery and architecture for a Global Retail Customer, ensuring the stability and scalability of core retail platforms.",
  },
  {
    id: 'comp-tcs-payments',
    category: 'Work History',
    keywords: ['tcs', 'maang', 'payments', 'technical project lead', '2023', '2024', '2025'],
    text: 'From February 2023 to June 2025, Raja worked at Tata Consultancy Services (TCS) as a Technical Project Lead for a MAANG Company in the Payments Domain. In this role, he managed large-scale delivery, led engineering teams, and optimized high-throughput payment domain workflows.',
  },
  {
    id: 'comp-tcs-retail',
    category: 'Work History',
    keywords: ['tcs', 'us retail', 'manager of projects', '2021', '2022', '2023'],
    text: 'Between April 2021 and February 2023, Raja served as Manager of Projects at Tata Consultancy Services (TCS) for a US-Based Retail Company. He was responsible for project execution, program delivery, and managing critical client stakeholders.',
  },
  {
    id: 'comp-cognizant',
    category: 'Work History',
    keywords: ['cognizant', 'cts', 'scrum master', 'australian insurance', 'uk education', '2019', '2020', '2021'],
    text: 'Raja worked at Cognizant Technology Solutions from January 2019 to April 2021 as a Technical Scrum Master and Manager of Projects for an Australian Insurance Company and a UK-Based Education Organization. He led the UI architecture and defined the frontend delivery strategy.',
  },
  {
    id: 'comp-ibm',
    category: 'Work History',
    keywords: ['ibm', 'india', 'enterprise', '2010', '2018'],
    text: 'Raja spent eight years at IBM India Pvt Ltd from May 2010 to May 2018, delivering enterprise-grade solutions, full-stack applications, and technical leadership across multiple engagement teams.',
  },
  {
    id: 'comp-early-career',
    category: 'Early Career',
    keywords: ['intelligroup', 'sanguine', 'hinnovation', 'software engineer', '2008', '2010'],
    text: 'Earlier in his career (2008–2010), Raja worked as a Software Engineer and Programmer at Intelligroup, Sanguine IT Solutions, and the Hinnovation Research Center, focusing on core software development, web engineering, and system programming.',
  },
  {
    id: 'comp-summary',
    category: 'Overall Journey',
    keywords: ['companies', 'employers', 'career', 'history', 'tcs', 'cognizant', 'ibm'],
    text: 'Raja Chatterjee’s 18+ year career spans Tata Consultancy Services (TCS), Cognizant Technology Solutions, IBM India Pvt Ltd, Intelligroup, Sanguine IT Solutions, and Hinnovation Research Center—progressing from hands-on software engineering to Technical Delivery Leader managing global enterprise programs.',
  },

  // Projects & Technical Articles
  {
    id: 'proj-ssr-nextjs',
    category: 'project',
    keywords: ['ssr', 'next.js', 'nextjs', 'heroku', 'fcp', 'seo', 'server-side rendering'],
    text: 'Server-Side Rendering (SSR) Implementation (GitHub: SSR-NextJS-Heroku): Built high-performance web experiences using Next.js, Express, and React to optimize First Contentful Paint (FCP) and SEO.',
  },
  {
    id: 'proj-hybrid-arch',
    category: 'project',
    keywords: ['csr', 'ssr', 'webpack', 'react', 'express', 'hybrid architecture'],
    text: 'CSR & SSR Hybrid Architecture (GitHub: SSR-CSR-Express-Webpack-React): Engineered a flexible rendering pipeline from first principles using Webpack and React to balance interactivity and speed.',
  },
  {
    id: 'proj-ai-copilot',
    category: 'project',
    keywords: ['rag', 'chatbot', 'copilot', 'upstash', 'redis', 'vector', 'gemini', 'groq', 'pipeline'],
    text: 'Production RAG Pipeline & AI Delivery Copilot: Replaced keyword-matching chat with verified Retrieval-Augmented Generation, source grounding, JD skill matching, and delivery telemetry.',
  },
  {
    id: 'proj-n8n-emulator',
    category: 'project',
    keywords: ['jev', 'emulator', 'n8n', 'ollama', 'wiki', 'benchmark', 'agent'],
    text: "JEV Emulator vs Ollama + Wiki API: Benchmarked a direct LLM call against an AI Agent in n8n (inspired by TypeSafe AI's JEV), comparing structured emulation layers against local LLM and RAG pipelines.",
  },
  {
    id: 'proj-custom-mcp',
    category: 'project',
    keywords: ['mcp', 'render', 'vercel', 'sse', 'streamable http', 'cursor', 'claude', 'copilot', 'chatgpt'],
    text: 'Custom Portfolio MCP Server: Built an Express MCP server supporting both SSE (/sse) and Streamable HTTP (/mcp) transports across Claude, Cursor, VS Code Copilot, ChatGPT, and Gemini, and documented why stateful SSE sessions required Render over serverless Vercel.',
  },
  {
    id: 'proj-vercel-cicd',
    category: 'project',
    keywords: ['vercel', 'ci/cd', 'branch', 'gh-pages', 'deployment', 'devops'],
    text: 'Multi-Branch CI/CD & Vercel Deployment Architecture: Resolved branch conflicts, gh-pages isolation, and deterministic build rules across production and preview environments.',
  },

  // Contact
  {
    id: 'contact-info',
    category: 'contact',
    keywords: ['contact', 'message', 'linkedin', 'github', 'reach', 'hire', 'trailblazer', 'credly'],
    text: 'Raja Chatterjee can be contacted directly through the "Message Raja" feature on this website, or via LinkedIn (linkedin.com/in/rajachatterjee84) and GitHub (github.com/InquisitiveAboutReact). Credentials are verified on Credly and Salesforce Trailblazer.',
  },
];
