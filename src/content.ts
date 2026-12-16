// All of the portfolio's words and links live here, so the three looks (Portfolio, Blended, Game)
// share one set of content.

export const PHOTO: string =
  import.meta.env.VITE_PHOTO || 'https://sites.wp.odu.edu/briannahgreene/wp-content/uploads/sites/41585/2026/09/YAS02180.jpg'
export const ART = 'chathp-demo-upload/chathp-demo/Chat-HP_art_hold/'
export const CHATHP_DEMO = 'chathp-demo-upload/chathp-demo/index.html'

export type WorkDoc = {
  title: string
  meta: string
  file: string
  format: 'PDF' | 'PPTX' | 'DOCX'
  credit?: string
}

export const ABOUT = [
  "Hi, I'm Briannah. I'm a cybersecurity senior at Old Dominion University (3.94 GPA, graduating May 2027), pursuing the accelerated bachelor's-to-master's track: a cybersecurity master's with a concentration in AI security, plus a minor in Mandarin Chinese. I earned my Associate of Science in Computer Science, Natural Science, and Mathematics from Grossmont College before transferring in. Right now I'm a funded researcher with the Coastal Virginia Center for Cyber Innovation, studying what I call Oversight Drift. I study the moment people stop double-checking AI, then build the tools that notice first.",
  "I'm especially drawn to the analytical side of cybersecurity. Digital forensics and incident response appeal to me because they combine technical problem solving with understanding the people and motivations behind an attack. I'm hands on with Linux, Wireshark, firewall configuration, and vulnerability testing, and currently working toward CompTIA Security+. Outside coursework, I built a VR cyber awareness game that won the GenCyber Scholar Award and an agentic AI housing tool for Teamship Hampton Roads.",
  "I also like building virtualizations that people use to learn. Looking ahead, I want to focus more on language-learning technology. When it comes to Mandarin, there aren't cyber workforce apps out there that teach the language at all, so I want to build that, especially for people like minorities who don't already have that in their lineage. Without ancestors or family already in these fields, people are less likely to even go looking for them, and that head start shouldn't only belong to the people who were born into it.",
  "This portfolio tracks my research, projects, and professional development as I work toward an entry-level federal or government-contract cybersecurity role. Thanks for stopping by. Feel free to look through my work and reach out if you'd like to connect.",
]

// Levels are self-ratings for the game-style views. Edit the numbers to whatever feels right.
export const SKILLS: { title: string; level: number; usedIn: { label: string; href: string }[]; items: string[] }[] = [
  { title: 'Cybersecurity & Networking', level: 8, usedIn: [], items: ['Wireshark', 'Cisco Packet Tracer', 'Firewall configuration', 'Vulnerability testing', 'Cryptography fundamentals'] },
  { title: 'Programming & Systems', level: 8, usedIn: [{ label: 'Oversight Drift Calculator', href: '#projects' }, { label: 'Newport News Housing Hub', href: '#projects' }, { label: 'GenCyber VR game', href: '#projects' }], items: ['Python', 'Java', 'React / TypeScript', 'JavaScript', 'Linux', 'VirtualBox / VMware', 'Unreal Engine 5'] },
  { title: 'Agentic AI & Oversight', level: 9, usedIn: [{ label: 'Chat HP', href: '#projects' }, { label: 'Oversight Drift Calculator', href: '#projects' }, { label: 'AWS ReachBack', href: '#experience' }], items: ['OpenAI API', 'Chrome extensions', 'Kiro (AWS)', 'Replit Agent', 'Prompt engineering', 'AI oversight & cost analysis'] },
  { title: 'Design', level: 7, usedIn: [{ label: 'Newport News Housing Hub', href: '#projects' }], items: ['Adobe Photoshop', 'Lightroom', 'Canva', 'UI/UX fundamentals'] },
  { title: 'Languages', level: 6, usedIn: [{ label: 'Mandarin coursework', href: '#works' }, { label: 'NSLI-Y Korean program', href: '#works' }], items: ['English (fluent)', 'Mandarin Chinese (minor)', 'Korean (NSLI-Y, 2022)'] },
]

