const express = require("express");
const pool = require("../config/db");
const { getMongoDb, getNextSequence } = require("../config/mongo");
const studentStore = require("../config/studentStore");
const authMiddleware = require("../middleware/authMiddleware");
const { getGeminiApiKey, generateWithGemini } = require("../utils/geminiClient");

const router = express.Router();
router.use(authMiddleware);

const IEEE_ENDPOINT = "https://ieeexploreapi.ieee.org/api/v1/search/articles";
const MAX_PDF_BYTES = 10 * 1024 * 1024;

const LANGUAGE_LABELS = {
  english: "English",
  kannada: "Kannada (ಕನ್ನಡ)",
  hindi: "Hindi (हिन्दी)",
  telugu: "Telugu (తెలుగు)",
  tamil: "Tamil (தமிழ்)"
};

const MODE_GUIDES = {
  beginner: "Beginner Mode: Explain concepts in approachable language with simple analogies suitable for first-year engineering students.",
  simple: "Simple Mode: Keep explanations concise, structured with bullet points, and easy to revise quickly.",
  technical: "Technical Mode: Focus on architecture, formulas, complexity, protocols, datasets, and engineering precision.",
  research: "Research Mode: Emphasize problem formulation, methodology, baselines, evaluation metrics, research gaps, and IEEE academic rigor.",
  exam: "Exam Mode: Format the response for university viva and written exams with definitions, key points, and comparisons."
};

const DEMO_PAPERS = [
  {
    externalId: "DEMO-IEEE-2024-AI-ATT",
    title: "[DEMO DATA] Smart Campus Attendance Automation Using Edge Computer Vision and Liveness Verification",
    authors: "Demo Record — R. K. Sharma, A. Nair",
    publicationName: "IEEE Access (Demo Sample)",
    publicationYear: 2024,
    publicationType: "Journals",
    subject: "Artificial Intelligence",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Illustrates a lightweight facial embedding pipeline paired with anti-spoofing depth cues for classroom attendance tracking on low-power edge devices.",
    doi: "DEMO/10.0000/edubot.2024.001",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2023-ML-HEALTH",
    title: "[DEMO DATA] Federated Machine Learning Framework for Privacy-Preserving Clinical Risk Prediction",
    authors: "Demo Record — M. Verma, S. Kulkarni",
    publicationName: "IEEE Journal of Biomedical and Health Informatics (Demo Sample)",
    publicationYear: 2023,
    publicationType: "Journals",
    subject: "Machine Learning",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Demonstrates decentralized gradient aggregation across hospital nodes using differential privacy without sharing raw patient EHR datasets.",
    doi: "DEMO/10.0000/edubot.2023.014",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2024-DL-VISION",
    title: "[DEMO DATA] Real-Time Agricultural Leaf Disease Classification Using Hybrid Vision Transformers",
    authors: "Demo Record — P. Reddy, K. Subramanian",
    publicationName: "IEEE Conference on Computer Vision & Pattern Systems (Demo Sample)",
    publicationYear: 2024,
    publicationType: "Conferences",
    subject: "Deep Learning",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Combines depthwise separable convolutions with multi-head self-attention to classify crop leaf anomalies under variable field lighting.",
    doi: "DEMO/10.0000/edubot.2024.022",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2023-IOT-GRID",
    title: "[DEMO DATA] LoRaWAN and MQTT Enabled IoT Microgrid Monitoring for Rural Energy Optimization",
    authors: "Demo Record — D. Gowda, T. Menon",
    publicationName: "IEEE Internet of Things Journal (Demo Sample)",
    publicationYear: 2023,
    publicationType: "Journals",
    subject: "Internet of Things",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Presents a long-range sensor telemetry architecture tracking solar inverter load balancing and fault alerts over low-bandwidth links.",
    doi: "DEMO/10.0000/edubot.2023.039",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2024-CYBER-IDS",
    title: "[DEMO DATA] Explainable Zero-Day Intrusion Detection in SDN Networks Using Graph Neural Networks",
    authors: "Demo Record — N. Joshi, V. Rao",
    publicationName: "IEEE Transactions on Information Forensics and Security (Demo Sample)",
    publicationYear: 2024,
    publicationType: "Transactions",
    subject: "Cybersecurity",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Models packet-flow topology graphs to flag lateral-movement anomalies in software-defined networks while surfacing feature attributions.",
    doi: "DEMO/10.0000/edubot.2024.051",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2022-BLOCKCHAIN-SUPPLY",
    title: "[DEMO DATA] Hyperledger Fabric Based Academic Credential Verification with Zero-Knowledge Proofs",
    authors: "Demo Record — S. Iyer, H. Patel",
    publicationName: "IEEE International Conference on Blockchain (Demo Sample)",
    publicationYear: 2022,
    publicationType: "Conferences",
    subject: "Blockchain",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Outlines an immutable university degree verification ledger allowing graduates to prove eligibility without exposing transcript fields.",
    doi: "DEMO/10.0000/edubot.2022.018",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2023-CLOUD-SCHED",
    title: "[DEMO DATA] Carbon-Aware Container Autoscaling Across Multi-Region Kubernetes Clusters",
    authors: "Demo Record — A. Deshmukh, L. Krishnan",
    publicationName: "IEEE Transactions on Cloud Computing (Demo Sample)",
    publicationYear: 2023,
    publicationType: "Transactions",
    subject: "Cloud Computing",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Balances latency SLAs with regional grid renewable availability during microservice workload placement.",
    doi: "DEMO/10.0000/edubot.2023.063",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2024-DS-NLP",
    title: "[DEMO DATA] Low-Resource Multilingual Code-Mixed Sentiment Analytics for Indic Educational Forums",
    authors: "Demo Record — K. Shetty, G. Prasad",
    publicationName: "IEEE Data Engineering Conference (Demo Sample)",
    publicationYear: 2024,
    publicationType: "Conferences",
    subject: "Data Science",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Evaluates subword tokenization strategies on Kannada-English and Hindi-English student discussion threads.",
    doi: "DEMO/10.0000/edubot.2024.077",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2023-ROBOTICS-SLAM",
    title: "[DEMO DATA] Sensor-Fused LiDAR and Monocular SLAM for Autonomous Warehouse Mobile Robots",
    authors: "Demo Record — B. Choudhary, E. Thomas",
    publicationName: "IEEE Robotics and Automation Letters (Demo Sample)",
    publicationYear: 2023,
    publicationType: "Journals",
    subject: "Robotics",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Integrates IMU odometry, 2D LiDAR scans, and visual keyframes to reduce localization drift in dynamic indoor corridors.",
    doi: "DEMO/10.0000/edubot.2023.084",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  },
  {
    externalId: "DEMO-IEEE-2024-CV-DOC",
    title: "[DEMO DATA] Multi-Stage Optical Equation and Handwritten Diagram Recognition in Engineering Notebooks",
    authors: "Demo Record — F. Khan, U. Hegde",
    publicationName: "IEEE Workshop on Document Analysis (Demo Sample)",
    publicationYear: 2024,
    publicationType: "Conferences",
    subject: "Computer Vision",
    abstract: "DEMO RECORD FOR UI TESTING ONLY. Uses layout segmentation followed by sequence-to-LaTeX decoding to digitize mixed handwritten formulas and schematics.",
    doi: "DEMO/10.0000/edubot.2024.095",
    ieeeUrl: "https://ieeexplore.ieee.org/",
    accessType: "DEMO SAMPLE",
    isDemo: true
  }
];

