/* =========================================
   DOM Elements
========================================= */

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const fromLanguage = document.getElementById("fromLanguage");
const toLanguage = document.getElementById("toLanguage");

const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");

const copyBtn = document.getElementById("copyBtn");



const downloadTxtBtn =
    document.getElementById("downloadTxtBtn");

const downloadPdfBtn =
    document.getElementById("downloadPdfBtn");

const speakBtn = document.getElementById("speakBtn");
const inputSpeakBtn = document.getElementById("inputSpeakBtn");


const voiceInputBtn =
    document.getElementById("voiceInputBtn");

const voiceInputIcon =
    document.getElementById("voiceInputIcon");


const clearInputBtn = document.getElementById("clearInputBtn");



const themeToggleBtn =
    document.getElementById("themeToggleBtn");

const themeIcon =
    document.getElementById("themeIcon");



const historyContainer =
    document.getElementById("historyContainer");

const clearHistoryBtn =
    document.getElementById("clearHistoryBtn");



    const toast =
    document.getElementById("toast");

const toastMessage =
    document.getElementById("toastMessage");

const characterCount = document.getElementById("characterCount");
const translationStatus = document.getElementById("translationStatus");
const copyStatus = document.getElementById("copyStatus");

const messageBox = document.getElementById("messageBox");
const messageText = document.getElementById("messageText");

const translateButtonText = document.getElementById(
    "translateButtonText"
);

const loadingSpinner = document.getElementById("loadingSpinner");

/* =========================================
   Character Counter
========================================= */

inputText.addEventListener("input", () => {
    const currentLength = inputText.value.length;

    characterCount.textContent = `${currentLength} / 500`;

    hideMessage();
});

/* =========================================
   Translate Text
========================================= */

translateBtn.addEventListener("click", async () => {
    const text = inputText.value.trim();
    const sourceLanguage = fromLanguage.value;
    const targetLanguage = toLanguage.value;

    if (text === "") {
        showMessage("Please enter some text to translate.");
        inputText.focus();
        return;
    }

    if (sourceLanguage === targetLanguage) {
        outputText.value = text;
        translationStatus.textContent =
            "Source and target languages are the same.";

        showMessage(
            "Please select two different languages for translation."
        );

        return;
    }

    setLoading(true);
    hideMessage();

    outputText.value = "";
    copyStatus.textContent = "";
    translationStatus.textContent = "Translating...";

    try {
        const apiURL =
            "https://api.mymemory.translated.net/get" +
            `?q=${encodeURIComponent(text)}` +
            `&langpair=${sourceLanguage}|${targetLanguage}`;

        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("Translation service is unavailable.");
        }

        const data = await response.json();

        if (
            !data.responseData ||
            !data.responseData.translatedText
        ) {
            throw new Error(
                "Translation could not be completed."
            );
        }

        const translatedText =
            decodeHtmlEntities(
                data.responseData.translatedText
            );

        outputText.value = translatedText;

        translationStatus.textContent =
            "Translation completed successfully.";
            
            showToast("TXT downloaded successfully");

        saveTranslationToLocalStorage({
            originalText: text,
            translatedText: translatedText,
            sourceLanguage: sourceLanguage,
            targetLanguage: targetLanguage,
            date: new Date().toLocaleString()
        });
    } catch (error) {
        console.error("Translation Error:", error);

        outputText.value = "";

        translationStatus.textContent =
            "Translation failed.";

        showMessage(
            "Unable to translate right now. Check your internet connection and try again."
        );
    } finally {
        setLoading(false);
    }
});

/* =========================================
   Swap Languages
========================================= */

swapBtn.addEventListener("click", () => {
    const currentSourceLanguage = fromLanguage.value;
    const currentTargetLanguage = toLanguage.value;

    fromLanguage.value = currentTargetLanguage;
    toLanguage.value = currentSourceLanguage;

    const currentInputText = inputText.value;
    const currentOutputText = outputText.value;

    inputText.value = currentOutputText;
    outputText.value = currentInputText;

    characterCount.textContent =
        `${inputText.value.length} / 500`;

    copyStatus.textContent = "";

    translationStatus.textContent =
        "Languages swapped successfully.";

    hideMessage();
});

/* =========================================
   Clear Input
========================================= */

clearInputBtn.addEventListener("click", () => {
    inputText.value = "";
    outputText.value = "";

    characterCount.textContent = "0 / 500";
    copyStatus.textContent = "";

    translationStatus.textContent =
        "Ready to translate";

    hideMessage();

    window.speechSynthesis.cancel();

    inputText.focus();
});

