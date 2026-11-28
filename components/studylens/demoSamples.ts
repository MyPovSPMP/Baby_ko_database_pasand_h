import type { AnalysisResult } from "./types";

export interface DemoSample {
  id: string;
  label: string;
  result: AnalysisResult;
}

// Real results from StudyLens's own /api/analyze pipeline, saved so Demo mode
// can show them instantly without calling the API.
export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "math",
    label: "Algebra practice",
    result: {
      subject: "Algebra",
      transcription:
        "Algebra Practice\n\nQ1. Solve for x: 2x + 5 = 15\n2x = 15 + 5\n2x = 20\nx = 10\n\nQ2. Simplify: 3(x + 4) - 2x\n= 3x + 12 - 2x\n= x + 12",
      summary:
        "This is an algebra practice sheet containing two problems: solving a linear equation and simplifying an algebraic expression.",
      errors: [
        {
          location: "Q1, line 2 ($2x = 15 + 5$)",
          issue: "Incorrect sign when moving 5 to the other side of the equation.",
          correction: "Subtract 5 from both sides: $2x = 15 - 5$",
        },
        {
          location: "Q1, line 4 ($x = 10$)",
          issue: "Incorrect final answer resulting from the previous sign error.",
          correction: "x = 5",
        },
      ],
      solutions: [
        {
          question: "Solve for x: $2x + 5 = 15$",
          steps: [
            "Subtract 5 from both sides of the equation: $2x = 15 - 5$",
            "Simplify the right side: $2x = 10$",
            "Divide both sides by 2: $x = \\frac{10}{2}$",
            "Simplify: $x = 5$",
          ],
          answer: "x = 5",
        },
        {
          question: "Simplify: $3(x + 4) - 2x$",
          steps: [
            "Distribute the 3 into the parentheses: $3x + 12 - 2x$",
            "Combine like terms ($3x$ and $-2x$): $x + 12$",
          ],
          answer: "x + 12",
        },
      ],
      notes:
        "The text is digitally rendered in a handwritten font and is completely clear. There are no issues with legibility.",
    },
  },
  {
    id: "science",
    label: "Photosynthesis notes",
    result: {
      subject: "Biology",
      transcription:
        "Photosynthesis Notes\n\nPlants absorb sunlight through chlorophyll.\n\nDuring photosynthesis, plants take in carbon dioxide and release carbon dioxide.\n\nThe process occurs mainly in the leaves.\n\nWater is absorbed by the roots and moves up to the leaves.\n\nQ: What gas do plants release during photosynthesis?",
      summary:
        "This page contains introductory notes about photosynthesis, detailing how plants absorb sunlight, water, and carbon dioxide, along with a concluding question.",
      errors: [
        {
          location:
            "Line 3 (During photosynthesis, plants take in carbon dioxide and release carbon dioxide.)",
          issue: "Plants take in carbon dioxide and release oxygen, not carbon dioxide.",
          correction: "During photosynthesis, plants take in carbon dioxide and release oxygen.",
        },
      ],
      solutions: [
        {
          question: "What gas do plants release during photosynthesis?",
          steps: [
            "Recall the overall word equation for photosynthesis: Carbon dioxide + Water + Sunlight -> Glucose + Oxygen.",
            "Identify the reactants (carbon dioxide and water) and products (glucose and oxygen).",
            "Determine the gas released as a byproduct into the atmosphere.",
          ],
          answer: "Oxygen",
        },
      ],
      notes:
        "The text is digitally typed in a cursive font rather than handwritten. There is a factual error in the third line regarding the gas released during photosynthesis.",
    },
  },
  {
    id: "grammar",
    label: "English grammar fix-it",
    result: {
      subject: "English",
      transcription:
        "English Practice - Fix the sentences\n\n1. She dont like going to the party.\n\n2. Their going to the store tomorrow.\n\n3. I have ate dinner already.\n\n4. The cat chase the mouse everyday.",
      summary:
        "This page contains a set of four English grammar and spelling practice sentences that need to be corrected.",
      errors: [
        {
          location: "Sentence 1",
          issue:
            "Missing apostrophe in 'dont' and incorrect subject-verb agreement 'like' with third-person singular 'She'.",
          correction: "She doesn't like going to the party.",
        },
        {
          location: "Sentence 2",
          issue:
            "Incorrect use of the possessive pronoun 'Their' instead of the contraction 'They're' (They are).",
          correction: "They're going to the store tomorrow.",
        },
        {
          location: "Sentence 3",
          issue:
            "Incorrect past tense form 'ate' used with the auxiliary verb 'have' (should be the past participle 'eaten').",
          correction: "I have eaten dinner already.",
        },
        {
          location: "Sentence 4",
          issue:
            "Incorrect subject-verb agreement: singular subject 'The cat' with base verb 'chase' (should be 'chases').",
          correction: "The cat chases the mouse everyday.",
        },
      ],
      solutions: [
        {
          question: "1. She dont like going to the party.",
          steps: [
            "Identify the subject ('She'), which is third-person singular.",
            "Change 'dont' to 'doesn't' to match the singular subject.",
            "Ensure the base verb 'like' follows 'doesn't'.",
          ],
          answer: "She doesn't like going to the party.",
        },
        {
          question: "2. Their going to the store tomorrow.",
          steps: [
            "Identify that a pronoun meaning 'they are' is needed.",
            "Replace the possessive determiner 'Their' with the contraction 'They're'.",
          ],
          answer: "They're going to the store tomorrow.",
        },
        {
          question: "3. I have ate dinner already.",
          steps: [
            "Identify the present perfect tense structure ('have' + past participle).",
            "Replace the simple past form 'ate' with the past participle form 'eaten'.",
          ],
          answer: "I have eaten dinner already.",
        },
        {
          question: "4. The cat chase the mouse everyday.",
          steps: [
            "Identify the singular subject 'The cat'.",
            "Determine that the present simple tense requires an 's' or 'es' for third-person singular subjects.",
            "Change 'chase' to 'chases'.",
          ],
          answer: "The cat chases the mouse everyday.",
        },
      ],
      notes: "The text is printed in a clean cursive font, making all letters and words clearly legible.",
    },
  },
];
