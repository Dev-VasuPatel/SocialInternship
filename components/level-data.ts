export type Level = {
  id: number
  title: string // Gujarati
  subtitle: string // English helper
  unlocked: boolean
  stars: number
}

export const levels: Level[] = [
  { id: 1, title: "ધ્વનિ પૉપ", subtitle: "Sound Pop", unlocked: true, stars: 3 },
  { id: 2, title: "માત્રા જાદુ", subtitle: "Matra Magic", unlocked: true, stars: 0 },
  { id: 3, title: "શબ્દ સફારી", subtitle: "Word Safari", unlocked: true, stars: 0 },
  { id: 4, title: "રંગ રમત", subtitle: "Color Play", unlocked: true, stars: 0 },
  { id: 5, title: "ગણતરી ગુફા", subtitle: "Counting Cave", unlocked: true, stars: 0 },
  { id: 6, title: "વાર્તા વન", subtitle: "Story Forest", unlocked: true, stars: 0 },
  { id: 7, title: "આકાર આકાશ", subtitle: "Shape Sky", unlocked: true, stars: 0 },
  { id: 8, title: "જાદુઈ ટાપુ", subtitle: "Magic Island", unlocked: true, stars: 0 },
]

// Color theme per level node, cycling through playful pastels
export const nodePalette = [
  "grass",
  "sky",
  "sunny",
  "coral",
] as const

export type QuizOption = { id: string; label: string; correct: boolean; color: string }

export type Quiz = {
  prompt: string // Gujarati question
  options: QuizOption[]
}

// Each level has its own question and answer set
export const quizzes: Record<number, Quiz> = {
  1: {
    prompt: "નીચેનામાંથી 'કમળ' કયું છે?",
    options: [
      { id: "A", label: "કમળ", correct: true, color: "grass" },
      { id: "B", label: "કલમ", correct: false, color: "sky" },
      { id: "C", label: "મકાન", correct: false, color: "coral" },
    ],
  },
  2: {
    prompt: "'કા' માટે સાચી માત્રા પસંદ કર",
    options: [
      { id: "A", label: "કિ", correct: false, color: "grass" },
      { id: "B", label: "કા", correct: true, color: "sky" },
      { id: "C", label: "કુ", correct: false, color: "coral" },
    ],
  },
  3: {
    prompt: "કયું પ્રાણી 'સિંહ' છે?",
    options: [
      { id: "A", label: "વાઘ", correct: false, color: "grass" },
      { id: "B", label: "હાથી", correct: false, color: "sky" },
      { id: "C", label: "સિંહ", correct: true, color: "coral" },
    ],
  },
  4: {
    prompt: "આકાશ કયા રંગનું છે?",
    options: [
      { id: "A", label: "વાદળી", correct: true, color: "sky" },
      { id: "B", label: "લાલ", correct: false, color: "coral" },
      { id: "C", label: "પીળો", correct: false, color: "sunny" },
    ],
  },
  5: {
    prompt: "બે અને ત્રણ મળીને કેટલા થાય?",
    options: [
      { id: "A", label: "૪", correct: false, color: "grass" },
      { id: "B", label: "૫", correct: true, color: "sky" },
      { id: "C", label: "૬", correct: false, color: "coral" },
    ],
  },
  6: {
    prompt: "'સસલું દોડ્યું' — સસલું શું કરે છે?",
    options: [
      { id: "A", label: "સૂવે છે", correct: false, color: "grass" },
      { id: "B", label: "ખાય છે", correct: false, color: "sunny" },
      { id: "C", label: "દોડે છે", correct: true, color: "coral" },
    ],
  },
  7: {
    prompt: "કયો આકાર 'ગોળ' છે?",
    options: [
      { id: "A", label: "વર્તુળ", correct: true, color: "grass" },
      { id: "B", label: "ચોરસ", correct: false, color: "sky" },
      { id: "C", label: "ત્રિકોણ", correct: false, color: "coral" },
    ],
  },
  8: {
    prompt: "જાદુઈ શબ્દ કયો છે?",
    options: [
      { id: "A", label: "આભાર", correct: false, color: "grass" },
      { id: "B", label: "કૃપા કરીને", correct: true, color: "sunny" },
      { id: "C", label: "જલદી", correct: false, color: "coral" },
    ],
  },
}

export const quizMeta: Record<number, { label: string }> = {
  1: { label: "લેવલ ૧ · ધ્વનિ પૉપ" },
  2: { label: "લેવલ ૨ · માત્રા જાદુ" },
  3: { label: "લેવલ ૩ · શબ્દ સફારી" },
  4: { label: "લેવલ ૪ · રંગ રમત" },
  5: { label: "લેવલ ૫ · ગણતરી ગુફા" },
  6: { label: "લેવલ ૬ · વાર્તા વન" },
  7: { label: "લેવલ ૭ · આકાર આકાશ" },
  8: { label: "લેવલ ૮ · જાદુઈ ટાપુ" },
}
