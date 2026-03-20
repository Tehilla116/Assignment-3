const apiUrl = "https://api.mymemory.translated.net/get";
const maxCharacters = 500;
const defaultText = "Hello, how are you";
const debounceDelay = 550;

const languageNames = {
	auto: "Detect Language",
	en: "English",
	fr: "French",
	es: "Spanish",
	de: "German",
	it: "Italian"
};

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const charCount = document.getElementById("charCount");
const translateBtn = document.getElementById("translateBtn");
const swapBtn = document.getElementById("swapBtn");
const listenInputBtn = document.getElementById("listenInput");
const listenOutputBtn = document.getElementById("listenOutput");
const copyInputBtn = document.getElementById("copyInput");
const copyOutputBtn = document.getElementById("copyOutput");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const helperText = document.getElementById("helperText");
const statusPill = document.getElementById("statusPill");

let debounceTimer = null;
let isTranslating = false;
let lastRequestedText = "";

function setStatus(label, tone = "muted") {
	statusPill.textContent = label;
	statusPill.className = tone === "muted" ? "card-badge muted" : "card-badge";
}

function setLoadingState(loadingState) {
	isTranslating = loadingState;
	translateBtn.disabled = loadingState;
	loading.classList.toggle("hidden", !loadingState);

	if (loadingState) {
		setStatus("Working", "active");
	}
}

function setError(message = "") {
	error.textContent = message;
	error.classList.toggle("hidden", !message);
}

function updateCharCount() {
	charCount.textContent = inputText.value.length;
}

function normaliseSourceLanguage() {
	return sourceLang.value === "auto" ? "auto" : sourceLang.value;
}

function getLanguagePair() {
	return `${normaliseSourceLanguage()}|${targetLang.value}`;
}

function getSpeechLanguage(role) {
	if (role === "output") {
		return targetLang.value;
	}

	return sourceLang.value === "auto" ? "en" : sourceLang.value;
}

async function copyText(text, button) {
	if (!text.trim()) {
		setError("There is no text to copy.");
		return;
	}

	try {
		await navigator.clipboard.writeText(text);
		const originalLabel = button.textContent;
		button.textContent = "Copied";
		window.setTimeout(() => {
			button.textContent = originalLabel;
		}, 1200);
		setError("");
	} catch (copyError) {
		setError("Copy failed. Your browser may not allow clipboard access here.");
	}
}

function speakText(text, role) {
	if (!("speechSynthesis" in window)) {
		setError("Text-to-speech is not supported in this browser.");
		return;
	}

	if (!text.trim()) {
		setError("There is no text to read aloud.");
		return;
	}

	window.speechSynthesis.cancel();
	const utterance = new SpeechSynthesisUtterance(text);
	utterance.lang = getSpeechLanguage(role);
	utterance.rate = 0.95;
	window.speechSynthesis.speak(utterance);
	setError("");
}

async function requestTranslation(text) {
	const response = await fetch(apiUrl, {
		method: "POST",
		headers: {
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			q: text,
			langpair: getLanguagePair()
		})
	});

	if (!response.ok) {
		throw new Error(`Translation failed with status ${response.status}.`);
	}

	const data = await response.json();
	const translatedText = data.responseData && data.responseData.translatedText;
	const apiMessage = data.responseDetails || data.responseStatus;

	if (!translatedText) {
		throw new Error(apiMessage || "No translated text was returned.");
	}

	return translatedText;
}

async function translate({ manual = false } = {}) {
	const text = inputText.value.trim();

	updateCharCount();
	setError("");

	if (!text) {
		outputText.value = "";
		helperText.textContent = "Enter some text to begin translating.";
		setStatus("Waiting", "muted");
		return;
	}

	if (text.length > maxCharacters) {
		setError(`Text must be ${maxCharacters} characters or fewer.`);
		return;
	}

	if (!manual && text === lastRequestedText && outputText.value.trim()) {
		return;
	}

	setLoadingState(true);
	helperText.textContent = manual
		? "Sending your translation request now."
		: "Auto-translate is running after your latest changes.";

	try {
		const translatedText = await requestTranslation(text);
		outputText.value = translatedText;
		lastRequestedText = text;
		setStatus("Updated", "active");
		helperText.textContent = `${languageNames[sourceLang.value]} to ${languageNames[targetLang.value]} translation is ready.`;
	} catch (requestError) {
		outputText.value = "";
		setStatus("Error", "active");
		setError(requestError.message || "Translation failed. Please try again.");
	} finally {
		setLoadingState(false);
	}
}

function scheduleTranslation() {
	window.clearTimeout(debounceTimer);

	debounceTimer = window.setTimeout(() => {
		translate();
	}, debounceDelay);
}

function swapLanguages() {
	const previousSource = sourceLang.value;
	const previousTarget = targetLang.value;

	sourceLang.value = previousTarget;
	targetLang.value = previousSource === "auto" ? "en" : previousSource;

	if (inputText.value.trim() || outputText.value.trim()) {
		const currentInput = inputText.value;
		inputText.value = outputText.value || currentInput;
		outputText.value = currentInput;
	}

	updateCharCount();
	scheduleTranslation();
}

inputText.addEventListener("input", () => {
	updateCharCount();
	setStatus("Typing", "muted");
	scheduleTranslation();
});

sourceLang.addEventListener("change", scheduleTranslation);
targetLang.addEventListener("change", scheduleTranslation);
translateBtn.addEventListener("click", () => translate({ manual: true }));
swapBtn.addEventListener("click", swapLanguages);
listenInputBtn.addEventListener("click", () => speakText(inputText.value, "input"));
listenOutputBtn.addEventListener("click", () => speakText(outputText.value, "output"));
copyInputBtn.addEventListener("click", () => copyText(inputText.value, copyInputBtn));
copyOutputBtn.addEventListener("click", () => copyText(outputText.value, copyOutputBtn));

updateCharCount();
translate({ manual: true });
