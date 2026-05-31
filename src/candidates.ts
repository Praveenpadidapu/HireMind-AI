import { Candidate } from './types.js';

export const sampleCandidates: Candidate[] = [
  {
    id: "cand_1",
    name: "Alex Chen",
    email: "alex.chen@devmail.com",
    phone: "+1 (555) 0192-384",
    location: "San Francisco, CA (Hybrid)",
    skills: ["TypeScript", "JavaScript", "React", "Node.js", "Express", "GraphQL", "PostgreSQL", "Docker", "AWS (S3/EC2)", "Tailwind CSS", "Redis"],
    education: [
      {
        degree: "B.S. in Computer Science",
        school: "UC Berkeley",
        year: "2020"
      }
    ],
    experience: [
      {
        role: "Senior Full-Stack Engineer",
        company: "VeloStream Systems",
        duration: "2022 - Present",
        description: "Built and optimized high-performance collaborative features for their video streaming analytics suite. Led migration of microservices from legacy Ruby on Rails to Express TypeScript, boosting throughput by 4x.",
        achievements: [
          " Spearheaded engineering of custom server-sent events (SSE) framework handling 50k+ active websockets.",
          " Mentored 4 junior engineers and introduced automated testing, raising code coverage from 42% to 88%."
        ]
      },
      {
        role: "Software Engineer II",
        company: "AppLaunch Labs",
        duration: "2020 - 2022",
        description: "Developed modern consumer dashboards and client interfaces using React and Tailwind CSS. Implemented complex canvas visual charts showcasing telemetry and data streams.",
        achievements: [
          " Designed a multi-tenant client portal adopted by 40+ corporate partners, reducing setup support by 35%.",
          " Decreased bundle size by 30% through strict tree-shaking and dynamic route-level code splitting."
        ]
      }
    ],
    projects: [
      {
        title: "Docker-Compose DevKit",
        description: "A developer CLI tool to orchestrate multi-container local microservice sandboxes with instant file watching and automated hot-reloads.",
        technologies: ["Node.js", "TypeScript", "Docker", "ShellScript"],
        link: "github.com/alexchen/compose-devkit"
      },
      {
        title: "Retro-Synth Web Canvas",
        description: "An audio synthesizer built strictly in browser using Web Audio API and HTML5 canvas, generating real-time waveforms visually synced to beats.",
        technologies: ["React", "HTML5 Canvas", "Web Audio API"],
        link: "synth-synth.io"
      }
    ],
    behavioralSignals: {
      leadership: 82,
      ownership: 90,
      consistency: 94,
      initiative: 88,
      collaboration: 85,
      adaptability: 92,
      learningVelocity: 95
    },
    careerTrajectory: {
      growthRate: 88,
      progression: "Rapid Ascent",
      specialization: "Full-Stack Web Architect",
      streakCount: 247
    },
    platformActivity: {
      githubCommitsLastYear: 1420,
      openSourceContributions: 24,
      hackathonsAttended: 5,
      certificationsCount: 3
    },
    resumeText: "ALEX CHEN - Senior Full-Stack Engineer. Deep skill set in React, Node, TypeScript, PostgreSQL, and AWS container architecture. Highly independent, loves open-source tools with active GitHub contributions and hackathon projects. Graduated UC Berkeley, former leader at VeloStream."
  },
  {
    id: "cand_2",
    name: "Sarah Jenkins",
    email: "sarah.j@algorithm-mind.net",
    phone: "+1 (555) 7733-102",
    location: "New York, NY (On-site)",
    skills: ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "FastAPI", "PostgreSQL", "Hugging Face", "LangChain", "SQLAlchemy", "Git", "NumPy", "Pandas"],
    education: [
      {
        degree: "M.S. in Intelligent Systems",
        school: "Georgia Institute of Technology",
        year: "2021"
      },
      {
        degree: "B.S. in Computer Science & Math",
        school: "NYU",
        year: "2019"
      }
    ],
    experience: [
      {
        role: "Lead Machine Learning Research Engineer",
        company: "Synthetix AI Research",
        duration: "2023 - Present",
        description: "Led development of fine-tuning pipelines for custom open-source Large Language Models (LLMs) specialized in medical diagnostic document search. Fine-tuned Llama and Mistral models using PyTorch & custom LoRA methods.",
        achievements: [
          " Elevated medical document recall accuracy by 17% using custom-trained hybrid semantic-keyword ranking layers.",
          " Reduced LLM inference runtime memory consumption by 40% through custom 4-bit quantizations and context-window optimizations."
        ]
      },
      {
        role: "Data Scientist / AI Engineer",
        company: "Apex Retail Solutions",
        duration: "2021 - 2023",
        description: "Designed recommendation engines and deep customer-churn modeling pipelines using Scikit-Learn and PyTorch. Constructed high-throughput inference APIs using FastAPI and Docker containers.",
        achievements: [
          " Implemented multi-armed bandit recommendation servers yielding 4.2% lift in digital cart checkouts.",
          " Managed complex streaming ingestion of clickstream telemetry feeding in-memory feature-stores."
        ]
      }
    ],
    projects: [
      {
        title: "MindLink Embedding Optimizer",
        description: "An open-source library that parses PDF resumes and matches them to job criteria using customized light-weight local embeddings with similarity matrices.",
        technologies: ["Python", "FastAPI", "sentence-transformers", "FAISS"],
        link: "github.com/sarahj/mindlink"
      },
      {
        title: "MedicalQA Chatbot CLI",
        description: "Fine-tuned retrieval chatbot leveraging LangChain and vector indexes to query compliance PDFs in healthcare.",
        technologies: ["Python", "LangChain", "HuggingFace"],
        link: "med-chatbot.ai"
      }
    ],
    behavioralSignals: {
      leadership: 75,
      ownership: 85,
      consistency: 90,
      initiative: 84,
      collaboration: 80,
      adaptability: 88,
      learningVelocity: 94
    },
    careerTrajectory: {
      growthRate: 85,
      progression: "Steady Growth",
      specialization: "Machine Learning & NLP Architect",
      streakCount: 95
    },
    platformActivity: {
      githubCommitsLastYear: 610,
      openSourceContributions: 41,
      hackathonsAttended: 2,
      certificationsCount: 6
    },
    resumeText: "SARAH JENKINS - Lead Machine Learning Research Engineer. Specialist in PyTorch, NLP, fine-tuning large language models, sentence-transformers, embeddings, FastAPI, and data engineering. Highly analytical developer with a Master's from Georgia Tech, focused on complex system reasoning and mathematical rigor."
  },
  {
    id: "cand_3",
    name: "Marcus Vance",
    email: "marcus.v@cloudscale.co",
    phone: "+1 (555) 4349-228",
    location: "Seattle, WA (Remote)",
    skills: ["Go", "Golang", "PostgreSQL", "gRPC", "Kubernetes", "Docker", "Redis", "Apache Kafka", "AWS (EKS/RDS)", "Datadog", "Prometheus", "Linux"],
    education: [
      {
        degree: "B.S. in Computer Engineering",
        school: "University of Washington",
        year: "2017"
      }
    ],
    experience: [
      {
        role: "Staff Backend Infrastructure Lead",
        company: "GridForge Logistics",
        duration: "2021 - Present",
        description: "Owner of the distributed messaging core running transaction processing, dispatching, and GPS tracking nodes. Spearheaded major legacy rewrite of mission-critical services from Node.js to highly efficient Go APIs.",
        achievements: [
          " Scaled API processing capacities to handle 120,000 requests per minute with p99 response times of under 18ms.",
          " Engineered custom distributed circuit breakers and rate-limiters using Redis, cutting down upstream cloud overhead cost by $12k/month."
        ]
      },
      {
        role: "Senior Systems Engineer",
        company: "NetArmor Cybersecurity",
        duration: "2017 - 2021",
        description: "Engineered scalable telemetry network agents designed to scan cluster endpoints for intrusion anomalies. Managed multi-region high-capacity PostgreSQL cluster systems with continuous active replication.",
        achievements: [
          " Reduced average network agent CPU consumption by 35% through custom concurrent thread pool architectures in Go.",
          " Handled zero-downtime DB migrations across 25TB production clusters with complex multi-shard read distributions."
        ]
      }
    ],
    projects: [
      {
        title: "Gopher-Queue Broker",
        description: "A super light-weight, highly durable in-memory message broker implementing strict FIFO queues with zero overhead and full gRPC bindings.",
        technologies: ["Go", "gRPC", "Protobuf"],
        link: "github.com/marcusv/gopher-queue"
      }
    ],
    behavioralSignals: {
      leadership: 94,
      ownership: 95,
      consistency: 91,
      initiative: 89,
      collaboration: 88,
      adaptability: 82,
      learningVelocity: 85
    },
    careerTrajectory: {
      growthRate: 90,
      progression: "Rapid Ascent",
      specialization: "High-Throughput Backend & Infrastructure Systems",
      streakCount: 145
    },
    platformActivity: {
      githubCommitsLastYear: 840,
      openSourceContributions: 12,
      hackathonsAttended: 1,
      certificationsCount: 5
    },
    resumeText: "MARCUS VANCE - Staff Backend Infrastructure Lead. Deeply specialized in Go / Golang, gRPC endpoints, PostgreSQL optimizations, Redis caches, Apache Kafka, and Kubernetes clustering. A seasoned cloud architect who scales distributed message queues and leads team engineering standards."
  },
  {
    id: "cand_4",
    name: "Emily Rodriguez",
    email: "emily.design.code@pixeltech.design",
    phone: "+1 (555) 2382-749",
    location: "Austin, TX (Remote)",
    skills: ["TypeScript", "React", "Next.js", "Framer Motion", "Tailwind CSS", "Sass", "Figma", "Storybook", "Jest", "Webpack", "CSS Grid", "HTML5/CSS3"],
    education: [
      {
        degree: "B.F.A. in Communication Design",
        school: "Texas State University",
        year: "2018"
      }
    ],
    experience: [
      {
        role: "Lead Frontend Systems & Design Engineer",
        company: "PixelPerfect Commerce",
        duration: "2021 - Present",
        description: "Bridged the gap between product strategy and UI code. Built and launched PixelFlow UI — their customized global React design system adopted by 14 active product sites.",
        achievements: [
          " Implemented fluid animations and micro-interactions utilizing Framer Motion, boosting customer click-through by 22%.",
          " Ensured full WCAG 2.1 AA accessibility compliance across all components, conducting audits and deep aria-role alignments."
        ]
      },
      {
        role: "Senior UI Engineer",
        company: "DesignGrid Studio",
        duration: "2018 - 2021",
        description: "Crafted immersive, client-specific full-stack web interactive promotional assets for gaming and film clients using Next.js, Sass, and Canvas assets.",
        achievements: [
          " Completed 30+ custom projects with pixel-perfect accuracy, resulting in a design excellence award from CSSDA/Awwwards.",
          " Structured server-side rendered (SSR) web properties optimized for SEO, boosting inbound user traffic by 55%."
        ]
      }
    ],
    projects: [
      {
        title: "Framer-Motion Soundboard",
        description: "An interactive, auditory-vocal soundboard showcasing physics-based spring animations visual response to clicked canvas fields.",
        technologies: ["Next.js", "Framer Motion", "Tailwind CSS", "Web Audio API"],
        link: "motion-sounds.com"
      },
      {
        title: "Token-Craft Figma Exporter",
        description: "A tool to convert JSON tokens defined in Figma to clean, production-ready Tailwind utility sets in real-time.",
        technologies: ["TypeScript", "Node.js", "Figma API"],
        link: "github.com/emilyr/token-craft"
      }
    ],
    behavioralSignals: {
      leadership: 80,
      ownership: 86,
      consistency: 88,
      initiative: 92,
      collaboration: 95,
      adaptability: 90,
      learningVelocity: 88
    },
    careerTrajectory: {
      growthRate: 82,
      progression: "Steady Growth",
      specialization: "Creative UI Engineering & Design Systems",
      streakCount: 88
    },
    platformActivity: {
      githubCommitsLastYear: 420,
      openSourceContributions: 15,
      hackathonsAttended: 3,
      certificationsCount: 2
    },
    resumeText: "EMILY RODRIGUEZ - UI Architect & Lead Frontend Systems Engineer. Specialist in Tailwind CSS, Framer Motion, Next.js, accessibility, custom components, design systems, Webpack, Figma conversions, and responsive frameworks. Combines interactive web aesthetics with clean JavaScript structures."
  },
  {
    id: "cand_5",
    name: "David Kim",
    email: "david.kim97@gmail.com",
    phone: "+1 (555) 3031-892",
    location: "Chicago, IL (Hybrid)",
    skills: ["JavaScript", "React", "Node.js", "Express", "SQLite", "Python", "Flask", "Tailwind CSS", "Git", "Sass", "Bootstrap"],
    education: [
      {
        degree: "B.A. in Psychology",
        school: "Northwestern University",
        year: "2021"
      },
      {
        degree: "Coding Bootcamp Certification",
        school: "Fullstack Academy",
        year: "2022"
      }
    ],
    experience: [
      {
        role: "Junior Software Developer",
        company: "CivicMetrics Corp",
        duration: "2023 - Present",
        description: "Developed and fixed widgets on the cloud municipal metrics analytics dashboard using React, Tailwind and Node.js. Maintained unit test suites with Jest and handled basic automated build pipeline fixes.",
        achievements: [
          " Optimized SQL queries on intermediate SQLite databases, helping loading speeds of analytics reports by 15%.",
          " Automated recurring weekly PDF dashboard telemetry report generation via simple Node.js cron scripts."
        ]
      }
    ],
    projects: [
      {
        title: "FocusRhythm Pomodoro Tracker",
        description: "A lightweight customizable focus page that includes sound loops, daily progress graphs written in Chart.js, and browser state sync.",
        technologies: ["React", "Express", "SQLite", "Chart.js"],
        link: "focus-rhythm.io"
      },
      {
        title: "SubtleAI Text Classifier",
        description: "A Python/Flask API utilizing light-weight text algorithms to analyze and rank incoming sentiment vectors of email tickets.",
        technologies: ["Python", "Flask", "Scikit-Learn"],
        link: "github.com/davidkim/subtle-ai"
      }
    ],
    behavioralSignals: {
      leadership: 55,
      ownership: 78,
      consistency: 85,
      initiative: 82,
      collaboration: 84,
      adaptability: 94,
      learningVelocity: 96
    },
    careerTrajectory: {
      growthRate: 80,
      progression: "Stable",
      specialization: "Full-Stack Web Development",
      streakCount: 180
    },
    platformActivity: {
      githubCommitsLastYear: 580,
      openSourceContributions: 6,
      hackathonsAttended: 4,
      certificationsCount: 4
    },
    resumeText: "DAVID KIM - Junior Software Developer. Entry-level engineer with a background in psychology. Highly adaptive, prompt learner with skills in JavaScript, React, Node, SQL basics, and python Flask. Active hackathon hacker and focused on solid clean code layouts."
  },
  {
    id: "cand_6",
    name: "Priya Patel",
    email: "priya.p@devops-fortress.com",
    phone: "+1 (555) 8981-447",
    location: "Los Angeles, CA (Remote)",
    skills: ["Python", "Bash", "Terraform", "Docker", "Kubernetes", "AWS (EC2, VPC, EKS, RDS)", "CI/CD (GitHub Actions, Jenkins)", "Grafana", "Prometheus", "Linux", "DynamoDB", "Snyk"],
    education: [
      {
        degree: "B.S. in Information Systems",
        school: "USC",
        year: "2018"
      }
    ],
    experience: [
      {
        role: "Senior Cloud DevOps Engineer",
        company: "SecureLink Solutions",
        duration: "2021 - Present",
        description: "Built multiregion AWS cloud architectures fully utilizing Terraform. Integrated continuous deployment pipelines via GitHub Actions with embedded SAST and vulnerability audits (Snyk).",
        achievements: [
          " Cut monthly AWS infrastructure waste by 30% ($22k recurring savings) by implementing dynamic scale-down cloud patterns for dev environments.",
          " Decreased integration pipeline average failure rates by 45% through robust infrastructure-as-code linting and validation models."
        ]
      },
      {
        role: "Systems Administrator II",
        company: "FinTech Prime Logistics",
        duration: "2018 - 2021",
        description: "Administered Linux-based application servers hosting proprietary payment gates. Monitored server indicators using Prometheus grids and responded to container anomalies.",
        achievements: [
          " Achieved 99.99% system availability by architecting auto-heal, multi-node deployments across active AWS nodes.",
          " Automated redundant backup architectures for relational databases, dropping point-in-time recovery thresholds to under 5min."
        ]
      }
    ],
    projects: [
      {
        title: "CleanTerra CLI",
        description: "An automated open-source python script that inspects Terraform states to discover unused VPC endpoints or dangling security groups.",
        technologies: ["Python", "Terraform", "Boto3"],
        link: "github.com/priyap/clean-terra"
      },
      {
        title: "KubeShield Guard",
        description: "An alert webhook designed to notify Slack channels when Kubernetes pods report anomalous restarts or scale failures.",
        technologies: ["Python", "Docker", "Kubernetes API"],
        link: "kubeshield.net"
      }
    ],
    behavioralSignals: {
      leadership: 85,
      ownership: 92,
      consistency: 89,
      initiative: 87,
      collaboration: 90,
      adaptability: 86,
      learningVelocity: 90
    },
    careerTrajectory: {
      growthRate: 86,
      progression: "Steady Growth",
      specialization: "Cloud DevSecOps & Infrastructure Automation",
      streakCount: 112
    },
    platformActivity: {
      githubCommitsLastYear: 490,
      openSourceContributions: 18,
      hackathonsAttended: 1,
      certificationsCount: 8
    },
    resumeText: "PRIYA PATEL - Senior DevOps & Cloud infrastructure engineer. Expert in AWS, Terraform, Docker, Kubernetes orchestration, CI/CD automated deployments, Prometheus metrics, Linux automation, and security scanning. Passionate developer for resilient scalable clouds."
  }
];
