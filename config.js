/*
 * ============================================================
 *  SITE CONFIGURATION — Model English Higher Secondary School
 * ============================================================
 *  ALL website content is defined here.
 *  To update the website, edit the values below — no need to
 *  touch any other file.
 * ============================================================
 */

const SITE_CONFIG = {

  /* ── School Identity & Contact ─────────────────────────── */
  school: {
    name: 'Model English Higher Secondary School',
    shortName: 'MEHSS',
    tagline: 'Building Future Leaders Through Quality Education',
    logo: 'images/logo.png',
    foundedYear: 2010,
    email: 'info@modelenglishschool.edu.in',
    phone: '+91 9876543210',
    whatsapp: '+919876543210',
    address: 'Main Road, City Center, Madhya Pradesh, India',
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3666.123!2d77.4126!3d23.2599!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjPCsDE1JzM1LjYiTiA3N8KwMjQnNDUuNCJF!5e0!3m2!1sen!2sin!4v1234567890',
    socialMedia: {
      facebook: '#',
      twitter: '#',
      instagram: '#',
      youtube: '#',
      linkedin: '#'
    }
  },

  /* ── Key Statistics ────────────────────────────────────── */
  stats: [
    { number: 500, suffix: '+', label: 'Students',             icon: 'fas fa-user-graduate' },
    { number: 50,   suffix: '+', label: 'Teachers',             icon: 'fas fa-chalkboard-teacher' },
    { number: 15,   suffix: '+', label: 'Years of Excellence',  icon: 'fas fa-award' },
    { number: 95,   suffix: '%', label: 'Success Rate',         icon: 'fas fa-chart-line' }
  ],

  /* ── Class 10 Toppers ──────────────────────────────────── */
  toppersClass10: {
    "2018": [
      { name: "Rahul Deshmukh", percentage: 97.8, rank: "1st Rank", note: "District Topper in Science", image: "" },
      { name: "Neha Sen", percentage: 96.4, rank: "2nd Rank", note: "Outstanding scores in English", image: "" },
      { name: "Amit Kulkarni", percentage: 95.2, rank: "3rd Rank", note: "Perfect score in Social Science", image: "" }
    ],
    "2019": [
      { name: "Priya Sharma", percentage: 98.2, rank: "1st Rank", note: "District Rank 1 Holder", image: "" },
      { name: "Aditya Verma", percentage: 97.0, rank: "2nd Rank", note: "Perfect 100 in Mathematics", image: "" },
      { name: "Sneha Nair", percentage: 96.1, rank: "3rd Rank", note: "High score in Science & Arts", image: "" }
    ],
    "2020": [
      { name: "Vikram Rathore", percentage: 97.6, rank: "1st Rank", note: "Scored 100/100 in Social Science", image: "" },
      { name: "Riya Kapoor", percentage: 96.8, rank: "2nd Rank", note: "Exceptional score in Languages", image: "" },
      { name: "Aryan Goel", percentage: 95.8, rank: "3rd Rank", note: "Outstanding in Math & Science", image: "" }
    ],
    "2021": [
      { name: "Devendra Patel", percentage: 98.4, rank: "1st Rank", note: "Perfect GPA across subjects", image: "" },
      { name: "Pooja Joshi", percentage: 97.2, rank: "2nd Rank", note: "Outstanding performance in Science", image: "" },
      { name: "Suresh Chandra", percentage: 96.0, rank: "3rd Rank", note: "Excellent consistent score", image: "" }
    ],
    "2022": [
      { name: "Manish Solanki", percentage: 98.0, rank: "1st Rank", note: "District Topper", image: "" },
      { name: "Ananya Saxena", percentage: 97.5, rank: "2nd Rank", note: "Outstanding in English and Social Science", image: "" },
      { name: "Kunal Mehra", percentage: 96.6, rank: "3rd Rank", note: "Top score in Mathematics", image: "" }
    ],
    "2023": [
      { name: "Harshil Vyas", percentage: 98.8, rank: "1st Rank", note: "State Rank 3 Holder", image: "" },
      { name: "Shreya Gupta", percentage: 97.8, rank: "2nd Rank", note: "Perfect score in Mathematics", image: "" },
      { name: "Abhishek Jain", percentage: 96.4, rank: "3rd Rank", note: "Excellent overall performance", image: "" }
    ],
    "2024": [
      { name: "Kavya Singh", percentage: 99.0, rank: "1st Rank", note: "State Topper (District Rank 1)", image: "" },
      { name: "Nitin Dwivedi", percentage: 98.2, rank: "2nd Rank", note: "Perfect 100/100 in Science", image: "" },
      { name: "Megha Rao", percentage: 97.0, rank: "3rd Rank", note: "Exceptional in Mathematics", image: "" }
    ],
    "2025": [
      { name: "Ayush Tiwari", percentage: 98.6, rank: "1st Rank", note: "District Rank 2 Holder", image: "" },
      { name: "Bhavna Mishra", percentage: 97.6, rank: "2nd Rank", note: "Outstanding in English Literature", image: "" },
      { name: "Chirag Sethi", percentage: 96.8, rank: "3rd Rank", note: "High score in Science stream", image: "" }
    ],
    "2026": [
      { name: "Daksh Agrawal", percentage: 99.2, rank: "1st Rank", note: "All India Rank 10 (District Rank 1)", image: "" },
      { name: "Ekta Chawla", percentage: 98.4, rank: "2nd Rank", note: "Perfect score in Sanskrit & Mathematics", image: "" },
      { name: "Faisal Khan", percentage: 97.5, rank: "3rd Rank", note: "Outstanding performance in Science", image: "" }
    ]
  },

  /* ── Class 12 Toppers ──────────────────────────────────── */
  toppersClass12: {
    "2018": [
      { name: "Shubham Pathak", stream: "Science", percentage: 96.8, achievement: "District Rank 1 (PCM)", image: "" },
      { name: "Swati Deshpande", stream: "Commerce", percentage: 95.4, achievement: "District Rank 2 (Commerce)", image: "" },
      { name: "Varun Mehta", stream: "Arts", percentage: 94.0, achievement: "Topper in Humanities section", image: "" }
    ],
    "2019": [
      { name: "Tushar Gupta", stream: "Science", percentage: 97.2, achievement: "JEE Advanced Qualifier (AIR 1200)", image: "" },
      { name: "Urvashi Rawat", stream: "Commerce", percentage: 96.0, achievement: "Perfect score in Accountancy", image: "" },
      { name: "Vinay Saxena", stream: "Arts", percentage: 94.6, achievement: "High score in English & History", image: "" }
    ],
    "2020": [
      { name: "Yashvardhan Singh", stream: "Science", percentage: 97.5, achievement: "NEET Qualifier (AIR 450)", image: "" },
      { name: "Zoya Akhtar", stream: "Commerce", percentage: 95.8, achievement: "District Topper in Economics", image: "" },
      { name: "Anish Dev", stream: "Arts", percentage: 95.0, achievement: "Outstanding in Political Science", image: "" }
    ],
    "2021": [
      { name: "Bhupendra Baghel", stream: "Science", percentage: 98.0, achievement: "District Rank 1 (PCB)", image: "" },
      { name: "Charu Lata", stream: "Commerce", percentage: 96.6, achievement: "Top score in Business Studies", image: "" },
      { name: "Dinesh Kumar", stream: "Arts", percentage: 95.2, achievement: "100/100 in History stream", image: "" }
    ],
    "2022": [
      { name: "Gaurav Soni", stream: "Science", percentage: 97.8, achievement: "IIT JEE Main Top Percentile", image: "" },
      { name: "Hemlata Chouhan", stream: "Commerce", percentage: 96.2, achievement: "Perfect Score in Accountancy", image: "" },
      { name: "Indrajeet Sen", stream: "Arts", percentage: 95.6, achievement: "Humanities Topper", image: "" }
    ],
    "2023": [
      { name: "Kunal Goswami", stream: "Science", percentage: 98.4, achievement: "State Rank 5 (Science stream)", image: "" },
      { name: "Lata Mangeshi", stream: "Commerce", percentage: 97.0, achievement: "District Rank 1 in Commerce", image: "" },
      { name: "Madan Gopal", stream: "Arts", percentage: 96.0, achievement: "Exceptional Merit in History & Geo", image: "" }
    ],
    "2024": [
      { name: "Nisha Pathak", stream: "Science", percentage: 98.8, achievement: "State Rank 2 Topper (Science)", image: "" },
      { name: "Om Prakash", stream: "Commerce", percentage: 97.5, achievement: "State Rank 4 Topper (Commerce)", image: "" },
      { name: "Prerna Roy", stream: "Arts", percentage: 96.2, achievement: "State Topper in Humanities stream", image: "" }
    ],
    "2025": [
      { name: "Rishabh Shukla", stream: "Science", percentage: 98.2, achievement: "JEE Advanced Qualifier (AIR 850)", image: "" },
      { name: "Sakshi Panwar", stream: "Commerce", percentage: 97.2, achievement: "Perfect 100/100 in Economics", image: "" },
      { name: "Tarun Gill", stream: "Arts", percentage: 95.8, achievement: "Top Rank in Humanities section", image: "" }
    ],
    "2026": [
      { name: "Utkarsh Dwivedi", stream: "Science", percentage: 99.0, achievement: "District Rank 1 (99.0% PCM)", image: "" },
      { name: "Vaishali Nagar", stream: "Commerce", percentage: 98.0, achievement: "District Rank 1 (98.0% Commerce)", image: "" },
      { name: "Waseem Khan", stream: "Arts", percentage: 96.6, achievement: "District Rank 1 (96.6% Arts)", image: "" }
    ]
  },

  /* ── Image Paths ───────────────────────────────────────── */
  images: {
    hero:        'images/hero-bg.png',
    principal:   'images/principal.png',
    campus:      'images/campus-aerial.png',
    classroom:   'images/classroom.png',
    sports:      'images/sports.png',
    cultural:    'images/cultural.png',
    scienceLab:  'images/science-lab.png',
    computerLab: 'images/computer-lab.png',
    library:     'images/library.png'
  },

  /* ── About Section ─────────────────────────────────────── */
  about: {
    intro:
      'Model English Higher Secondary School is committed to providing quality education and holistic development to students. We focus on academic excellence, character building, and preparing students for future success. Established in 2000, our school has grown into one of the most reputed educational institutions in Madhya Pradesh.',
    vision:
      'To be a leading educational institution that nurtures global citizens with strong values, critical thinking abilities, and a passion for lifelong learning.',
    mission:
      'To provide a stimulating and supportive learning environment that empowers students to achieve academic excellence, develop character, and become responsible citizens who contribute positively to society.',
    values: [
      { title: 'Excellence',     description: 'Striving for the highest standards in everything we do',   icon: 'fas fa-star' },
      { title: 'Integrity',      description: 'Upholding honesty, ethics, and moral principles',          icon: 'fas fa-shield-alt' },
      { title: 'Innovation',     description: 'Embracing creativity and forward-thinking approaches',     icon: 'fas fa-lightbulb' },
      { title: 'Respect',        description: 'Valuing diversity and treating everyone with dignity',      icon: 'fas fa-hands-helping' },
      { title: 'Responsibility', description: 'Taking ownership of our actions and their impact',          icon: 'fas fa-hand-holding-heart' },
      { title: 'Collaboration',  description: 'Working together to achieve common goals',                  icon: 'fas fa-users' }
    ],
    principalMessage:
      'Welcome to Model English Higher Secondary School. As the Principal, I am proud to lead an institution that has been at the forefront of quality education for over 25 years. Our dedicated team of educators works tirelessly to ensure that every student receives personalized attention and the tools they need to succeed. We believe in nurturing not just academic excellence, but also character, creativity, and critical thinking. I invite you to explore our school and discover the transformative educational experience we offer.',
    principalName: 'Dr. Rajesh Kumar Sharma',
    principalDesignation: 'Principal, M.Ed., Ph.D.'
  },

  /* ── History / Timeline ────────────────────────────────── */
  history: [
    { year: 2010, title: 'Foundation',              description: 'School established with a vision to provide quality education' },
    { year: 2018, title: 'Infrastructure',           description: 'New campus with modern facilities and smart classrooms' },
    { year: 2019, title: 'Recognition',              description: 'Received district-level award for academic excellence' },
    { year: 2022, title: 'Expansion',               description: 'Added Higher Secondary section with Science and Commerce streams' },
    { year: 2023, title: 'Digital Transformation',   description: 'Implemented digital learning platforms and smart classrooms' },
    { year: 2025, title: 'Silver Jubilee',           description: 'Celebrating 15 years of excellence in education' }
  ],

  /* ── Academics ─────────────────────────────────────────── */
  academics: {
    sections: [
      {
        title: 'Pre-Primary Section',
        classes: 'Nursery-UKG',
        description:
          'We provide a caring and joyful learning environment where young children develop basic communication, social, and motor skills through play-based learning, creative activities, and interactive teaching methods.',
        icon: 'fas fa-child',
        color: '#4CAF50',
        features: ['Play-based interactive learning', 'Phonics and reading foundation', 'Art, music, and motor skills', 'Safe indoor play zone'],
        subjects: ['English & Hindi Phonics', 'Number Magic', 'Creative Arts', 'Rhymes & Stories']
      },
      {
        title: 'Primary Section',
        classes: 'Classes 1-5',
        description:
          'Building strong foundations through activity-based learning, phonics, and creative exploration. Our primary curriculum focuses on developing reading, writing, and mathematical skills while nurturing curiosity.',
        icon: 'fas fa-child',
        color: '#4CAF50',
        features: ['Activity-based curriculum', 'Interactive smart classrooms', 'Computer literacy classes', 'Sports and physical education'],
        subjects: ['English Language & Lit.', 'Hindi Grammar & Lit.', 'Mathematics', 'Environmental Studies (EVS)', 'General Knowledge']
      },
      {
        title: 'Middle Section',
        classes: 'Classes 6-8',
        description:
          'Developing critical thinking and subject expertise through interactive learning methods. Students explore science, mathematics, social studies, and languages in depth.',
        icon: 'fas fa-book-reader',
        color: '#2196F3',
        features: ['Subject-expert faculty', 'Introduction to science labs', 'Co-curricular clubs & quiz', 'Regular performance analysis'],
        subjects: ['English', 'Hindi', 'Sanskrit/Regional Language', 'Mathematics', 'Integrated Science', 'Social Science', 'Computer Application']
      },
      {
        title: 'Secondary Section',
        classes: 'Classes 9-10',
        description:
          'Preparing students for board examinations with focused coaching, regular assessments, and comprehensive study materials. Strong emphasis on conceptual clarity.',
        icon: 'fas fa-graduation-cap',
        color: '#FF9800',
        features: ['Focused board preparation', 'Weekly mock test series', 'Special doubt clearing classes', 'Time management guidance'],
        subjects: ['English Language & Lit.', 'Hindi Course-B', 'Mathematics', 'Science (Phy/Chem/Bio)', 'Social Science', 'Information Technology']
      },
      {
        title: 'Higher Secondary',
        classes: 'Classes 11-12',
        description:
          'Specialized streams with expert faculty, practical labs, and career guidance. Preparing students for competitive examinations and higher education.',
        icon: 'fas fa-university',
        color: '#9C27B0',
        features: ['Specialized streams (PCM, PCB, Commerce, Arts)', 'State-of-the-art practical labs', 'JEE / NEET preparation guidance', 'Career counseling seminars'],
        subjects: ['Physics, Chemistry, Biology/Math', 'Accountancy, Business Studies, Economics', 'History, Political Science, Geography', 'English Core']
      }
    ],
    streams: [
      { name: 'Science',   subjects: 'Physics, Chemistry, Biology/Mathematics, English, Computer Science',   icon: 'fas fa-flask',     color: '#00BCD4' },
      { name: 'Commerce',  subjects: 'Accountancy, Business Studies, Economics, English, Mathematics/IP',     icon: 'fas fa-chart-bar',  color: '#FF5722' },
      { name: 'Arts',      subjects: 'History, Political Science, Geography, English, Hindi/Sanskrit',         icon: 'fas fa-palette',    color: '#E91E63' }
    ]
  },

  /* ── Facilities ────────────────────────────────────────── */
  facilities: [
    { title: 'Smart Classrooms',    description: 'Interactive digital boards, projectors, and multimedia-enabled learning spaces for engaging education.',           icon: 'fas fa-desktop',      image: 'images/classroom.png' },
    { title: 'Computer Lab',        description: 'State-of-the-art computer laboratory with latest hardware and software for digital literacy.',                     icon: 'fas fa-laptop-code',  image: 'images/computer-lab.png' },
    { title: 'Science Laboratory',  description: 'Well-equipped Physics, Chemistry, and Biology labs for hands-on experimental learning.',                           icon: 'fas fa-microscope',   image: 'images/science-lab.png' },
    { title: 'Library',             description: 'Extensive collection of books, journals, and digital resources in a peaceful reading environment.',                icon: 'fas fa-book',         image: 'images/library.png' },
    { title: 'Sports Ground',       description: 'Spacious sports facilities including cricket, football, basketball, and athletics tracks.',                        icon: 'fas fa-futbol',       image: 'images/sports.png' },
    { title: 'CCTV Security',       description: '24/7 CCTV surveillance ensuring safety and security of all students and staff.',                                   icon: 'fas fa-shield-alt',   image: 'images/security.png' },
    { title: 'Transportation',      description: 'Fleet of GPS-enabled buses covering all major routes for safe student transportation.',                            icon: 'fas fa-bus',          image: 'images/transport.png' },
    { title: 'Activity Rooms',      description: 'Dedicated spaces for art, music, dance, and other co-curricular activities.',                                      icon: 'fas fa-music',        image: 'images/activity.png' }
  ],

  /* ── Achievements ──────────────────────────────────────── */
  achievements: {
    stats: [
      { number: 98,  suffix: '%', label: 'Board Results 2025',  icon: 'fas fa-trophy' },
      { number: 15,  suffix: '+', label: 'State Toppers',       icon: 'fas fa-medal' },
      { number: 200, suffix: '+', label: 'Competition Winners', icon: 'fas fa-award' },
      { number: 50,  suffix: '+', label: 'Sports Medals',       icon: 'fas fa-running' }
    ],
    categories: [
      {
        title: 'Academic Excellence',
        items: [
          '98% pass rate in Board Examinations 2025',
          '15 students scored above 95% in Class 12',
          'District topper in Science stream for 3 consecutive years',
          'Multiple selections in IIT-JEE and NEET'
        ],
        icon: 'fas fa-graduation-cap'
      },
      {
        title: 'Sports Achievements',
        items: [
          'State-level champions in Cricket Under-16',
          'District-level winners in Athletics',
          'National-level participants in Kabaddi',
          'Inter-school Basketball champions'
        ],
        icon: 'fas fa-medal'
      },
      {
        title: 'Cultural Achievements',
        items: [
          'Best School Award in State Cultural Festival',
          'Winners of Inter-school Debate Competition',
          'National-level participants in Science Exhibition',
          'First prize in District Art Competition'
        ],
        icon: 'fas fa-theater-masks'
      }
    ]
  },

  /* ── Gallery ───────────────────────────────────────────── */
  gallery: [
    // Campus Life (Left side)
    { src: 'images/campus-aerial.png', category: 'campus',    title: 'Campus Overview' },
    { src: 'images/classroom.png',     category: 'campus',    title: 'Smart Classroom' },
    { src: 'images/computer-lab.png',  category: 'campus',    title: 'Computer Laboratory' },
    { src: 'images/library.png',       category: 'campus',    title: 'School Library' },
    { src: 'images/hero-bg.png',       category: 'campus',    title: 'Main School Building' },
    { src: 'images/security.png',      category: 'campus',    title: '24/7 Campus Security' },
    { src: 'images/transport.png',     category: 'campus',    title: 'School Bus Fleet' },

    // Events & Activities (Right side)
    { src: 'images/activity.png',      category: 'events',    title: 'Co-curricular Activities' },
    { src: 'images/cultural.png',      category: 'events',    title: 'Annual Cultural Fest' },
    { src: 'images/science-lab.png',   category: 'events',    title: 'Science Lab Experiments' },
    { src: 'images/sports.png',        category: 'events',    title: 'Annual Sports Day' }
  ],

  /* ── Admissions ────────────────────────────────────────── */
  admissions: {
    process: [
      { step: 1, title: 'Online Application',       description: 'Fill out the online admission inquiry form or visit the school office.' },
      { step: 2, title: 'Document Submission',       description: 'Submit required documents including previous marksheets and transfer certificate.' },
      { step: 3, title: 'Entrance Assessment',       description: 'Students appear for an age-appropriate assessment test.' },
      { step: 4, title: 'Interview',                 description: 'Parent and student interaction with the admission committee.' },
      { step: 5, title: 'Admission Confirmation',    description: 'Successful candidates receive admission offer and complete fee payment.' }
    ],
    documents: [
      'Birth Certificate',
      'Previous School Transfer Certificate',
      'Report Card / Marksheet',
      'Passport Size Photographs (4)',
      'Aadhar Card (Student & Parents)',
      'Address Proof',
      'Caste Certificate (if applicable)',
      'Medical Fitness Certificate'
    ],
    eligibility: [
      { class: 'Class 1',    age: 'Minimum 5+ years as on 1st April' },
      { class: 'Class 2-5',  age: 'Age appropriate as per previous class' },
      { class: 'Class 6-8',  age: 'Passed previous class from recognized school' },
      { class: 'Class 9-10', age: 'Passed Class 8/9 with minimum 50% marks' },
      { class: 'Class 11-12', age: 'Passed Class 10 with minimum 55% marks from recognized board' }
    ]
  },

  /* ── Faculty ───────────────────────────────────────────── */
  faculty: [
    { name: 'Dr. Rajesh Kumar Sharma', designation: 'Principal',             qualification: 'M.Ed., Ph.D.',            department: 'Administration', image: 'images/principal.png', featured: true, description: 'Over 20 years of experience in educational leadership and school administration.' },
    { name: 'Mrs. Sunita Verma',       designation: 'Vice Principal',        qualification: 'M.A., B.Ed.',             department: 'Administration', image: '',                     featured: true, description: 'Dedicated to fostering character building, discipline, and academic excellence.' },
    { name: 'Mr. Amit Patel',          designation: 'Head of Science',       qualification: 'M.Sc. Physics, B.Ed.',    department: 'Science',        image: '',                     featured: false, description: 'Passionate about making science engaging through laboratory exploration.' },
    { name: 'Mrs. Priya Singh',        designation: 'Head of Mathematics',   qualification: 'M.Sc. Mathematics, B.Ed.',department: 'Mathematics',    image: '',                     featured: false, description: 'Helping students master mathematical concepts with easy problem-solving methods.' },
    { name: 'Mr. Vikram Joshi',        designation: 'Head of Commerce',      qualification: 'M.Com., B.Ed.',           department: 'Commerce',       image: '',                     featured: false, description: 'Mentoring future leaders in business ethics, commerce, and accountancy.' },
    { name: 'Mrs. Anita Gupta',        designation: 'Head of English',       qualification: 'M.A. English, B.Ed.',     department: 'Languages',      image: '',                     featured: false, description: 'Encouraging active communication and appreciation for English literature.' },
    { name: 'Mr. Sanjay Tiwari',       designation: 'Sports Coach',          qualification: 'B.P.Ed., M.P.Ed.',        department: 'Sports',         image: '',                     featured: false, description: 'Promoting teamwork, physical fitness, and high-performance in school athletics.' },
    { name: 'Mrs. Kavita Sharma',      designation: 'Head of Arts',          qualification: 'M.A. History, B.Ed.',     department: 'Arts',           image: '',                     featured: false, description: 'Inspiring creative expression through classical arts, painting, and design.' }
  ],

  /* ── Events & Announcements ────────────────────────────── */
  events: [
    { title: 'Admission Open 2026-27',         date: 'June 2026',         description: 'Admissions open for Classes 1-12 for the academic session 2026-27. Apply now!',                       type: 'announcement', icon: 'fas fa-bullhorn' },
    { title: 'Annual Sports Day',              date: 'July 15, 2026',     description: 'Inter-house sports competition featuring athletics, cricket, and various games.',                     type: 'upcoming',     icon: 'fas fa-running' },
    { title: 'Science Exhibition',             date: 'August 20, 2026',   description: 'Annual science exhibition showcasing innovative projects by students of all classes.',                type: 'upcoming',     icon: 'fas fa-flask' },
    { title: 'Independence Day Celebration',   date: 'August 15, 2026',   description: 'Patriotic celebrations with flag hoisting, cultural programs, and special assembly.',                 type: 'upcoming',     icon: 'fas fa-flag' },
    { title: 'Parent-Teacher Meeting',         date: 'July 5, 2026',      description: 'PTM for Classes 1-12 to discuss student progress and performance.',                                  type: 'announcement', icon: 'fas fa-users' },
    { title: 'Annual Function 2025',           date: 'December 2025',     description: 'Grand celebration with cultural performances, award ceremony, and special guests.',                   type: 'past',         icon: 'fas fa-calendar-check' }
  ],

  /* ── Testimonials ──────────────────────────────────────── */
  testimonials: [
    {
      name: 'Mr. Ramesh Agarwal',
      relation: 'Parent of Priya, Class 10',
      text: 'Model English School has been instrumental in shaping my daughter\'s academic journey. The teachers are dedicated and the facilities are excellent. We are grateful for the holistic education our child receives here.',
      rating: 5
    },
    {
      name: 'Ankit Sharma',
      relation: 'Alumni, Batch 2020',
      text: 'My years at MEHSS were the best of my life. The school not only prepared me academically but also helped me develop leadership skills. I am now pursuing engineering at a top university, thanks to the strong foundation.',
      rating: 5
    },
    {
      name: 'Mrs. Neha Patel',
      relation: 'Parent of Arjun, Class 7',
      text: 'The school\'s focus on both academics and extracurricular activities is commendable. My son has shown remarkable improvement in studies and has developed a keen interest in sports.',
      rating: 5
    },
    {
      name: 'Dr. Suresh Mishra',
      relation: 'Parent of Sneha, Class 12',
      text: 'Excellent faculty, modern infrastructure, and a nurturing environment. The school\'s track record in board examinations speaks for itself. Highly recommended for quality education.',
      rating: 5
    }
  ],

  /* ── FAQ ────────────────────────────────────────────────── */
  faq: [
    { question: 'What is the admission process?',                answer: 'The admission process involves filling an application form, document submission, an entrance assessment, parent-student interview, and final admission confirmation upon meeting the criteria.' },
    { question: 'What are the school timings?',                   answer: 'School operates from 8:00 AM to 2:30 PM for Classes 1-5, and 7:30 AM to 2:00 PM for Classes 6-12. Extra-curricular activities are scheduled after regular hours.' },
    { question: 'Is transportation available?',                   answer: 'Yes, we have a fleet of GPS-enabled buses covering all major routes in the city. The transportation facility is optional and available at additional charges.' },
    { question: 'What streams are available in Higher Secondary?', answer: 'We offer three streams in Higher Secondary (Classes 11-12): Science (PCM/PCB), Commerce, and Arts. Each stream has specialized faculty and dedicated lab facilities.' },
    { question: 'Does the school have hostel facilities?',        answer: 'Currently, we do not have hostel facilities. The school is a day school with transportation services available for students from distant areas.' },
    { question: 'What extracurricular activities are offered?',   answer: 'We offer a wide range of activities including sports (cricket, football, basketball, athletics), cultural activities (dance, music, drama), clubs (science, literary, eco), and competitions at various levels.' },
    { question: 'What is the fee structure?',                     answer: 'Fee structure varies by class and is revised annually. Please contact the school office or fill the admission inquiry form for detailed fee information.' },
    { question: 'How can I track my child\'s progress?',          answer: 'We conduct regular parent-teacher meetings, share periodic progress reports, and have an online portal where parents can track attendance, assignments, and academic performance.' }
  ],

  /* ── Notices ────────────────────────────────────────────── */
  notices: [
    {
      id: "notice-1",
      title: "Admission Open 2026–27",
      date: "June 05, 2026",
      important: true,
      description: "Admissions are now officially open for the academic year 2026–2027 from Nursery to Class XII. Prospectus and registration forms can be collected directly from the administrative block of the campus. Limited seats available in Science and Commerce streams."
    },
    {
      id: "notice-2",
      title: "Nursery to Class XII Admissions Open",
      date: "June 04, 2026",
      important: false,
      description: "We are welcoming admission inquiries for Nursery to Class XII for the upcoming session. Parents are invited to schedule a campus tour and interaction session with our academic counselors on weekdays from 9:00 AM to 1:00 PM."
    },
    {
      id: "notice-3",
      title: "Board Examination Results Announced",
      date: "June 02, 2026",
      important: true,
      description: "Congratulations to our Class 10 and Class 12 board examination students! Model English Higher Secondary School has achieved a outstanding 95% overall success rate, with several district-level toppers. Individual marksheets are available for pick up at the school office."
    },
    {
      id: "notice-4",
      title: "Independence Day Celebration",
      date: "June 03, 2026",
      important: false,
      description: "Independence Day celebrations are in planning stages. The official ceremony will be held on August 15, 2026 in the school ground. Flag hoisting begins at 8:00 AM. Patriotic cultural performances will follow, and rehearsals will start in July."
    },
    {
      id: "notice-5",
      title: "Annual Sports Meet Registration",
      date: "June 01, 2026",
      important: false,
      description: "Registration for the Annual Sports Meet 2026 is now open. Students interested in participating in track events, football, basketball, and table tennis are requested to sign up with their respective house captains by June 15."
    },
    {
      id: "notice-6",
      title: "Parent Teacher Meeting Notice",
      date: "May 28, 2026",
      important: false,
      description: "The Parent Teacher Meeting (PTM) for Classes 1 to 12 is scheduled for Saturday, June 10, 2026 from 8:30 AM to 12:30 PM. Parents can discuss progress cards, academic performance, and overall development with the class teachers."
    },
    {
      id: "notice-7",
      title: "Summer Vacation Schedule",
      date: "May 15, 2026",
      important: false,
      description: "The school will remain closed for summer vacations starting from May 20, 2026 to June 15, 2026. Normal academic sessions will resume on June 16, 2026. Holiday homework and project guidelines have been shared on the student portal."
    },
    {
      id: "notice-8",
      title: "Scholarship Program Notice",
      date: "May 10, 2026",
      important: true,
      description: "Applications are invited for the Merit-cum-Means Scholarship Program for Classes 9 to 12. Eligible students who scored above 90% in their previous term exams can submit their application along with income proofs by May 25 to the administrative office."
    }
  ],

  /* ── Navigation ────────────────────────────────────────── */
  navigation: [
    { label: 'Home',         href: '#home',         icon: 'fas fa-home' },
    { label: 'About',        href: '#about',        icon: 'fas fa-info-circle' },
    { label: 'Academics',    href: '#academics',    icon: 'fas fa-book' },
    { label: 'Facilities',   href: '#facilities',   icon: 'fas fa-building' },
    { label: 'Achievements', href: '#achievements', icon: 'fas fa-trophy' },
    { label: 'Gallery',      href: '#gallery',      icon: 'fas fa-images' },
    { label: 'Admissions',   href: '#admissions',   icon: 'fas fa-file-alt' },
    { label: 'Faculty',      href: '#faculty',      icon: 'fas fa-users' },
    { label: 'Contact',      href: '#contact',      icon: 'fas fa-phone' }
  ]
};

