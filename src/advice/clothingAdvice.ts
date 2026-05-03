import { ClothingAdvice, ClothingAdviceInput } from '../types/advice';
import { fetchAiAdvice } from './aiAdviceClient';
import { generateRuleBasedClothingAdvice } from './ruleBasedClothingAdvice';

export function generateFallbackClothingAdvice(input: ClothingAdviceInput): ClothingAdvice {
  return generateRuleBasedClothingAdvice(input);
}

export async function generateAiClothingAdvice(
  input: ClothingAdviceInput,
): Promise<ClothingAdvice | null> {
  const fallbackAdvice = generateRuleBasedClothingAdvice(input);
  const aiText = await fetchAiAdvice(input);

  if (!aiText) {
    return null;
  }

  return {
    title: fallbackAdvice.title,
    text: aiText,
    source: 'ai',
  };
}
