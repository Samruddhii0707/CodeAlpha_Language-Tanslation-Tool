const languages = {
    af: "Afrikaans",
    ar: "Arabic",
    bn: "Bengali",
    bg: "Bulgarian",
    ca: "Catalan",
    "zh-CN": "Chinese (Simplified)",
    "zh-TW": "Chinese (Traditional)",
    hr: "Croatian",
    cs: "Czech",
    da: "Danish",
    nl: "Dutch",
    en: "English",
    et: "Estonian",
    fi: "Finnish",
    fr: "French",
    de: "German",
    el: "Greek",
    gu: "Gujarati",
    he: "Hebrew",
    hi: "Hindi",
    hu: "Hungarian",
    id: "Indonesian",
    it: "Italian",
    ja: "Japanese",
    kn: "Kannada",
    ko: "Korean",
    ml: "Malayalam",
    mr: "Marathi",
    ne: "Nepali",
    no: "Norwegian",
    fa: "Persian",
    pl: "Polish",
    pt: "Portuguese",
    pa: "Punjabi",
    ro: "Romanian",
    ru: "Russian",
    sr: "Serbian",
    sk: "Slovak",
    es: "Spanish",
    sv: "Swedish",
    ta: "Tamil",
    te: "Telugu",
    th: "Thai",
    tr: "Turkish",
    uk: "Ukrainian",
    ur: "Urdu",
    vi: "Vietnamese"
};

const sourceLanguageSelect =
    document.getElementById("fromLanguage");

const targetLanguageSelect =
    document.getElementById("toLanguage");

/* आधीचे options remove करा */
sourceLanguageSelect.innerHTML = "";
targetLanguageSelect.innerHTML = "";

Object.entries(languages).forEach(([code, name]) => {
    const sourceOption = document.createElement("option");
    sourceOption.value = code;
    sourceOption.textContent = name;

    if (code === "en") {
        sourceOption.selected = true;
    }

    sourceLanguageSelect.appendChild(sourceOption);

    const targetOption = document.createElement("option");
    targetOption.value = code;
    targetOption.textContent = name;

    if (code === "mr") {
        targetOption.selected = true;
    }

    targetLanguageSelect.appendChild(targetOption);
});