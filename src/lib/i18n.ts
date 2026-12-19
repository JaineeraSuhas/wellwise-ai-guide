// Menus, headings and main buttons in Hindi and Kannada. Detailed health advice is still in English.
import { useSyncExternalStore } from "react";

export type Language = "en" | "hi" | "kn";

export const SPEECH: Record<Language, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };

const KEY = "healthfit.language";
const listeners = new Set<() => void>();

function read(): Language {
  try {
    // a link such as ?lang=kn opens the site in that language
    const saved = new URLSearchParams(location.search).get("lang") ?? JSON.parse(localStorage.getItem(KEY) ?? '"en"');
    return saved === "hi" || saved === "kn" ? saved : "en";
  } catch {
    return "en";
  }
}

let current = read();
if (typeof document !== "undefined") document.documentElement.lang = current;

export function setLanguage(next: Language) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // the choice still applies until the page closes
  }
  document.documentElement.lang = next;
  listeners.forEach((notify) => notify());
}

// English text is the key; [Hindi, Kannada]
export const WORDS: Record<string, [string, string]> = {
  "Health checkup": ["स्वास्थ्य जाँच", "ಆರೋಗ್ಯ ತಪಾಸಣೆ"],
  "BMI": ["बीएमआई", "ಬಿಎಂಐ"],
  "Diabetes risk": ["मधुमेह का जोखिम", "ಮಧುಮೇಹದ ಅಪಾಯ"],
  "Ask": ["पूछें", "ಕೇಳಿ"],
  "Photo scan": ["फ़ोटो स्कैन", "ಫೋಟೋ ಸ್ಕ್ಯಾನ್"],
  "First aid": ["प्राथमिक उपचार", "ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ"],
  "Reminders": ["रिमाइंडर", "ಜ್ಞಾಪನೆಗಳು"],
  "Hospitals": ["अस्पताल", "ಆಸ್ಪತ್ರೆಗಳು"],
  "Emergency? Call 112": ["आपातकाल? 112 पर कॉल करें", "ತುರ್ತು? 112 ಗೆ ಕರೆ ಮಾಡಿ"],
  "Language": ["भाषा", "ಭಾಷೆ"],
  "Free · No login · Open source": ["मुफ़्त · बिना लॉगिन · ओपन सोर्स", "ಉಚಿತ · ಲಾಗಿನ್ ಇಲ್ಲ · ಓಪನ್ ಸೋರ್ಸ್"],
  "How are you feeling today?": ["आज आप कैसा महसूस कर रहे हैं?", "ಇಂದು ನಿಮಗೆ ಹೇಗನಿಸುತ್ತಿದೆ?"],
  "Pick what you need below. What you save stays on your device.": ["नीचे से अपनी ज़रूरत चुनें। आप जो सहेजते हैं वह आपके डिवाइस पर ही रहता है।", "ನಿಮಗೆ ಬೇಕಾದುದನ್ನು ಕೆಳಗೆ ಆರಿಸಿ. ನೀವು ಉಳಿಸುವುದು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇರುತ್ತದೆ."],
  "Start a checkup": ["जाँच शुरू करें", "ತಪಾಸಣೆ ಪ್ರಾರಂಭಿಸಿ"],
  "Ask a question": ["सवाल पूछें", "ಪ್ರಶ್ನೆ ಕೇಳಿ"],
  "Check yourself": ["अपनी जाँच करें", "ನಿಮ್ಮನ್ನು ಪರೀಕ್ಷಿಸಿ"],
  "Get answers": ["जवाब पाएँ", "ಉತ್ತರ ಪಡೆಯಿರಿ"],
  "Stay safe": ["सुरक्षित रहें", "ಸುರಕ್ಷಿತವಾಗಿರಿ"],
  "Weight and BMI": ["वज़न और बीएमआई", "ತೂಕ ಮತ್ತು ಬಿಎಂಐ"],
  "Scan a photo": ["फ़ोटो जाँचें", "ಫೋಟೋ ಪರಿಶೀಲಿಸಿ"],
  "Find a hospital": ["अस्पताल खोजें", "ಆಸ್ಪತ್ರೆ ಹುಡುಕಿ"],
  "My reminders": ["मेरे रिमाइंडर", "ನನ್ನ ಜ್ಞಾಪನೆಗಳು"],
  "Type your BP, sugar or temperature. See if you need a doctor.": ["अपना बीपी, शुगर या तापमान भरें। जानें कि डॉक्टर की ज़रूरत है या नहीं।", "ನಿಮ್ಮ ಬಿಪಿ, ಸಕ್ಕರೆ ಅಥವಾ ತಾಪಮಾನ ನಮೂದಿಸಿ. ವೈದ್ಯರು ಬೇಕೇ ಎಂದು ತಿಳಿಯಿರಿ."],
  "Is your weight healthy for your height?": ["क्या आपका वज़न आपकी लंबाई के हिसाब से ठीक है?", "ನಿಮ್ಮ ಎತ್ತರಕ್ಕೆ ನಿಮ್ಮ ತೂಕ ಸರಿಯಾಗಿದೆಯೇ?"],
  "Answer a few questions to see your risk.": ["कुछ सवालों के जवाब देकर अपना जोखिम देखें।", "ಕೆಲವು ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ ನಿಮ್ಮ ಅಪಾಯ ತಿಳಿಯಿರಿ."],
  "Type or speak. Answers come with WHO sources.": ["लिखें या बोलें। जवाब WHO के स्रोतों के साथ मिलते हैं।", "ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ. ಉತ್ತರಗಳು WHO ಮೂಲಗಳೊಂದಿಗೆ ಬರುತ್ತವೆ."],
  "Show a rash or small wound and get a description.": ["दाने या छोटे घाव की फ़ोटो दें और विवरण पाएँ।", "ದದ್ದು ಅಥವಾ ಸಣ್ಣ ಗಾಯದ ಫೋಟೋ ನೀಡಿ ವಿವರಣೆ ಪಡೆಯಿರಿ."],
  "What to do in an emergency, step by step.": ["आपात स्थिति में क्या करें, एक-एक कदम।", "ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ಏನು ಮಾಡಬೇಕು, ಹಂತ ಹಂತವಾಗಿ."],
  "Open maps to find care near you.": ["अपने पास इलाज खोजने के लिए मैप खोलें।", "ನಿಮ್ಮ ಹತ್ತಿರದ ಚಿಕಿತ್ಸೆ ಹುಡುಕಲು ನಕ್ಷೆ ತೆರೆಯಿರಿ."],
  "Medicines, vaccines and records, kept on your device.": ["दवाएँ, टीके और रिकॉर्ड, आपके डिवाइस पर।", "ಔಷಧಿ, ಲಸಿಕೆ ಮತ್ತು ದಾಖಲೆಗಳು, ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ."],
  "Start checkup": ["जाँच शुरू करें", "ತಪಾಸಣೆ ಪ್ರಾರಂಭಿಸಿ"],
  "Find my BMI": ["मेरा बीएमआई देखें", "ನನ್ನ ಬಿಎಂಐ ನೋಡಿ"],
  "Check my risk": ["मेरा जोखिम देखें", "ನನ್ನ ಅಪಾಯ ನೋಡಿ"],
  "Ask now": ["अभी पूछें", "ಈಗ ಕೇಳಿ"],
  "Add a photo": ["फ़ोटो जोड़ें", "ಫೋಟೋ ಸೇರಿಸಿ"],
  "See the steps": ["कदम देखें", "ಹಂತಗಳನ್ನು ನೋಡಿ"],
  "Open maps": ["मैप खोलें", "ನಕ್ಷೆ ತೆರೆಯಿರಿ"],
  "Open tracker": ["ट्रैकर खोलें", "ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ"],
  "Body mass index (BMI)": ["बॉडी मास इंडेक्स (बीएमआई)", "ಬಾಡಿ ಮಾಸ್ ಇಂಡೆಕ್ಸ್ (ಬಿಎಂಐ)"],
  "Diabetes risk check": ["मधुमेह जोखिम जाँच", "ಮಧುಮೇಹ ಅಪಾಯ ಪರೀಕ್ಷೆ"],
  "Ask a health question": ["स्वास्थ्य से जुड़ा सवाल पूछें", "ಆರೋಗ್ಯ ಪ್ರಶ್ನೆ ಕೇಳಿ"],
  "First aid and emergencies": ["प्राथमिक उपचार और आपातकाल", "ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಮತ್ತು ತುರ್ತು ಪರಿಸ್ಥಿತಿ"],
  "My tracker": ["मेरा ट्रैकर", "ನನ್ನ ಟ್ರ್ಯಾಕರ್"],
  "Privacy and safety": ["निजता और सुरक्षा", "ಗೌಪ್ಯತೆ ಮತ್ತು ಸುರಕ್ಷತೆ"],
  "Hospitals near you": ["आपके पास के अस्पताल", "ನಿಮ್ಮ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು"],
  "Do you have any of these right now?": ["क्या अभी आपको इनमें से कुछ है?", "ಈಗ ನಿಮಗೆ ಇವುಗಳಲ್ಲಿ ಯಾವುದಾದರೂ ಇದೆಯೇ?"],
  "Chest pain or pressure": ["सीने में दर्द या दबाव", "ಎದೆ ನೋವು ಅಥವಾ ಒತ್ತಡ"],
  "Difficulty breathing": ["साँस लेने में तकलीफ़", "ಉಸಿರಾಟದ ತೊಂದರೆ"],
  "Face drooping, arm weakness or slurred speech": ["चेहरा लटकना, बाँह में कमज़ोरी या लड़खड़ाती आवाज़", "ಮುಖ ಜೋತುಬೀಳುವುದು, ಕೈ ದೌರ್ಬಲ್ಯ ಅಥವಾ ತೊದಲು ಮಾತು"],
  "Fainting, confusion or hard to wake": ["बेहोशी, भ्रम या जगाने में मुश्किल", "ಮೂರ್ಛೆ, ಗೊಂದಲ ಅಥವಾ ಎಬ್ಬಿಸಲು ಕಷ್ಟ"],
  "Heavy bleeding": ["बहुत खून बहना", "ತೀವ್ರ ರಕ್ತಸ್ರಾವ"],
  "Thoughts of harming yourself": ["खुद को नुकसान पहुँचाने के विचार", "ನಿಮಗೆ ನೀವೇ ಹಾನಿ ಮಾಡಿಕೊಳ್ಳುವ ಯೋಚನೆಗಳು"],
  "Call 112 now": ["अभी 112 पर कॉल करें", "ಈಗಲೇ 112 ಗೆ ಕರೆ ಮಾಡಿ"],
  "Check my readings": ["मेरी रीडिंग जाँचें", "ನನ್ನ ರೀಡಿಂಗ್ ಪರಿಶೀಲಿಸಿ"],
  "Looks fine": ["ठीक लग रहा है", "ಸರಿಯಾಗಿದೆ"],
  "Keep an eye on it": ["नज़र रखें", "ಗಮನವಿಡಿ"],
  "See a doctor": ["डॉक्टर को दिखाएँ", "ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗಿ"],
  "Urgent: get help now": ["ज़रूरी: तुरंत मदद लें", "ತುರ್ತು: ಈಗಲೇ ಸಹಾಯ ಪಡೆಯಿರಿ"],
  "Add": ["जोड़ें", "ಸೇರಿಸಿ"],
  "Analyse photo": ["फ़ोटो जाँचें", "ಫೋಟೋ ವಿಶ್ಲೇಷಿಸಿ"],
  "Profile": ["प्रोफ़ाइल", "ಪ್ರೊಫೈಲ್"],
  "Me": ["मैं", "ನಾನು"],
  "Add family member": ["परिवार का सदस्य जोड़ें", "ಕುಟುಂಬದ ಸದಸ್ಯರನ್ನು ಸೇರಿಸಿ"],
  "General information only, not a diagnosis. In an emergency call 112 (India) or your local number.": ["केवल सामान्य जानकारी, निदान नहीं। आपात स्थिति में 112 (भारत) या अपने स्थानीय नंबर पर कॉल करें।", "ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ, ರೋಗನಿರ್ಣಯವಲ್ಲ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 112 (ಭಾರತ) ಅಥವಾ ಸ್ಥಳೀಯ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ."],
};

export const translate = (language: Language, text: string) =>
  language === "en" ? text : (WORDS[text]?.[language === "hi" ? 0 : 1] ?? text);

export function useLanguage() {
  const language = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => current,
  );
  return { language, t: (text: string) => translate(language, text) };
}