function getIeeeApiKey() {
  const key = (process.env.IEEE_API_KEY || "").trim();
  if (!key || key === "your_approved_ieee_api_key") return null;
  return key;
}

function normalizeLanguage(lang) {
  return LANGUAGE_LABELS[lang] ? lang : "english";
}

function normalizeMode(mode) {
  return MODE_GUIDES[mode] ? mode : "research";
}

function parseJsonObject(text) {
  const cleaned = String(text || "").replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  return JSON.parse(cleaned.slice(start, end + 1));
}

function parseJsonArray(text) {
  const cleaned = String(text || "").replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end <= start) return null;
  return JSON.parse(cleaned.slice(start, end + 1));
}

function validatePdfUpload(fileName, pdfBase64) {
  if (!fileName || !/\.pdf$/i.test(String(fileName).trim())) {
    return { valid: false, error: "Please upload a valid .pdf file." };
  }
  if (!pdfBase64 || typeof pdfBase64 !== "string") {
    return { valid: false, error: "PDF file content is empty or unreadable." };
  }

  const buffer = Buffer.from(pdfBase64, "base64");
  if (buffer.length < 20) {
    return { valid: false, error: "Uploaded PDF file appears empty or corrupted." };
  }
  if (buffer.length > MAX_PDF_BYTES) {
    return { valid: false, error: "PDF exceeds maximum 10 MB backend limit." };
  }
  if (!buffer.subarray(0, 5).toString("latin1").startsWith("%PDF-")) {
    return { valid: false, error: "Invalid PDF header. File could not be processed as a PDF." };
  }

  const latin = buffer.toString("latin1");
  const pageMatches = latin.match(/\/Type\s*\/Page\b/g);
  return {
    valid: true,
    sizeKb: Math.max(1, Math.round(buffer.length / 1024)),
    estimatedPages: pageMatches ? pageMatches.length : null
  };
}

function mapIeeeArticle(article) {
  const authorList = Array.isArray(article?.authors?.authors)
    ? article.authors.authors.map((a) => a.full_name).filter(Boolean).join(", ")
    : "";
  return {
    externalId: String(article.article_number || article.doi || article.title || Date.now()),
    title: article.title || "Untitled IEEE Article",
    authors: authorList || "Authors not listed",
    publicationName: article.publication_title || "IEEE Publication",
    publicationYear: article.publication_year ? Number(article.publication_year) : null,
    publicationType: article.content_type || "Article",
    subject: Array.isArray(article?.index_terms?.ieee_terms?.terms)
      ? article.index_terms.ieee_terms.terms[0] || "Engineering"
      : "Engineering",
    abstract: article.abstract || "Abstract not provided by IEEE Xplore API.",
    doi: article.doi || "",
    ieeeUrl: article.html_url || article.pdf_url || "https://ieeexplore.ieee.org/",
    accessType: article.access_type || "Metadata Only",
    isDemo: false
  };
}