/* =========================================
   Copy Translated Text
========================================= */

copyBtn.addEventListener("click", async () => {
    const translatedText = outputText.value.trim();

    if (translatedText === "") {
        showMessage(
            "There is no translated text to copy."
        );
        return;
    }

    try {
        await navigator.clipboard.writeText(
            translatedText
        );

        copyStatus.textContent = "Copied!";



        showToast("Translation copied successfully");

        setTimeout(() => {
            copyStatus.textContent = "";
        }, 2000);
    } catch (error) {
        fallbackCopyText(translatedText);
    }
});

/* =========================================
   Input Text-to-Speech
========================================= */

inputSpeakBtn.addEventListener("click", () => {
    const text = inputText.value.trim();

    if (text === "") {
        showMessage(
            "Please enter text before using text-to-speech."
        );
        return;
    }

    speakText(
        text,
        fromLanguage.value
    );
});

/* =========================================
   Output Text-to-Speech
========================================= */

speakBtn.addEventListener("click", () => {
    const translatedText = outputText.value.trim();

    if (translatedText === "") {
        showMessage(
            "Please translate some text before using text-to-speech."
        );
        return;
    }

    speakText(
        translatedText,
        toLanguage.value
    );
});

/* =========================================
   Keyboard Shortcut
========================================= */

inputText.addEventListener("keydown", event => {
    if (
        event.ctrlKey &&
        event.key === "Enter"
    ) {
        translateBtn.click();
    }
});

/* =========================================
   Speak Function
========================================= */

function speakText(text, languageCode) {
    if (!("speechSynthesis" in window)) {
        showMessage(
            "Text-to-speech is not supported in this browser."
        );
        return;
    }

    const cleanText = text.trim();

    if (cleanText === "") {
        showMessage("There is no text to speak.");
        return;
    }

    window.speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(cleanText);

    const requiredLanguage =
        getSpeechLanguage(languageCode);

    speech.lang = requiredLanguage;
    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;

    const voices =
        window.speechSynthesis.getVoices();

    const exactVoice = voices.find(voice =>
        voice.lang
            .toLowerCase()
            .startsWith(
                requiredLanguage
                    .toLowerCase()
                    .split("-")[0]
            )
    );

    if (exactVoice) {
        speech.voice = exactVoice;
    }

    speech.onstart = () => {
        translationStatus.textContent =
            "Speaking translated text...";
    };

    speech.onend = () => {
        translationStatus.textContent = "Ready";
    };

    speech.onerror = event => {
        console.error(
            "Speech synthesis error:",
            event
        );

        showMessage(
            "Hindi voice is not available on this browser or computer."
        );

        translationStatus.textContent =
            "Text-to-speech failed.";
    };

    setTimeout(() => {
        window.speechSynthesis.speak(speech);
    }, 100);
}

/* =========================================
   Speech Language Mapping
========================================= */

function getSpeechLanguage(languageCode) {
    const speechLanguages = {
        af: "af-ZA",
        ar: "ar-SA",
        bn: "bn-IN",
        bg: "bg-BG",
        ca: "ca-ES",
        "zh-CN": "zh-CN",
        "zh-TW": "zh-TW",
        hr: "hr-HR",
        cs: "cs-CZ",
        da: "da-DK",
        nl: "nl-NL",
        en: "en-US",
        et: "et-EE",
        fi: "fi-FI",
        fr: "fr-FR",
        de: "de-DE",
        el: "el-GR",
        gu: "gu-IN",
        he: "he-IL",
        hi: "hi-IN",
        hu: "hu-HU",
        id: "id-ID",
        it: "it-IT",
        ja: "ja-JP",
        kn: "kn-IN",
        ko: "ko-KR",
        ml: "ml-IN",
        mr: "mr-IN",
        ne: "ne-NP",
        no: "nb-NO",
        fa: "fa-IR",
        pl: "pl-PL",
        pt: "pt-PT",
        pa: "pa-IN",
        ro: "ro-RO",
        ru: "ru-RU",
        sr: "sr-RS",
        sk: "sk-SK",
        es: "es-ES",
        sv: "sv-SE",
        ta: "ta-IN",
        te: "te-IN",
        th: "th-TH",
        tr: "tr-TR",
        uk: "uk-UA",
        ur: "ur-PK",
        vi: "vi-VN"
    };

    return speechLanguages[languageCode] || "en-US";
}

/* =========================================
   Loading State
========================================= */

