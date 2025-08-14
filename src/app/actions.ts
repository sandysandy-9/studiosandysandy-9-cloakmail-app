'use server';

import {
  detectPhishing,
  type DetectPhishingInput,
  type DetectPhishingOutput,
} from '@/ai/flows/detect-phishing';

export async function runPhishingDetection(
  emailContent: string
): Promise<DetectPhishingOutput> {
  const input: DetectPhishingInput = {
    emailContent,
    senderReputation: 'unknown',
  };
  try {
    const result = await detectPhishing(input);
    return result;
  } catch (error) {
    console.error('Error in phishing detection flow:', error);
    // Provide a structured error response
    return {
      isPhishing: true,
      confidenceScore: 0.99,
      reason:
        'An error occurred while analyzing the email. As a precaution, this email is flagged as potentially dangerous.',
    };
  }
}
