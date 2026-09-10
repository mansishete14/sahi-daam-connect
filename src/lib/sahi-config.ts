/**
 * Configurable contact / telephony placeholders.
 * Replace the placeholder strings (or provide the matching env vars) when a
 * real helpline desk and telephony provider are connected.
 */
export const HELPLINE_NUMBER = "YOUR_HELPLINE_NUMBER";
export const IVR_NUMBER = "YOUR_HELPLINE_NUMBER";

/** Working hours shown on the helpline screens. */
export const HELPLINE_HOURS = "सकाळी 8 ते संध्याकाळी 8 (सोम–शनि)";

export const IVR_LANGUAGES = [
  { key: "1", label: "मराठी", lang: "mr" as const },
  { key: "2", label: "हिंदी", lang: "hi" as const },
  { key: "3", label: "English", lang: "en" as const },
];

export const IVR_MENU = [
  { key: "1", mr: "स्लॉट बुक करा", hi: "स्लॉट बुक करें", en: "Book procurement slot" },
  { key: "2", mr: "टोकन / रांग पहा", hi: "टोकन / कतार देखें", en: "Check token / queue status" },
  { key: "3", mr: "पेमेंट स्थिती", hi: "भुगतान स्थिति", en: "Check payment status" },
  { key: "4", mr: "केंद्र माहिती", hi: "केंद्र जानकारी", en: "Procurement centre information" },
  { key: "5", mr: "ऑपरेटरशी बोला", hi: "ऑपरेटर से बात करें", en: "Talk to helpline operator" },
];