function setLoading(isLoading) {
    if (isLoading) {
        translateBtn.disabled = true;

        translateButtonText.textContent =
            "Translating...";

        loadingSpinner.classList.remove("hidden");
    } else {
        translateBtn.disabled = false;

        translateButtonText.textContent =
            "Translate Text";

        loadingSpinner.classList.add("hidden");
    }
}

/* =========================================
   Message Functions
========================================= */

function showMessage(message) {
    messageText.textContent = message;

    messageBox.classList.remove("hidden");
}

function hideMessage() {
    messageBox.classList.add("hidden");

    messageText.textContent = "";
}

/* =========================================
   HTML Entity Decoder
========================================= */

function decodeHtmlEntities(text) {
    const textarea =
        document.createElement("textarea");

    textarea.innerHTML = text;

    return textarea.value;
}

/* =========================================
   Fallback Copy Method
========================================= */

function fallbackCopyText(text) {
    const temporaryTextArea =
        document.createElement("textarea");

    temporaryTextArea.value = text;

    document.body.appendChild(
        temporaryTextArea
    );

    temporaryTextArea.select();

    try {
        document.execCommand("copy");

        copyStatus.textContent = "Copied!";

        setTimeout(() => {
            copyStatus.textContent = "";
        }, 2000);
    } catch (error) {
        showMessage(
            "Unable to copy the translated text."
        );
    }

    document.body.removeChild(
        temporaryTextArea
    );
}

/* =========================================
   Save Translation History
========================================= */

function saveTranslationToLocalStorage(
    translation
) {
    try {
        const previousHistory =
            JSON.parse(
                localStorage.getItem(
                    "translationHistory"
                )
            ) || [];

        previousHistory.unshift(translation);

        const limitedHistory =
            previousHistory.slice(0, 10);

        localStorage.setItem(
            "translationHistory",
            JSON.stringify(limitedHistory)
        );



        displayTranslationHistory();
    } catch (error) {
        console.warn(
            "Translation history could not be saved.",
            error
        );
    }
}

/* =========================================
   Initial State
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {
        characterCount.textContent = "0 / 500";

        translationStatus.textContent =
            "Ready to translate";

        inputText.focus();
    }
);


/* =========================================
   Dark / Light Theme
========================================= */

function applySavedTheme() {
    const savedTheme =
        localStorage.getItem("linguaFlowTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");

        themeIcon.classList.remove("fa-moon");
        themeIcon.classList.add("fa-sun");

        themeToggleBtn.title =
            "Switch to light mode";
    } else {
        document.body.classList.remove("dark-theme");

        themeIcon.classList.remove("fa-sun");
        themeIcon.classList.add("fa-moon");

        themeToggleBtn.title =
            "Switch to dark mode";
    }
}

themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    const darkModeEnabled =
        document.body.classList.contains("dark-theme");

    if (darkModeEnabled) {
        localStorage.setItem(
            "linguaFlowTheme",
            "dark"
        );


        showToast("Dark mode enabled");

        themeIcon.classList.remove("fa-moon");
        themeIcon.classList.add("fa-sun");

        themeToggleBtn.title =
            "Switch to light mode";
    } else {
        localStorage.setItem(
            "linguaFlowTheme",
            "light"
        );
        
        
        showToast("Light mode enabled");

        themeIcon.classList.remove("fa-sun");
        themeIcon.classList.add("fa-moon");

        themeToggleBtn.title =
            "Switch to dark mode";
    }
});

applySavedTheme();



/* =========================================
   Translation History Display
========================================= */

function getTranslationHistory() {
    try {
        return (
            JSON.parse(
                localStorage.getItem("translationHistory")
            ) || []
        );
    } catch (error) {
        return [];
    }
}

function displayTranslationHistory() {
    const history = getTranslationHistory();

    historyContainer.innerHTML = "";

    if (history.length === 0) {
        historyContainer.innerHTML = `
            <p class="empty-history">
                No translations yet.
            </p>
        `;
        return;
    }

    history.forEach((item, index) => {
        const historyCard =
            document.createElement("div");

        historyCard.className = "history-card";

        const sourceName =
            languages[item.sourceLanguage] ||
            item.sourceLanguage;

        const targetName =
            languages[item.targetLanguage] ||
            item.targetLanguage;

        historyCard.innerHTML = `
            <h3>
                ${sourceName} → ${targetName}
            </h3>

            <p>
                <strong>Original:</strong>
                ${escapeHTML(item.originalText)}
            </p>

            <p>
                <strong>Translation:</strong>
                ${escapeHTML(item.translatedText)}
            </p>

            <small>
                ${item.date || ""}
            </small>

            <button
                type="button"
                class="use-history-btn"
                data-index="${index}"
            >
                <i class="fa-solid fa-rotate-left"></i>
                Use Again
            </button>
        `;

        historyContainer.appendChild(historyCard);
    });

    addHistoryButtonEvents();
}

