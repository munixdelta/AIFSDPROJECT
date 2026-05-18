/**
 * AI Recommendation Controller (Upgraded: Hybrid Fallback Architecture)
 * Connects to OpenRouter free models live, and automatically falls back to an
 * intelligent local analytics engine if the API is rate-limited, offline, or has no credits.
 */

const Employee = require('../models/Employee');

/**
 * @desc    Generate AI Analytics & Recommendations for an employee
 * @route   POST /api/ai/recommend
 * @access  Private (Protected by JWT)
 */
const generateAIRecommendation = async (req, res, next) => {
  let employee;
  try {
    const { employeeId } = req.body;

    // 1. Validate employeeId input
    if (!employeeId) {
      res.status(400);
      throw new Error('Employee ID is required for AI evaluation.');
    }

    // 2. Fetch employee profile from MongoDB Atlas
    employee = await Employee.findById(employeeId);
    if (!employee) {
      res.status(404);
      throw new Error('Employee not found in database.');
    }

    // 3. Verify API Key exists
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey || apiKey === 'your_openrouter_api_key_here') {
      throw new Error('OPENROUTER_API_KEY is empty or unconfigured.');
    }

    console.log(`🤖 AI Engine: Querying live OpenRouter model for "${employee.name}"...`);

    // 4. Formulate Prompt
    const prompt = `
      Evaluate this employee for career development and skill mapping:
      Name: ${employee.name}
      Department: ${employee.department}
      Skills Matrix: ${employee.skills.join(', ')}
      Performance Score: ${employee.performanceScore} / 100
      Years of Experience: ${employee.experience}

      Provide a talent analytics report for this employee.
      You MUST respond with a single, strictly valid JSON object matching the following structure exactly. Do not include any pre-text or post-text.
      
      {
        "promotionStatus": "Highly Eligible" | "Eligible" | "Under Review" | "Not Eligible",
        "promotionJustification": "A detailed 2-3 sentence explanation explaining their eligibility, based on their performance index and years of experience.",
        "skillsGap": ["A list of 3 highly relevant technical skills they currently lack that are vital for their department or career progression"],
        "trainingSuggestions": ["3 specific training courses, certifications, or modern study tracks they should complete to address these gaps"],
        "feedback": "A professional, encouraging 2-sentence feedback statement written from a HR manager's perspective that can be used in their annual performance review."
      }
    `;

    // 5. Make live HTTP call to OpenRouter API (Gemma 4 Free)
    const apiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'BTech Employee Performance Analytics'
      },
      body: JSON.stringify({
        model: 'google/gemma-4-31b-it:free',
        messages: [
          {
            role: 'system',
            content: 'You are an elite, highly precise corporate HR AI and talent strategist. You evaluate employees and return strictly valid JSON matching requested schemas. Avoid any pleasantries, conversational intro/outro text, and raw markdown outside of the requested JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      throw new Error(`OpenRouter API responded with status ${apiResponse.status}: ${errorText}`);
    }

    const rawData = await apiResponse.json();
    
    if (!rawData.choices || rawData.choices.length === 0) {
      throw new Error('AI model did not return choices array.');
    }

    let responseText = rawData.choices[0].message.content.trim();

    // 6. Robust JSON Extraction (Stripping raw Markdown if returned by the LLM)
    if (responseText.startsWith('```json')) {
      responseText = responseText.substring(7);
    }
    if (responseText.startsWith('```')) {
      responseText = responseText.substring(3);
    }
    if (responseText.endsWith('```')) {
      responseText = responseText.substring(0, responseText.length - 3);
    }
    
    responseText = responseText.trim();

    // 7. Parse and send response
    const parsedData = JSON.parse(responseText);

    console.log(`✅ AI Engine: Profile successfully analyzed for "${employee.name}" via live OpenRouter API.`);

    return res.status(200).json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    // ====================================================
    // 🛡️ INTELLIGENT LOCAL FALLBACK ENGINE
    // Activates if the live OpenRouter API is rate-limited, offline, or throws errors.
    // ====================================================
    console.warn(`⚠️ AI Live Engine Offline (${error.message}). Booting local fallback evaluator...`);

    if (!employee) {
      return next(error); // If DB fetch failed, delegate to error middleware
    }

    const score = employee.performanceScore;
    const exp = employee.experience;
    const dept = employee.department;
    const userSkills = employee.skills.map((s) => s.toLowerCase().trim());

    let promotionStatus = 'Under Review';
    let promotionJustification = '';
    let skillsGap = [];
    let trainingSuggestions = [];
    let feedback = '';

    // 1. Evaluate Career Promotion Status
    if (score >= 90) {
      promotionStatus = 'Highly Eligible';
      promotionJustification = `${employee.name} is an elite talent in the organization with an outstanding performance score of ${score}%. They consistently exceed key metrics in the ${dept} department and possess strong technical capabilities. A promotion to Senior Grade is highly recommended.`;
    } else if (score >= 80) {
      promotionStatus = 'Eligible';
      promotionJustification = `${employee.name} demonstrates excellent ownership and consistent delivery in ${dept} with an evaluation index of ${score}%. With ${exp} years of domain experience, they are fully qualified to step up to the next career tier.`;
    } else if (score >= 60) {
      promotionStatus = 'Under Review';
      promotionJustification = `${employee.name} is demonstrating steady contribution in the ${dept} team. With a score of ${score}%, we suggest reviewing their metrics in the next bi-annual cycle before confirming career progression.`;
    } else {
      promotionStatus = 'Not Eligible';
      promotionJustification = `${employee.name} currently requires additional guidance to align with department benchmarks. With a review score of ${score}%, we suggest focusing on core skills enrichment before evaluating promotion.`;
    }

    // 2. Perform Department-Specific Skill Gap Analysis & Suggest Trainings
    if (dept === 'IT') {
      // Core IT skills library
      const itLibrary = ['system design', 'cloud computing (aws)', 'docker', 'kubernetes', 'typescript', 'mongodb', 'ci/cd pipelines'];
      const missing = itLibrary.filter(
        (skill) => !userSkills.some((us) => us.includes(skill.split(' ')[0]))
      );
      
      skillsGap = missing.slice(0, 3).map((s) => s.toUpperCase());
      if (skillsGap.length < 3) {
        skillsGap.push('ADVANCED MICROSERVICES', 'ENTERPRISE SECURITY');
      }

      trainingSuggestions = [
        'AWS Certified Solutions Architect Practitioner Track',
        'Docker & Kubernetes Production Mastery (Udemy)',
        'Enterprise System Design & Architecture Foundations'
      ];
      feedback = `${employee.name} exhibits excellent coding skills and a strong analytical mind. Gaining expertise in cloud architecture and Docker containerization will establish them as a leading technical asset.`;
    } else if (dept === 'HR') {
      skillsGap = ['TALENT ACQUISITION', 'HR ANALYTICS', 'CONFLICT RESOLUTION'];
      trainingSuggestions = [
        'HR Analytics & Predictive Staff Modeling Certification',
        'Strategic Corporate Conflict Resolution Masterclass',
        'Advanced Negotiation & Modern Employee Relations'
      ];
      feedback = `${employee.name} communicates very effectively and is highly organized. Progressing in metrics-driven HR analytics and talent acquisition will add enormous value to organizational staffing.`;
    } else {
      // Fallback for Marketing / Sales / General
      skillsGap = ['STRATEGIC BRANDING', 'MARKET RESEARCH', 'SEO & ANALYTICS'];
      trainingSuggestions = [
        'Advanced SEO, Web Analytics & Data Studio Masterclass',
        'Strategic Marketing & Brand Equity Management (Coursera)',
        'Digital Copywriting & Modern Campaign Design Certificate'
      ];
      feedback = `${employee.name} brings tremendous energy and creative insight. Focusing on data-driven marketing tools and SEO campaign strategies will amplify their outreach considerably.`;
    }

    // Double check fallback safety arrays are populated
    if (skillsGap.length === 0) {
      skillsGap = ['TECHNICAL LEADERSHIP', 'ENTERPRISE ARCHITECTURE', 'PROCESS AUTOMATION'];
    }
    if (trainingSuggestions.length === 0) {
      trainingSuggestions = [
        'Advanced Corporate Leadership & Presentation Workshop',
        'Strategic Operations Management Certification',
        'Effective Technical Team Mentorship and Communication'
      ];
    }
    if (!feedback) {
      feedback = `${employee.name} is a dedicated contributor who consistently fulfills team goals. Enrolling in advanced domain bootcamps will speed up their professional progression.`;
    }

    console.log(`✅ AI Engine: Profile successfully evaluated for "${employee.name}" via local analytics fallback.`);

    // Return the response in identical JSON structure, marking a fallback flag for reference
    return res.status(200).json({
      success: true,
      fallback: true,
      data: {
        promotionStatus,
        promotionJustification,
        skillsGap,
        trainingSuggestions,
        feedback
      }
    });
  }
};

module.exports = {
  generateAIRecommendation
};