export const HONORS = [
  { name: 'GenCyber Scholar Award', year: '2022' },
  { name: 'NCWIT Award for Aspirations in Computing', year: '2023' },
  { name: 'Microsoft Cybersecurity Grant Recipient', year: '2023' },
  { name: 'SANS Foundations Certificate', year: '2022' },
  { name: 'FBI Future Agents in Training', year: '2022' },
  { name: 'Virtual NSLI-Y Korean Scholarship, U.S. Dept. of State', year: '2022' },
  { name: 'STEM Promise Scholar', year: '' },
  { name: 'Horatio Scholar', year: '' },
  { name: 'ODU ePortfolio Competition - Overall Winner', year: '2026' },
]

export const EXPERIENCE = [
  {
    cat: 'Research',
    title: 'Undergraduate Cybersecurity Researcher',
    org: 'COVA CCI, Old Dominion University',
    time: 'Sep 2026 – Dec 2026',
    desc: 'Selected for a competitive, funded research program; studied "Oversight Drift" in AI-assisted workflows under mentor Prof. Teresa Duvall. Built the Oversight Drift Calculator and Chat HP, and presented a paper at the Dec. 2026 Student Research Showcase.',
  },
  {
    cat: 'Web development',
    title: 'Lead Web Developer & UX Designer',
    org: 'Teamship Hampton Roads',
    time: 'Jul – Aug 2026',
    desc: 'Independently designed and built the Newport News Housing Hub, a full interactive civic web app, using agentic AI tools, and directed a four-person team from concept through final stakeholder presentation.',
  },
  {
    cat: 'Professional development',
    title: 'AWS ReachBack Cohort Participant',
    org: 'Amazon Web Services, Arlington, VA',
    time: 'Aug 2026',
    desc: "Selected for AWS's talent development cohort; built with Kiro, AWS's agentic AI coding IDE, alongside AWS engineers and recruiters.",
  },
  {
    cat: 'Education',
    title: 'B.S. Cybersecurity (4+1 BS/MS track)',
    org: 'Old Dominion University',
    time: 'Summer 2026 – Present',
    desc: "Minor in Mandarin Chinese. 3.94 GPA, senior standing, expected graduation May 2027. Pursuing the accelerated bachelor's-to-master's cybersecurity program.",
  },
  {
    cat: 'Leadership',
    title: 'Lead Officer, MWR',
    org: 'AFROTC Detachment 075, San Diego State University',
    time: 'Aug 2024 – Sep 2025',
    desc: 'Managed event logistics and budget for a 150+ member cadet unit and drafted Operations Orders. Voluntarily disenrolled in Sep. 2025, without prejudice, to pursue civilian cybersecurity work.',
  },
]

export const PAPERS: WorkDoc[] = [
  { title: 'The Digital Power Grid: How Agentic AI Already Runs Your Life, With and Without Your Oversight, and What You Can Still Do About It', meta: 'COVA CCI Undergraduate Cybersecurity Research · Dec 2026', file: '/works/greene-cova-cci-research-paper.pdf', format: 'PDF' },
  { title: 'Security Policy Paper', meta: 'Cybersecurity Policy Writing', file: '/works/security-policy-paper.docx', format: 'DOCX' },
  { title: 'Cybersecurity and the Social Sciences', meta: 'Cybersecurity and the Social Sciences · Oct 2026', file: '/works/cybersec-and-social-sciences.pptx', format: 'PPTX' },
  { title: 'Criminology APA Research Report', meta: 'Introduction to Criminology · Aug 2026', file: '/works/crjs-apa-report.pdf', format: 'PDF' },
  { title: 'Wo De Shenghuo (我的生活): "My Life"', meta: 'Mandarin Chinese Language Project · Jun 2026', file: '/works/wo-de-shenghuo.pptx', format: 'PPTX' },
  { title: 'Mandarin Final Presentation', meta: 'Chinese Language Final Project · Jun 2026', file: '/works/mandarin-final-presentation.pptx', format: 'PPTX' },
  { title: 'Dialogue Script (Chinese)', meta: 'Chinese II · May 2024', file: '/works/chin120-dialogue-script.pdf', format: 'PDF' },
  { title: 'Dialogue Script (English Translation)', meta: 'Chinese II · May 2024', file: '/works/chin120-dialogue-script-english.pdf', format: 'PDF' },
  { title: 'NSLI-Y Korean Dialogue Script', meta: 'NSLI-Y Korean Language Program · Final Script', file: '/works/nsliy-korean-script.pdf', format: 'PDF' },
  { title: 'Holidays in Mexico', meta: 'Spanish Language Coursework', file: '/works/spanish-midterm-holidays.pptx', format: 'PPTX', credit: 'with Xavier McInturff' },
  { title: 'The Uses of Tener', meta: 'Spanish Language Coursework', file: '/works/spanish-final-tener.pptx', format: 'PPTX' },
  { title: 'Newport News Housing Hub Presentation', meta: 'Teamship Hampton Roads · Prepared for the Director of Housing & Neighborhood Services', file: '/works/newport-news-housing-hub-presentation.pptx', format: 'PPTX' },
  { title: 'Housing Hub Team Research Document', meta: 'Teamship Hampton Roads · Team 2 Collaborative Research', file: '/works/housing-hub-team-research.pdf', format: 'PDF', credit: 'with Jastiasia, Christiney Ponton, Cat Greene & Andy' },
]