/* =========================================
   Use Previous Translation
========================================= */

function addHistoryButtonEvents() {
    const historyButtons =
        document.querySelectorAll(
            ".use-history-btn"
        );

    historyButtons.forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(
                button.dataset.index
            );

            const history =
                getTranslationHistory();

            const selectedItem =
                history[index];

            if (!selectedItem) {
                return;
            }

            inputText.value =
                selectedItem.originalText;

            outputText.value =
                selectedItem.translatedText;

            fromLanguage.value =
                selectedItem.sourceLanguage;

            toLanguage.value =
                selectedItem.targetLanguage;

            characterCount.textContent =
                `${inputText.value.length} / 500`;

            translationStatus.textContent =
                "Previous translation loaded.";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    });
}

/* =========================================
   Clear Translation History
========================================= */

clearHistoryBtn.addEventListener("click", () => {
    const history = getTranslationHistory();

    if (history.length === 0) {
        showMessage(
            "Translation history is already empty."
        );
        return;
    }

    const shouldClear = confirm(
        "Are you sure you want to clear all translation history?"
    );

    if (!shouldClear) {
        return;
    }

    localStorage.removeItem(
        "translationHistory"
    );

    displayTranslationHistory();

    translationStatus.textContent =
        "Translation history cleared.";

        showToast("Translation history cleared");
});

/* =========================================
   Safe HTML Function
========================================= */

function escapeHTML(value) {
    const div =
        document.createElement("div");

    div.textContent = value ?? "";

    return div.innerHTML;
}

/* =========================================
   Load History Initially
========================================= */

displayTranslationHistory();



/* =========================================
   Voice Input - Speech to Text
========================================= */

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        isListening = true;

        voiceInputBtn.classList.add("listening");

        voiceInputIcon.classList.remove(
            "fa-microphone"
        );

        voiceInputIcon.classList.add(
            "fa-stop"
        );

        translationStatus.textContent =
            "Listening... Speak now.";
    };

    recognition.onresult = event => {
        const spokenText =
            event.results[0][0].transcript;

        inputText.value = spokenText;

        characterCount.textContent =
            `${inputText.value.length} / 500`;

        translationStatus.textContent =
            "Voice input added successfully.";

        hideMessage();
    };

    recognition.onerror = event => {
        console.error(
            "Speech Recognition Error:",
            event.error
        );

        if (event.error === "not-allowed") {
            showMessage(
                "Microphone permission was denied. Please allow microphone access."
            );
        } else if (event.error === "no-speech") {
            showMessage(
                "No speech was detected. Please try again."
            );
        } else {
            showMessage(
                "Voice input could not be completed."
            );
        }
    };

    recognition.onend = () => {
        isListening = false;

        voiceInputBtn.classList.remove(
            "listening"
        );

        voiceInputIcon.classList.remove(
            "fa-stop"
        );

        voiceInputIcon.classList.add(
            "fa-microphone"
        );

        if (
            translationStatus.textContent ===
            "Listening... Speak now."
        ) {
            translationStatus.textContent =
                "Ready to translate";
        }
    };
}

voiceInputBtn.addEventListener("click", () => {
    if (!recognition) {
        showMessage(
            "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge."
        );
        return;
    }

    if (isListening) {
        recognition.stop();
        return;
    }

    recognition.lang =
        getSpeechLanguage(
            fromLanguage.value
        );

    try {
        recognition.start();
    } catch (error) {
        console.error(
            "Voice Input Start Error:",
            error
        );
    }
});



/* =========================================
   Translation Download Helpers
========================================= */

function getTranslationData() {
    const original = inputText.value.trim();
    const translated = outputText.value.trim();

    if (original === "" || translated === "") {
        showMessage(
            "Please complete a translation before downloading."
        );

        return null;
    }

    return {
        original,
        translated,
        sourceName:
            languages[fromLanguage.value] ||
            fromLanguage.value,
        targetName:
            languages[toLanguage.value] ||
            toLanguage.value,
        generatedOn:
            new Date().toLocaleString()
    };
}

function createSafeFileName(extension) {
    const date = new Date();

    const formattedDate =
        `${date.getFullYear()}-` +
        `${String(date.getMonth() + 1).padStart(2, "0")}-` +
        `${String(date.getDate()).padStart(2, "0")}`;

    return `LinguaFlow-Translation-${formattedDate}.${extension}`;
}

