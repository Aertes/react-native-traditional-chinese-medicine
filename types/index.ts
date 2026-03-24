export type Flavor = '辛' | '甘' | '酸' | '苦' | '咸' | '淡' | '涩';
export type Nature = '寒' | '微寒' | '凉' | '平' | '温' | '微温' | '热';
export type Meridian = '肺' | '心' | '肝' | '脾' | '肾' | '胃' | '大肠' | '小肠' | '膀胱' | '胆' | '三焦' | '心包';

export interface Herb {
  id: string;
  name: string;
  latinName: string;
  pinyin: string;
  alias: string[];
  category: string;
  flavor: Flavor[];
  nature: Nature;
  meridians: Meridian[];
  functions: string[];
  indications: string[];
  dosage: string;
  contraindications: string[];
  imageUrl?: string;
  tags: string[];
}

export interface HerbIngredient {
  herbId: string;
  herbName: string;
  role: '君' | '臣' | '佐' | '使';
  dosage: string;
  processing?: string;
}

export interface Formula {
  id: string;
  name: string;
  pinyin: string;
  source: string;
  category: string;
  composition: HerbIngredient[];
  functions: string[];
  indications: string[];
  method: string;
  notes: string;
  tags: string[];
}

export interface Acupoint {
  id: string;
  code: string;
  name: string;
  pinyin: string;
  meridian: Meridian;
  location: string;
  functions: string[];
  indications: string[];
  needlingMethod: string;
  moxibustion: boolean;
  cautions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface DiagnosisSession {
  id: string;
  userId: string;
  messages: ChatMessage[];
  symptoms: string[];
  status: 'active' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  name: string;
  avatar?: string;
  role: 'student' | 'practitioner' | 'enthusiast';
  bookmarks: { herbs: string[]; formulas: string[]; acupoints: string[] };
  studyProgress: { herbs: number; formulas: number; acupoints: number; streak: number };
}

export interface SearchResult {
  type: 'herb' | 'formula' | 'acupoint' | 'case';
  id: string;
  name: string;
  subtitle: string;
  relevance: number;
}