function filterDemoPapers({ querytext, year, author, subject, publicationType }) {
  const q = (querytext || "").trim().toLowerCase();
  const a = (author || "").trim().toLowerCase();
  const s = (subject || "").trim().toLowerCase();
  const pt = (publicationType || "").trim().toLowerCase();
  const yr = year ? Number(year) : null;

  return DEMO_PAPERS.filter((paper) => {
    if (yr && paper.publicationYear !== yr) return false;
    if (a && !paper.authors.toLowerCase().includes(a)) return false;
    if (s && s !== "all" && !paper.subject.toLowerCase().includes(s)) return false;
    if (pt && pt !== "all" && !paper.publicationType.toLowerCase().includes(pt)) return false;
    if (!q) return true;
    return (
      paper.title.toLowerCase().includes(q) ||
      paper.subject.toLowerCase().includes(q) ||
      paper.abstract.toLowerCase().includes(q) ||
      paper.authors.toLowerCase().includes(q)
    );
  });
}

// Overview: search history, saved papers, chat history, projects, API status
router.get("/overview", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    let searches = [];
    let savedPapers = [];
    let chatHistory = [];
    let projects = [];

    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sid = Number(studentId);
      const [sRows, pRows, cRows, prRows] = await Promise.all([
        db
          .collection("research_search_history")
          .find({ student_id: sid }, { projection: { _id: 0 } })
          .sort({ created_at: -1 })
          .limit(12)
          .toArray(),
        db
          .collection("saved_research_papers")
          .find({ student_id: sid }, { projection: { _id: 0 } })
          .sort({ created_at: -1 })
          .toArray(),
        db
          .collection("research_chat_history")
          .find({ student_id: sid }, { projection: { _id: 0 } })
          .sort({ created_at: 1 })
          .limit(40)
          .toArray(),
        db
          .collection("research_projects")
          .find({ student_id: sid }, { projection: { _id: 0 } })
          .sort({ created_at: -1 })
          .limit(10)
          .toArray()
      ]);
      searches = sRows;
      savedPapers = pRows;
      chatHistory = cRows;
      projects = prRows;
    } else {
      const [[sRows], [pRows], [cRows], [prRows]] = await Promise.all([
        pool.query(
          "SELECT search_id, query_text, category, results_count, source, created_at FROM research_search_history WHERE student_id = ? ORDER BY created_at DESC LIMIT 12",
          [studentId]
        ),
        pool.query(
          "SELECT paper_id, external_id, title, authors, publication_name, publication_year, publication_type, subject, abstract_text, doi, ieee_url, access_type, is_demo, created_at FROM saved_research_papers WHERE student_id = ? ORDER BY created_at DESC",
          [studentId]
        ),
        pool.query(
          "SELECT chat_id, role, mode, language, content, created_at FROM research_chat_history WHERE student_id = ? ORDER BY created_at ASC LIMIT 40",
          [studentId]
        ),
        pool.query(
          "SELECT project_id, title, domain, problem_statement, technologies, objectives, report_markdown, created_at FROM research_projects WHERE student_id = ? ORDER BY created_at DESC LIMIT 10",
          [studentId]
        )
      ]);
      searches = sRows;
      savedPapers = pRows;
      chatHistory = cRows;
      projects = prRows;
    }

    res.json({
      ieeeConfigured: Boolean(getIeeeApiKey()),
      geminiConfigured: Boolean(getGeminiApiKey()),
      searchHistory: searches,
      savedPapers: savedPapers.map((p) => ({
        paperId: p.paper_id,
        externalId: p.external_id,
        title: p.title,
        authors: p.authors,
        publicationName: p.publication_name,
        publicationYear: p.publication_year,
        publicationType: p.publication_type,
        subject: p.subject,
        abstract: p.abstract_text,
        doi: p.doi,
        ieeeUrl: p.ieee_url,
        accessType: p.access_type,
        isDemo: Boolean(p.is_demo),
        createdAt: p.created_at
      })),
      chatHistory,
      projects
    });
  } catch (error) {
    console.error("IEEE overview error:", error);
    res.status(500).json({ error: "Unable to load IEEE research workspace data." });
  }
});

