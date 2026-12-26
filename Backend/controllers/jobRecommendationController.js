const StudentProfile = require("../models/StudentProfile");
const Job = require("../models/Job");
const Application = require("../models/application");
const JobRecommendation = require("../models/JobRecommendation");
const ai = require("../config/gemini");

const AI_MODEL = "gemini-3.8-flash";

// Normalize text for case-insensitive comparison.
const normalize = (value) =>
  String(value || "").trim().toLowerCase().replace(/\s+/g, " ");

const uniqueNormalized = (values = []) =>
  [...new Set(values.map(normalize).filter(Boolean))];

// --------------------------------------------------
// SKILL ALIAS MATCHING
// --------------------------------------------------

const skillAliases = {
  javascript: ["javascript", "js"],
  typescript: ["typescript", "ts"],
  "node.js": ["node.js", "nodejs", "node"],
  "react.js": ["react.js", "reactjs", "react"],
  "next.js": ["next.js", "nextjs"],
  mongodb: ["mongodb", "mongo"],
  postgresql: ["postgresql", "postgres"],
  "c++": ["c++", "cpp"],
  "c#": ["c#", "c sharp"],
  python: ["python", "py"],
  "amazon web services": ["amazon web services", "aws"],
  "structured query language": ["structured query language", "sql"]
};

const normalizeSkill = (skill) => {
  const normalizedSkill = normalize(skill);

  for (const [standardName, aliases] of Object.entries(skillAliases)) {
    if (aliases.includes(normalizedSkill)) {
      return standardName;
    }
  }

  return normalizedSkill;
};

// --------------------------------------------------
// EXPERIENCE CALCULATION
// --------------------------------------------------