/* =========================================
   Download Translation as TXT
========================================= */

downloadTxtBtn.addEventListener("click", () => {
    const data = getTranslationData();

    if (!data) {
        return;
    }

    const fileContent = `
LINGUAFLOW TRANSLATION REPORT
========================================

Source Language : ${data.sourceName}
Target Language : ${data.targetName}

----------------------------------------
ORIGINAL TEXT
----------------------------------------

${data.original}

----------------------------------------
TRANSLATED TEXT
----------------------------------------

${data.translated}

----------------------------------------
Generated On: ${data.generatedOn}
Generated By: LinguaFlow Translation Tool
`.trim();

    const blob = new Blob(
        [fileContent],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const fileURL =
        URL.createObjectURL(blob);

    const downloadLink =
        document.createElement("a");

    downloadLink.href = fileURL;
    downloadLink.download =
        createSafeFileName("txt");

    document.body.appendChild(downloadLink);

    downloadLink.click();

    document.body.removeChild(downloadLink);

    URL.revokeObjectURL(fileURL);

    translationStatus.textContent =
        "TXT file downloaded successfully.";

    hideMessage();
});

/* =========================================
   Download Translation as PDF
========================================= */

downloadPdfBtn.addEventListener("click", () => {
    const data = getTranslationData();

    if (!data) {
        return;
    }

    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {
        showMessage(
            "PDF library could not be loaded. Check your internet connection and refresh the page."
        );

        return;
    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    const leftMargin = 20;
    const rightMargin = 20;
    const contentWidth =
        pageWidth - leftMargin - rightMargin;

    let yPosition = 22;

    function addNewPageIfRequired(requiredHeight = 15) {
        if (
            yPosition + requiredHeight >
            pageHeight - 20
        ) {
            pdf.addPage();
            yPosition = 22;
        }
    }

    function addWrappedText(
        text,
        fontSize = 11,
        lineGap = 6
    ) {
        pdf.setFontSize(fontSize);

        const lines =
            pdf.splitTextToSize(
                String(text),
                contentWidth
            );

        lines.forEach(line => {
            addNewPageIfRequired(lineGap);

            pdf.text(
                line,
                leftMargin,
                yPosition
            );

            yPosition += lineGap;
        });
    }

    /* Header */

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);

    pdf.text(
        "LinguaFlow",
        leftMargin,
        yPosition
    );

    yPosition += 8;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);

    pdf.text(
        "Language Translation Report",
        leftMargin,
        yPosition
    );

    yPosition += 8;

    pdf.line(
        leftMargin,
        yPosition,
        pageWidth - rightMargin,
        yPosition
    );

    yPosition += 12;

    /* Language Information */

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);

    pdf.text(
        "Source Language:",
        leftMargin,
        yPosition
    );

    pdf.setFont("helvetica", "normal");

    pdf.text(
        data.sourceName,
        leftMargin + 38,
        yPosition
    );

    yPosition += 7;

    pdf.setFont("helvetica", "bold");

    pdf.text(
        "Target Language:",
        leftMargin,
        yPosition
    );

    pdf.setFont("helvetica", "normal");

    pdf.text(
        data.targetName,
        leftMargin + 38,
        yPosition
    );

    yPosition += 14;

    /* Original Text */

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);

    pdf.text(
        "Original Text",
        leftMargin,
        yPosition
    );

    yPosition += 8;

    pdf.setFont("helvetica", "normal");

    addWrappedText(data.original);

    yPosition += 8;

    /* Translated Text */

    addNewPageIfRequired(25);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(14);

    pdf.text(
        "Translated Text",
        leftMargin,
        yPosition
    );

    yPosition += 8;

    pdf.setFont("helvetica", "normal");

    addWrappedText(data.translated);

    yPosition += 12;

    /* Footer Information */

    addNewPageIfRequired(20);

    pdf.line(
        leftMargin,
        yPosition,
        pageWidth - rightMargin,
        yPosition
    );

    yPosition += 8;

    pdf.setFontSize(9);

    pdf.text(
        `Generated On: ${data.generatedOn}`,
        leftMargin,
        yPosition
    );

    yPosition += 6;

    pdf.text(
        "Generated using LinguaFlow Translation Tool",
        leftMargin,
        yPosition
    );

    pdf.save(
        createSafeFileName("pdf")
    );

    translationStatus.textContent =
        "PDF downloaded successfully.";

        showToast("PDF downloaded successfully");

    hideMessage();
});



/* =========================================
   Toast Notification
========================================= */

function showToast(message){

    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(()=>{

        toast.classList.remove("show");

    },2500);

}



window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
};