export const RECOMMENDATIONS: WorkDoc[] = [
  { title: 'Letter of Recommendation', meta: 'Scholarship Recommendation Materials', file: '/works/letter-of-recommendation.pdf', format: 'PDF' },
  { title: 'Recommendation Write-Up', meta: 'Scholarship Recommendation Materials', file: '/works/recommendation-write-up.pdf', format: 'PDF' },
  { title: 'General Information for Recommenders', meta: 'Background Packet for Recommenders', file: '/works/info-for-recommenders.docx', format: 'DOCX' },
]

export const SYLLABI: WorkDoc[] = [
  { title: 'CYSE 200: Cybersecurity, Innovation & Society', meta: 'Old Dominion University · Fall 2026', file: '/works/syllabus-cyse200.pdf', format: 'PDF' },
  { title: 'CHIN 120: Chinese II', meta: 'Old Dominion University · Fall 2026', file: '/works/syllabus-chin120.pdf', format: 'PDF' },
]

export const CERTIFICATIONS: WorkDoc[] = [
  { title: 'Standard Diploma', meta: 'Commonwealth of Virginia · Virginia Beach City Public Schools, Ocean Lakes High School · Jun 2023', file: '/works/standard-diploma-ocean-lakes.pdf', format: 'PDF' },
  { title: 'Aspirations in Computing Award', meta: 'National Center for Women & Information Technology (NCWIT), Virginia/DC Affiliate · 2023', file: '/works/ncwit-aspirations-in-computing-2023.pdf', format: 'PDF' },
  { title: 'GenCyber Certificate of Award', meta: 'National Security Agency (NSA) & Old Dominion University GenCyber Program · Jul 2022', file: '/works/nsa-odu-gencyber-certificate-of-award.pdf', format: 'PDF' },
  { title: 'Cybersecurity Virtual Experience Program', meta: 'Forage, Mastercard & the NY Jobs CEO Council · Jun 2022', file: '/works/forage-mastercard-cybersecurity-program.pdf', format: 'PDF' },
  { title: 'Shields Up: Cybersecurity Virtual Experience Program', meta: 'Forage, AIG & the NY Jobs CEO Council · Jun 2022', file: '/works/forage-aig-shields-up-cybersecurity-program.pdf', format: 'PDF' },
  { title: 'SANS Foundations Certificate of Completion', meta: 'SANS Institute · 38 CPE Credits · Jun 2022', file: '/works/sans-foundations-certificate.pdf', format: 'PDF' },
  { title: 'NSLI-Y Korean Program Certificate of Completion', meta: 'U.S. Department of State, National Security Language Initiative for Youth (NSLI-Y) · Fall 2022', file: '/works/nsli-y-korean-certificate.docx', format: 'DOCX' },
  { title: 'Scholastic Excellence Medal', meta: 'The American Legion, Post 310 · Churchland High School · May 2022', file: '/works/american-legion-scholastic-excellence-medal.pdf', format: 'PDF' },
  { title: 'Certificate of Membership', meta: 'Distributive Education Clubs of America (DECA) · Churchland High School · May 2022', file: '/works/deca-certificate-of-membership.pdf', format: 'PDF' },
  { title: 'Introduction to Cybersecurity Course', meta: 'Girls Who Code · 2022', file: '/works/girls-who-code-intro-to-cybersecurity.pdf', format: 'PDF' },
  { title: 'Future Agents in Training Program', meta: 'Federal Bureau of Investigation (FBI) · 2022', file: '/works/fbi-future-agents-in-training.pdf', format: 'PDF' },
  { title: 'National Workplace Readiness Skills Certification', meta: 'Career and Technical Education Consortium of States (CTECS) · Mar 2022', file: '/works/ctecs-national-workplace-readiness-certification.pdf', format: 'PDF' },
  { title: 'Lance Corporal Appointment', meta: "United States Marine Corps Junior Reserve Officers' Training Corps (JROTC) · Churchland High School · Dec 2021", file: '/works/jrotc-lance-corporal-appointment.pdf', format: 'PDF' },
  { title: 'Private First Class Appointment', meta: "United States Marine Corps Junior Reserve Officers' Training Corps (JROTC) · Churchland High School · Oct 2021", file: '/works/jrotc-private-first-class-appointment.pdf', format: 'PDF' },
  { title: 'FAB Camp Certificate of Completion', meta: 'Athena Racing · 2020', file: '/works/athena-racing-fab-camp.pdf', format: 'PDF' },
]