const calculateExperienceMonths = (experiences = []) => {
  const today = new Date();

  const intervals = experiences
    .map((item) => {
      if (!item.startDate) return null;

      const start = new Date(item.startDate);

      const end = item.currentlyWorking || !item.endDate
        ? today
        : new Date(item.endDate);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start > end
      ) {
        return null;
      }

      return {
        start: start.getTime(),
        end: end.getTime()
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.start - b.start);

  if (intervals.length === 0) return 0;

  const mergedIntervals = [];
  let current = { ...intervals[0] };

  for (let i = 1; i < intervals.length; i++) {
    const next = intervals[i];

    if (next.start <= current.end) {
      current.end = Math.max(current.end, next.end);
    } else {
      mergedIntervals.push(current);
      current = { ...next };
    }
  }

  mergedIntervals.push(current);

  const totalMilliseconds = mergedIntervals.reduce(
    (total, interval) =>
      total + (interval.end - interval.start),
    0
  );

  const millisecondsPerMonth = 1000 * 60 * 60 * 24 * 30.4375;

  return Math.floor(totalMilliseconds / millisecondsPerMonth);
};

const getRequiredExperienceMonths = (requirement) => {
  const text = normalize(requirement);

  if (
    !text ||
    text === "not specified" ||
    text.includes("no experience") ||
    text.includes("fresher") ||
    text.includes("entry level")
  ) {
    return 0;
  }

  const match = text.match(/(\d+(?:\.\d+)?)/);

  if (!match) return null;

  const amount = Number(match[1]);

  if (text.includes("month")) {
    return Math.round(amount);
  }

  if (text.includes("year") || text.includes("yr")) {
    return Math.round(amount * 12);
  }

  return null;
};

const calculateExperienceScore = (profile, job) => {
  const studentMonths = calculateExperienceMonths(
    profile.experience || []
  );

  const requiredMonths = getRequiredExperienceMonths(
    job.experienceRequired
  );

  if (requiredMonths === 0) return 15;
  if (requiredMonths === null) return 7;

  const ratio = Math.min(1, studentMonths / requiredMonths);

  return Math.round(ratio * 15);
};

// --------------------------------------------------
// EDUCATION MATCHING
// --------------------------------------------------

const educationAliases = {
  "bachelor of technology": [
    "bachelor of technology",
    "b.tech",
    "btech"
  ],
  "bachelor of engineering": [
    "bachelor of engineering",
    "b.e.",
    "be"
  ],
  "master of technology": [
    "master of technology",
    "m.tech",
    "mtech"
  ],
  "master of engineering": [
    "master of engineering",
    "m.e.",
    "me"
  ],
  "bachelor of science": [
    "bachelor of science",
    "b.sc",
    "bsc"
  ],
  "master of science": [
    "master of science",
    "m.sc",
    "msc"
  ],
  "master of computer applications": [
    "master of computer applications",
    "mca"
  ],
  "bachelor of computer applications": [
    "bachelor of computer applications",
    "bca"
  ],
  "master of business administration": [
    "master of business administration",
    "mba"
  ],
  "bachelor of commerce": [
    "bachelor of commerce",
    "b.com",
    "bcom"
  ],
  "master of commerce": [
    "master of commerce",
    "m.com",
    "mcom"
  ],
  "bachelor of arts": [
    "bachelor of arts",
    "b.a.",
    "ba"
  ],
  "master of arts": [
    "master of arts",
    "m.a.",
    "ma"
  ]
};

const normalizeEducation = (value) => {
  const text = normalize(value);

  for (const [standardName, aliases] of Object.entries(educationAliases)) {
    if (aliases.includes(text)) {
      return standardName;
    }
  }

  return text;
};

const educationMatches = (profile, requirement) => {
  const requiredEducation = normalizeEducation(requirement);

  return (profile.education || []).some((item) => {
    const degree = normalizeEducation(item.degree);
    const field = normalizeEducation(item.fieldOfStudy);

    return (
      degree === requiredEducation ||
      field === requiredEducation ||
      degree.includes(requiredEducation) ||
      field.includes(requiredEducation)
    );
  });
};

// --------------------------------------------------
// JOB MATCH CALCULATION
// --------------------------------------------------

const calculateJobMatch = (profile, job) => {
  const studentSkills = uniqueNormalized(
    profile.skills || []
  ).map(normalizeSkill);

  const requiredSkills = uniqueNormalized(
    job.requiredSkills || []
  ).map(normalizeSkill);

  const matchedSkills = requiredSkills.filter((skill) =>
    studentSkills.includes(skill)
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !studentSkills.includes(skill)
  );

  const skillScore =
    requiredSkills.length > 0
      ? (matchedSkills.length / requiredSkills.length) * 70
      : 35;

  const experienceScore = calculateExperienceScore(profile, job);

  const requiredEducation = normalize(job.educationRequired);

  let educationScore = 0;

  if (
    !requiredEducation ||
    requiredEducation === "not specified"
  ) {
    educationScore = 10;
  } else if (educationMatches(profile, requiredEducation)) {
    educationScore = 10;
  } else if ((profile.education || []).length > 0) {
    educationScore = 5;
  }

  const studentLocation = normalize(profile.location);
  const jobLocation = normalize(job.location);

  let locationScore = 0;

  if (studentLocation && jobLocation) {
    if (
      studentLocation.includes(jobLocation) ||
      jobLocation.includes(studentLocation)
    ) {
      locationScore = 5;
    }
  } else {
    locationScore = 2.5;
  }

  const matchScore = Math.min(
    100,
    Math.round(
      skillScore +
      experienceScore +
      educationScore +
      locationScore
    )
  );

  let explanation;

  if (requiredSkills.length === 0) {
    explanation =
      "This job has no specific skills listed. Review its requirements to assess your suitability.";
  } else if (matchedSkills.length === requiredSkills.length) {
    explanation =
      "Your profile includes all the skills listed for this job.";
  } else if (matchedSkills.length > 0) {
    explanation =
      `Your profile matches ${matchedSkills.length} of ${requiredSkills.length} required skills. Consider improving the missing skills.`;
  } else {
    explanation =
      "Your profile does not currently include the skills listed for this job. Review the requirements before applying.";
  }

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    explanation
  };
};

// --------------------------------------------------
// GEMINI PERSONALIZED EXPLANATIONS
// --------------------------------------------------

const generateGeminiExplanations = async (profile, recommendations) => {
  if (!recommendations.length) return [];

  const studentInformation = {
    skills: profile.skills || [],
    education: (profile.education || []).map((item) => ({
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy
    })),
    experience: (profile.experience || []).map((item) => ({
      position: item.position,
      company: item.company,
      description: item.description
    }))
  };

  const jobInformation = recommendations.map((item) => ({
    jobId: String(item.jobId),
    title: item.jobTitle,
    description: item.jobDescription,
    requiredSkills: item.requiredSkills,
    matchedSkills: item.matchedSkills,
    missingSkills: item.missingSkills,
    matchScore: item.matchScore
  }));

  const prompt = `
You are a career guidance assistant for a recruitment platform.

Analyze the student's profile and the supplied job matches.

Student profile:
${JSON.stringify(studentInformation)}

Jobs:
${JSON.stringify(jobInformation)}

For every job, write a personalized explanation of 2 to 3 short sentences.

Explain:
1. Why the job may suit the student's profile.
2. Which existing skills or experience are relevant.
3. What missing skills the student could improve, if applicable.

Important rules:
- Use only the supplied information.
- Do not invent student qualifications or experience.
- Do not change or recalculate match percentages.
- Do not claim the student is guaranteed to get the job.
- Keep the language clear and encouraging.
- Return only a valid JSON array.
- Each array item must contain "jobId" and "explanation".

Required format:
[
  {
    "jobId": "job_id_here",
    "explanation": "Personalized explanation here."
  }
]
`;

  const response = await ai.interactions.create({
    model: AI_MODEL,
    input: prompt
  });

  const output = response.output_text;

  if (!output) {
    throw new Error("Gemini returned an empty explanation.");
  }

  const cleanedOutput = output
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const parsed = JSON.parse(cleanedOutput);

  if (!Array.isArray(parsed)) {
    throw new Error("Gemini returned an invalid explanation format.");
  }

  return parsed;
};

