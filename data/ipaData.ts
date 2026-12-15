import type { IPACardData } from '../types';

// Edit a card here once for both Study and Chart. Keep its id and symbol stable.
// Use tipIPA for literal snippets within the tip that should use the IPA font.
// Give each example a word, language, /broad IPA/, English meaning and source.
// Optional fields include variety, alternativeIPA in /slashes/, phonetic detail in [brackets] and phoneticLabel.
// Only set recording for a matching whole word in public/audio/words. Recheck it when editing the example.
// tipReference records the result of comparing the previous tip with Newcastle IPA Online.
// Source links are for the author review page only.
export const ipaDataset: IPACardData[] = [
  // CONSONANTS
  {
    id: 'C001', symbol: 'p', category: 'consonant',
    label: "Voiceless bilabial plosive",
    pronunciationTip: "Press your lips together. After [s], [p] has little or no puff of air (i.e. no aspiration). At the start of a stressed syllable, [pʰ] has a clear puff.",
    tipIPA: ["[s]", "[p]", "[pʰ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "spin", ipa: "/spɪn/", meaning: "spin",
        recording: "C001_EG1-1483e769.mp3",
        phonetic: "[spɪn]",
        source: "https://dictionary.cambridge.org/pronunciation/english/spin",
      },
      {
        language: "English",
        word: "pin", ipa: "/pɪn/", meaning: "pin",
        recording: "C001_EG2-d4687ba5.mp3",
        phonetic: "[pʰɪn]",
        source: "https://dictionary.cambridge.org/pronunciation/english/pin",
      },
    ],
  },
  {
    id: 'C002', symbol: 'b', category: 'consonant',
    label: "Voiced bilabial plosive",
    pronunciationTip: "Close both lips and maintain voicing during the closure, then release the lips. In English, /b/ often has little or no voicing during the closure in utterance-initial position, e.g. “book”, but is more likely to be voiced between vowels, e.g. “a baby”.",
    tipIPA: ["/b/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "French",
        word: "beau", ipa: "/bo/", meaning: "handsome",
        recording: "C002_EG1-9c7cb4de.mp3",
        source: "https://en.wiktionary.org/wiki/beau#French",
      },
    ],
  },
  {
    id: 'C003', symbol: 't', category: 'consonant',
    label: "Voiceless alveolar plosive",
    pronunciationTip: "Touch the ridge behind your upper teeth with your tongue tip. After [s], [t] has little or no puff of air (i.e. no aspiration). At the start of a stressed syllable, [tʰ] has a clear puff.",
    tipIPA: ["[s]", "[t]", "[tʰ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "star", ipa: "/stɑr/", meaning: "star",
        recording: "C003_EG1-71dfd6c7.mp3",
        phonetic: "[stɑ˞]",
        source: "https://en.wiktionary.org/wiki/star#English",
      },
      {
        language: "English", variety: "General American English",
        word: "tar", ipa: "/tɑr/", meaning: "tar",
        recording: "C003_EG2-b5945861.mp3",
        phonetic: "[tʰɑ˞]",
        source: "https://en.wiktionary.org/wiki/tar#English",
      },
    ],
  },
  {
    id: 'C004', symbol: 'd', category: 'consonant',
    label: "Voiced alveolar plosive",
    pronunciationTip: "Make an alveolar closure and maintain voicing during the closure, then release the tongue. In English, /d/ often has little or no closure voicing in utterance-initial position, e.g. “dog”, but is more likely to be voiced between vowels, e.g. “a dog”.",
    tipIPA: ["/d/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "French",
        word: "dé", ipa: "/de/", meaning: "die",
        recording: "C004_EG1-582c7e5e.mp3",
        source: "https://en.wiktionary.org/wiki/d%C3%A9#French",
      },
    ],
  },
  {
    id: 'C005', symbol: 'ʈ', category: 'consonant',
    label: "Voiceless retroflex plosive",
    pronunciationTip: "Tongue tip curled and underside makes post-alveolar contact.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Hindi",
        word: "टांग", ipa: "/ʈɑːŋɡ/", meaning: "leg",
        recording: "C005_EG1-d8534e7d.mp3",
        source: "https://en.wiktionary.org/wiki/%E0%A4%9F%E0%A4%BE%E0%A4%82%E0%A4%97#Hindi",
      },
    ],
  },
  {
    id: 'C006', symbol: 'ɖ', category: 'consonant',
    label: "Voiced retroflex plosive",
    pronunciationTip: "Fully voiced, tongue tip curled and underside makes post-alveolar contact.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Bengali",
        word: "ডাকাত", ipa: "/ɖakat̪/", meaning: "robber",
        recording: "C006_EG1-a6c12126.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_plosive",
      },
    ],
  },
  {
    id: 'C007', symbol: 'c', category: 'consonant',
    label: "Voiceless palatal plosive",
    pronunciationTip: "Main body of the tongue forms a closure with the palate over a large area. Tongue tip down behind the lower teeth. Spread lips. Try to avoid producing this with an affricated release.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Hungarian",
        word: "tyúk", ipa: "/cuːk/", meaning: "hen",
        recording: "C007_EG1-032736cd.mp3",
        source: "https://en.wiktionary.org/wiki/ty%C3%BAk#Hungarian",
      },
    ],
  },
  {
    id: 'C008', symbol: 'ɟ', category: 'consonant',
    label: "Voiced palatal plosive",
    pronunciationTip: "Main body of the tongue makes contact with palate over a large area. Tongue tip behind the lower teeth. Spread lips. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Hungarian",
        word: "gyár", ipa: "/ɟaːr/", meaning: "factory",
        recording: "C008_EG1-d62a0df6.mp3",
        source: "https://en.wiktionary.org/wiki/gy%C3%A1r#Hungarian",
      },
    ],
  },
  {
    id: 'C009', symbol: 'k', category: 'consonant',
    label: "Voiceless velar plosive",
    pronunciationTip: "Press the back of your tongue against the soft palate. After [s], [k] has little or no puff of air (i.e. no aspiration). At the start of a stressed syllable, [kʰ] has a clear puff.",
    tipIPA: ["[s]", "[k]", "[kʰ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "skin", ipa: "/skɪn/", meaning: "skin",
        recording: "C009_EG1-96118a27.mp3",
        phonetic: "[skɪn]",
        source: "https://en.wiktionary.org/wiki/skin#English",
      },
      {
        language: "English",
        word: "kin", ipa: "/kɪn/", meaning: "relatives",
        recording: "C009_EG2-ee27bd9c.mp3",
        phonetic: "[kʰɪn]",
        source: "https://en.wiktionary.org/wiki/kin#English",
      },
    ],
  },
  {
    id: 'C010', symbol: 'ɡ', category: 'consonant',
    label: "Voiced velar plosive",
    pronunciationTip: "Make a velar closure and maintain voicing during the closure, then release the tongue. In English, /ɡ/ often has little or no closure voicing in utterance-initial position, e.g. “game”, but is more likely to be voiced between vowels, e.g. “a game”.",
    tipIPA: ["/ɡ/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "French",
        word: "goût", ipa: "/ɡu/", meaning: "taste",
        recording: "C010_EG1-dbb2ba21.mp3",
        source: "https://en.wiktionary.org/wiki/go%C3%BBt#French",
      },
    ],
  },
  {
    id: 'C011', symbol: 'q', category: 'consonant',
    label: "Voiceless uvular plosive",
    pronunciationTip: "Start with [k] closure and slide tongue backwards and downwards.",
    tipIPA: ["[k]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Arabic", variety: "Modern Standard Arabic",
        word: "قِطّ", ipa: "/qitˤː/", meaning: "cat",
        recording: "c011-1-d6efd353.mp3",
        source: "https://en.wikipedia.org/wiki/Voiceless_uvular_plosive",
      },
    ],
  },
  {
    id: 'C012', symbol: 'ɢ', category: 'consonant',
    label: "Voiced uvular plosive",
    pronunciationTip: "Start with [ɡ] closure and slide tongue backwards and downwards. Fully voiced.",
    tipIPA: ["[ɡ]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Persian",
        word: "قهوه", ipa: "/ɢæhˈve/", meaning: "coffee",
        recording: "C012_EG1-18cd7935.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_uvular_plosive",
      },
    ],
  },
  {
    id: 'C013', symbol: 'ʔ', category: 'consonant',
    label: "Voiceless glottal plosive",
    pronunciationTip: "Close your vocal folds briefly to stop the airflow, then release them. In many varieties of British English, /t/ may be realised as a glottal stop [ʔ], e.g. “a bottle of water”.",
    tipIPA: ["/t/", "[ʔ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Arabic", variety: "Modern Standard Arabic",
        word: "سَأَلَ", ipa: "/saʔala/", meaning: "he asked",
        recording: "C013_EG1-6d34f861.mp3",
        source: "https://en.wiktionary.org/wiki/%D8%B3%D8%A3%D9%84#Arabic",
      },
    ],
  },
  {
    id: 'C014', symbol: 'm', category: 'consonant',
    label: "Voiced bilabial nasal",
    pronunciationTip: "Lips come together then apart for the vowel. Velum is lowered to allow nasal escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English", variety: "Standard Southern British English",
        word: "man", ipa: "/man/", meaning: "man",
        recording: "c014-1-9c66c166.mp3",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
    ],
  },
  {
    id: 'C015', symbol: 'ɱ', category: 'consonant',
    label: "Voiced labiodental nasal",
    pronunciationTip: "Press your upper teeth against your lower lip as for [f], but produce a nasal sound like [m], allowing air to flow through your nose. In English, [ɱ] may occur before /f/ or /v/, e.g. “comfort” or “emphasis”.",
    tipIPA: ["[f]", "[m]", "[ɱ]", "/f/", "/v/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "symphony", ipa: "/ˈsɪmfəni/", meaning: "symphony",
        recording: "C015_EG1-09d130f0.mp3",
        phonetic: "[ˈsɪɱfəni]",
        source: "https://en.wikipedia.org/wiki/Voiced_labiodental_nasal",
      },
    ],
  },
  {
    id: 'C016', symbol: 'n', category: 'consonant',
    label: "Voiced alveolar nasal",
    pronunciationTip: "Tongue tip or blade forms a closure with the alveolar ridge. Velum is lowered to allow nasal escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "net", ipa: "/net/", meaning: "net",
        recording: "c016-1-d5db8dbe.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/net",
      },
    ],
  },
  {
    id: 'C017', symbol: 'ɳ', category: 'consonant',
    label: "Voiced retroflex nasal",
    pronunciationTip: "Tongue tip curled and underside makes post-alveolar contact. Velum is lowered to allow nasal escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Tamil",
        word: "ஆண்", ipa: "/aːɳ/", meaning: "male",
        recording: "c017-1-b0b5b4eb.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_nasal",
      },
    ],
  },
  {
    id: 'C018', symbol: 'ɲ', category: 'consonant',
    label: "Voiced palatal nasal",
    pronunciationTip: "Main body of the tongue makes contact with palate over a large area. Tongue tip down behind lower teeth. Spread lips. Velum is lowered to allow nasal escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Albanian",
        word: "një", ipa: "/ɲə/", meaning: "one",
        recording: "C018_EG1-113bb45f.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_palatal_nasal",
      },
    ],
  },
  {
    id: 'C019', symbol: 'ŋ', category: 'consonant',
    label: "Voiced velar nasal",
    pronunciationTip: "Tongue back raised towards the velum which is lowered to allow airflow into the nasal cavity.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "sing", ipa: "/sɪŋ/", meaning: "sing",
        recording: "c019-1-0a6de34b.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/sing",
      },
    ],
  },
  {
    id: 'C020', symbol: 'ɴ', category: 'consonant',
    label: "Voiced uvular nasal",
    pronunciationTip: "Start with the velar nasal constriction and slide your tongue backwards towards uvula. Velum is lowered to allow nasal escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Mongolian", variety: "Khalkha",
        word: "Монгол", ipa: "/mɔŋɢɔɮ/", meaning: "Mongolia",
        recording: "C020_EG1-31c257f7.mp3",
        phonetic: "[ˈmɔ̙ɴɢɞ̙̆ɮ]",
        source: "https://en.wiktionary.org/wiki/%D0%9C%D0%BE%D0%BD%D0%B3%D0%BE%D0%BB#Mongolian",
      },
    ],
  },
  {
    id: 'C021', symbol: 'ʙ', category: 'consonant',
    label: "Voiced bilabial trill",
    pronunciationTip: "Place upper and lower lips together so that inner parts make contact. Start a powerful pulmonic pressure and adjust labial tension until the lips start to vibrate. Try voiceless first then add voicing.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Pirahã",
        word: "xaabói", ipa: "/ʔaabói/", meaning: "lake",
        recording: "C021_EG1-317fc517.mp3",
        phonetic: "[ʔaaʙói]",
        source: "https://archive.phonetics.ucla.edu/Language/MYP/myp_word-list_1995_10.html#89",
      },
    ],
  },
  {
    id: 'C022', symbol: 'r', category: 'consonant',
    label: "Voiced alveolar trill",
    pronunciationTip: "Tongue tip rests loosely against back of alveolar ridge. Start a powerful pulmonic pressure so that airstream can cause tongue tip to vibrate. Try voiceless first. Try fast repetitions of \"ta da ta ta ta da\".",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Spanish", variety: "Castilian Spanish",
        word: "perro", ipa: "/ˈpero/", meaning: "dog",
        recording: "c022-1-0c506ca2.mp3",
        source: "https://dle.rae.es/perro",
      },
    ],
  },
  {
    id: 'C023', symbol: 'ʀ', category: 'consonant',
    label: "Voiced uvular trill",
    pronunciationTip: "Try gargling noise. Try voiceless first. Try practicing with different amounts of pressure behind the tongue and different degrees of tension in the tongue.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Dutch",
        word: "rot", ipa: "/rɔt/", meaning: "lousy",
        recording: "C023_EG1-58877e72.mp3",
        phonetic: "[ʀɔt]",
        source: "https://archive.phonetics.ucla.edu/Language/NLD/nld_word-list_1972_01.html#36",
      },
    ],
  },
  {
    id: 'C024', symbol: 'ⱱ', category: 'consonant',
    label: "Voiced labiodental flap",
    pronunciationTip: "Lower lip placed behind the upper teeth. The lower lip is then flipped outward, striking the upper teeth in passing.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Mono",
        word: "vwa", ipa: "/ⱱa/", meaning: "send",
        source: "https://en.wikipedia.org/wiki/Voiced_labiodental_flap",
      },
    ],
  },
  {
    id: 'C025', symbol: 'ɾ', category: 'consonant',
    label: "Voiced alveolar tap",
    pronunciationTip: "Tongue tip is \"thrown\" or flicked against alveolar ridge in fast movement and back to neutral position.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Spanish",
        word: "pero", ipa: "/ˈpeɾo/", meaning: "but",
        recording: "C025_EG1-98554b30.mp3",
        source: "https://dle.rae.es/pero",
      },
    ],
  },
  {
    id: 'C026', symbol: 'ɽ', category: 'consonant',
    label: "Voiced retroflex flap",
    pronunciationTip: "Tongue tip curled towards post-alveolar area and hits the back of the ridge on its way back to neutral position.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Bengali",
        word: "গাড়ি", ipa: "/ɡaɽi/", meaning: "car",
        recording: "c026-1-48559767.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_flap",
      },
    ],
  },
  {
    id: 'C027', symbol: 'ɸ', category: 'consonant',
    label: "Voiceless bilabial fricative",
    pronunciationTip: "Lips come together but remain loose to allow narrow air escape causing friction. No lip rounding.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Ewe", variety: "Kpandu",
        word: "éƒá", ipa: "/éɸá/", meaning: "he polished",
        recording: "C027_EG1-8b7e8114.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/EWE/ewe_word-list_1962_01.html#16",
      },
    ],
  },
  {
    id: 'C028', symbol: 'β', category: 'consonant',
    label: "Voiced bilabial fricative",
    pronunciationTip: "Lips come together but remain loose to allow narrow air escape causing friction. No lip rounding. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Ewe",
        word: "Eʋegbe", ipa: "/èβèɡ͡bè/", meaning: "Ewe language",
        recording: "C028_EG1-0f7f6ab7.mp3",
        source: "https://en.wiktionary.org/wiki/E%CA%8Begbe#Ewe",
      },
    ],
  },
  {
    id: 'C029', symbol: 'f', category: 'consonant',
    label: "Voiceless labiodental fricative",
    pronunciationTip: "Lower lip placed behind the upper teeth. Air escapes through narrow constriction causing friction.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English", variety: "Standard Southern British English",
        word: "fan", ipa: "/fan/", meaning: "fan",
        recording: "c029-1-5498c3df.mp3",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
    ],
  },
  {
    id: 'C030', symbol: 'v', category: 'consonant',
    label: "Voiced labiodental fricative",
    pronunciationTip: "Lower lip placed behind the upper teeth. Air escapes through narrow constriction causing friction. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "van", ipa: "/væn/", meaning: "van",
        recording: "C030_EG1-c423a87a.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/van",
      },
    ],
  },
  {
    id: 'C031', symbol: 'θ', category: 'consonant',
    label: "Voiceless dental fricative",
    pronunciationTip: "Tongue tip approximates closely to the upper teeth, air escapes through narrow constriction causing friction.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "thin", ipa: "/θɪn/", meaning: "thin",
        recording: "c031-1-1f6ac5af.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/thin",
      },
    ],
  },
  {
    id: 'C032', symbol: 'ð', category: 'consonant',
    label: "Voiced dental fricative",
    pronunciationTip: "Tongue tip approximates closely to the upper teeth, air escapes through narrow constriction causing friction. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "this", ipa: "/ðɪs/", meaning: "this",
        recording: "c032-1-7992caa1.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/this",
      },
    ],
  },
  {
    id: 'C033', symbol: 's', category: 'consonant',
    label: "Voiceless alveolar fricative",
    pronunciationTip: "Bring the tongue tip or blade close to the alveolar ridge and form a narrow central groove. Send air through it to make hissing friction without voicing.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "sip", ipa: "/sɪp/", meaning: "sip",
        recording: "c033-1-19fe4ab1.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/sip",
      },
    ],
  },
  {
    id: 'C034', symbol: 'z', category: 'consonant',
    label: "Voiced alveolar fricative",
    pronunciationTip: "Tongue tip/blade forms narrow grooved constriction with alveolar ridge. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "zip", ipa: "/zɪp/", meaning: "zip",
        recording: "C034_EG1-cca97ff7.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/zip",
      },
    ],
  },
  {
    id: 'C037', symbol: 'ʂ', category: 'consonant',
    label: "Voiceless retroflex fricative",
    pronunciationTip: "Tongue tip curled towards post-alveolar area and creating a narrow constriction.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Polish",
        word: "szum", ipa: "/ʂum/", meaning: "rustle",
        recording: "c037-1-7bd4e55e.mp3",
        source: "https://en.wikipedia.org/wiki/Voiceless_retroflex_fricative",
      },
    ],
  },
  {
    id: 'C038', symbol: 'ʐ', category: 'consonant',
    label: "Voiced retroflex fricative",
    pronunciationTip: "Tongue tip curled towards post-alveolar area and creating a narrow constriction. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Polish",
        word: "żona", ipa: "/ˈʐɔna/", meaning: "wife",
        recording: "c038-1-38ae6b05.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_fricative",
      },
    ],
  },
  {
    id: 'C035', symbol: 'ʃ', category: 'consonant',
    label: "Voiceless postalveolar fricative",
    pronunciationTip: "Tongue blade creates a narrow dome-shaped constriction with the back of the alveolar ridge.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "she", ipa: "/ʃiː/", meaning: "she",
        recording: "c035-1-71bb2543.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/she",
      },
    ],
  },
  {
    id: 'C036', symbol: 'ʒ', category: 'consonant',
    label: "Voiced postalveolar fricative",
    pronunciationTip: "Tongue blade creates a narrow constriction with the back of the alveolar ridge. Fully voiced.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English",
        word: "measure", ipa: "/ˈmeʒə/", meaning: "measure",
        recording: "c036-1-3bfdc77d.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/measure",
      },
    ],
  },
  {
    id: 'C039', symbol: 'ç', category: 'consonant',
    label: "Voiceless palatal fricative",
    pronunciationTip: "Start with [i], devoice, then raise tongue to narrow the constriction channel.",
    tipIPA: ["[i]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "German",
        word: "ich", ipa: "/ɪç/", meaning: "I",
        recording: "c039-1-4698f769.mp3",
        source: "https://www.dwds.de/wb/ich",
      },
    ],
  },
  {
    id: 'C040', symbol: 'ʝ', category: 'consonant',
    label: "Voiced palatal fricative",
    pronunciationTip: "Start with [i], then raise the front of the tongue towards the hard palate until there is audible friction. Keep voicing.",
    tipIPA: ["[i]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Spanish", variety: "yeísmo",
        word: "calle", ipa: "/ˈkaʝe/", meaning: "street",
        recording: "C040_EG1-4fb238f1.mp3",
        source: "https://en.wiktionary.org/wiki/calle#Spanish",
      },
    ],
  },
  {
    id: 'C041', symbol: 'x', category: 'consonant',
    label: "Voiceless velar fricative",
    pronunciationTip: "Same place as [k], but open small channel between tongue and soft palate.",
    tipIPA: ["[k]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "German",
        word: "ach", ipa: "/ax/", meaning: "oh",
        recording: "c041-1-8460d0a8.mp3",
        source: "https://www.dwds.de/wb/ach",
      },
    ],
  },
  {
    id: 'C042', symbol: 'ɣ', category: 'consonant',
    label: "Voiced velar fricative",
    pronunciationTip: "Same place as [g], but open small channel between tongue and soft palate. Fully voiced.",
    tipIPA: ["[g]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Greek", variety: "Modern Greek",
        word: "εγώ", ipa: "/eˈɣo/", meaning: "I",
        recording: "C042_EG1-c0200a5e.mp3",
        source: "https://en.wiktionary.org/wiki/%CE%B5%CE%B3%CF%8E#Greek",
      },
    ],
  },
  {
    id: 'C043', symbol: 'χ', category: 'consonant',
    label: "Voiceless uvular fricative",
    pronunciationTip: "Start with [q] then open up a small central channel. Or start with [x] and retract your tongue.",
    tipIPA: ["[q]", "[x]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Afrikaans",
        word: "goed", ipa: "/χut/", meaning: "good",
        recording: "c043-1-4cf3336f.mp3",
        source: "https://en.wikipedia.org/wiki/Voiceless_uvular_fricative",
      },
    ],
  },
  {
    id: 'C044', symbol: 'ʁ', category: 'consonant',
    label: "Voiced uvular fricative",
    pronunciationTip: "Tongue is flat or convex, as opposed to grooved position for [R].",
    tipIPA: ["[R]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "French",
        word: "rouge", ipa: "/ʁuʒ/", meaning: "red",
        recording: "c044-1-7dba93d7.mp3",
        source: "https://www.cnrtl.fr/definition/rouge",
      },
    ],
  },
  {
    id: 'C045', symbol: 'ħ', category: 'consonant',
    label: "Voiceless pharyngeal fricative",
    pronunciationTip: "Send a voiceless airstream through the contracted pharynx.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Arabic", variety: "Modern Standard Arabic",
        word: "حليب", ipa: "/ħaliːb/", meaning: "milk",
        recording: "C045_EG1-0fe40ce2.mp3",
        source: "https://en.wiktionary.org/wiki/%D8%AD%D9%84%D9%8A%D8%A8#Arabic",
      },
    ],
  },
  {
    id: 'C046', symbol: 'ʕ', category: 'consonant',
    label: "Voiced pharyngeal fricative",
    pronunciationTip: "Send a voiced airstream through the contracted pharynx.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Arabic", variety: "Modern Standard Arabic",
        word: "عَيْن", ipa: "/ʕajn/", meaning: "eye",
        recording: "C046_EG1-20bd6662.mp3",
        source: "https://en.wiktionary.org/wiki/Appendix:Arabic_Swadesh_list",
      },
    ],
  },
  {
    id: 'C047', symbol: 'h', category: 'consonant',
    label: "Voiceless glottal fricative",
    pronunciationTip: "Might be regarded as a voiceless vowel.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English", variety: "Standard Southern British English",
        word: "hat", ipa: "/hat/", meaning: "hat",
        recording: "c047-1-52230e33.mp3",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
    ],
  },
  {
    id: 'C048', symbol: 'ɦ', category: 'consonant',
    label: "Voiced glottal fricative",
    pronunciationTip: "Breathy voice. May take place intervocalically in English, like 'Aha!'. Low vocal fold tension.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Afrikaans",
        word: "hoe", ipa: "/ɦu/", meaning: "how",
        recording: "c048-1-542bafda.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_glottal_fricative",
      },
    ],
  },
  {
    id: 'C049', symbol: 'ɬ', category: 'consonant',
    label: "Voiceless alveolar lateral fricative",
    pronunciationTip: "Start with whispered/voiceless [l] and gradually raise sides on tongue until friction is audible.",
    tipIPA: ["[l]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Welsh",
        word: "Llangollen", ipa: "/ɬanˈɡɔɬɛn/", meaning: "town in Wales",
        recording: "C049_EG1-954c8a9a.mp3",
        source: "https://en.wiktionary.org/wiki/Llangollen#Welsh",
      },
    ],
  },
  {
    id: 'C050', symbol: 'ɮ', category: 'consonant',
    label: "Voiced alveolar lateral fricative",
    pronunciationTip: "Start with [l] and gradually raise sides on tongue until friction is audible.",
    tipIPA: ["[l]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Mongolian", variety: "Khalkha",
        word: "Монгол", ipa: "/mɔŋɢɔɮ/", meaning: "Mongolia",
        recording: "C020_EG1-31c257f7.mp3",
        phonetic: "[ˈmɔ̙ɴɢɞ̙̆ɮ]",
        source: "https://en.wiktionary.org/wiki/%D0%9C%D0%BE%D0%BD%D0%B3%D0%BE%D0%BB#Mongolian",
      },
    ],
  },
  {
    id: 'C051', symbol: 'ʋ', category: 'consonant',
    label: "Voiced labiodental approximant",
    pronunciationTip: "Same as [v] but constriction channel is slightly wider by sliding lower lip downwards while maintaining lip contact. No audible friction.",
    tipIPA: ["[v]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Dutch", variety: "Netherlands",
        word: "wang", ipa: "/ʋɑŋ/", meaning: "cheek",
        recording: "c051-1-e901b431.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_labiodental_approximant",
      },
    ],
  },
  {
    id: 'C052', symbol: 'ɹ', category: 'consonant',
    label: "Voiced alveolar approximant",
    pronunciationTip: "Bring the tongue tip or blade towards the alveolar ridge without making contact or audible friction. Keep voicing. This resembles /r/ in many British English accents.",
    tipIPA: ["/r/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "run", ipa: "/rʌn/", meaning: "run",
        recording: "c052-1-ba46b24f.mp3",
        phonetic: "[ɹʌn]",
        source: "https://dictionary.cambridge.org/pronunciation/english/run",
      },
    ],
  },
  {
    id: 'C053', symbol: 'ɻ', category: 'consonant',
    label: "Voiced retroflex approximant",
    pronunciationTip: "Tongue tip towards post-alveolar area, creating an open approximation. Fully voiced. Similar to /r/ in many American English accents.",
    tipIPA: ["/r/"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "red", ipa: "/rɛd/", meaning: "red",
        recording: "C053_EG1-6cc04d2c.mp3",
        phonetic: "[ɻɛd]",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_approximant",
      },
    ],
  },
  {
    id: 'C054', symbol: 'j', category: 'consonant',
    label: "Voiced palatal approximant",
    pronunciationTip: "Front (main body of) tongue approximates the hard palate over a large area. Tongue tip and blade down. Spread lips. Vocal tract shape is same as for [i] but held only for an instant.",
    tipIPA: ["[i]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "yes", ipa: "/jes/", meaning: "yes",
        recording: "c054-1-a26fbb89.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/yes",
      },
    ],
  },
  {
    id: 'C055', symbol: 'ɰ', category: 'consonant',
    label: "Voiced velar approximant",
    pronunciationTip: "Same place as [g] and [ɣ] but approximant. Try an unrounded [w]. Also try producing a very slurred [g].",
    tipIPA: ["[g]", "[ɣ]", "[w]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Korean", variety: "Seoul",
        word: "의사", ipa: "/ɰisa/", meaning: "doctor",
        recording: "C055_EG1-c50a22b7.mp3",
        phonetic: "[ɰisɐ]",
        source: "https://en.wikipedia.org/wiki/Voiced_velar_approximant",
      },
    ],
  },
  {
    id: 'C056', symbol: 'l', category: 'consonant',
    label: "Voiced alveolar lateral approximant",
    pronunciationTip: "Tongue tip makes contact with alveolar ridge. Sides of the tongue lowered to allow lateral escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "let", ipa: "/let/", meaning: "let",
        recording: "c056-1-f08eb059.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/let",
      },
    ],
  },
  {
    id: 'C057', symbol: 'ɭ', category: 'consonant',
    label: "Voiced retroflex lateral approximant",
    pronunciationTip: "Tongue tip curled and underside makes post-alveolar contact. Sides of the tongue lowered to allow lateral escape.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Tamil",
        word: "ஆள்", ipa: "/aːɭ/", meaning: "person",
        recording: "c057-1-67255d83.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_retroflex_lateral_approximant",
      },
    ],
  },
  {
    id: 'C058', symbol: 'ʎ', category: 'consonant',
    label: "Voiced palatal lateral approximant",
    pronunciationTip: "Main body of the tongue makes contact with palate over a large area. Sides of the tongue lowered to allow lateral escape. [j] offglide often heard following release.",
    tipIPA: ["[j]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Italian",
        word: "figlio", ipa: "/ˈfiʎʎo/", meaning: "son",
        recording: "c058-1-d98c8aec.mp3",
        phonetic: "[ˈfiʎːo]",
        source: "https://en.wikipedia.org/wiki/Voiced_palatal_lateral_approximant",
      },
    ],
  },
  {
    id: 'C059', symbol: 'ʟ', category: 'consonant',
    label: "Voiced velar lateral approximant",
    pronunciationTip: "Raise the back of the tongue to make a closure against the soft palate. Let voiced air escape around the sides of the tongue. The tongue tip need not touch the alveolar ridge.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Wahgi", variety: "Mid-Wahgi",
        word: "aglagle", ipa: "/aʟaʟe/", meaning: "dizzy",
        recording: "C059_EG1-8b09f7d9.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/WGI/wgi_word-list_1976_01.html#4",
      },
    ],
  },
  {
    id: 'C060', symbol: 'ʘ', category: 'consonant',
    label: "Voiceless bilabial click",
    pronunciationTip: "Often referred to as \"kissing sound\", remember unrounded lips and sucking movement.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Taa", variety: "ǃXóõ",
        word: "ʘàa", ipa: "/ʘàː/", meaning: "young of an animal",
        recording: "C060_EG1-82aa1c0d.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/NMN/nmn_word-list_0000_01.html#1",
      },
    ],
  },
  {
    id: 'C061', symbol: 'ǀ', category: 'consonant',
    label: "Voiceless dental click",
    pronunciationTip: "Press your tongue tip or blade against your upper teeth and hold the back of your tongue in the [k] position. Create suction, then release the front closure, as in the English “tut-tut” or “tsk-tsk” sound expressing annoyance.",
    tipIPA: ["[k]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Xhosa",
        word: "caca", ipa: "/ǀaǀa/", meaning: "be clear",
        recording: "C061_EG1-a9ab966a.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/XHO/xho_word-list_1979_01.html#1",
      },
    ],
  },
  {
    id: 'C062', symbol: 'ǃ', category: 'consonant',
    label: "Voiceless postalveolar click",
    pronunciationTip: "Make a closure at or just behind the alveolar ridge, together with a back closure at the velum. Lower the tongue body and release the front closure to make a hollow popping click.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Xhosa",
        word: "qola", ipa: "/ǃɔla/", meaning: "put up a crossbeam",
        recording: "C062_EG1-f9eeb917.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/XHO/xho_word-list_1979_01.html#2",
      },
    ],
  },
  {
    id: 'C063', symbol: 'ǂ', category: 'consonant',
    label: "Voiceless palatoalveolar click",
    pronunciationTip: "Make a broad closure with the tongue blade against the palate and a second closure at the velum. Lower the enclosed tongue body, then release the front closure to make a sharp palatal click.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Nama", variety: "Damara",
        word: "ǂais", ipa: "/ǂɑis/", meaning: "gold",
        recording: "C063_EG1-162dc83d.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/NAQ/naq_word-list_1979_01.html#7",
      },
    ],
  },
  {
    id: 'C064', symbol: 'ǁ', category: 'consonant',
    label: "Voiceless alveolar lateral click",
    pronunciationTip: "Keep closures at the alveolar ridge and velum. Lower the tongue body and release one or both sides of the front closure, like the lateral clicking sound sometimes used to urge a horse.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Xhosa",
        word: "xola", ipa: "/ǁɔla/", meaning: "be comforted",
        recording: "C064_EG1-a9d4cd2a.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/XHO/xho_word-list_1979_01.html#4",
      },
    ],
  },
  {
    id: 'C065', symbol: 'ɓ', category: 'consonant',
    label: "Voiced bilabial implosive",
    pronunciationTip: "Close both lips and maintain voicing while lowering the larynx. Then release the lips to produce the bilabial implosive. Do not add a separate glottal stop.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "Vietnamese", variety: "Hanoi",
        word: "ba", ipa: "/ɓaː˧/", meaning: "three",
        recording: "C065_EG1-584799e9.mp3",
        source: "https://en.wiktionary.org/wiki/ba#Vietnamese",
      },
    ],
  },
  {
    id: 'C066', symbol: 'ɗ', category: 'consonant',
    label: "Voiced alveolar implosive",
    pronunciationTip: "Make an alveolar closure with the tongue tip or blade. Maintain voicing while lowering the larynx, then release the tongue closure to produce an alveolar implosive. Try producing [d] with a slight inward sucking sensation.",
    tipIPA: ["[d]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Vietnamese", variety: "Hanoi",
        word: "đầu", ipa: "/ɗəw˨˩/", meaning: "head",
        recording: "C066_EG1-2b1d896f.mp3",
        source: "https://en.wiktionary.org/wiki/%C4%91%E1%BA%A7u#Vietnamese",
      },
    ],
  },
  {
    id: 'C067', symbol: 'ʄ', category: 'consonant',
    label: "Voiced palatal implosive",
    pronunciationTip: "Make a palatal closure with the front of the tongue, as for [ɟ]. Lower the larynx while maintaining voicing, then release the tongue closure.",
    tipIPA: ["[ɟ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Fulfulde", variety: "Adamawa",
        word: "maƴa", ipa: "/maʄa/", meaning: "wink or blink",
        recording: "C067_EG1-eafebeab.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/FUB/fub_word-list_1960_01.html#9",
      },
    ],
  },
  {
    id: 'C068', symbol: 'ɠ', category: 'consonant',
    label: "Voiced velar implosive",
    pronunciationTip: "Make a closure between the back of the tongue and the soft palate, as for [ɡ]. Lower the larynx while maintaining voicing, then release the velar closure. Try imitating a “gulp-gulp” sound without actually swallowing.",
    tipIPA: ["[ɡ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Sindhi",
        word: "ڳنُ", ipa: "/ɠənʊ/", meaning: "handle",
        recording: "C068_EG1-91da8611.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/SND/snd_word-list_0000_01.html#20",
      },
    ],
  },
  {
    id: 'C069', symbol: 'ʛ', category: 'consonant',
    label: "Voiced uvular implosive",
    pronunciationTip: "Make a uvular closure like [ɢ], further back than a velar closure. Lower the larynx while maintaining voicing, then release the tongue closure.",
    tipIPA: ["[ɢ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Konso",
        word: "poq’oota", ipa: "/poʛoːta/", meaning: "lower jaw",
        source: "https://en.wikipedia.org/wiki/Voiced_uvular_implosive",
      },
    ],
  },
  {
    id: 'C070', symbol: 'ʍ', category: 'consonant',
    label: "Voiceless labial-velar fricative",
    pronunciationTip: "Lips rounded and forming narrow constriction, causing friction. Back of tongue approximates velar region. Voiceless.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English", variety: "without the wine–whine merger",
        word: "whine", ipa: "/ʍaɪn/", meaning: "whine",
        recording: "C070_EG1-28839772.mp3",
        source: "https://en.wikipedia.org/wiki/Voiceless_labial%E2%80%93velar_fricative",
      },
    ],
  },
  {
    id: 'C071', symbol: 'w', category: 'consonant',
    label: "Voiced labial-velar approximant",
    pronunciationTip: "Lips rounded and approximated. Back of tongue approximates velar region. Voiced. Same vocal tract shape as [u] but only held momentarily.",
    tipIPA: ["[u]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "wet", ipa: "/wet/", meaning: "wet",
        recording: "c071-1-16404976.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/wet",
      },
    ],
  },
  {
    id: 'C072', symbol: 'ɥ', category: 'consonant',
    label: "Voiced labial-palatal approximant",
    pronunciationTip: "Lips rounded and approximated. Front (main body) of tongue approximated palate. Voiced. Same vocal tract shape as [y] but only held momentarily.",
    tipIPA: ["[y]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "French",
        word: "huit", ipa: "/ɥit/", meaning: "eight",
        recording: "c072-1-f73801ed.mp3",
        source: "https://www.cnrtl.fr/definition/huit",
      },
    ],
  },
  {
    id: 'C073', symbol: 'ʜ', category: 'consonant',
    label: "Voiceless epiglottal fricative",
    pronunciationTip: "Narrow the passage at the epiglottis and aryepiglottic folds and send voiceless air through it. Epiglottal friction may be accompanied by trilling. This is not simply [h].",
    tipIPA: ["[h]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Agul", variety: "Burkikhan",
        word: "мехӏ", ipa: "/mɛʜ/", meaning: "whey",
        recording: "C073_EG1-fae0c947.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/AGX/agx_word-list_0000_01.html#41",
      },
    ],
  },
  {
    id: 'C074', symbol: 'ʢ', category: 'consonant',
    label: "Voiced epiglottal fricative",
    pronunciationTip: "Narrow the passage at the epiglottis and aryepiglottic folds while keeping voicing. The production may include aryepiglottic trilling. Avoid confusing it with a glottal fricative.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Agul", variety: "Tpig",
        word: "ʢan", ipa: "/ʢan/", meaning: "stomach",
        recording: "C074_EG1-4b3dfd94.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/AGX/agx_word-list_0000_02.html#2",
      },
    ],
  },
  {
    id: 'C075', symbol: 'ʡ', category: 'consonant',
    label: "Voiceless epiglottal plosive",
    pronunciationTip: "Make a complete closure in the epiglottal region, above the vocal folds, and release it. This is a different closure from the glottal stop [ʔ].",
    tipIPA: ["[ʔ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Agul", variety: "Burkikhan",
        word: "ʡard", ipa: "/ʡard/", meaning: "winter",
        recording: "C075_EG1-bc14560a.mp3",
        source: "https://archive.phonetics.ucla.edu/Language/AGX/agx_word-list_0000_01.html#48",
      },
    ],
  },
  {
    id: 'C076', symbol: 'ɕ', category: 'consonant',
    label: "Voiceless alveolo-palatal fricative",
    pronunciationTip: "Raise the tongue blade just behind the alveolar ridge and the front of the tongue towards the palate. Make a narrow grooved channel for voiceless sibilant friction.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Polish",
        word: "śruba", ipa: "/ˈɕruba/", meaning: "screw",
        recording: "c076-1-23d29ed5.mp3",
        source: "https://en.wikipedia.org/wiki/Voiceless_alveolo-palatal_fricative",
      },
    ],
  },
  {
    id: 'C077', symbol: 'ʑ', category: 'consonant',
    label: "Voiced alveolo-palatal fricative",
    pronunciationTip: "Use the same alveolo-palatal grooved tongue position as [ɕ], but keep the vocal folds vibrating.",
    tipIPA: ["[ɕ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Polish",
        word: "źrebię", ipa: "/ˈʑrɛbjɛ/", meaning: "foal",
        recording: "c077-1-14f2da0e.mp3",
        source: "https://en.wikipedia.org/wiki/Voiced_alveolo-palatal_fricative",
      },
    ],
  },
  {
    id: 'C078', symbol: 'ɺ', category: 'consonant',
    label: "Voiced alveolar lateral flap",
    pronunciationTip: "Flick the tongue tip against the alveolar ridge while allowing the air to escape laterally around the tongue.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Thai",
        word: "เรา", ipa: "/raw˧/", meaning: "we",
        recording: "C078_EG1-32f12018.mp3",
        phonetic: "[ɺaw˧]",
        source: "https://archive.phonetics.ucla.edu/Language/THA/tha_word-list_1994_01.html#110",
      },
    ],
  },
  {
    id: 'C079', symbol: 'ɧ', category: 'consonant',
    label: "Simultaneous ʃ and x",
    pronunciationTip: "The IPA describes this symbol as simultaneous [ʃ] and [x]: a voiceless fricative with postalveolar and velar constrictions. Swedish sj-sound realisations vary, so a recording may illustrate only one variant.",
    tipIPA: ["[ʃ]", "[x]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Swedish", variety: "Central Standard Swedish",
        word: "sju", ipa: "/ɧʉː/", meaning: "seven",
        recording: "c079-1-9d21d739.mp3",
        source: "https://en.wiktionary.org/wiki/sju",
      },
    ],
  },
  {
    id: 'C080', symbol: 'pʼ', category: 'consonant',
    label: "Voiceless bilabial ejective",
    pronunciationTip: "Close the lips and the glottis. Raise the larynx to compress the trapped air, then release the lips with a sharp burst. Do not add a puff of lung-driven aspiration. In English, utterance-final /p/ may be realised as an ejective, e.g. “Stop!” or “Wake up!”",
    tipIPA: ["/p/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Georgian",
        word: "პური", ipa: "/pʼuri/", meaning: "bread",
        recording: "c080-1-1a98bd7b.mp3",
        source: "https://en.wiktionary.org/wiki/პური",
      },
    ],
  },
  {
    id: 'C081', symbol: 'tʼ', category: 'consonant',
    label: "Voiceless alveolar ejective",
    pronunciationTip: "Make an alveolar closure and close the glottis. Raise the larynx to compress the trapped air, then release the tongue with a sharp burst. In English, utterance-final /t/ may be realised as an ejective, e.g. “What?” or “That’s right!”",
    tipIPA: ["/t/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Georgian",
        word: "ტურა", ipa: "/tʼura/", meaning: "jackal",
        recording: "C081_EG1-9f07c7be.mp3",
        source: "https://en.wiktionary.org/wiki/%E1%83%A2%E1%83%A3%E1%83%A0%E1%83%90#Georgian",
      },
    ],
  },
  {
    id: 'C082', symbol: 'kʼ', category: 'consonant',
    label: "Voiceless velar ejective",
    pronunciationTip: "Make a velar closure and close the glottis. Raise the larynx to compress the trapped air, then release the tongue with a sharp burst. Do not add a puff of lung-driven aspiration. In English, utterance-final /k/ may be realised as an ejective, e.g. “Look!” or “Come back!”",
    tipIPA: ["/k/"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Georgian",
        word: "კარგად", ipa: "/kʼarɡad/", meaning: "well",
        recording: "C082_EG1-0cec6cb6.mp3",
        phonetic: "[kʼaɾɡatʰ]",
        source: "https://en.wiktionary.org/wiki/%E1%83%99%E1%83%90%E1%83%A0%E1%83%92%E1%83%90%E1%83%93#Georgian",
      },
    ],
  },
  {
    id: 'C083', symbol: 'sʼ', category: 'consonant',
    label: "Voiceless alveolar ejective fricative",
    pronunciationTip: "Make a narrow grooved constriction at the alveolar ridge as for [s] and close the glottis. Raise the larynx so the trapped air escapes through the constriction as brief, sharp friction.",
    tipIPA: ["[s]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Adyghe", variety: "Shapsug",
        word: "сӏэ", ipa: "/sʼa/", meaning: "name",
        recording: "C083_EG1-690fad71.mp3",
        source: "https://en.wikipedia.org/wiki/Alveolar_ejective_fricative",
      },
    ],
  },
  // VOWELS
  {
    id: 'V079', symbol: 'i', category: 'vowel',
    label: "Close front unrounded vowel",
    pronunciationTip: "Tongue body high against the palate, tip touching lower teeth, jaw fairly closed, spread lips. Higher tongue position would lead to a palatal fricative.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "see", ipa: "/siː/", meaning: "see",
        recording: "v079-1-08551eca.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/see",
      },
    ],
  },
  {
    id: 'V080', symbol: 'y', category: 'vowel',
    label: "Close front rounded vowel",
    pronunciationTip: "Tongue front high against the palate, tip touching lower teeth, jaw fairly closed, closely rounded lips.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "French",
        word: "tu", ipa: "/ty/", meaning: "you (singular, informal)",
        recording: "v080-1-7d54ba2f.mp3",
        source: "https://www.cnrtl.fr/definition/tu",
      },
    ],
  },
  {
    id: 'V081', symbol: 'ɪ', category: 'vowel',
    label: "Near-close near-front unrounded vowel",
    pronunciationTip: "Tongue in similar position to [i] but lax. English has a short version. Needs to be prolonged if aiming for cardinal target.",
    tipIPA: ["[i]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "bit", ipa: "/bɪt/", meaning: "bit",
        recording: "v081-1-129324eb.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/bit",
      },
    ],
  },
  {
    id: 'V082', symbol: 'ʏ', category: 'vowel',
    label: "Near-close near-front rounded vowel",
    pronunciationTip: "Use a lax near-front tongue position similar to [ɪ], with rounded lips.",
    tipIPA: ["[ɪ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "German",
        word: "schützen", ipa: "/ˈʃʏt͡sən/", meaning: "protect",
        recording: "v082-1-4bd30c59.mp3",
        source: "https://en.wikipedia.org/wiki/Near-close_near-front_rounded_vowel",
      },
    ],
  },
  {
    id: 'V083', symbol: 'e', category: 'vowel',
    label: "Close-mid front unrounded vowel",
    pronunciationTip: "Tongue body in mid-high position, tip tucked behind lower teeth, jaw is a step down from [i], spread lips.",
    tipIPA: ["[i]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English", variety: "Received Pronunciation",
        word: "bed", ipa: "/bed/", meaning: "bed",
        recording: "V083_EG1-d21a2598.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/bed",
      },
      {
        language: "French",
        word: "café", ipa: "/kafe/", meaning: "coffee",
        recording: "v083-2-a5b71516.mp3",
        source: "https://www.cnrtl.fr/definition/caf%C3%A9",
      },
    ],
  },
  {
    id: 'V084', symbol: 'ø', category: 'vowel',
    label: "Close-mid front rounded vowel",
    pronunciationTip: "Keep the tongue front in a close-mid position and round the lips. Aim for [e] with rounded lips.",
    tipIPA: ["[e]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "French",
        word: "feu", ipa: "/fø/", meaning: "fire",
        recording: "v084-1-9916d7ea.mp3",
        source: "https://www.cnrtl.fr/definition/feu",
      },
    ],
  },
  {
    id: 'V085', symbol: 'ɛ', category: 'vowel',
    label: "Open-mid front unrounded vowel",
    pronunciationTip: "Hold the tongue front in an open-mid position with unrounded lips, lower than [e].",
    tipIPA: ["[e]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "British English", variety: "Standard Southern British English",
        word: "bed", ipa: "/bɛd/", meaning: "bed",
        recording: "V085_EG1-48883623.mp3",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
      {
        language: "French",
        word: "lait", ipa: "/lɛ/", meaning: "milk",
        recording: "v085-2-9af0e655.mp3",
        source: "https://www.cnrtl.fr/definition/lait",
      },
    ],
  },
  {
    id: 'V086', symbol: 'œ', category: 'vowel',
    label: "Open-mid front rounded vowel",
    pronunciationTip: "Tongue front in mid-open position, tip touching lower teeth, jaw is a step down from [ø], lips have relatively open-rounding.",
    tipIPA: ["[ø]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "French",
        word: "jeune", ipa: "/ʒœn/", meaning: "young",
        recording: "v086-1-682274b1.mp3",
        source: "https://www.cnrtl.fr/definition/jeune",
      },
    ],
  },
  {
    id: 'V087', symbol: 'æ', category: 'vowel',
    label: "Near-open front unrounded vowel",
    pronunciationTip: "Keep the front of your tongue low but slightly higher than for [a], with your lips unrounded. Traditionally, [æ] represents the TRAP vowel in British English, e.g. “cat”, “bad” and “trap”, although in contemporary SSBE it is often realised as the more open [a].",
    tipIPA: ["[a]", "[æ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "bat", ipa: "/bæt/", meaning: "bat",
        recording: "C002_EG1-1f2220d6.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/bat",
      },
    ],
  },
  {
    id: 'V088', symbol: 'a', category: 'vowel',
    label: "Open front unrounded vowel",
    pronunciationTip: "Keep your tongue body low and towards the front of your mouth, with the tongue tip touching your lower teeth. Open your jaw wide and keep your lips unrounded. In contemporary Standard Southern British English (SSBE), the TRAP vowel /æ/ is often realised as [a], e.g. “cat”, “bad” and “trap”.",
    tipIPA: ["/æ/", "[a]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Spanish",
        word: "casa", ipa: "/ˈkasa/", meaning: "house",
        recording: "V088_EG1-b13d8629.mp3",
        source: "https://dle.rae.es/casa",
      },
    ],
  },
  {
    id: 'V089', symbol: 'ɶ', category: 'vowel',
    label: "Open front rounded vowel",
    pronunciationTip: "Keep your tongue low and towards the front of your mouth, with your jaw wide open and your lips rounded. Try producing [a] while rounding your lips. This vowel [ɶ] is extremely rare in the world's languages.",
    tipIPA: ["[a]", "[ɶ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Danish",
        word: "grøn", ipa: "/ɡrœn/", meaning: "green",
        recording: "V089_EG1-428ab991.mp3",
        phonetic: "[kʁɶ̽nˀ]",
        source: "https://en.wikipedia.org/wiki/Open_front_rounded_vowel",
      },
    ],
  },
  {
    id: 'V090', symbol: 'ɨ', category: 'vowel',
    label: "Close central unrounded vowel",
    pronunciationTip: "Tongue high and slightly retracted (halfway between [i] and [ɯ]), unrounded.",
    tipIPA: ["[i]", "[ɯ]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Polish",
        word: "ryba", ipa: "/ˈrɨba/", meaning: "fish",
        recording: "V090_EG1-6c4f1a03.mp3",
        source: "https://en.wiktionary.org/wiki/ryba#Polish",
      },
    ],
  },
  {
    id: 'V091', symbol: 'ʉ', category: 'vowel',
    label: "Close central rounded vowel",
    pronunciationTip: "Tongue high and slightly retracted (halfway between [y] and [u]), rounded. Similar to current English /u/ in many accents.",
    tipIPA: ["[y]", "[u]", "/u/"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Swedish", variety: "Central Standard Swedish",
        word: "sju", ipa: "/ɧʉː/", meaning: "seven",
        recording: "c079-1-9d21d739.mp3",
        source: "https://en.wiktionary.org/wiki/sju",
      },
    ],
  },
  {
    id: 'V092', symbol: 'ɘ', category: 'vowel',
    label: "Close-mid central unrounded vowel",
    pronunciationTip: "Use a mid-high central tongue position with spread or neutral lips, between [e] and [ə].",
    tipIPA: ["[e]", "[ə]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "Australian English",
        word: "birdie", ipa: "/ˈbɜːdi/", meaning: "little bird",
        recording: "V092_EG1-bd83d796.mp3",
        phonetic: "[ˈbɘːdi]",
        source: "https://en.wiktionary.org/wiki/birdie#English",
      },
    ],
  },
  {
    id: 'V093', symbol: 'ɵ', category: 'vowel',
    label: "Close-mid central rounded vowel",
    pronunciationTip: "Use a mid-high central tongue position with rounded lips, between [ø] and [o].",
    tipIPA: ["[ø]", "[o]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Dutch",
        word: "hut", ipa: "/ɦʏt/", meaning: "hut",
        recording: "v093-1-475f411d.mp3",
        phonetic: "[ɦɵt]",
        source: "https://en.wikipedia.org/wiki/Close-mid_central_rounded_vowel",
      },
    ],
  },
  {
    id: 'V094', symbol: 'ə', category: 'vowel',
    label: "Mid central unrounded vowel",
    pronunciationTip: "Tongue in neutral position.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "British English",
        word: "teacher", ipa: "/ˈtiːtʃə/", meaning: "teacher",
        recording: "V094_EG1-4ecb0d38.mp3",
        source: "https://en.wiktionary.org/wiki/teacher#English",
      },
    ],
  },
  {
    id: 'V095', symbol: 'ɜ', category: 'vowel',
    label: "Open-mid central unrounded vowel",
    pronunciationTip: "Keep your tongue in an open-mid central position with your lips unrounded. The symbol [ɜ] is easily confused with [ɛ]. To remember which is which, think of the number 3: [ɜ] looks like a 3 and represents the vowel in “three birds” (3 bɜːdz) in traditional British English transcription.",
    tipIPA: ["[ɜ]", "[ɛ]", "bɜːdz"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "British English",
        word: "bird", ipa: "/bɜːd/", meaning: "bird",
        recording: "V095_EG1-2ddad5ac.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/bird",
      },
    ],
  },
  {
    id: 'V096', symbol: 'ɞ', category: 'vowel',
    label: "Open-mid central rounded vowel",
    pronunciationTip: "Use a mid-low central tongue position with rounded lips.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Afrikaans",
        word: "lug", ipa: "/lœχ/", meaning: "air",
        recording: "V096_EG1-79939932.mp3",
        phonetic: "[lɞχ]",
        source: "https://en.wikipedia.org/wiki/Open-mid_central_rounded_vowel",
      },
    ],
  },
  {
    id: 'V097', symbol: 'ɐ', category: 'vowel',
    label: "Near-open central unrounded vowel",
    pronunciationTip: "Keep your tongue in a near-open central position, between [a] and [ə], with your lips unrounded. This vowel [ɐ] is often used in phonetics tutorials when demonstrating consonants in an intervocalic context, e.g. [ɐpɐ], [ɐtɐ] and [ɐkɐ].",
    tipIPA: ["[a]", "[ə]", "[ɐ]", "[ɐpɐ]", "[ɐtɐ]", "[ɐkɐ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "German",
        word: "Oper", ipa: "/ˈoːpɐ/", meaning: "opera",
        recording: "v097-1-7f34d546.mp3",
        source: "https://en.wikipedia.org/wiki/Near-open_central_vowel",
      },
    ],
  },
  {
    id: 'V098', symbol: 'ɯ', category: 'vowel',
    label: "Close back unrounded vowel",
    pronunciationTip: "Tongue retracted, jaw mid-close, unrounded. Aim for [u] but spread lips. Take care to keep the same tongue position as for [u]. In Japanese, sushi (寿司) is pronounced [sɯ̟ᵝɕi], or more broadly /sɯɕi/. The vowel [ɯ̟ᵝ] is slightly fronted and produced with lip compression rather than protrusion.",
    tipIPA: ["[u]", "[sɯ̟ᵝɕi]", "/sɯɕi/", "[ɯ̟ᵝ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "Turkish",
        word: "sığ", ipa: "/sɯː/", meaning: "shallow",
        recording: "v098-1-57db4e93.mp3",
        source: "https://en.wikipedia.org/wiki/Close_back_unrounded_vowel",
      },
    ],
  },
  {
    id: 'V099', symbol: 'u', category: 'vowel',
    label: "Close back rounded vowel",
    pronunciationTip: "Tongue retracted and raised against velum, lips rounded and protruded. Try whistling/blowing. Try with a preceding [w]. Do not aim for your English /u/ which may be fronted for many of you.",
    tipIPA: ["[w]", "/u/"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Spanish", variety: "Castilian Spanish",
        word: "luna", ipa: "/ˈluna/", meaning: "moon",
        recording: "v099-1-6e5a299d.mp3",
        source: "https://dle.rae.es/luna",
      },
    ],
  },
  {
    id: 'V100', symbol: 'ʊ', category: 'vowel',
    label: "Near-close near-back rounded vowel",
    pronunciationTip: "Back rounded lax vowel.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "English",
        word: "put", ipa: "/pʊt/", meaning: "put",
        recording: "v100-1-be0a48e1.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/put",
      },
    ],
  },
  {
    id: 'V101', symbol: 'ɤ', category: 'vowel',
    label: "Close-mid back unrounded vowel",
    pronunciationTip: "Tongue retracted, jaw mid-close, unrounded. Aim for [o] but spread lips.",
    tipIPA: ["[o]"],
    tipReference: 'Newcastle',
    examples: [
      {
        language: "Mandarin Chinese",
        word: "饿", ipa: "/ɤ˥˩/", meaning: "hungry",
        recording: "v101-1-afabecc8.mp3",
        alternativeIPA: "/ɤ̂/",
        source: "https://en.wikipedia.org/wiki/Close-mid_back_unrounded_vowel",
      },
    ],
  },
  {
    id: 'V102', symbol: 'o', category: 'vowel',
    label: "Close-mid back rounded vowel",
    pronunciationTip: "Tongue retracted, jaw mid-close, fully rounded lips.",
    tipReference: 'Newcastle',
    examples: [
      {
        language: "French",
        word: "eau", ipa: "/o/", meaning: "water",
        recording: "v102-1-85f00a49.mp3",
        source: "https://www.cnrtl.fr/definition/eau",
      },
    ],
  },
  {
    id: 'V103', symbol: 'ʌ', category: 'vowel',
    label: "Open-mid back unrounded vowel",
    pronunciationTip: "Keep the back of your tongue in an open-mid position with your lips unrounded. Try producing [ɔ] and removing the lip rounding without changing your tongue position. The symbol [ʌ] traditionally represents the STRUT vowel in British English, e.g. “cup”, “luck” and “but”, although in contemporary SSBE this vowel is typically more central.",
    tipIPA: ["[ɔ]", "[ʌ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "English",
        word: "but", ipa: "/bʌt/", meaning: "but",
        recording: "V103_EG1-bad72496.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/but",
      },
    ],
  },
  {
    id: 'V104', symbol: 'ɔ', category: 'vowel',
    label: "Open-mid back rounded vowel",
    pronunciationTip: "Keep the back of your tongue slightly higher than for [ɒ], with your lips rounded. Think of “caught” or “law” in British English (RP). In American English, these words may have [ɔ] or [ɑ], depending on the cot–caught merger.",
    tipIPA: ["[ɒ]", "[ɔ]", "[ɑ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "British English",
        word: "saw", ipa: "/sɔː/", meaning: "saw",
        recording: "V104_EG1-46d5305e.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/saw",
      },
    ],
  },
  {
    id: 'V105', symbol: 'ɑ', category: 'vowel',
    label: "Open back unrounded vowel",
    pronunciationTip: "Keep your tongue low and back, with your jaw open and lips unrounded. Think of “father” or “palm” in British English (RP). In most American English accents, this vowel also occurs in “hot”, “cot” and “pot”.",
    tipReference: 'Adapted',
    examples: [
      {
        language: "British English",
        word: "father", ipa: "/ˈfɑːðə/", meaning: "father",
        recording: "v105-1-a849a82f.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/father",
      },
    ],
  },
  {
    id: 'V106', symbol: 'ɒ', category: 'vowel',
    label: "Open back rounded vowel",
    pronunciationTip: "Keep your tongue low and back, with your jaw open and lips rounded. Think of “hot” or “pot” in British English (RP), which typically have [ɑ] in American English. Remember [ɒ] as [ɑ] rotated by 180° with rounded lips.",
    tipIPA: ["[ɑ]", "[ɒ]"],
    tipReference: 'Adapted',
    examples: [
      {
        language: "British English",
        word: "lot", ipa: "/lɒt/", meaning: "lot",
        recording: "v106-1-e3d7a634.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/lot",
      },
    ],
  },
  // DIACRITICS
  {
    id: 'D107', symbol: '̥', category: 'diacritic',
    label: "voiceless",
    pronunciationTip: "Applied to voiced symbols (e.g., d̥, n̥) to mean unvoiced.",
    tipIPA: ["d̥", "n̥"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "play", ipa: "/pleɪ/", meaning: "play",
        recording: "D107_EG1-eea941c5.mp3",
        phonetic: "[pl̥eɪ]",
        source: "https://en.wikipedia.org/wiki/English_phonology",
      },
    ],
  },
  {
    id: 'D108', symbol: '̬', category: 'diacritic',
    label: "voiced",
    pronunciationTip: "The mark adds voicing. The final [s] in “hiss” is normally voiceless. Fully voiced [s̬] sounds like [z], so the word would sound like “hiz” [hɪz].",
    tipIPA: ["[s]", "[s̬]", "[z]", "[hɪz]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "hiss", ipa: "/hɪs/", meaning: "hiss",
        phonetic: "[hɪs̬]", phoneticLabel: "With final voicing",
        source: "https://en.wikipedia.org/wiki/Voicing_(phonetics)",
      },
    ],
  },
  {
    id: 'D109', symbol: 'ʰ', category: 'diacritic',
    label: "aspirated",
    pronunciationTip: "Breath release (e.g., tʰ, pʰ).",
    tipIPA: ["tʰ", "pʰ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "pin", ipa: "/pɪn/", meaning: "pin",
        recording: "C001_EG2-d4687ba5.mp3",
        phonetic: "[pʰɪn]",
        source: "https://lcontrerasroa.github.io/agregation/phonetic-processes.html",
      },
      {
        language: "British English", variety: "Standard Southern British English",
        word: "pat", ipa: "/pat/", meaning: "pat",
        recording: "c001-2-4421e91f.mp3",
        phonetic: "[pʰat]",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
    ],
  },
  {
    id: 'D110', symbol: '̹', category: 'diacritic',
    label: "more rounded",
    pronunciationTip: "The lips are more rounded or less spread than the symbol usually implies. For example, [o̹] is more rounded than [o], and [ɯ̹] is less spread than [ɯ].",
    tipIPA: ["[o̹]", "[o]", "[ɯ̹]", "[ɯ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Afrikaans",
        word: "voet", ipa: "/fut/", meaning: "foot",
        phonetic: "[fɯ̹t]",
        source: "https://en.wikipedia.org/wiki/Afrikaans_phonology",
      },
    ],
  },
  {
    id: 'D111', symbol: '̜', category: 'diacritic',
    label: "less rounded",
    pronunciationTip: "The lips are less rounded or more spread than the symbol usually implies. For example, [o̜] is less rounded than [o], and [ɛ̜] is more spread than [ɛ].",
    tipIPA: ["[o̜]", "[o]", "[ɛ̜]", "[ɛ]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Afrikaans",
        word: "voet", ipa: "/fut/", meaning: "foot",
        phonetic: "[fu̜t]",
        source: "https://en.wikipedia.org/wiki/Afrikaans_phonology",
      },
    ],
  },
  {
    id: 'D112', symbol: '̟', category: 'diacritic',
    label: "advanced",
    pronunciationTip: "Pronounced further forward in the mouth (e.g., u̟).",
    tipIPA: ["u̟"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "key", ipa: "/kiː/", meaning: "key",
        recording: "d112-1-2a32ade2.mp3",
        phonetic: "[k̟ʰiː]",
        source: "https://en.wikipedia.org/wiki/Relative_articulation",
      },
    ],
  },
  {
    id: 'D113', symbol: '̠', category: 'diacritic',
    label: "retracted",
    pronunciationTip: "Pronounced further back in the mouth (e.g., e̠).",
    tipIPA: ["e̠"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Polish",
        word: "szum", ipa: "/ʂum/", meaning: "rustle",
        recording: "c037-1-7bd4e55e.mp3",
        phonetic: "[s̠um]",
        source: "https://en.wikipedia.org/wiki/Relative_articulation",
      },
    ],
  },
  {
    id: 'D114', symbol: '̈', category: 'diacritic',
    label: "centralized",
    pronunciationTip: "Pronounced closer to the center of the vowel space (e.g., ë).",
    tipIPA: ["ë"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Spanish",
        word: "casa", ipa: "/ˈkasa/", meaning: "house",
        recording: "V088_EG1-b13d8629.mp3",
        phonetic: "[ˈkäsä]",
        source: "https://en.wikipedia.org/wiki/Spanish_phonology",
      },
    ],
  },
  {
    id: 'D115', symbol: '̽', category: 'diacritic',
    label: "mid-centralized",
    pronunciationTip: "Pronounced closer to mid-central schwa (e.g., e̽).",
    tipIPA: ["e̽"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Danish",
        word: "grøn", ipa: "/ɡrœn/", meaning: "green",
        recording: "V089_EG1-428ab991.mp3",
        phonetic: "[kʁɶ̽nˀ]",
        source: "https://en.wikipedia.org/wiki/Open_front_rounded_vowel",
      },
    ],
  },
  {
    id: 'D116', symbol: '̩', category: 'diacritic',
    label: "syllabic",
    pronunciationTip: "Acts as a syllable nucleus without a vowel (e.g., n̩, l̩).",
    tipIPA: ["n̩", "l̩"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "sudden", ipa: "/ˈsʌdən/", meaning: "sudden",
        recording: "D116_EG1-b5b41ae8.mp3",
        phonetic: "[ˈsʌdn̩]",
        source: "https://en.wiktionary.org/wiki/sudden#English",
      },
    ],
  },
  {
    id: 'D117', symbol: '̯', category: 'diacritic',
    label: "non-syllabic",
    pronunciationTip: "Vowel made brief, behaves like glide (e.g., e̯).",
    tipIPA: ["e̯"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "boy", ipa: "/bɔɪ/", meaning: "boy",
        recording: "d117-1-38dd45e9.mp3",
        phonetic: "[bɔɪ̯]",
        source: "https://en.wikipedia.org/wiki/Diphthong",
      },
    ],
  },
  {
    id: 'D118', symbol: '˞', category: 'diacritic',
    label: "rhoticity",
    pronunciationTip: "\"r-colored\" vowel quality (e.g., ə˞, ɚ).",
    tipIPA: ["ə˞", "ɚ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "father", ipa: "/ˈfɑðər/", meaning: "father",
        recording: "d118-1-9890fccd.mp3",
        phonetic: "[ˈfɑðə˞]",
        source: "https://en.wikipedia.org/wiki/R-colored_vowel",
      },
    ],
  },
  {
    id: 'D119', symbol: '̤', category: 'diacritic',
    label: "breathy voiced",
    pronunciationTip: "Breathy voice quality / murmur (e.g., b̤, a̤).",
    tipIPA: ["b̤", "a̤"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Gujarati",
        word: "બહાર", ipa: "/ba̤ɾ/", meaning: "outside",
        source: "https://en.wikipedia.org/wiki/Breathy_voice",
      },
    ],
  },
  {
    id: 'D120', symbol: '̰', category: 'diacritic',
    label: "creaky voiced",
    pronunciationTip: "Vocal fry / creaky voice quality (e.g., a̰, b̰).",
    tipIPA: ["a̰", "b̰"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Hmong", variety: "Hmong Daw",
        word: "pom", ipa: "/pɔ̰˨˩/", meaning: "see",
        source: "https://www.macalester.edu/linguistics/wp-content/uploads/sites/527/2012/03/EspositoAn_acoustic_and_electroglottographic_study_of_White_HmongLSA.pdf#page=1",
      },
    ],
  },
  {
    id: 'D121', symbol: '̼', category: 'diacritic',
    label: "linguolabial",
    pronunciationTip: "Touch the upper lip with the tip of your tongue. Both [t̼] and [p̼] represent the same voiceless linguolabial stop here.",
    tipIPA: ["[t̼]", "[p̼]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Tangoa",
        word: "p̈ep̈e", ipa: "/t̼et̼e/", meaning: "butterfly",
        alternativeIPA: "/p̼ep̼e/",
        source: "https://en.wikipedia.org/wiki/Linguolabial_consonant",
      },
    ],
  },
  {
    id: 'D122', symbol: 'ʷ', category: 'diacritic',
    label: "labialized",
    pronunciationTip: "Lip rounding secondary articulation (e.g., tʷ, dʷ).",
    tipIPA: ["tʷ", "dʷ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Agul", variety: "Richa",
        word: "ъакв", ipa: "/ʢakʷ/", meaning: "light",
        source: "https://en.wikipedia.org/wiki/Voiced_epiglottal_fricative",
      },
    ],
  },
  {
    id: 'D123', symbol: 'ʲ', category: 'diacritic',
    label: "palatalized",
    pronunciationTip: "Raising body of tongue to hard palate (e.g., tʲ, dʲ).",
    tipIPA: ["tʲ", "dʲ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Russian",
        word: "мать", ipa: "/matʲ/", meaning: "mother",
        recording: "d123-1-a72f7055.mp3",
        source: "https://en.wiktionary.org/wiki/мать#Russian",
      },
    ],
  },
  {
    id: 'D124', symbol: 'ˠ', category: 'diacritic',
    label: "velarized",
    pronunciationTip: "Raising back of tongue toward soft palate (e.g., tˠ, dˠ).",
    tipIPA: ["tˠ", "dˠ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "feel", ipa: "/fiːl/", meaning: "feel",
        recording: "D124_EG1-8ebf08af.mp3",
        phonetic: "[fiːlˠ]",
        source: "https://en.wikipedia.org/wiki/English_phonology",
      },
    ],
  },
  {
    id: 'D125', symbol: 'ˤ', category: 'diacritic',
    label: "pharyngealized",
    pronunciationTip: "Retracting tongue root toward pharyngeal wall (e.g., tˤ, dˤ).",
    tipIPA: ["tˤ", "dˤ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Arabic", variety: "Modern Standard Arabic",
        word: "صَيْف", ipa: "/sˤajf/", meaning: "summer",
        recording: "d125-1-a21d5a54.mp3",
        source: "https://en.wiktionary.org/wiki/صيف#Arabic",
      },
    ],
  },
  {
    id: 'D126', symbol: '̴', category: 'diacritic',
    label: "velarized or pharyngealized",
    pronunciationTip: "General velarization or pharyngealization (e.g., l̴).",
    tipIPA: ["l̴"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "feel", ipa: "/fiːl/", meaning: "feel",
        recording: "D124_EG1-8ebf08af.mp3",
        phonetic: "[fiːl̴]",
        source: "https://en.wikipedia.org/wiki/Velarization",
      },
    ],
  },
  {
    id: 'D127', symbol: '̝', category: 'diacritic',
    label: "raised",
    pronunciationTip: "Raise the tongue slightly above its usual position for the vowel. For example, [ɛ̝] lies between [ɛ] and [e].",
    tipIPA: ["[ɛ̝]", "[ɛ]", "[e]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Afrikaans",
        word: "bed", ipa: "/bɛt/", meaning: "bed",
        recording: "D127_EG1-c0007c6f.mp3",
        phonetic: "[bɛ̝t]",
        source: "https://en.wikipedia.org/wiki/Mid_front_unrounded_vowel",
      },
    ],
  },
  {
    id: 'D128', symbol: '̞', category: 'diacritic',
    label: "lowered",
    pronunciationTip: "Pronounced with a lower position (e.g., e̞ is lower than e).",
    tipIPA: ["e̞", "e"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Turkish",
        word: "ev", ipa: "/ev/", meaning: "house",
        recording: "d128-1-5164fb2d.mp3",
        phonetic: "[e̞v]",
        source: "https://en.wikipedia.org/wiki/Mid_front_unrounded_vowel",
      },
    ],
  },
  {
    id: 'D129', symbol: '̘', category: 'diacritic',
    label: "advanced tongue root",
    pronunciationTip: "Tongue root is pushed forward (e.g., e̘).",
    tipIPA: ["e̘"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Akan", variety: "Twi",
        word: "di", ipa: "/di/", meaning: "eat",
        phonetic: "[di̘]",
        source: "https://www.ajol.info/index.php/gjl/issue/download/20315/163#page=72",
      },
    ],
  },
  {
    id: 'D130', symbol: '̙', category: 'diacritic',
    label: "retracted tongue root",
    pronunciationTip: "Tongue root is pulled backward (e.g., e̙).",
    tipIPA: ["e̙"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Akan", variety: "Asante Twi",
        word: "da", ipa: "/dà/", meaning: "sleep",
        phonetic: "[dà̙]",
        source: "https://en.wiktionary.org/wiki/da#Akan",
      },
    ],
  },
  {
    id: 'D131', symbol: '̪', category: 'diacritic',
    label: "dental",
    pronunciationTip: "Tongue tip contacts upper teeth (e.g., t̪, d̪).",
    tipIPA: ["t̪", "d̪"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Hindi",
        word: "तीन", ipa: "/t̪iːn/", meaning: "three",
        recording: "D131_EG1-1877cc24.mp3",
        source: "https://en.wiktionary.org/wiki/तीन#Hindi",
      },
    ],
  },
  {
    id: 'D132', symbol: '̺', category: 'diacritic',
    label: "apical",
    pronunciationTip: "Pronounced with the tip of the tongue (e.g., t̺, d̺).",
    tipIPA: ["t̺", "d̺"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Basque",
        word: "su", ipa: "/s̺u/", meaning: "fire",
        recording: "d132-1-a554c6b6.mp3",
        source: "https://en.wiktionary.org/wiki/su#Basque",
      },
    ],
  },
  {
    id: 'D133', symbol: '̻', category: 'diacritic',
    label: "laminal",
    pronunciationTip: "Pronounced with the blade of the tongue (e.g., t̻, d̻).",
    tipIPA: ["t̻", "d̻"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Basque",
        word: "zu", ipa: "/s̻u/", meaning: "you",
        recording: "d133-1-be8b112d.mp3",
        source: "https://en.wiktionary.org/wiki/zu#Basque",
      },
    ],
  },
  {
    id: 'D134', symbol: '̃', category: 'diacritic',
    label: "nasalized",
    pronunciationTip: "Pronounced with lower velum, air passes through nose (e.g., ẽ, ã).",
    tipIPA: ["ẽ", "ã"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "French",
        word: "bon", ipa: "/bɔ̃/", meaning: "good",
        recording: "d134-1-46d99b14.mp3",
        source: "https://www.cnrtl.fr/definition/bon",
      },
    ],
  },
  {
    id: 'D135', symbol: 'ⁿ', category: 'diacritic',
    label: "nasal release",
    pronunciationTip: "Released with nasal burst (e.g., dⁿ).",
    tipIPA: ["dⁿ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "sudden", ipa: "/ˈsʌdən/", meaning: "sudden",
        recording: "D116_EG1-b5b41ae8.mp3",
        phonetic: "[ˈsʌdⁿn̩]",
        source: "https://en.wikipedia.org/wiki/Nasal_release",
      },
    ],
  },
  {
    id: 'D136', symbol: 'ˡ', category: 'diacritic',
    label: "lateral release",
    pronunciationTip: "Released on one or both sides of the tongue (e.g., dˡ).",
    tipIPA: ["dˡ"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "middle", ipa: "/ˈmɪdəl/", meaning: "middle",
        recording: "D136_EG1-44c9b10d.mp3",
        phonetic: "[ˈmɪdˡl̩]",
        source: "https://en.wikipedia.org/wiki/Lateral_release_(phonetics)",
      },
    ],
  },
  {
    id: 'D137', symbol: '̚', category: 'diacritic',
    label: "no audible release",
    pronunciationTip: "Plosive closure with no active opening burst (e.g., d̚, p̚).",
    tipIPA: ["d̚", "p̚"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "act", ipa: "/ækt/", meaning: "act",
        recording: "D137_EG1-e300999c.mp3",
        phonetic: "[æk̚t]",
        source: "https://en.wiktionary.org/wiki/act#English",
      },
    ],
  },
  {
    id: 'D138', symbol: 'ʼ', category: 'diacritic',
    label: "ejective",
    pronunciationTip: "Marks a glottalic egressive consonant. Close the glottis and raise the larynx so trapped air escapes through the oral constriction.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Georgian",
        word: "კარგად", ipa: "/kʼarɡad/", meaning: "well",
        recording: "C082_EG1-0cec6cb6.mp3",
        phonetic: "[kʼaɾɡatʰ]",
        source: "https://en.wiktionary.org/wiki/%E1%83%99%E1%83%90%E1%83%A0%E1%83%92%E1%83%90%E1%83%93#Georgian",
      },
    ],
  },
  {
    id: 'D139', symbol: 'ˈ', category: 'diacritic',
    label: "primary stress",
    pronunciationTip: "Placed before the syllable with main stress.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "about", ipa: "/əˈbaʊt/", meaning: "about",
        recording: "d139-1-8adc65e2.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/about",
      },
    ],
  },
  {
    id: 'D140', symbol: 'ˌ', category: 'diacritic',
    label: "secondary stress",
    pronunciationTip: "Placed before the syllable with secondary stress.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "British English", variety: "Standard Southern British English",
        word: "understand", ipa: "/ˌʌndəˈstand/", meaning: "understand",
        recording: "d140-1-17bdfb7d.mp3",
        source: "https://www.englishspeechservices.com/blog/british-vowels/",
      },
    ],
  },
  {
    id: 'D141', symbol: 'ː', category: 'diacritic',
    label: "long",
    pronunciationTip: "Enlarges duration / long vowel or consonant (e.g., aː, sː).",
    tipIPA: ["aː", "sː"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "see", ipa: "/siː/", meaning: "see",
        recording: "v079-1-08551eca.mp3",
        source: "https://dictionary.cambridge.org/pronunciation/english/see",
      },
    ],
  },
  {
    id: 'D142', symbol: 'ˑ', category: 'diacritic',
    label: "half-long",
    pronunciationTip: "A half-long vowel lasts longer than a short vowel but less than a long one. In this Estonian word the second vowel is longer than the stressed first vowel.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Estonian",
        word: "ema", ipa: "/ˈemɑ/", meaning: "mother",
        recording: "D142_EG1-4dfd632d.mp3",
        phonetic: "[ˈemɑˑ]",
        source: "https://teatmik.eki.ee/teatmik/eesti-keel-ipa-transkriptsioonis/",
      },
    ],
  },
  {
    id: 'D143', symbol: '˘', category: 'diacritic',
    label: "extra-short",
    pronunciationTip: "The breve marks an extra-short sound. Here it marks the brief final vowel.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Malayalam",
        word: "കാറ്റ്", ipa: "/kaːrrɨ/", meaning: "wind",
        recording: "D143_EG1-790bac19.mp3",
        phonetic: "[kaːtːɨ̆]",
        source: "https://en.wiktionary.org/wiki/കാറ്റ്",
      },
    ],
  },
  {
    id: 'D147A', symbol: '͡', category: 'diacritic',
    label: "tie bar (above)",
    pronunciationTip: "A tie bar above two symbols groups them as one affricate or double articulation, for example [t͡s]. It does not represent a separate sound.",
    tipIPA: ["[t͡s]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "German",
        word: "Zeit", ipa: "/t͡saɪt/", meaning: "time",
        recording: "D147A_EG1-e6c8fef0.mp3",
        source: "https://en.wiktionary.org/wiki/Zeit#German",
      },
    ],
  },
  {
    id: 'D147B', symbol: '͜', category: 'diacritic',
    label: "tie bar (below)",
    pronunciationTip: "A tie bar below two symbols groups them as one affricate or double articulation, for example [t͜s]. It does not represent a separate sound.",
    tipIPA: ["[t͜s]"],
    tipReference: 'IPA chart',
    examples: [
      {
        language: "German",
        word: "Zeit", ipa: "/t͜saɪt/", meaning: "time",
        recording: "D147A_EG1-e6c8fef0.mp3",
        source: "https://en.wiktionary.org/wiki/Zeit#German",
      },
    ],
  },
  {
    id: 'D148', symbol: '̋', category: 'diacritic',
    label: "extra high tone",
    pronunciationTip: "Keep the pitch level at the very top of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "詩", ipa: "/si̋ː/", meaning: "poem",
        recording: "d148-1-1cfe5e6f.mp3",
        alternativeIPA: "/siː˥/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D150', symbol: '́', category: 'diacritic',
    label: "high tone",
    pronunciationTip: "Keep the pitch high and level. Here Mandarin Chinese tone 1 is shown as high (44). It is also commonly transcribed as extra high (55).",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Mandarin Chinese",
        word: "猫", ipa: "/máu/", meaning: "cat",
        recording: "D150_EG1-c9b4d10b.mp3",
        alternativeIPA: "/mau˦/",
        source: "https://en.wiktionary.org/wiki/%E7%8C%AB#Chinese",
      },
    ],
  },
  {
    id: 'D152', symbol: '̄', category: 'diacritic',
    label: "mid tone",
    pronunciationTip: "Keep the pitch steady in the middle of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "試", ipa: "/sīː/", meaning: "try",
        recording: "D152_EG1-5af2cc56.mp3",
        alternativeIPA: "/siː˧/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D154', symbol: '̀', category: 'diacritic',
    label: "low tone",
    pronunciationTip: "Keep the pitch low and level, just above the bottom of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "是", ipa: "/sìː/", meaning: "be",
        recording: "D154_EG1-9d2fdfa2.mp3",
        alternativeIPA: "/siː˨/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D156', symbol: '̏', category: 'diacritic',
    label: "extra low tone",
    pronunciationTip: "Keep the pitch at the bottom of the speaker’s range. Cantonese Chinese tone 4 can also fall slightly.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "時", ipa: "/sȉː/", meaning: "time",
        recording: "D156_EG1-3d2c947a.mp3",
        alternativeIPA: "/siː˩/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D158', symbol: '̌', category: 'diacritic',
    label: "rising tone",
    pronunciationTip: "Start low and glide up to a high pitch. The rise here shows question intonation in English.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "How?", ipa: "/hǎʊ/", meaning: "how?",
        recording: "D158_EG1-4147f7cc.mp3",
        alternativeIPA: "/haʊ˩˥/",
        source: "https://en.wiktionary.org/wiki/how#English",
      },
    ],
  },
  {
    id: 'D160', symbol: '̂', category: 'diacritic',
    label: "falling tone",
    pronunciationTip: "Start high and glide down to the bottom of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Mandarin Chinese",
        word: "骂", ipa: "/mâ/", meaning: "scold",
        recording: "D160_EG1-327683cf.mp3",
        alternativeIPA: "/ma˥˩/",
        source: "https://en.wikipedia.org/wiki/Standard_Chinese_phonology",
      },
    ],
  },
  {
    id: 'D162', symbol: '᷄', category: 'diacritic',
    label: "high rising tone",
    pronunciationTip: "Start in the middle of the speaker’s range and glide up to a high pitch.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "史", ipa: "/si᷄ː/", meaning: "history",
        recording: "D162_EG1-203fdc6d.mp3",
        alternativeIPA: "/siː˧˥/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D164', symbol: '᷅', category: 'diacritic',
    label: "low rising tone",
    pronunciationTip: "Start low and glide up to the middle of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "市", ipa: "/si᷅ː/", meaning: "market",
        recording: "D164_EG1-58711484.mp3",
        alternativeIPA: "/siː˩˧/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D166', symbol: '᷈', category: 'diacritic',
    label: "rising-falling tone",
    pronunciationTip: "Start at mid pitch, rise, then fall below the starting pitch. The contour here shows surprise in English.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "Oh!", ipa: "/o᷈ʊ/", meaning: "oh!",
        recording: "D166_EG1-6cf34ef2.mp3",
        alternativeIPA: "/oʊ˧˦˨/",
        source: "https://en.wikipedia.org/wiki/Intonation_(linguistics)",
      },
    ],
  },
  {
    id: 'D167', symbol: '˥', category: 'diacritic',
    label: "extra high tone",
    pronunciationTip: "Keep the pitch level at the very top of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "詩", ipa: "/siː˥/", meaning: "poem",
        recording: "d148-1-1cfe5e6f.mp3",
        alternativeIPA: "/si̋ː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D168', symbol: '˦', category: 'diacritic',
    label: "high tone",
    pronunciationTip: "Keep the pitch high and level. Here Mandarin Chinese tone 1 is shown as high (44). It is also commonly transcribed as extra high (55).",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Mandarin Chinese",
        word: "猫", ipa: "/mau˦/", meaning: "cat",
        recording: "D150_EG1-c9b4d10b.mp3",
        alternativeIPA: "/máu/",
        source: "https://en.wiktionary.org/wiki/%E7%8C%AB#Chinese",
      },
    ],
  },
  {
    id: 'D169', symbol: '˧', category: 'diacritic',
    label: "mid tone",
    pronunciationTip: "Keep the pitch steady in the middle of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "試", ipa: "/siː˧/", meaning: "try",
        recording: "D152_EG1-5af2cc56.mp3",
        alternativeIPA: "/sīː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D170', symbol: '˨', category: 'diacritic',
    label: "low tone",
    pronunciationTip: "Keep the pitch low and level, just above the bottom of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "是", ipa: "/siː˨/", meaning: "be",
        recording: "D154_EG1-9d2fdfa2.mp3",
        alternativeIPA: "/sìː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D171', symbol: '˩', category: 'diacritic',
    label: "extra low tone",
    pronunciationTip: "Keep the pitch at the bottom of the speaker’s range. Cantonese Chinese tone 4 can also fall slightly.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "時", ipa: "/siː˩/", meaning: "time",
        recording: "D156_EG1-3d2c947a.mp3",
        alternativeIPA: "/sȉː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D172', symbol: '˩˥', category: 'diacritic',
    label: "rising tone",
    pronunciationTip: "Start low and glide up to a high pitch. The rise here shows question intonation in English.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English",
        word: "How?", ipa: "/haʊ˩˥/", meaning: "how?",
        recording: "D158_EG1-4147f7cc.mp3",
        alternativeIPA: "/hǎʊ/",
        source: "https://en.wiktionary.org/wiki/how#English",
      },
    ],
  },
  {
    id: 'D173', symbol: '˥˩', category: 'diacritic',
    label: "falling tone",
    pronunciationTip: "Start high and glide down to the bottom of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Mandarin Chinese",
        word: "骂", ipa: "/ma˥˩/", meaning: "scold",
        recording: "D160_EG1-327683cf.mp3",
        alternativeIPA: "/mâ/",
        source: "https://en.wikipedia.org/wiki/Standard_Chinese_phonology",
      },
    ],
  },
  {
    id: 'D174', symbol: '˧˥', category: 'diacritic',
    label: "high rising tone",
    pronunciationTip: "Start in the middle of the speaker’s range and glide up to a high pitch.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "史", ipa: "/siː˧˥/", meaning: "history",
        recording: "D162_EG1-203fdc6d.mp3",
        alternativeIPA: "/si᷄ː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D175', symbol: '˩˧', category: 'diacritic',
    label: "low rising tone",
    pronunciationTip: "Start low and glide up to the middle of the speaker’s range.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "Cantonese Chinese",
        word: "市", ipa: "/siː˩˧/", meaning: "market",
        recording: "D164_EG1-58711484.mp3",
        alternativeIPA: "/si᷅ː/",
        source: "https://en.wikipedia.org/wiki/Cantonese_phonology",
      },
    ],
  },
  {
    id: 'D176', symbol: '˧˦˨', category: 'diacritic',
    label: "rising-falling tone",
    pronunciationTip: "Start at mid pitch, rise, then fall below the starting pitch. The contour here shows surprise in English.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "English", variety: "General American English",
        word: "Oh!", ipa: "/oʊ˧˦˨/", meaning: "oh!",
        recording: "D166_EG1-6cf34ef2.mp3",
        alternativeIPA: "/o᷈ʊ/",
        source: "https://en.wikipedia.org/wiki/Intonation_(linguistics)",
      },
    ],
  },
  {
    id: 'D177', symbol: '↗', category: 'diacritic',
    label: "global rise",
    pronunciationTip: "An overall rise in pitch across an intonation phrase.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "British English",
        word: "Hello?", ipa: "/həˈləʊ/", meaning: "hello?",
        recording: "D177_EG1-1c38760b.mp3",
        phonetic: "[↗həˈləʊ]",
        source: "https://en.wiktionary.org/wiki/hello#English",
      },
    ],
  },
  {
    id: 'D178', symbol: '↘', category: 'diacritic',
    label: "global fall",
    pronunciationTip: "An overall fall in pitch across an intonation phrase.",
    tipReference: 'IPA chart',
    examples: [
      {
        language: "British English",
        word: "Hello.", ipa: "/həˈləʊ/", meaning: "hello",
        recording: "D178_EG1-65ac13d6.mp3",
        phonetic: "[↘həˈləʊ]",
        source: "https://en.wiktionary.org/wiki/hello#English",
      },
    ],
  },
];

// The keyboard appends these tone letters, contours and pitch arrows after the combining marks.
export const additionalToneCards = ipaDataset.filter(card => /^D(16[7-9]|17[0-8])$/.test(card.id));