// 1. Official IEEE Xplore Metadata API Search + clearly labelled DEMO fallback
router.get("/search", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const {
      querytext = "",
      year = "",
      author = "",
      subject = "",
      publicationType = ""
    } = req.query;

    const cleanQuery = String(querytext || subject || "").trim();
    if (!cleanQuery) {
      return res.status(400).json({ error: "Please enter a research topic or keyword to search." });
    }

    const ieeeKey = getIeeeApiKey();
    let papers = [];
    let source = "demo";
    let notice =
      "Live IEEE Xplore search requires an approved IEEE_API_KEY in backend/.env. Showing clearly labelled DEMO DATA records for UI testing.";

    if (ieeeKey) {
      const params = new URLSearchParams({
        apikey: ieeeKey,
        querytext: subject && subject !== "all" ? `${cleanQuery} ${subject}` : cleanQuery,
        max_records: "12",
        sort_field: "publication_year",
        sort_order: "desc"
      });
      if (year) params.set("start_year", String(year));
      if (year) params.set("end_year", String(year));
      if (author) params.set("author", String(author));
      if (publicationType && publicationType !== "all") {
        params.set("content_type", String(publicationType));
      }

      const apiRes = await fetch(`${IEEE_ENDPOINT}?${params.toString()}`);
      if (!apiRes.ok) {
        return res.status(502).json({
          error: `IEEE Xplore Metadata API returned HTTP ${apiRes.status}. Verify IEEE_API_KEY in backend/.env.`
        });
      }

      const data = await apiRes.json();
      papers = Array.isArray(data.articles) ? data.articles.map(mapIeeeArticle) : [];
      source = "ieee-xplore";
      notice =
        papers.length > 0
          ? `Showing live metadata from the official IEEE Xplore Metadata API (${data.total_records || papers.length} total matching records).`
          : "No IEEE Xplore articles matched those filters.";
    } else {
      papers = filterDemoPapers({
        querytext: cleanQuery,
        year,
        author,
        subject,
        publicationType
      });
    }

    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const search_id = await getNextSequence(db, "search_id");
      await db.collection("research_search_history").insertOne({
        search_id,
        student_id: Number(studentId),
        query_text: cleanQuery,
        category: subject || "All",
        results_count: papers.length,
        source,
        created_at: new Date()
      });
    } else {
      await pool.query(
        "INSERT INTO research_search_history (student_id, query_text, category, results_count, source) VALUES (?, ?, ?, ?, ?)",
        [studentId, cleanQuery, subject || "All", papers.length, source]
      );
    }

    res.json({
      query: cleanQuery,
      source,
      ieeeConfigured: Boolean(ieeeKey),
      notice,
      totalFound: papers.length,
      papers
    });
  } catch (error) {
    console.error("IEEE search error:", error);
    res.status(500).json({ error: "Unable to complete research paper search." });
  }
});

