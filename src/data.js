// All site content lives here. Edit this file to update the page.
// Each place has coordinates; the sky behind the page shows live weather there.

export const profile = {
  name: 'Dnyanesh Marne',
  tagline: 'Software engineer',
  github: 'https://github.com/DnyaneshMarne',
  linkedin: 'https://www.linkedin.com/in/dnyanesh-marne/',
  email: '', // TODO: add a contact email, or leave empty to hide the button
  about: [
    'Software engineer on Cloudscape, the design system behind the AWS Console.',
    'Before that: Prime Video mobile platform, SRE for trading systems at Barclays, robotics tooling at Clemson, and Salesforce at Accenture.',
    'Away from the keyboard you will find me playing soccer or video games.',
  ],
};

export const places = {
  // skyline: which window view to draw (see src/Skyline.jsx)
  eastPaloAlto: { name: 'East Palo Alto, CA', lat: 37.4688, lon: -122.1411, skyline: 'bay' },
  seattle: { name: 'Seattle, WA', lat: 47.6062, lon: -122.3321, skyline: 'seattle' }, // assumed for Prime Video
  newYork: { name: 'New York, NY', lat: 40.7128, lon: -74.006, skyline: 'nyc' }, // assumed for Barclays
  greenville: { name: 'Greenville, SC', lat: 34.8526, lon: -82.394, skyline: 'greenville' },
  clemson: { name: 'Clemson, SC', lat: 34.6834, lon: -82.8374, skyline: 'clemson' },
  pune: { name: 'Pune, India', lat: 18.5204, lon: 73.8567, skyline: 'pune' },
};

// The first entry is the current job; its place drives the landing-page view.
// Each job can have several roles (promotions) at the same company.
export const jobs = [
  {
    id: 'aws',
    company: 'Amazon Web Services',
    team: 'AWS Console · Cloudscape Design System',
    place: 'eastPaloAlto',
    screen: 'console',
    roles: [{ title: 'Software Engineer', dates: 'Jun 2026 – Present' }],
    points: [
      // TODO: add your own highlights
      'Work on Cloudscape, the open-source design system behind the AWS Management Console.',
    ],
    tags: ['React', 'TypeScript', 'Design systems'],
  },
  {
    id: 'prime',
    company: 'Amazon Prime Video',
    team: 'Android and iOS platform',
    place: 'seattle',
    screen: 'video',
    roles: [{ title: 'Software Engineer', dates: 'Jun 2025 – Jun 2026' }],
    points: [
      // TODO: add your own highlights
      'Built on the platform layer of the Prime Video apps for Android and iOS.',
    ],
    tags: ['Kotlin', 'Java'],
  },
  {
    id: 'barclays',
    company: 'Barclays Investment Bank',
    team: 'Site Reliability Engineering',
    place: 'newYork',
    screen: 'trading',
    roles: [
      { title: 'AVP, Software Engineer SRE', dates: 'Mar 2025 – Jun 2025' },
      { title: 'BA4, Software Engineer SRE', dates: 'Jan 2023 – Mar 2025' },
    ],
    points: [
      'Optimized Unix infrastructure for low-latency, high-frequency trading systems.',
      'Architected Ansible automation to streamline critical operations.',
      'Deployed and troubleshot Kubernetes workloads with better observability.',
      'Wrote Python and Bash automation that cut manual work and strengthened monitoring.',
    ],
    tags: ['Unix', 'Ansible', 'Kubernetes', 'Python', 'Bash', 'Ruby'],
  },
  {
    id: 'icar',
    company: 'Clemson University International Center for Automotive Research',
    team: 'Internship',
    place: 'greenville',
    screen: 'robotics',
    roles: [{ title: 'Software Engineer Intern', dates: 'Apr 2022 – Dec 2022' }],
    points: [
      'Built a full-stack web app for managing, visualizing and editing robotic maps.',
      'Engineered a Flask back end with PostgreSQL for map data.',
      'Created the HTML5, Bootstrap 5 and JavaScript front end for map visualization and editing.',
      'Applied machine learning to process and analyze map data, and built sharing and collaborative editing of map files.',
    ],
    tags: ['Python', 'Flask', 'PostgreSQL', 'JavaScript', 'ML'],
    image: { src: '/mapvis.png', alt: 'A robotic map visualized on the platform' },
  },
  {
    id: 'accenture',
    company: 'Accenture',
    team: 'Salesforce · nCino',
    place: 'pune',
    screen: 'crm',
    roles: [
      { title: 'Application Development Analyst', dates: 'Dec 2019 – Jul 2021' },
      { title: 'Application Development Associate', dates: 'Nov 2017 – Nov 2019' },
    ],
    points: [
      'Led nCino portal configuration and customization, including secure file upload and DocuSign integration.',
      'Spearheaded the nCino implementation for the Paycheck Protection Program, including SBA integration.',
      'Architected Salesforce–PeopleSoft integrations with Apex, Visualforce and REST APIs.',
      'Built custom JavaScript UI for the portal dashboard, plus Lightning workflows, reports and dashboards.',
    ],
    tags: ['Salesforce', 'Apex', 'nCino', 'Lightning', 'JavaScript'],
  },
];

export const education = [
  {
    school: 'Clemson University',
    degree: 'M.S. Computer Science',
    dates: 'Aug 2021 – Dec 2022',
    place: 'clemson',
    detail: 'GPA 3.78/4 · Algorithms, software architecture, cloud computing (AWS), machine learning, deep learning, distributed computing',
  },
  {
    school: 'Savitribai Phule Pune University',
    degree: 'B.E. Information Technology',
    dates: '2013 – 2017',
    place: 'pune',
    detail: 'Software engineering, database management, machine learning',
  },
];

export const projects = [
  {
    name: 'This website',
    stack: 'React, Cloudscape, Canvas, SVG, Open-Meteo',
    text: 'A window onto the live weather, local time and landmarks of every city I have worked in, with a monitor that shows what I worked on there.',
    link: 'https://github.com/DnyaneshMarne/DnyaneshMarne.github.io',
  },
  {
    name: 'Deep Learning',
    stack: 'CNN, LSTM, DCGAN, WGAN',
    text: 'Image classifiers, video captioning, and GANs that generate synthetic photos.',
    link: 'https://github.com/DnyaneshMarne/Deep_Learning',
  },
  {
    name: 'Machine Learning from scratch',
    stack: 'KNN, logistic and linear regression',
    text: 'Supervised and unsupervised algorithms written without ML libraries.',
    link: 'https://github.com/DnyaneshMarne/Machine_learning',
  },
  {
    name: 'Parallel Computing',
    stack: 'MPI',
    text: 'Message-passing programs that split work across processes to cut run time.',
    link: 'https://github.com/DnyaneshMarne/Parallel_Computing',
  },
];

export const skills = [
  { label: 'Languages', value: 'TypeScript, JavaScript, Kotlin, Java, Python, Bash, Ruby, Apex' },
  { label: 'Front end & mobile', value: 'React, Android, iOS, HTML, CSS' },
  { label: 'Infrastructure', value: 'AWS, Kubernetes, Docker, Ansible, Unix, Git' },
  { label: 'Platforms', value: 'Salesforce, nCino' },
];
