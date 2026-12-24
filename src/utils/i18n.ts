import type { LanguageCode, LanguageOption, RoomId } from '../types.ts';

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechLocale: 'en-IN', shortLabel: 'EN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechLocale: 'te-IN', shortLabel: 'తె' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLocale: 'hi-IN', shortLabel: 'हि' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechLocale: 'ta-IN', shortLabel: 'த' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLocale: 'kn-IN', shortLabel: 'ಕ' },
];

export const LANGUAGE_MAP = new Map<LanguageCode, LanguageOption>(
  LANGUAGES.map((l) => [l.code, l])
);

export interface UiStrings {
  searchPlaceholder: string;
  searchButton: string;
  safetyNotice: string;
  emergencyBanner: string;
  samplePrompts: Array<{ label: string; query: string; roomId: RoomId }>;
  uploadPrivacy: string;
  aiDisclaimerShort: string;
  voiceUnsupported: string;
  speakLabel: string;
  pauseLabel: string;
  resumeLabel: string;
  stopLabel: string;
  autoSpeakLabel: string;
}

export const UI_STRINGS: Record<LanguageCode, UiStrings> = {
  en: {
    searchPlaceholder: 'Ask a general health question, upload a report, or speak...',
    searchButton: 'Ask AI',
    safetyNotice:
      'Educational & administrative demonstration only. AI responses may be inaccurate and are not a medical diagnosis or prescription. Always consult a qualified doctor.',
    emergencyBanner:
      'Potential emergency warning detected. If someone is experiencing severe symptoms (such as chest pain, trouble breathing, stroke signs, or heavy bleeding), call emergency services (108 / 112 / 911) or go to the nearest emergency desk immediately.',
    uploadPrivacy:
      'Privacy notice: Do not upload sensitive or identifiable patient records to public AI services. Use fictional or anonymized demo documents only.',
    aiDisclaimerShort: 'AI responses may be inaccurate. Consult a qualified doctor for medical evaluation.',
    voiceUnsupported: 'Regional voice pack not detected on this device; using the closest available browser voice.',
    speakLabel: 'Speak Answer',
    pauseLabel: 'Pause',
    resumeLabel: 'Resume',
    stopLabel: 'Stop',
    autoSpeakLabel: 'Auto-speak answers',
    samplePrompts: [
      { label: 'Heart health basics', query: 'Explain common heart health habits in simple words with an everyday example.', roomId: 'cardiology' },
      { label: 'Eye strain care', query: 'Why does screen time cause eye strain and what general rest habits help?', roomId: 'eye' },
      { label: 'Knee stiffness info', query: 'What general factors can cause knee stiffness after walking?', roomId: 'orthopedics' },
      { label: 'Migraine triggers', query: 'Explain common headache and migraine triggers simply.', roomId: 'neurology' },
      { label: 'Seasonal cough & ENT', query: 'What is the difference between a common cold and a sinus headache?', roomId: 'ent' },
      { label: 'Dental hygiene tips', query: 'Explain basic daily oral care habits to protect tooth enamel.', roomId: 'dental' },
    ],
  },
  te: {
    searchPlaceholder: 'సాధారణ ఆరోగ్య ప్రశ్న అడగండి, చిత్రం అప్‌లోడ్ చేయండి లేదా మాట్లాడండి...',
    searchButton: 'AI అడగండి',
    safetyNotice:
      'ఇది కేవలం విద్యా మరియు పరిపాలనా ప్రదర్శన మాత్రమే. AI సమాధానాలు తప్పుగా ఉండవచ్చు మరియు ఇవి వైద్య నిర్ధారణ లేదా మందుల సూచన కాదు. ఎప్పుడూ అర్హులైన వైద్యుడిని సంప్రదించండి.',
    emergencyBanner:
      'అత్యవసర హెచ్చరిక సూచనలు కనిపించాయి. ఛాతీ నొప్పి, ఊపిరి ఆడకపోవడం, తీవ్ర రక్తస్రావం లేదా అపస్మారక స్థితి వంటి లక్షణాలు ఉంటే వెంటనే అత్యవసర సేవలకు (108 / 112) కాల్ చేయండి.',
    uploadPrivacy:
      'గోప్యతా సూచన: నిజమైన రోగి సున్నితమైన సమాచారాన్ని అప్‌లోడ్ చేయకండి. కేవలం నమూనా పత్రాలను మాత్రమే ఉపయోగించండి.',
    aiDisclaimerShort: 'AI సమాధానాలు ఖచ్చితమైనవి కాకపోవచ్చు. వైద్య పరీక్ష కోసం అర్హులైన వైద్యుడిని సంప్రదించండి.',
    voiceUnsupported: 'ఈ పరికరంలో తెలుగు వాయిస్ అందుబాటులో లేదు; అందుబాటులో ఉన్న సమీప బ్రౌజర్ వాయిస్ ఉపయోగించబడుతుంది.',
    speakLabel: 'సమాధానం వినండి',
    pauseLabel: 'పాజ్',
    resumeLabel: 'కొనసాగించండి',
    stopLabel: 'ఆపండి',
    autoSpeakLabel: 'స్వయంచాలకంగా చదవండి',
    samplePrompts: [
      { label: 'గుండె ఆరోగ్యం', query: 'గుండె ఆరోగ్యానికి సాధారణ రోజువారీ అలవాట్లను సులభమైన ఉదాహరణలతో వివరించండి.', roomId: 'cardiology' },
      { label: 'కళ్ళ అలసట', query: 'స్క్రీన్ ఎక్కువగా చూడటం వల్ల కళ్ళు ఎందుకు అలసిపోతాయి? సాధారణ విశ్రాంతి చిట్కాలు చెప్పండి.', roomId: 'eye' },
      { label: 'మోకాలు నొప్పి సమాచారం', query: 'నడిచిన తర్వాత మోకాలు బిగుసుకుపోవడానికి సాధారణ కారణాలు ఏమిటి?', roomId: 'orthopedics' },
      { label: 'తలనొప్పి కారణాలు', query: 'సాధారణ తలనొప్పి మరియు మైగ్రేన్ ట్రిగ్గర్లను సులభంగా వివరించండి.', roomId: 'neurology' },
    ],
  },
  hi: {
    searchPlaceholder: 'सामान्य स्वास्थ्य प्रश्न पूछें, रिपोर्ट अपलोड करें या बोलें...',
    searchButton: 'AI से पूछें',
    safetyNotice:
      'यह केवल शैक्षणिक और प्रशासनिक प्रदर्शन के लिए है। AI उत्तर गलत हो सकते हैं और ये चिकित्सा निदान या दवा का नुस्खा नहीं हैं। हमेशा योग्य डॉक्टर से सलाह लें।',
    emergencyBanner:
      'आपातकालीन चेतावनी के संकेत मिले हैं। यदि सीने में दर्द, सांस लेने में कठिनाई, बेहोशी या गंभीर रक्तस्राव हो, तो तुरंत आपातकालीन सेवा (108 / 112) को कॉल करें या नजदीकी अस्पताल जाएं।',
    uploadPrivacy:
      'गोपनीयता सूचना: संवेदनशील या वास्तविक रोगी रिकॉर्ड अपलोड न करें। केवल काल्पनिक या नमूना दस्तावेज़ उपयोग करें।',
    aiDisclaimerShort: 'AI उत्तर अशुद्ध हो सकते हैं। सटीक चिकित्सा मूल्यांकन के लिए योग्य डॉक्टर से मिलें।',
    voiceUnsupported: 'इस डिवाइस पर हिन्दी आवाज़ उपलब्ध नहीं है; निकटतम उपलब्ध ब्राउज़र आवाज़ का उपयोग किया जाएगा।',
    speakLabel: 'उत्तर सुनें',
    pauseLabel: 'रोकें',
    resumeLabel: 'जारी रखें',
    stopLabel: 'बंद करें',
    autoSpeakLabel: 'उत्तर अपने-आप बोलें',
    samplePrompts: [
      { label: 'हृदय स्वास्थ्य', query: 'आसान उदाहरण के साथ रोज़ाना हृदय स्वास्थ्य की सामान्य आदतें बताएं।', roomId: 'cardiology' },
      { label: 'आंखों की थकान', query: 'स्क्रीन देखने से आंखों में थकान क्यों होती है और आराम के सामान्य उपाय क्या हैं?', roomId: 'eye' },
      { label: 'घुटने की जकड़न', query: 'चलने के बाद घुटने में हल्की जकड़न के सामान्य कारण क्या हो सकते हैं?', roomId: 'orthopedics' },
      { label: 'सिरदर्द के ट्रिगर', query: 'सामान्य सिरदर्द और माइग्रेन के आम कारण सरल भाषा में समझाएं।', roomId: 'neurology' },
    ],
  },
  ta: {
    searchPlaceholder: 'பொதுவான சுகாதார கேள்வியைக் கேளுங்கள், படம் பதிவேற்றவும் அல்லது பேசவும்...',
    searchButton: 'AI கேளுங்கள்',
    safetyNotice:
      'இது கல்வி மற்றும் நிர்வாக செயல் விளக்கம் மட்டுமே. AI பதில்கள் துல்லியமாக இல்லாமல் போகலாம்; இவை மருத்துவ நோயறிதல் அல்லது மருந்து பரிந்துரை அல்ல. எப்போதும் தகுதியான மருத்துவரை அணுகவும்.',
    emergencyBanner:
      'அவசர எச்சரிக்கை அறிகுறிகள் கண்டறியப்பட்டுள்ளன. நெஞ்சு வலி, மூச்சுத் திணறல், மயக்கம் அல்லது அதிக இரத்தப்போக்கு இருந்தால் உடனே அவசர சேவையை (108 / 112) அழைக்கவும்.',
    uploadPrivacy:
      'தனியுரிமை அறிவிப்பு: உண்மையான நோயாளிகளின் தனிப்பட்ட தகவல்களை பதிவேற்ற வேண்டாம். மாதிரி ஆவணங்களை மட்டுமே பயன்படுத்தவும்.',
    aiDisclaimerShort: 'AI பதில்களில் பிழை இருக்கலாம். மருத்துவ மதிப்பீட்டிற்கு தகுதியான மருத்துவரை அணுகவும்.',
    voiceUnsupported: 'இந்த சாதனத்தில் தமிழ் குரல் இல்லை; அருகிலுள்ள உலாவி குரல் பயன்படுத்தப்படும்.',
    speakLabel: 'பதிலைக் கேட்க',
    pauseLabel: 'இடைநிறுத்து',
    resumeLabel: 'தொடரவும்',
    stopLabel: 'நிறுத்து',
    autoSpeakLabel: 'தானாகப் பேசவும்',
    samplePrompts: [
      { label: 'இதய ஆரோக்கியம்', query: 'இதய ஆரோக்கியத்திற்கான எளிய தினசரி பழக்கங்களை ஒரு உதாரணத்துடன் விளக்கவும்.', roomId: 'cardiology' },
      { label: 'கண் சோர்வு', query: 'திரை நேரத்தால் கண் சோர்வு ஏன் ஏற்படுகிறது? பொதுவான ஓய்வு பழக்கங்கள் யாவை?', roomId: 'eye' },
      { label: 'மூட்டு விறைப்பு', query: 'நடந்த பிறகு முழங்கால் விறைப்புக்கு பொதுவான காரணங்கள் என்ன?', roomId: 'orthopedics' },
      { label: 'தலைவலி காரணங்கள்', query: 'சாதாரண தலைவலி மற்றும் மைக்ரேன் தூண்டிகளை எளிமையாக விளக்கவும்.', roomId: 'neurology' },
    ],
  },
  kn: {
    searchPlaceholder: 'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಪ್ರಶ್ನೆ ಕೇಳಿ, ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ...',
    searchButton: 'AI ಕೇಳಿ',
    safetyNotice:
      'ಇದು ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಆಡಳಿತಾತ್ಮಕ ಪ್ರದರ್ಶನವಾಗಿದೆ. AI ಉತ್ತರಗಳು ತಪ್ಪಾಗಿರಬಹುದು ಮತ್ತು ಇವು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯ ಅಥವಾ ಔಷಧಿ ಸೂಚನೆಯಲ್ಲ. ಯಾವಾಗಲೂ ಅರ್ಹ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    emergencyBanner:
      'ತುರ್ತು ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು ಕಂಡುಬಂದಿವೆ. ಎದೆ ನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ, ಪ್ರಜ್ಞೆ ತಪ್ಪುವುದು ಅಥವಾ ತೀವ್ರ ರಕ್ತಸ್ರಾವ ಇದ್ದರೆ ತಕ್ಷಣ ತುರ್ತು ಸೇವೆಗಳಿಗೆ (108 / 112) ಕರೆ ಮಾಡಿ.',
    uploadPrivacy:
      'ಗೌಪ್ಯತಾ ಸೂಚನೆ: ನಿಜವಾದ ರೋಗಿಗಳ ಸೂಕ್ಷ್ಮ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ. ಕೇವಲ ಮಾದರಿ ದಾಖಲೆಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
    aiDisclaimerShort: 'AI ಉತ್ತರಗಳು ಅಸಮರ್ಪಕವಾಗಿರಬಹುದು. ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನಕ್ಕಾಗಿ ಅರ್ಹ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ.',
    voiceUnsupported: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ; ಲಭ್ಯವಿರುವ ಹತ್ತಿರದ ಬ್ರೌಸರ್ ಧ್ವನಿಯನ್ನು ಬಳಸಲಾಗುತ್ತದೆ.',
    speakLabel: 'ಉತ್ತರ ಕೇಳಿ',
    pauseLabel: 'ವಿರಾಮ',
    resumeLabel: 'ಮುಂದುವರಿಸಿ',
    stopLabel: 'ನಿಲ್ಲಿಸಿ',
    autoSpeakLabel: 'ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓದಿ',
    samplePrompts: [
      { label: 'ಹೃದಯ ಆರೋಗ್ಯ', query: 'ಸರಳ ಉದಾಹರಣೆಯೊಂದಿಗೆ ಹೃದಯ ಆರೋಗ್ಯದ ಸಾಮಾನ್ಯ ಅಭ್ಯಾಸಗಳನ್ನು ವಿವರಿಸಿ.', roomId: 'cardiology' },
      { label: 'ಕಣ್ಣಿನ ಆಯಾಸ', query: 'ಸ್ಕ್ರೀನ್ ನೋಡುವುದರಿಂದ ಕಣ್ಣುಗಳು ಏಕೆ ಆಯಾಸಗೊಳ್ಳುತ್ತವೆ? ಸಾಮಾನ್ಯ ವಿಶ್ರಾಂತಿ ಸಲಹೆಗಳೇನು?', roomId: 'eye' },
      { label: 'ಮೊಣಕಾಲು ನೋವು ಮಾಹಿತಿ', query: 'ನಡೆದ ನಂತರ ಮೊಣಕಾಲು ಬಿಗಿಯಾಗಲು ಸಾಮಾನ್ಯ ಕಾರಣಗಳೇನು?', roomId: 'orthopedics' },
      { label: 'ತಲೆನೋವು ಕಾರಣಗಳು', query: 'ಸಾಮಾನ್ಯ ತಲೆನೋವು ಮತ್ತು ಮೈಗ್ರೇನ್ ಟ್ರಿಗರ್‌ಗಳನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಿ.', roomId: 'neurology' },
    ],
  },
};