// Save & unsave paper
router.post("/save-paper", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const {
      externalId,
      title,
      authors = "",
      publicationName = "",
      publicationYear = null,
      publicationType = "",
      subject = "",
      abstract = "",
      doi = "",
      ieeeUrl = "",
      accessType = "",
      isDemo = false
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: "Paper title is required." });
    }

    const extId = String(externalId || doi || title).slice(0, 120);
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sid = Number(studentId);
      const col = db.collection("saved_research_papers");
      const existing = await col.findOne(
        { student_id: sid, external_id: extId },
        { projection: { _id: 0, paper_id: 1 } }
      );
      if (existing) {
        return res.json({ saved: true, alreadySaved: true, paperId: existing.paper_id });
      }
      const paper_id = await getNextSequence(db, "paper_id");
      try {
        await col.insertOne({
          paper_id,
          student_id: sid,
          external_id: extId,
          title: String(title).slice(0, 500),
          authors: String(authors).slice(0, 500),
          publication_name: String(publicationName).slice(0, 255),
          publication_year: publicationYear ? Number(publicationYear) : null,
          publication_type: String(publicationType).slice(0, 80),
          subject: String(subject).slice(0, 100),
          abstract_text: String(abstract),
          doi: String(doi).slice(0, 150),
          ieee_url: String(ieeeUrl).slice(0, 500),
          access_type: String(accessType).slice(0, 80),
          is_demo: Boolean(isDemo),
          created_at: new Date()
        });
        return res.status(201).json({ saved: true, paperId: paper_id });
      } catch (err) {
        if (err.code === 11000) {
          const dup = await col.findOne(
            { student_id: sid, external_id: extId },
            { projection: { _id: 0, paper_id: 1 } }
          );
          return res.json({ saved: true, alreadySaved: true, paperId: dup?.paper_id || null });
        }
        throw err;
      }
    }

    const [existing] = await pool.query(
      "SELECT paper_id FROM saved_research_papers WHERE student_id = ? AND external_id = ? LIMIT 1",
      [studentId, extId]
    );

    if (existing.length > 0) {
      return res.json({ saved: true, alreadySaved: true, paperId: existing[0].paper_id });
    }

    const [result] = await pool.query(
      `INSERT INTO saved_research_papers
       (student_id, external_id, title, authors, publication_name, publication_year, publication_type, subject, abstract_text, doi, ieee_url, access_type, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        extId,
        String(title).slice(0, 500),
        String(authors).slice(0, 500),
        String(publicationName).slice(0, 255),
        publicationYear ? Number(publicationYear) : null,
        String(publicationType).slice(0, 80),
        String(subject).slice(0, 100),
        String(abstract),
        String(doi).slice(0, 150),
        String(ieeeUrl).slice(0, 500),
        String(accessType).slice(0, 80),
        Boolean(isDemo)
      ]
    );

    res.status(201).json({ saved: true, paperId: result.insertId });
  } catch (error) {
    console.error("Save IEEE paper error:", error);
    res.status(500).json({ error: "Unable to save research paper." });
  }
});

router.delete("/saved-papers/:paperId", async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const del = await db.collection("saved_research_papers").deleteOne({
        paper_id: Number(req.params.paperId),
        student_id: Number(req.user.student_id)
      });
      if (del.deletedCount === 0) {
        return res.status(404).json({ error: "Saved paper not found." });
      }
      return res.json({ deleted: true });
    }

    const [result] = await pool.query(
      "DELETE FROM saved_research_papers WHERE paper_id = ? AND student_id = ?",
      [req.params.paperId, req.user.student_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Saved paper not found." });
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error("Delete saved paper error:", error);
    res.status(500).json({ error: "Unable to remove saved paper." });
  }
});

// 2. IEEE AI Research Chatbot
router.post("/chat", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const { message, mode = "research", language = "english", paperContext = "" } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: "Please enter a research question." });
    }

    const cleanMessage = String(message).trim();
    const resolvedMode = normalizeMode(mode);
    const resolvedLang = normalizeLanguage(language);
    const langLabel = LANGUAGE_LABELS[resolvedLang];
    const modeGuide = MODE_GUIDES[resolvedMode];

    let reply = "";
    let source = "preview";

    if (getGeminiApiKey()) {
      const contextBlock = paperContext
        ? `\nFocused Research Paper Context:\n"""\n${String(paperContext).slice(0, 5000)}\n"""\n`
        : "";
      const prompt = `
You are EduBot IEEE Research Assistant helping engineering students understand IEEE papers, methodology, research gaps, abstracts, and project designs.
Response Mode: ${modeGuide}
Target Language: Respond clearly in ${langLabel}. Keep original English paper titles, DOI strings, mathematical notation, and citations unchanged.
Accuracy rule: Do not fabricate experimental metrics, benchmark scores, datasets, or DOIs that are not given. Clearly state assumptions when proposing a draft or methodology.
${contextBlock}
Student question: ${cleanMessage}
      `.trim();

      const result = await generateWithGemini(prompt);
      reply = result.text;
      source = "gemini";
    } else {
      reply = `### IEEE Research Assistant (${resolvedMode.toUpperCase()} • ${langLabel})\n\nQuestion: **"${cleanMessage}"**\n\n- Connect \`GEMINI_API_KEY\` in \`backend/.env\` for live multilingual IEEE explanations.\n- You can still use **PDF Upload**, **Citation Generator**, and **Paper Search** right inside this workspace.`;
    }

    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      const sid = Number(studentId);
      const userChatId = await getNextSequence(db, "chat_id");
      const botChatId = await getNextSequence(db, "chat_id");
      const now = new Date();
      await db.collection("research_chat_history").insertMany([
        { chat_id: userChatId, student_id: sid, role: "user", mode: resolvedMode, language: resolvedLang, content: cleanMessage, created_at: now },
        { chat_id: botChatId, student_id: sid, role: "assistant", mode: resolvedMode, language: resolvedLang, content: reply, created_at: now }
      ]);
    } else {
      await pool.query(
        "INSERT INTO research_chat_history (student_id, role, mode, language, content) VALUES (?, 'user', ?, ?, ?), (?, 'assistant', ?, ?, ?)",
        [studentId, resolvedMode, resolvedLang, cleanMessage, studentId, resolvedMode, resolvedLang, reply]
      );
    }

    res.json({ reply, source, mode: resolvedMode, language: resolvedLang });
  } catch (error) {
    console.error("IEEE chat error:", error);
    res.status(500).json({ error: "Unable to generate IEEE research reply right now." });
  }
});

router.delete("/chat", async (req, res) => {
  try {
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      await db.collection("research_chat_history").deleteMany({ student_id: Number(req.user.student_id) });
      return res.json({ cleared: true });
    }
    await pool.query("DELETE FROM research_chat_history WHERE student_id = ?", [req.user.student_id]);
    res.json({ cleared: true });
  } catch (error) {
    console.error("Clear IEEE chat error:", error);
    res.status(500).json({ error: "Unable to clear research chat history." });
  }
});

