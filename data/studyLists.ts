import { ipaDataset } from './ipaData';

// Card IDs from the visible entries in the three Newcastle SLT exam charts.
// Keep these independent of dataset order and future additions to the IPA chart.
const sounds = [
  // Pulmonic consonants
  'C001 C002 C003 C004 C005 C006 C007 C008 C009 C010 C011 C012 C013',
  'C014 C015 C016 C017 C018 C019 C020 C021 C022 C023 C024 C025 C026',
  'C027 C028 C029 C030 C031 C032 C033 C034 C035 C036 C037 C038',
  'C039 C040 C041 C042 C043 C044 C045 C046 C047 C048 C049 C050',
  'C051 C052 C053 C054 C055 C056 C057 C058 C059',
  // Clicks, ɓ ɗ ɠ, pʼ tʼ kʼ and ʍ w ɥ
  'C060 C061 C062 C063 C064 C065 C066 C068 C080 C081 C082 C070 C071 C072',
  // Vowels by height, front to back
  'V079 V080 V090 V091 V098 V099 V081 V100 V083 V084 V101 V102 V094',
  'V085 V086 V095 V103 V104 V088 V105 V106',
].join(' ').split(' ');

const common = [
  ...sounds, 'D109', 'D131', 'D126', // Aspirated, dental, velarized or pharyngealized
  'D138', 'D147A', 'D147B', // Ejective mark and both tie bars
];
const oral = [
  ...common, 'D107', 'D112', 'D113', 'D119', 'D120', 'D134', 'D137',
];
const dictation = [
  ...oral, 'D108', 'D110', 'D111', 'D114', 'D116', 'D122', 'D123',
  'D127', 'D128', 'D129', 'D130', 'D135',
  'D141', 'D142', 'D143', // Length
  'D150', 'D154', 'D158', 'D160', // é è ě ê
];

export const studyLists = {
  regular: { name: 'All IPA', ids: new Set(ipaDataset.map(c => c.id)) },
  year1Dictation: { name: 'Year 1 dictation', ids: new Set(common) },
  year2Oral: { name: 'Year 2 oral', ids: new Set(oral) },
  year2Dictation: { name: 'Year 2 dictation', ids: new Set(dictation) },
};
export type StudyList = keyof typeof studyLists | 'custom';
export const isStudyList = (key: unknown): key is StudyList =>
  typeof key === 'string' && (key === 'custom' || Object.hasOwn(studyLists, key));

export const listName = (key: StudyList) => key === 'custom' ? 'My list' : studyLists[key].name;
export const listIds = (key: StudyList, customIds: string[]): ReadonlySet<string> =>
  key === 'custom' ? new Set(customIds) : studyLists[key].ids;