export function detectRoomFromQuery(text: string): RoomId {
  const q = text.toLowerCase();
  if (
    /chest pain|can't breathe|cannot breathe|shortness of breath|severe bleeding|unconscious|stroke|heart attack|seizure|choking|overdose|ఛాతీ నొప్పి|ఊపిరి|గుండెపోటు|सीने में दर्द|सांस नहीं|बेहोश|நெஞ்சு வலி|மூச்சுத் திணறல்|மாரடைப்பு|ಎದೆ ನೋವು|ಉಸಿರಾಟ|ಹೃದಯಾಘಾತ/.test(q)
  ) {
    return 'emergency';
  }
  if (/heart|cardio|pulse|bp|blood pressure|palpitation|గుండె|హృదయ|दिल|हृदय|இதய|ಹೃದಯ/.test(q)) {
    return 'cardiology';
  }
  if (/brain|migraine|headache|dizzy|nerve|numb|memory|తలనొప్పి|మెదడు|सिरदर्द|दिमाग|தலைவலி|மூளை|ತಲೆನೋವು|ಮೆದುಳು/.test(q)) {
    return 'neurology';
  }
  if (/skin|rash|acne|itch|eczema|hair|allergy|చర్మం|त्वचा|தோல்|ಚರ್ಮ/.test(q)) {
    return 'dermatology';
  }
  if (/tooth|teeth|gum|dental|cavity|jaw|పన్ను|దంత|दांत|பல்|ಹಲ್ಲು/.test(q)) {
    return 'dental';
  }
  if (/eye|vision|blur|cataract|red eye|glasses|screen|కన్ను|ఆँख|आंख|கண்|ಕಣ್ಣು/.test(q)) {
    return 'eye';
  }
  if (/bone|joint|knee|back pain|spine|fracture|muscle|arthritis|మోకాలు|కీళ్ళు|हड्डी|जोड़|எலும்பு|மூட்டு|ಮೂಳೆ|ಸಂಧಿ/.test(q)) {
    return 'orthopedics';
  }
  if (/child|baby|kid|infant|pediatric|vaccination|పిల్లలు|శిశువు|बच्चा|शिशु|குழந்தை|ಮಗು/.test(q)) {
    return 'pediatrics';
  }
  if (/ear|nose|throat|sinus|tonsil|hearing|cold|cough|గొంతు|చెవి|ముక్కు|गला|कान|नाक|காது|மூக்கு|தொண்டை|ಕಿವಿ|ಮೂಗು|ಗಂಟಲು/.test(q)) {
    return 'ent';
  }
  return 'general-medicine';
}