// 3. PDF Research Assistant (Strict PDF validation + Gemini PDF parsing + Q&A with page numbers)
router.post("/summarize", async (req, res) => {
  try {
    const {
      fileName = "",
      pdfBase64 = "",
      question = "",
      language = "english",
      mode = "research"
    } = req.body;

    const validation = validatePdfUpload(fileName, pdfBase64);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const resolvedLang = normalizeLanguage(language);
    const resolvedMode = normalizeMode(mode);
    const langLabel = LANGUAGE_LABELS[resolvedLang];

    if (!getGeminiApiKey()) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is required in backend/.env to analyze uploaded PDF papers without inventing details."
      });
    }

    const isFollowUp = Boolean(question && String(question).trim());
    const instruction = isFollowUp
      ? `
You have been given an uploaded PDF research paper named "${fileName}".
Answer the student's question strictly based on the actual contents of this PDF.
Question: "${String(question).trim()}"
Rules:
1. Cite the relevant page number(s) (e.g., [Page 3]) wherever possible.
2. Explain in ${langLabel} (${MODE_GUIDES[resolvedMode]}), while keeping the original paper title, technical terms, and equations intact.
3. If the PDF does not contain the requested information or a page is unreadable, explicitly say so — never guess or fabricate results.
      `.trim()
      : `
You have been given an uploaded PDF research paper named "${fileName}".
Analyze the PDF strictly from its actual pages and write a structured breakdown in ${langLabel} (${MODE_GUIDES[resolvedMode]}), keeping original titles/algorithms unchanged.
Include these exact Markdown sections (if a section is not present in the PDF, state "Not explicitly stated in the uploaded PDF"):
1. ## Paper Summary
2. ## Abstract Explanation
3. ## Problem Statement
4. ## Research Objectives
5. ## Methodology
6. ## Algorithms Used
7. ## Results
8. ## Advantages
9. ## Limitations
10. ## Future Scope
11. ## Conclusion

Cite relevant page numbers (e.g., [Page 2]) throughout your analysis. Never invent results or citations not present in the PDF.
      `.trim();

    const result = await generateWithGemini([
      { text: instruction },
      { inlineData: { data: pdfBase64, mimeType: "application/pdf" } }
    ]);

    res.json({
      fileName,
      sizeKb: validation.sizeKb,
      estimatedPages: validation.estimatedPages,
      language: resolvedLang,
      mode: resolvedMode,
      isFollowUp,
      analysis: result.text,
      source: "gemini"
    });
  } catch (error) {
    console.error("IEEE PDF summarize error:", error);
    res.status(500).json({
      error: "PDF could not be processed right now. Please ensure the file is a valid readable PDF."
    });
  }
});

// 4. IEEE Citation Generator (never invents missing details)
router.post("/citations", async (req, res) => {
  try {
    const {
      authors = "",
      title = "",
      venue = "",
      volume = "",
      issue = "",
      pages = "",
      year = "",
      doi = ""
    } = req.body;

    if (!String(authors).trim() || !String(title).trim()) {
      return res.status(400).json({ error: "Authors and Paper Title are required to build an IEEE citation." });
    }

    const parts = [`${String(authors).trim()}, "${String(title).trim()},"`];
    if (String(venue).trim()) parts.push(`*${String(venue).trim()}*,`);
    if (String(volume).trim()) parts.push(`vol. ${String(volume).trim()},`);
    if (String(issue).trim()) parts.push(`no. ${String(issue).trim()},`);
    if (String(pages).trim()) parts.push(`pp. ${String(pages).trim()},`);
    if (String(year).trim()) parts.push(`${String(year).trim()}.`);
    if (String(doi).trim()) parts.push(`doi: ${String(doi).trim()}.`);

    let citation = parts.join(" ").replace(/,\s*$/, ".");
    if (!citation.endsWith(".")) citation += ".";

    const missingFields = [];
    if (!String(venue).trim()) missingFields.push("Journal/Conference Name");
    if (!String(year).trim()) missingFields.push("Publication Year");
    if (!String(volume).trim()) missingFields.push("Volume");
    if (!String(pages).trim()) missingFields.push("Page Numbers");
    if (!String(doi).trim()) missingFields.push("DOI");

    res.json({ citation, missingFields });
  } catch (error) {
    console.error("Citation error:", error);
    res.status(500).json({ error: "Unable to generate IEEE citation." });
  }
});

// 5. Paper Comparison Matrix (strictly grounded in selected papers)
router.post("/compare", async (req, res) => {
  try {
    const { papers = [], language = "english" } = req.body;
    if (!Array.isArray(papers) || papers.length < 2) {
      return res.status(400).json({ error: "Please select at least 2 research papers to compare." });
    }

    const selected = papers.slice(0, 4);
    const resolvedLang = normalizeLanguage(language);
    const langLabel = LANGUAGE_LABELS[resolvedLang];

    const criteria = [
      "Research Objective",
      "Problem Addressed",
      "Technology",
      "Algorithm",
      "Dataset",
      "Results",
      "Advantages",
      "Limitations",
      "Future Scope"
    ];

    if (getGeminiApiKey()) {
      const prompt = `
Compare the following ${selected.length} research papers across these criteria:
${criteria.join(", ")}.

Papers data:
${JSON.stringify(
        selected.map((p, idx) => ({
          index: idx + 1,
          title: p.title,
          authors: p.authors,
          year: p.publicationYear,
          venue: p.publicationName,
          subject: p.subject,
          abstract: p.abstract
        }))
      )}

Rules:
1. Write values in ${langLabel}, keeping paper titles and technical algorithm names exact.
2. Use ONLY facts explicitly supported by each paper's title/abstract/metadata. If a detail (like dataset or quantitative result) is missing from the abstract, write "Not specified in abstract" — NEVER invent numbers or datasets.
3. Return ONLY valid JSON with structure:
{
  "rows": [
    { "criterion": "Research Objective", "values": ["...", "..."] }
  ]
}
Every row in "rows" must match the ${criteria.length} criteria above and have exactly ${selected.length} values.
      `.trim();

      const result = await generateWithGemini(prompt);
      const parsed = parseJsonObject(result.text);
      if (parsed && Array.isArray(parsed.rows) && parsed.rows.length > 0) {
        return res.json({
          source: "gemini",
          language: resolvedLang,
          papers: selected.map((p) => p.title),
          rows: parsed.rows
        });
      }
    }

    const fallbackRows = criteria.map((criterion) => ({
      criterion,
      values: selected.map((p) => {
        if (criterion === "Technology") return p.subject || "Not specified in abstract";
        if (criterion === "Problem Addressed") return (p.abstract || "").slice(0, 140) || "Not specified in abstract";
        return "Not specified in abstract";
      })
    }));

    res.json({
      source: "metadata-fallback",
      language: resolvedLang,
      papers: selected.map((p) => p.title),
      rows: fallbackRows
    });
  } catch (error) {
    console.error("IEEE compare error:", error);
    res.status(500).json({ error: "Unable to compare selected papers right now." });
  }
});

