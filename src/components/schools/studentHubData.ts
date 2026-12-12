export type GradeFilter = "All" | "5-7" | "8-10" | "11-12";
export type CodeKind = "python" | "html" | "javascript";

export interface BoardPractical {
  id: string;
  title: string;
  board: "CBSE" | "ICSE" | "NEP / All";
  grade: Exclude<GradeFilter, "All">;
  language: CodeKind;
  topic: string;
  vivaTip: string;
  code: string;
  expectedOutput: string;
}

export interface StarterProject {
  id: string;
  title: string;
  grade: Exclude<GradeFilter, "All">;
  language: CodeKind;
  difficulty: "Beginner" | "Intermediate";
  desc: string;
  badge: string;
  code: string;
}

export interface HubQuizQuestion {
  id: string;
  grade: Exclude<GradeFilter, "All">;
  topic: string;
  q: string;
  codeSnippet?: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface CheatSheetCard {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  items: { syntax: string; meaning: string; example: string }[];
}

export interface ShowcaseBuild {
  id: string;
  title: string;
  student: string;
  gradeLabel: string;
  language: CodeKind;
  summary: string;
  code: string;
}

export const BOARD_PRACTICALS: BoardPractical[] = [
  {
    id: "prac-table",
    title: "Print Multiplication Table Using Loop",
    board: "CBSE",
    grade: "5-7",
    language: "python",
    topic: "for loop & range()",
    vivaTip: "range(1, 11) generates numbers 1 to 10 (the stop value 11 is excluded).",
    code: `num = 9\nprint(f"Table of {num}:")\nfor i in range(1, 11):\n    print(f"{num} x {i} = {num * i}")`,
    expectedOutput: "Table of 9:\n9 x 1 = 9 ... 9 x 10 = 90",
  },
  {
    id: "prac-grade",
    title: "Marks Percentage & Grade Calculator",
    board: "CBSE",
    grade: "5-7",
    language: "python",
    topic: "if-elif-else Conditions",
    vivaTip: "Always check highest cutoff (>= 90) first before checking lower percentages.",
    code: `marks = [88, 92, 85, 90, 94]\npercentage = sum(marks) / len(marks)\nif percentage >= 90:\n    grade = "A+"\nelif percentage >= 75:\n    grade = "A"\nelse:\n    grade = "B"\nprint(f"Percentage: {percentage:.1f}% | Grade: {grade}")`,
    expectedOutput: "Percentage: 89.8% | Grade: A",
  },
  {
    id: "prac-html-notice",
    title: "School Notice Board Webpage Card",
    board: "NEP / All",
    grade: "5-7",
    language: "html",
    topic: "HTML Headings, Lists & Styling",
    vivaTip: "<ul> creates a bulleted unordered list while <li> defines each list item.",
    code: `<div style="font-family: Arial, sans-serif; padding: 18px; background: #F3F6F4; border-radius: 14px; border: 2px solid #145C43;">
  <h2 style="margin: 0 0 8px; color: #145C43;">Annual Science &amp; Tech Fair</h2>
  <p style="margin: 0 0 10px; color: #253B35; font-size: 14px;">Submit your coding or robotics model before Friday.</p>
  <ul style="margin: 0; padding-left: 18px; color: #4E635D; font-size: 13px;">
    <li>Venue: Main School Auditorium</li>
    <li>Time: 9:30 AM – 1:00 PM</li>
    <li>Classes: 5 to 12</li>
  </ul>
</div>`,
    expectedOutput: "Clean styled notice box with heading and bulleted schedule.",
  },
  {
    id: "prac-prime",
    title: "Prime Number Checker",
    board: "ICSE",
    grade: "8-10",
    language: "python",
    topic: "Loops, Modulo (%) & Flag",
    vivaTip: "We only need to test divisors up to int(n ** 0.5) for faster prime checking.",
    code: `n = 29\nis_prime = n > 1\nfor d in range(2, int(n ** 0.5) + 1):\n    if n % d == 0:\n        is_prime = False\n        break\nprint(n, "is Prime?" , is_prime)`,
    expectedOutput: "29 is Prime? True",
  },
  {
    id: "prac-palindrome",
    title: "Palindrome String Checker",
    board: "CBSE",
    grade: "8-10",
    language: "python",
    topic: "String Slicing [::-1]",
    vivaTip: "word[::-1] reverses any Python string cleanly using a step of -1.",
    code: `for word in ["radar", "python", "level"]:\n    clean = word.lower()\n    print(word, "->", "Palindrome" if clean == clean[::-1] else "Not Palindrome")`,
    expectedOutput: "radar -> Palindrome\npython -> Not Palindrome\nlevel -> Palindrome",
  },
  {
    id: "prac-fibonacci",
    title: "Fibonacci Sequence Generator",
    board: "ICSE",
    grade: "8-10",
    language: "python",
    topic: "Tuple Swapping & Series",
    vivaTip: "a, b = b, a + b updates both variables simultaneously without a temp variable.",
    code: `n_terms = 8\na, b = 0, 1\nseries = []\nfor _ in range(n_terms):\n    series.append(a)\n    a, b = b, a + b\nprint("Fibonacci:", series)`,
    expectedOutput: "Fibonacci: [0, 1, 1, 2, 3, 5, 8, 13]",
  },
  {
    id: "prac-attendance",
    title: "Student Attendance Dictionary Filter",
    board: "CBSE",
    grade: "11-12",
    language: "python",
    topic: "Dictionaries & Comprehensions",
    vivaTip: "dict.items() lets you unpack both key (student name) and value (attendance %) in one loop.",
    code: `attendance = {"Aarav": 92, "Diya": 88, "Rohan": 71, "Meera": 95}\nlow = [name for name, pct in attendance.items() if pct < 75]\naverage = sum(attendance.values()) / len(attendance)\nprint(f"Class Avg: {average:.1f}%")\nprint("Below 75%:", low)`,
    expectedOutput: "Class Avg: 86.5%\nBelow 75%: ['Rohan']",
  },
  {
    id: "prac-binary-search",
    title: "Binary Search on Sorted Roll Numbers",
    board: "CBSE",
    grade: "11-12",
    language: "python",
    topic: "Searching Algorithms (O(log n))",
    vivaTip: "Binary search halves the search range each step, so the input list must be sorted.",
    code: `rolls = [101, 104, 109, 115, 122, 130, 145]\ntarget = 122\nlow, high, pos = 0, len(rolls) - 1, -1\nwhile low <= high:\n    mid = (low + high) // 2\n    if rolls[mid] == target:\n        pos = mid\n        break\n    elif rolls[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1\nprint(f"Target {target} found at index: {pos}")`,
    expectedOutput: "Target 122 found at index: 4",
  },
];

export const STARTER_PROJECTS: StarterProject[] = [
  {
    id: "proj-report",
    title: "Smart Marks & Grade Report Card",
    grade: "5-7",
    language: "python",
    difficulty: "Beginner",
    badge: "Math + Python",
    desc: "Edit subject marks to calculate total, average, top score, and formatted grade summary.",
    code: `student = "Ananya"\nsubjects = {"Math": 94, "Science": 91, "English": 88, "Computer": 97}\ntotal = sum(subjects.values())\navg = total / len(subjects)\nbest = max(subjects, key=subjects.get)\nprint(f"=== Report Card: {student} ===")\nfor sub, score in subjects.items():\n    print(f"  {sub}: {score}/100")\nprint(f"Total: {total} | Average: {avg:.1f}% | Top Subject: {best}")`,
  },
  {
    id: "proj-timetable",
    title: "Interactive School Timetable Page",
    grade: "5-7",
    language: "html",
    difficulty: "Beginner",
    badge: "HTML + CSS",
    desc: "Customize your class periods, timings, and colors in this neat school timetable card.",
    code: `<div style="font-family: system-ui, sans-serif; padding: 18px; background: #FFFFFF; border-radius: 16px; border: 2px solid #145C43;">
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
    <strong style="color:#145C43; font-size:17px;">Class 7B — Tuesday Lab Schedule</strong>
    <span style="background:#FEF3C7; color:#92400E; padding:4px 10px; border-radius:999px; font-size:11px; font-weight:700;">Next Gen Track</span>
  </div>
  <table style="width:100%; border-collapse:collapse; font-size:13px;">
    <tr style="background:#F3F6F4; text-align:left;">
      <th style="padding:8px;">Period</th><th style="padding:8px;">Subject</th><th style="padding:8px;">Activity</th>
    </tr>
    <tr><td style="padding:8px; border-top:1px solid #E3ECE7;">09:00 AM</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Science</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Solar Energy Model</td></tr>
    <tr><td style="padding:8px; border-top:1px solid #E3ECE7;">10:00 AM</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Next Gen Coding</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Python Loops Lab</td></tr>
    <tr><td style="padding:8px; border-top:1px solid #E3ECE7;">11:00 AM</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Mathematics</td><td style="padding:8px; border-top:1px solid #E3ECE7;">Geometry Puzzles</td></tr>
  </table>
</div>`,
  },
  {
    id: "proj-quiz-bot",
    title: "Automated Science Quiz Grader",
    grade: "8-10",
    language: "python",
    difficulty: "Beginner",
    badge: "Logic App",
    desc: "Add your own school GK/Science questions and automatically score student answers.",
    code: `questions = [\n    ("Planet closest to the Sun?", "Mercury", "Mercury"),\n    ("Chemical symbol for Water?", "H2O", "H2O"),\n    ("Powerhouse of the cell?", "Mitochondria", "Nucleus"),\n]\nscore = 0\nfor q, ans, student_ans in questions:\n    ok = ans.lower() == student_ans.lower()\n    if ok: score += 1\n    print(f"Q: {q} -> {'Correct (+1)' if ok else f'Answer: {ans}'}")\nprint(f"Final Score: {score}/{len(questions)}")`,
  },
  {
    id: "proj-eco-poster",
    title: "Eco-Club Campus Action Poster",
    grade: "8-10",
    language: "html",
    difficulty: "Intermediate",
    badge: "Web Design",
    desc: "Ready poster layout for school exhibitions — customize club goals and call-to-action button.",
    code: `<div style="font-family: system-ui, sans-serif; padding: 22px; border-radius: 18px; background: linear-gradient(135deg, #145C43, #0F766E); color: #fff;">
  <span style="background: rgba(255,255,255,0.18); padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;">GREEN CAMPUS MISSION</span>
  <h2 style="margin: 12px 0 6px; font-size: 22px;">Save Water. Plant 100 Trees.</h2>
  <p style="margin: 0 0 14px; opacity: 0.9; font-size: 13px;">Built by Class 9 Students • Tracking rainwater harvesting &amp; campus solar energy daily.</p>
  <div style="display:flex; gap:10px; flex-wrap:wrap;">
    <span style="background:#FEF3C7; color:#92400E; padding:8px 14px; border-radius:10px; font-size:12px; font-weight:800;">420 Liters Saved</span>
    <span style="background:#FFFFFF; color:#145C43; padding:8px 14px; border-radius:10px; font-size:12px; font-weight:800;">85 Saplings Planted</span>
  </div>
</div>`,
  },
  {
    id: "proj-pocket-money",
    title: "Pocket Money & Savings Planner",
    grade: "11-12",
    language: "python",
    difficulty: "Intermediate",
    badge: "FinTech Logic",
    desc: "Track weekly school canteen, books, and savings targets using Python lists & summaries.",
    code: `allowance = 1000\nexpenses = [("Books", 320), ("Art Supplies", 180), ("Snacks", 140)]\nspent = sum(cost for _, cost in expenses)\nsaved = allowance - spent\nprint(f"Monthly Allowance: Rs.{allowance}")\nfor item, cost in expenses:\n    print(f" - {item}: Rs.{cost}")\nprint(f"Remaining Savings: Rs.{saved} ({(saved/allowance)*100:.0f}% saved)")`,
  },
  {
    id: "proj-sentiment",
    title: "Rule-Based AI Feedback Analyzer",
    grade: "11-12",
    language: "python",
    difficulty: "Intermediate",
    badge: "AI Foundations",
    desc: "Understand how keyword scoring classifies student feedback before jumping into ML models.",
    code: `positive = {"helpful", "fun", "clear", "awesome", "smart", "love"}\nnegative = {"boring", "hard", "confusing", "slow"}\nreviews = ["The Python lab was fun and super clear!", "Loops felt confusing at first"]\nfor text in reviews:\n    words = {w.strip(".,!?").lower() for w in text.split()}\n    score = len(words & positive) - len(words & negative)\n    label = "Positive" if score > 0 else ("Needs Help" if score < 0 else "Neutral")\n    print(f"[{label}] {text}")`,
  },
];

export const HUB_QUIZZES: HubQuizQuestion[] = [
  {
    id: "qz-1",
    grade: "5-7",
    topic: "Python Basics",
    q: "What will print(5 + 3 * 2) output in Python?",
    codeSnippet: "print(5 + 3 * 2)",
    options: ["16", "11", "13", "Error"],
    answer: 1,
    explanation: "Python follows BODMAS/PEMDAS order: multiplication happens first (3 * 2 = 6), then 5 + 6 = 11.",
  },
  {
    id: "qz-2",
    grade: "5-7",
    topic: "HTML Web",
    q: "Which HTML tag creates the largest main heading on a webpage?",
    options: ["<h6>", "<head>", "<h1>", "<title>"],
    answer: 2,
    explanation: "<h1> represents the highest-level primary heading inside the visible body of a page.",
  },
  {
    id: "qz-3",
    grade: "5-7",
    topic: "Cyber Safety",
    q: "Which password is safest for a student coding portal?",
    options: ["12345678", "schoolname", "Green#Rocket42!", "qwerty"],
    answer: 2,
    explanation: "Mixing uppercase, lowercase, numbers, and symbols (#, !) makes passwords far harder to guess.",
  },
  {
    id: "qz-4",
    grade: "8-10",
    topic: "Loops & Output",
    q: "How many times will 'Hello' print?",
    codeSnippet: "for i in range(2, 7):\n    print('Hello')",
    options: ["4 times", "5 times", "6 times", "7 times"],
    answer: 1,
    explanation: "range(2, 7) produces 2, 3, 4, 5, 6 — that is 5 iterations total.",
  },
  {
    id: "qz-5",
    grade: "8-10",
    topic: "Debugging",
    q: "Why does this Python snippet throw a SyntaxError?",
    codeSnippet: "if score > 90\n    print('Top Grade')",
    options: [
      "Missing quotes around 90",
      "Missing colon (:) after 90",
      "score must be uppercase",
      "print needs a semicolon",
    ],
    answer: 1,
    explanation: "Every if, elif, else, for, and def header in Python must end with a colon (:).",
  },
  {
    id: "qz-6",
    grade: "8-10",
    topic: "AI Literacy",
    q: "If an AI chatbot gives a wrong historical date with full confidence, what should a student do?",
    options: [
      "Copy-paste it directly into homework",
      "Verify with school textbooks or trusted sources",
      "Restart the browser",
      "Assume textbooks are outdated",
    ],
    answer: 1,
    explanation: "AI models can hallucinate confident-sounding mistakes — always verify facts with trusted study material.",
  },
  {
    id: "qz-7",
    grade: "11-12",
    topic: "Python Data",
    q: "What is the output of nums[-2:]?",
    codeSnippet: "nums = [10, 20, 30, 40, 50]\nprint(nums[-2:])",
    options: ["[10, 20]", "[30, 40]", "[40, 50]", "[50, 40]"],
    answer: 2,
    explanation: "Negative index -2 starts two items from the end, so [-2:] slices the last two elements [40, 50].",
  },
  {
    id: "qz-8",
    grade: "11-12",
    topic: "Algorithms",
    q: "Which searching method works only when the list is already sorted?",
    options: ["Linear Search", "Binary Search", "Random Sampling", "Bubble Print"],
    answer: 1,
    explanation: "Binary search compares the middle element and discards half the list, which requires sorted data.",
  },
  {
    id: "qz-9",
    grade: "11-12",
    topic: "SQL & Databases",
    q: "Which SQL clause filters rows matching a condition?",
    options: ["SORT BY", "WHERE", "GROUP", "DISPLAY"],
    answer: 1,
    explanation: "WHERE filters rows before grouping or sorting, e.g. SELECT * FROM students WHERE marks >= 80;.",
  },
];

export const CHEAT_SHEETS: CheatSheetCard[] = [
  {
    id: "cs-python",
    title: "Python Exam Quick Sheet",
    subtitle: "Essential syntax for Class 5–12 labs & board practicals",
    accent: "border-t-4 border-t-[#145C43]",
    items: [
      { syntax: "print(f'Value: {x}')", meaning: "Display formatted output", example: "print(f'Score: {95}')" },
      { syntax: "for i in range(1, 6):", meaning: "Repeat block for 1..5", example: "Loop 5 times" },
      { syntax: "if x >= 50: ... else:", meaning: "Conditional decision check", example: "Pass / Retry logic" },
      { syntax: "def add(a, b): return a+b", meaning: "Reusable function", example: "add(4, 6) -> 10" },
    ],
  },
  {
    id: "cs-html",
    title: "HTML & CSS Essentials",
    subtitle: "Build clean webpages, notices & club posters",
    accent: "border-t-4 border-t-[#2563EB]",
    items: [
      { syntax: "<h1>Title</h1>", meaning: "Main page heading (h1–h6)", example: "School Title" },
      { syntax: "<p>Text</p>", meaning: "Readable paragraph block", example: "Club description" },
      { syntax: "<a href='url'>Link</a>", meaning: "Clickable hyperlink", example: "Open syllabus" },
      { syntax: "display: flex; gap: 12px;", meaning: "Align cards side-by-side", example: "Modern row layout" },
    ],
  },
  {
    id: "cs-flowchart",
    title: "Flowchart & Algorithm Symbols",
    subtitle: "Plan logic clearly before writing code",
    accent: "border-t-4 border-t-[#F59E0B]",
    items: [
      { syntax: "Oval (Terminator)", meaning: "Start or Stop point", example: "Start Program" },
      { syntax: "Parallelogram", meaning: "Input or Output step", example: "Read marks" },
      { syntax: "Rectangle", meaning: "Calculation / Process", example: "avg = total / 5" },
      { syntax: "Diamond", meaning: "Yes / No Decision branch", example: "Is avg >= 75?" },
    ],
  },
  {
    id: "cs-safety",
    title: "Cyber Safety & Smart AI Rules",
    subtitle: "Digital citizenship for every student creator",
    accent: "border-t-4 border-t-[#10B981]",
    items: [
      { syntax: "No Private Info in AI", meaning: "Never share phone, address, Aadhaar", example: "Use first name only" },
      { syntax: "Ask 'Why' Not Copy-Paste", meaning: "Request hints & step reasoning", example: "Explain loop error" },
      { syntax: "Verify Outputs", meaning: "Double-check AI facts & math", example: "Cross-check NCERT" },
      { syntax: "2FA & Strong Passwords", meaning: "Protect school & coding accounts", example: "Letters + digits + @" },
    ],
  },
];

export const STUDENT_SHOWCASE: ShowcaseBuild[] = [
  {
    id: "show-1",
    title: "Smart Water Usage Calculator",
    student: "Aarav Sharma",
    gradeLabel: "Class 6 • Green Innovator",
    language: "python",
    summary: "Calculates daily household water savings when switching from bucket to low-flow taps.",
    code: `family_members = 4\nbucket_liters = 18 * family_members\nshower_liters = 45 * family_members\nsaved_daily = shower_liters - bucket_liters\nprint(f"Daily Water Saved: {saved_daily} Liters")\nprint(f"Monthly Water Saved: {saved_daily * 30} Liters!")`,
  },
  {
    id: "show-2",
    title: "School Book Fair Invitation Card",
    student: "Diya Verma",
    gradeLabel: "Class 7 • Web Creator",
    language: "html",
    summary: "Responsive colorful notice card designed for the school library reading week.",
    code: `<div style="font-family: Georgia, serif; padding: 20px; background: #FFFBEB; border: 2px dashed #D97706; border-radius: 16px;">
  <h2 style="margin:0 0 6px; color:#92400E;">Annual School Book Fair</h2>
  <p style="margin:0 0 10px; color:#78350F; font-size:14px;">Explore Science, Coding &amp; Storybooks this Saturday in Library Hall!</p>
  <span style="display:inline-block; background:#D97706; color:#fff; padding:6px 12px; border-radius:8px; font-family:sans-serif; font-size:12px; font-weight:700;">Entry Free for All Students</span>
</div>`,
  },
  {
    id: "show-3",
    title: "Cricket Strike Rate Analyzer",
    student: "Rohan Singh",
    gradeLabel: "Class 9 • Applied Builder",
    language: "python",
    summary: "Compares batting strike rates of school team players using Python dictionaries.",
    code: `players = [("Aryan", 64, 42), ("Kabir", 48, 29), ("Neil", 51, 44)]\nfor name, runs, balls in players:\n    sr = (runs / balls) * 100\n    print(f"{name}: {runs} runs ({balls} balls) -> Strike Rate: {sr:.1f}")`,
  },
  {
    id: "show-4",
    title: "Exam Revision Priority Planner",
    student: "Meera Iyer",
    gradeLabel: "Class 11 • Senior Innovator",
    language: "python",
    summary: "Sorts subjects by lowest mock score so students revise weak chapters first.",
    code: `scores = [("Physics", 74), ("Chemistry", 88), ("Computer Sci", 95), ("Mathematics", 69)]\nscores.sort(key=lambda item: item[1])\nprint("Smart Revision Order (Focus First -> Last):")\nfor rank, (sub, sc) in enumerate(scores, 1):\n    print(f"{rank}. {sub} (Last score: {sc}%)")`,
  },
];