// --------------------------------------------------
// GET JOB RECOMMENDATIONS
// --------------------------------------------------

const getJobRecommendations = async (req, res) => {
  try {
    const studentId = req.user._id;
    const currentDate = new Date();

    const profile = await StudentProfile.findOne({
      userId: studentId
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found. Please complete your profile first."
      });
    }

    const applications = await Application.find({
      studentId
    }).select("jobId").lean();

    const appliedJobIds = applications.map(
      (application) => application.jobId
    );

    const jobs = await Job.find({
      status: "Open",
      _id: { $nin: appliedJobIds },
      $or: [
        { applicationDeadline: { $exists: false } },
        { applicationDeadline: null },
        { applicationDeadline: { $gte: currentDate } }
      ]
    }).lean();

    const activeJobIds = jobs.map((job) => job._id);

    await JobRecommendation.deleteMany({
      studentId,
      jobId: { $nin: activeJobIds }
    });

    if (jobs.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No unapplied open jobs are currently available.",
        totalRecommendations: 0,
        recommendations: []
      });
    }

    const recommendations = jobs.map((job) => {
      const match = calculateJobMatch(profile, job);

      return {
        studentId,
        jobId: job._id,
        jobTitle: job.title,
        jobDescription: job.description || "",
        requiredSkills: job.requiredSkills || [],
        matchScore: match.matchScore,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        explanation: match.explanation,
        generatedAt: currentDate
      };
    });

    // Generate personalized explanations using Gemini.
    try {
      const geminiExplanations = await generateGeminiExplanations(
        profile,
        recommendations
      );

      const explanationMap = new Map(
        geminiExplanations.map((item) => [
          String(item.jobId),
          item.explanation
        ])
      );

      recommendations.forEach((recommendation) => {
        const generatedExplanation = explanationMap.get(
          String(recommendation.jobId)
        );

        if (
          typeof generatedExplanation === "string" &&
          generatedExplanation.trim()
        ) {
          recommendation.explanation =
            generatedExplanation.trim().slice(0, 1000);
        }
      });
    } catch (aiError) {
      console.error(
        "Gemini explanation error:",
        aiError.message
      );
    }

    // Save or update recommendations.
    await JobRecommendation.bulkWrite(
      recommendations.map((recommendation) => ({
        updateOne: {
          filter: {
            studentId: recommendation.studentId,
            jobId: recommendation.jobId
          },
          update: {
            $set: {
              studentId: recommendation.studentId,
              jobId: recommendation.jobId,
              matchScore: recommendation.matchScore,
              matchedSkills: recommendation.matchedSkills,
              missingSkills: recommendation.missingSkills,
              explanation: recommendation.explanation,
              generatedAt: recommendation.generatedAt
            }
          },
          upsert: true
        }
      }))
    );

    const savedRecommendations = await JobRecommendation.find({
      studentId,
      jobId: { $nin: appliedJobIds }
    })
      .populate({
        path: "jobId",
        match: {
          status: "Open",
          $or: [
            { applicationDeadline: { $exists: false } },
            { applicationDeadline: null },
            { applicationDeadline: { $gte: currentDate } }
          ]
        },
        populate: {
          path: "recruiterId",
          select: "name"
        }
      })
      .sort({ matchScore: -1 })
      .lean();

    const validRecommendations = savedRecommendations.filter(
      (item) => item.jobId
    );

    return res.status(200).json({
      success: true,
      message: "Job recommendations generated successfully.",
      totalRecommendations: validRecommendations.length,
      recommendations: validRecommendations
    });

  } catch (error) {
    console.error(
      "Job recommendation error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to generate job recommendations."
    });
  }
};

module.exports = {
  getJobRecommendations
};