// 6. Project Idea Generator
router.post("/project-ideas", async (req, res) => {
  try {
    const { domain = "AIML", language = "english" } = req.body;
    const cleanDomain = String(domain || "AIML").trim();
    const resolvedLang = normalizeLanguage(language);
    const langLabel = LANGUAGE_LABELS[resolvedLang];

    if (getGeminiApiKey()) {
      const prompt = `
Generate 3 innovative IEEE-aligned engineering project ideas for the domain "${cleanDomain}".
Write descriptions in ${langLabel} while keeping technical stack names in English.
Return ONLY a valid JSON array of 3 objects with exact keys:
"title", "problemStatement", "proposedSolution", "technologies" (array of strings), "expectedOutcome", "researchDirection".
      `.trim();

      const result = await generateWithGemini(prompt);
      const ideas = parseJsonArray(result.text);
      if (Array.isArray(ideas) && ideas.length > 0) {
        return res.json({ domain: cleanDomain, language: resolvedLang, source: "gemini", ideas });
      }
    }

    res.json({
      domain: cleanDomain,
      language: resolvedLang,
      source: "template",
      ideas: [
        {
          title: `${cleanDomain} Adaptive Student Lab Assistant`,
          problemStatement: `Engineering students need automated verification and real-time diagnostics in ${cleanDomain} labs.`,
          proposedSolution: `Build a modular web + telemetry platform tailored to ${cleanDomain} workflows with automated evaluation.`,
          technologies: ["React", "Node.js", "MySQL", "Python"],
          expectedOutcome: "Structured workflow prototype ready for experimental validation.",
          researchDirection: "Compare accuracy and latency against manual baseline evaluation."
        }
      ]
    });
  } catch (error) {
    console.error("IEEE project ideas error:", error);
    res.status(500).json({ error: "Unable to generate project ideas right now." });
  }
});

