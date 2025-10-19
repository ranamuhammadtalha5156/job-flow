import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function analyzeResume(resumeText: string, jobDescription: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert career advisor and resume analyst. Analyze resumes and provide constructive feedback focused on skills match, strengths, and improvement suggestions. Be encouraging but honest. Format your response as plain text with clear sections."
        },
        {
          role: "user",
          content: `Analyze this resume for the following job position and provide feedback.

Job Description:
${jobDescription}

Resume Content:
${resumeText}

Please provide:
1. Skills Match: How well do the candidate's skills match the job requirements? (percentage and brief explanation)
2. Key Strengths: What are the 2-3 strongest points in this resume?
3. Suggestions for Improvement: What 2-3 specific improvements would make this application stronger?

Keep the analysis concise, actionable, and encouraging.`
        }
      ],
      max_completion_tokens: 1000,
    });

    return response.choices[0].message.content || "Unable to analyze resume at this time.";
  } catch (error) {
    console.error("Error analyzing resume with AI:", error);
    throw new Error("Failed to analyze resume. Please try again later.");
  }
}