export const WORK_TABS = [
  { key: 'papers', label: 'School Papers', game: 'Lore', docs: PAPERS },
  { key: 'recommendations', label: 'Recommendations', game: 'Allies', docs: RECOMMENDATIONS },
  { key: 'syllabuses', label: 'Syllabuses', game: 'Training', docs: SYLLABI },
  { key: 'certifications', label: 'Certificates', game: 'Trophies', docs: CERTIFICATIONS },
] as const

// Certificates shown on the honors wall. Clicking one opens its story.
export type Cert = {
  key: string
  name: string
  issuer: string
  date: string
  img: string
  pdf: string
  story: string[]
  note?: string
}

export const CERTS: Cert[] = [
  {
    key: 'gencyber',
    name: 'GenCyber Scholar Award',
    issuer: 'NSA & Old Dominion University',
    date: 'July 15, 2022',
    img: 'certs/gencyber.jpg',
    pdf: '/works/nsa-odu-gencyber-certificate-of-award.pdf',
    story: [
      "The camp's highest honor. I designed and built a virtual reality cyber awareness game in under two days in Unreal Engine 5 for the Oculus, and it was the project that earned the award.",
    ],
    note: 'Certificate signed by Program Director Dr. Chunsheng Xin.',
  },
  {
    key: 'ncwit',
    name: 'Award for Aspirations in Computing',
    issuer: 'National Center for Women & Information Technology (NCWIT)',
    date: '2023 · Virginia/DC Affiliate Winner',
    img: 'certs/ncwit.jpg',
    pdf: '/works/ncwit-aspirations-in-computing-2023.pdf',
    story: [
      'Awarded in recognition of aptitude in computing and aspirations in the field of computer science, while I was at Churchland High School.',
    ],
  },
  {
    key: 'sans',
    name: 'SANS Foundations',
    issuer: 'SANS Institute',
    date: 'Completed June 20, 2022',
    img: 'certs/sans.jpg',
    pdf: '/works/sans-foundations-certificate.pdf',
    story: [
      'Certificate of completion in Core Knowledge & Practical Skills, worth 38 CPE credits.',
    ],
  },
  {
    key: 'fbi',
    name: 'Future Agents in Training',
    issuer: 'Federal Bureau of Investigation (FBI)',
    date: '2023',
    img: 'certs/fbi.jpg',
    pdf: '/works/fbi-future-agents-in-training.pdf',
    story: [
      "Certificate of achievement for outstanding participation in the FBI's Future Agents in Training Program, including the FBI physical fitness test and coursework.",
    ],
  },
  {
    key: 'covacci',
    name: 'COVA CCI Cyber Scholars Program',
    issuer: 'Coastal Virginia Center for Cyber Innovation (COVA CCI)',
    date: 'December 2, 2026',
    img: 'certs/covacci.jpg',
    pdf: '/works/covacci-cyber-scholars-certificate.pdf',
    story: ['Completed a semester-long paid research project through the Coastal Virginia Commonwealth Cyber Initiative, studying how unsupervised AI decision chains erode human oversight, a pattern I termed Oversight Drift. Built Chat HP, a browser extension that scores AI chat sessions for drift, as the paper\'s working prototype.'],
  },
]