// 7. IEEE Project Report Generator (clearly labelled AI draft, saved in MySQL)
router.post("/report", async (req, res) => {
  try {
    const studentId = req.user.student_id;
    const {
      title = "",
      domain = "AIML",
      problemStatement = "",
      technologies = "",
      objectives = "",
      language = "english"
    } = req.body;

    if (!String(title).trim() || !String(problemStatement).trim()) {
      return res.status(400).json({ error: "Project Title and Problem Statement are required." });
    }

    const cleanTitle = String(title).trim();
    const cleanDomain = String(domain || "AIML").trim();
    const cleanProblem = String(problemStatement).trim();
    const cleanTech = String(technologies).trim() || "Not specified";
    const cleanObjectives = String(objectives).trim() || "Not specified";
    const resolvedLang = normalizeLanguage(language);
    const langLabel = LANGUAGE_LABELS[resolvedLang];

    let reportMarkdown = "";
    let source = "draft-template";

    if (getGeminiApiKey()) {
      const prompt = `
Create an IEEE-style Project Report DRAFT in Markdown for the following engineering student project.
Write in ${langLabel} while keeping standard IEEE section headings and technical terms accurate.

Project Inputs:
- Title: ${cleanTitle}
- Domain: ${cleanDomain}
- Problem Statement: ${cleanProblem}
- Technologies Used: ${cleanTech}
- Objectives: ${cleanObjectives}

Include all 13 sections:
1. Title
2. Abstract
3. Keywords
4. Introduction
5. Problem Statement
6. Existing System
7. Proposed System
8. Methodology
9. System Architecture
10. Results and Discussion
11. Conclusion
12. Future Enhancement
13. References

CRITICAL ACCURACY RULES:
- Start with a banner: "> **AI-GENERATED DRAFT** — Review, add your real experimental metrics, and insert verified IEEE references before submission."
- NEVER invent fake quantitative accuracy percentages, dataset metrics, or fabricated author/DOI references. In Results and Discussion and References, clearly use "[Insert your observed experimental results]" and "[1] Insert verified IEEE reference here" placeholders.
      `.trim();

      const result = await generateWithGemini(prompt);
      reportMarkdown = result.text;
      source = "gemini";
    } else {
      reportMarkdown = `> **AI-GENERATED DRAFT** — Review and insert your verified metrics and references before submission.\n\n# ${cleanTitle}\n\n## Abstract\nDraft IEEE summary for **${cleanTitle}** in **${cleanDomain}** addressing: ${cleanProblem}\n\n## Keywords\n${cleanDomain}, ${cleanTech}\n\n## Introduction\nOverview of ${cleanDomain} background and motivation.\n\n## Problem Statement\n${cleanProblem}\n\n## Existing System\nLimitations of current baseline approaches.\n\n## Proposed System\nProposed solution built using ${cleanTech}.\n\n## Methodology\n1. Requirement analysis\n2. Module design\n3. Implementation using ${cleanTech}\n4. Validation\n\n## System Architecture\nFrontend UI -> Backend API -> Database & Model Layer.\n\n## Results and Discussion\n*[Insert your observed experimental measurements, tables, and screenshots here.]*\n\n## Conclusion\nSummary of how the proposed system satisfies objectives: ${cleanObjectives}\n\n## Future Enhancement\nScalability, security hardening, and extended evaluation.\n\n## References\n[1] *Insert verified IEEE Xplore citation here.*`;
    }

    let projectId = null;
    if (await studentStore.useMongo()) {
      const db = await getMongoDb();
      projectId = await getNextSequence(db, "project_id");
      await db.collection("research_projects").insertOne({
        project_id: projectId,
        student_id: Number(studentId),
        title: cleanTitle,
        domain: cleanDomain,
        problem_statement: cleanProblem,
        technologies: cleanTech,
        objectives: cleanObjectives,
        report_markdown: reportMarkdown,
        created_at: new Date()
      });
    } else {
      const [insertRes] = await pool.query(
        `INSERT INTO research_projects
         (student_id, title, domain, problem_statement, technologies, objectives, report_markdown)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [studentId, cleanTitle, cleanDomain, cleanProblem, cleanTech, cleanObjectives, reportMarkdown]
      );
      projectId = insertRes.insertId;
    }

    res.status(201).json({
      projectId,
      title: cleanTitle,
      source,
      isDraft: true,
      reportMarkdown
    });
  } catch (error) {
    console.error("IEEE report error:", error);
    res.status(500).json({ error: "Unable to generate IEEE project report draft." });
  }
});

// 8. Research Gap Finder
router.post("/research-gaps", async (req, res) => {
  try {
    const { topic = "", papers = [], language = "english" } = req.body;
    const cleanTopic = String(topic || "").trim();
    const selected = Array.isArray(papers) ? papers.slice(0, 4) : [];

    if (!cleanTopic && selected.length === 0) {
      return res.status(400).json({ error: "Enter a research topic or select paper(s) to find research gaps." });
    }

    const resolvedLang = normalizeLanguage(language);
    const langLabel = LANGUAGE_LABELS[resolvedLang];

    if (getGeminiApiKey()) {
      const prompt = `
Identify concrete academic research gaps in ${langLabel} (preserving technical algorithm names and English titles).
Topic focus: ${cleanTopic || "Selected IEEE papers"}
Papers provided: ${JSON.stringify(
        selected.map((p) => ({
          title: p.title,
          abstract: p.abstract,
          subject: p.subject,
          year: p.publicationYear
        }))
      )}
Rules: Ground observations strictly in the provided topic/abstracts without fabricating fake benchmark metrics or DOIs.
Return ONLY valid JSON:
{
  "summary": "1-2 sentence overview",
  "gaps": [
    {
      "title": "Short gap title",
      "description": "What limitation or open question exists",
      "suggestedApproach": "How a student project or paper can address it",
      "suggestedBaseline": "Baseline method/dataset type to evaluate against"
    }
  ]
}
Include 3 items in "gaps".
      `.trim();

      const result = await generateWithGemini(prompt);
      const parsed = parseJsonObject(result.text);
      if (parsed && Array.isArray(parsed.gaps) && parsed.gaps.length > 0) {
        return res.json({ source: "gemini", language: resolvedLang, ...parsed });
      }
    }

    res.json({
      source: "template",
      language: resolvedLang,
      summary: `Research gap breakdown for ${cleanTopic || "selected papers"} (add GEMINI_API_KEY for deeper AI analysis).`,
      gaps: [
        {
          title: "Lightweight Edge & Real-Time Efficiency",
          description: "Many academic prototypes optimize accuracy on high-end GPUs but lack evaluation on constrained student/edge hardware.",
          suggestedApproach: "Benchmark quantized or pruned models and measure real inference latency.",
          suggestedBaseline: "Full-precision baseline model"
        },
        {
          title: "Multilingual & Cross-Domain Generalization",
          description: "Existing studies often focus on single benchmarks without testing domain shift or regional languages.",
          suggestedApproach: "Evaluate cross-dataset robustness and multilingual inputs (English/Kannada/Hindi).",
          suggestedBaseline: "Monolingual single-domain baseline"
        }
      ]
    });
  } catch (error) {
    console.error("IEEE research gaps error:", error);
    res.status(500).json({ error: "Unable to analyze research gaps right now." });
  }
});

module.exports = router;
