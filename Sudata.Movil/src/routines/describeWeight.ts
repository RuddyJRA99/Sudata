import type { useLanguage } from '../languages/language.ts'
import type { WeightUnit } from './routine.ts'

/** A weight with its unit, such as "36,3 kg". */
export function describeWeight(
  { weight, weightUnit }: { weight: number; weightUnit: WeightUnit },
  { language, t }: ReturnType<typeof useLanguage>,
): string {
  return t(`weight.${weightUnit}`, { value: weight.toLocaleString(language) })
}
