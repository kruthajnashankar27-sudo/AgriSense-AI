let latestDiseasePrediction = null;
const irrigationForm = document.getElementById("irrigationForm");

irrigationForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const crop = document.getElementById("crop").value;
    const moisture = Number(document.getElementById("moisture").value);
    const rain = Number(document.getElementById("rain").value);

    const result = document.getElementById("irrigationResult");

    result.style.display = "block";
    result.textContent = "Analyzing farm conditions...";

    try {

        const response = await fetch("/irrigation", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                crop: crop,
                moisture: moisture,
                rain: rain
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        result.style.borderLeftColor = data.color;
        result.style.color = data.color;

        result.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = data.status;
        result.appendChild(heading);

        const details = [
            "Crop: " + data.crop,
            "Soil Moisture: " + data.moisture + "%",
            "Configured Threshold: " + data.threshold + "%",
            data.message
        ];

        details.forEach(function(detail) {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            result.appendChild(paragraph);
        });

    } catch (error) {

        result.style.color = "red";
        result.style.borderLeftColor = "red";
        result.textContent = error.message;

    }

});

// Live Weather Integration

const weatherForm = document.getElementById("weatherForm");

weatherForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = document.getElementById("city").value.trim();

    const result = document.getElementById("weatherResult");

    result.style.display = "block";
    result.style.color = "#123d2b";
    result.style.borderLeftColor = "#16a34a";

    result.textContent = "Fetching weather information...";

    try {

        const response = await fetch(
            "/weather?city=" + encodeURIComponent(city)
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Weather request failed.");
        }

        result.replaceChildren();

        const heading = document.createElement("h3");

        heading.textContent = [
            data.city,
            data.state,
            data.country
        ].filter(Boolean).join(", ");

        result.appendChild(heading);

        const details = [
            "🌡️ Temperature: " + data.temperature + " °C",
            "💧 Humidity: " + data.humidity + "%",
            "🌧️ Rain Probability: " + data.rain_probability + "%",
            "☔ Forecast Rainfall: " + data.rainfall + " mm",
            "💨 Wind Speed: " + data.wind_speed + " km/h",
            "📅 Forecast Date: " + data.forecast_date,
            "Source: " + data.source
        ];

        details.forEach(function(detail) {

            const paragraph = document.createElement("p");

            paragraph.textContent = detail;

            result.appendChild(paragraph);

        });

        // Automatically update irrigation input

        const rainInput = document.getElementById("rain");

        if (
            data.rain_probability !== null &&
            Number.isFinite(data.rain_probability) &&
            data.rain_probability >= 0 &&
            data.rain_probability <= 100
        ) {

            rainInput.value = data.rain_probability;

            const message = document.createElement("p");

            message.textContent =
                "✓ Rain probability updated in Smart Irrigation.";

            message.style.fontWeight = "bold";
            message.style.color = "green";

            result.appendChild(message);

        }

    } catch (error) {

        result.style.color = "red";
        result.style.borderLeftColor = "red";
        result.textContent = error.message;

    }

});

// AI Crop Disease Detection

const leafImage = document.getElementById("leafImage");
const imagePreview = document.getElementById("imagePreview");
const diseaseForm = document.getElementById("diseaseForm");
const diseaseResult = document.getElementById("diseaseResult");

let previewURL = null;

// Display uploaded image

leafImage.addEventListener("change", function() {

    const file = leafImage.files[0];

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    diseaseResult.style.display = "none";
    imagePreview.style.display = "none";

    if (file) {

        previewURL = URL.createObjectURL(file);

        imagePreview.src = previewURL;

        imagePreview.style.display = "block";

    }

});

// Send image to Python backend

diseaseForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const file = leafImage.files[0];

    if (!file) {
        return;
    }

    const formData = new FormData();

    formData.append("image", file);

    diseaseResult.style.display = "block";
    diseaseResult.style.color = "#123d2b";

    diseaseResult.textContent =
        "Analyzing leaf image using AI...";

    const button = diseaseForm.querySelector("button");
    latestDiseasePrediction = null;
    button.disabled = true;
    leafImage.disabled = true;

    try {

        const response = await fetch("/predict", {

            method: "POST",

            body: formData

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Prediction failed."
            );

        }
        latestDiseasePrediction = data;
        let color = "#d97706";

        if (data.status === "Likely Healthy") {

            color = "green";

        } else if (data.status === "Potential Disease") {

            color = "#dc2626";

        }

        diseaseResult.style.borderLeftColor = color;

        diseaseResult.replaceChildren();

        const heading = document.createElement("h3");

        heading.textContent = data.disease;
        heading.style.color = color;

        diseaseResult.appendChild(heading);

        const details = [

            "Status: " + data.status,

            "Model Confidence: " + data.confidence + "%",

            "Recommendation: " + data.advice,

            "AI Model: " + data.model,

            "Dataset: " + data.dataset

        ];

        details.forEach(function(detail) {

            const paragraph = document.createElement("p");

            paragraph.textContent = detail;

            diseaseResult.appendChild(paragraph);

        });

    } catch (error) {

        diseaseResult.style.color = "red";

        diseaseResult.style.borderLeftColor = "red";

        diseaseResult.textContent = error.message;

    } finally {

        button.disabled = false;
        leafImage.disabled = false;

    }

});

// Water-Saving Analytics

document.getElementById("waterForm")
    .addEventListener("submit", function(event) {

    event.preventDefault();

    const traditional = Number(
        document.getElementById("traditionalWater").value
    );

    const smart = Number(
        document.getElementById("smartWater").value
    );

    const cost = Number(
        document.getElementById("waterCost").value
    );

    const result = document.getElementById("waterResult");

    result.style.display = "block";

    if (traditional <= 0 || smart < 0 || cost < 0) {

        result.textContent = "Please enter valid values.";

        return;
    }

    const dailySaved = traditional - smart;

    const percentage = (dailySaved / traditional) * 100;

    const monthlySaved = dailySaved * 30;

    const monthlyCost = (monthlySaved / 1000) * cost;

    const color = dailySaved >= 0 ? "green" : "red";

    result.style.borderLeftColor = color;

    result.innerHTML = `

        <h3 style="color:${color}">
            Water Savings Report
        </h3>

        <p>Traditional Irrigation: ${traditional} L/day</p>

        <p>Smart Irrigation: ${smart} L/day</p>

        <p>Daily Water Saved: ${dailySaved.toFixed(2)} L</p>

        <p>Water Savings: ${percentage.toFixed(2)}%</p>

        <p>Monthly Water Saved: ${monthlySaved.toFixed(2)} L</p>

        <p>Monthly Cost Savings: ₹${monthlyCost.toFixed(2)}</p>

        <small>Estimated results for a 30-day month.</small>

    `;

});

// Dynamic Water Consumption Charts

document.getElementById("waterForm")
    .addEventListener("submit", function(event) {

    event.preventDefault();

    const traditional = Number(
        document.getElementById("traditionalWater").value
    );

    const smart = Number(
        document.getElementById("smartWater").value
    );

    const chart = document.getElementById("waterChart");

    if (traditional <= 0 || smart < 0) {
        chart.style.display = "none";
        return;
    }

    const maximum = Math.max(traditional, smart);

    const savings =
        ((traditional - smart) / traditional) * 100;

    chart.style.display = "block";

    document.getElementById("traditionalBar").style.width =
        (traditional / maximum * 100) + "%";

    document.getElementById("smartBar").style.width =
        (smart / maximum * 100) + "%";

    document.getElementById("traditionalLabel").textContent =
        traditional + " L";

    document.getElementById("smartLabel").textContent =
        smart + " L";

    document.getElementById("savingPercent").textContent =
        Math.abs(savings).toFixed(1) + "%";

    const circle = document.getElementById("savingCircle");

    const percent = document.getElementById("savingPercent");

    const caption = document.getElementById("savingCaption");

    if (savings >= 0) {

        circle.style.background =
            `conic-gradient(
                #16834a ${savings}%,
                #e2e8f0 ${savings}%
            )`;

        percent.style.color = "#16834a";
        caption.textContent = "Water Saved";

    } else {

        circle.style.background = "#dc2626";
        percent.style.color = "#dc2626";
        caption.textContent = "Extra Water Used";

    }

});

// English and Kannada Language Support

const kannadaTranslations = {

    "Language": "ಭಾಷೆ",

    "Dashboard": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",

    "Smart Agriculture Dashboard": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",

    "Monitor, Protect and Grow Your Farm":
        "ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ, ರಕ್ಷಿಸಿ ಮತ್ತು ಬೆಳೆಸಿ",

    "Welcome to AgriSense AI":
        "AgriSense AI ಗೆ ಸ್ವಾಗತ",

    "Smarter Farming, Less Water, Better Harvest.":
        "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ, ಕಡಿಮೆ ನೀರು, ಉತ್ತಮ ಇಳುವರಿ.",

    "Smart Agriculture Prototype":
        "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಮಾದರಿ",

    "Farm Conditions": "ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳು",

    "Simulated sensor data": "ಅನುಕರಿಸಿದ ಸಂವೇದಕ ದತ್ತಾಂಶ",

    "Soil Moisture": "ಮಣ್ಣಿನ ತೇವಾಂಶ",

    "Temperature": "ತಾಪಮಾನ",

    "Humidity": "ಗಾಳಿಯ ತೇವಾಂಶ",

    "Soil pH": "ಮಣ್ಣಿನ pH",

    "Smart Irrigation": "ಸ್ಮಾರ್ಟ್ ನೀರಾವರಿ",

    "Disease Detection": "ಬೆಳೆ ರೋಗ ಪತ್ತೆ",

    "AI Crop Disease Detection": "AI ಆಧಾರಿತ ಬೆಳೆ ರೋಗ ಪತ್ತೆ",

    "Weather Forecast": "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",

    "Live Weather Forecast": "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",

    "Water Analytics": "ನೀರಿನ ಬಳಕೆ ವಿಶ್ಲೇಷಣೆ",

    "Water-Saving Analytics": "ನೀರಿನ ಉಳಿತಾಯ ವಿಶ್ಲೇಷಣೆ",

    "Select Crop": "ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",

    "Tomato": "ಟೊಮೇಟೊ",

    "Maize": "ಮೆಕ್ಕೆಜೋಳ",

    "Rice": "ಭತ್ತ",

    "Millet": "ಸಿರಿಧಾನ್ಯ",

    "Soil Moisture (%)": "ಮಣ್ಣಿನ ತೇವಾಂಶ (%)",

    "Rain Probability (%)": "ಮಳೆಯ ಸಾಧ್ಯತೆ (%)",

    "Analyze Farm Conditions":
        "ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ",

    "Upload Leaf Image": "ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",

    "Analyze Leaf Image": "ಎಲೆಯ ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಿ",

    "Enter City or Village": "ನಗರ ಅಥವಾ ಗ್ರಾಮದ ಹೆಸರು ನಮೂದಿಸಿ",

    "Get Live Weather": "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮಾಹಿತಿ ಪಡೆಯಿರಿ",

    "Traditional Irrigation (Litres/day)":
        "ಸಾಂಪ್ರದಾಯಿಕ ನೀರಾವರಿ (ಲೀಟರ್/ದಿನ)",

    "Smart Irrigation (Litres/day)":
        "ಸ್ಮಾರ್ಟ್ ನೀರಾವರಿ (ಲೀಟರ್/ದಿನ)",

    "Water Cost (₹ per 1000 litres)":
        "ನೀರಿನ ವೆಚ್ಚ (1000 ಲೀಟರ್‌ಗೆ ₹)",

    "Calculate Water Savings":
        "ನೀರಿನ ಉಳಿತಾಯವನ್ನು ಲೆಕ್ಕಹಾಕಿ",

    "Daily Water Consumption": "ದೈನಂದಿನ ನೀರಿನ ಬಳಕೆ",

    "Traditional Irrigation": "ಸಾಂಪ್ರದಾಯಿಕ ನೀರಾವರಿ",

    "Water Saved": "ಉಳಿತಾಯವಾದ ನೀರು"

};

const translationNodes = [];

const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT
);

while (walker.nextNode()) {

    const node = walker.currentNode;

    if (node.parentElement.closest("script, style")) {
        continue;
    }

    const original = node.nodeValue;

    if (original.trim()) {
        translationNodes.push({
            node: node,
            original: original
        });
    }
}

// Preserve crop option values

document.querySelectorAll("option").forEach(option => {
    if (!option.hasAttribute("value")) {
        option.value = option.textContent.trim();
    }
});

function changeLanguage(language) {

    document.documentElement.lang = language;

    translationNodes.forEach(item => {

        let translated = item.original;

        if (language === "kn") {

            const keys = Object.keys(kannadaTranslations)
                .sort((a, b) => b.length - a.length);

            keys.forEach(key => {

                translated = translated.replaceAll(
                    key,
                    kannadaTranslations[key]
                );

            });

        }

        item.node.nodeValue = translated;

    });

}

document.getElementById("languageSelect")
    .addEventListener("change", function() {

        changeLanguage(this.value);

    });

// Additional Kannada Translations

Object.assign(kannadaTranslations, {

    "Smart Farming Tools": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಾಧನಗಳು",

    "Monitor soil conditions":
        "ಮಣ್ಣಿನ ಸ್ಥಿತಿಯನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ",

    "Sample temperature": "ಮಾದರಿ ತಾಪಮಾನ",

    "Atmospheric humidity": "ವಾತಾವರಣದ ತೇವಾಂಶ",

    "Soil health indicator": "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸೂಚಕ",

    "Analyze soil conditions and get watering recommendations.":
        "ಮಣ್ಣಿನ ಸ್ಥಿತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ ನೀರಾವರಿ ಸಲಹೆ ಪಡೆಯಿರಿ.",

    "Irrigation Recommended":
        "ನೀರಾವರಿ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ",

    "Wait for Rain": "ಮಳೆಗಾಗಿ ಕಾಯಿರಿ",

    "No Irrigation Required":
        "ನೀರಾವರಿ ಅಗತ್ಯವಿಲ್ಲ",

    "Configured Threshold":
        "ನಿಗದಿತ ತೇವಾಂಶ ಮಿತಿ",

    "Soil moisture is below the configured threshold.":
        "ಮಣ್ಣಿನ ತೇವಾಂಶವು ನಿಗದಿತ ಮಿತಿಗಿಂತ ಕಡಿಮೆಯಾಗಿದೆ.",

    "Soil moisture meets the configured threshold.":
        "ಮಣ್ಣಿನಲ್ಲಿ ಸಾಕಷ್ಟು ತೇವಾಂಶವಿದೆ.",

    "Rain is likely. Monitor soil conditions.":
        "ಮಳೆಯ ಸಾಧ್ಯತೆಯಿದೆ. ಮಣ್ಣಿನ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿ.",

    "Crop:": "ಬೆಳೆ:",

    "Potential Disease": "ರೋಗದ ಸಾಧ್ಯತೆ",

    "Likely Healthy": "ಆರೋಗ್ಯಕರವಾಗಿರುವ ಸಾಧ್ಯತೆ",

    "Uncertain": "ಖಚಿತವಾಗಿಲ್ಲ",

    "Status:": "ಸ್ಥಿತಿ:",

    "Model Confidence": "AI ಮಾದರಿಯ ವಿಶ್ವಾಸ ಮಟ್ಟ",

    "Recommendation:": "ಶಿಫಾರಸು:",

    "Upload a clearer leaf image and consult an agricultural expert.":
        "ಸ್ಪಷ್ಟವಾದ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",

    "Inspect nearby plants for symptoms and consult an agricultural expert before applying any treatment.":
        "ಹತ್ತಿರದ ಸಸ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಚಿಕಿತ್ಸೆ ನೀಡುವ ಮೊದಲು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",

    "Continue regular monitoring and maintain suitable growing conditions.":
        "ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸೂಕ್ತ ಬೆಳವಣಿಗೆಯ ಪರಿಸ್ಥಿತಿಗಳನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳಿ.",

    "Water Savings Report": "ನೀರಿನ ಉಳಿತಾಯ ವರದಿ",

    "Daily Water Saved": "ದೈನಂದಿನ ನೀರಿನ ಉಳಿತಾಯ",

    "Monthly Water Saved": "ಮಾಸಿಕ ನೀರಿನ ಉಳಿತಾಯ",

    "Monthly Cost Savings": "ಮಾಸಿಕ ವೆಚ್ಚದ ಉಳಿತಾಯ",

    "Water Savings": "ನೀರಿನ ಉಳಿತಾಯ",

    "Extra Water Used": "ಹೆಚ್ಚುವರಿ ನೀರಿನ ಬಳಕೆ",

    "Forecast Rainfall": "ಅಂದಾಜು ಮಳೆ ಪ್ರಮಾಣ",

    "Wind Speed": "ಗಾಳಿಯ ವೇಗ",

    "Forecast Date": "ಮುನ್ಸೂಚನೆಯ ದಿನಾಂಕ",

    "Rain Probability": "ಮಳೆಯ ಸಾಧ್ಯತೆ",

    "Source:": "ಮೂಲ:",

    "Rain probability updated in Smart Irrigation.":
        "ಮಳೆಯ ಸಾಧ್ಯತೆಯನ್ನು ಸ್ಮಾರ್ಟ್ ನೀರಾವರಿಯಲ್ಲಿ ನವೀಕರಿಸಲಾಗಿದೆ."

});


// Translate dynamically generated results

const dynamicOriginals = new WeakMap();

function translateDynamicResults() {

    const language =
        document.getElementById("languageSelect").value;

    const keys = Object.keys(kannadaTranslations)
        .sort((a, b) => b.length - a.length);

    const sections = document.querySelectorAll(".result");

    sections.forEach(section => {

        const walker = document.createTreeWalker(
            section,
            NodeFilter.SHOW_TEXT
        );

        while (walker.nextNode()) {

            const node = walker.currentNode;

            let record = dynamicOriginals.get(node);

            if (!record || node.nodeValue !== record.rendered) {

                record = {
                    original: node.nodeValue,
                    rendered: node.nodeValue
                };

            }

            let translated = record.original;

            if (language === "kn") {

                keys.forEach(key => {

                    translated = translated.replaceAll(
                        key,
                        kannadaTranslations[key]
                    );

                });

            }

            record.rendered = translated;

            dynamicOriginals.set(node, record);

            if (node.nodeValue !== translated) {
                node.nodeValue = translated;
            }

        }

    });

}


const resultObserver = new MutationObserver(
    translateDynamicResults
);

document.querySelectorAll(".result").forEach(section => {

    resultObserver.observe(section, {
        childList: true,
        subtree: true,
        characterData: true
    });

});

document.getElementById("languageSelect")
    .addEventListener("change", translateDynamicResults);

Object.assign(kannadaTranslations, {

    "Technology for Sustainable Farming":
        "ಸುಸ್ಥಿರ ಕೃಷಿಗಾಗಿ ತಂತ್ರಜ್ಞಾನ",

    "Helping farmers make informed decisions through AI, weather intelligence and smart irrigation.":
        "AI, ಹವಾಮಾನ ಮಾಹಿತಿ ಮತ್ತು ಸ್ಮಾರ್ಟ್ ನೀರಾವರಿಯ ಮೂಲಕ ರೈತರಿಗೆ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಲು ಸಹಾಯ.",

    "Illustrative Water Savings":
        "ನೀರಿನ ಉಳಿತಾಯದ ಉದಾಹರಣೆ",

    "Plant Health Categories":
        "ಸಸ್ಯ ಆರೋಗ್ಯ ವರ್ಗಗಳು",

    "Supported Languages":
        "ಬೆಂಬಲಿತ ಭಾಷೆಗಳು",

    "Weather Integration":
        "ಹವಾಮಾನ ಮಾಹಿತಿ ಸಂಯೋಜನೆ",

    "AI-powered | Farmer-focused | Sustainable":
        "AI ಆಧಾರಿತ | ರೈತ ಕೇಂದ್ರಿತ | ಸುಸ್ಥಿರ"

});

// ==========================================
// KrishiVoice - Text and Voice Assistant
// ==========================================

const krishiQuestion =
    document.getElementById("farmerQuestion");

const krishiLanguage =
    document.getElementById("voiceLanguage");

const krishiResult =
    document.getElementById("krishiResponse");

const krishiStatus =
    document.getElementById("voiceStatus");

const krishiSpeakButton =
    document.getElementById("speakResponse");

let krishiAnswer = "";

// Language selection

krishiLanguage.addEventListener("change", function () {

    krishiQuestion.placeholder =
        this.value === "kn-IN"
        ? "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ..."
        : "Type your farming question here...";

    krishiQuestion.value = "";
    krishiResult.textContent = "";
    krishiStatus.textContent = "";
    krishiAnswer = "";
    krishiSpeakButton.style.display = "none";

});

// Voice recognition

const KrishiSpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

document.getElementById("startVoice")
.addEventListener("click", function () {

    const kn = krishiLanguage.value === "kn-IN";

    if (!KrishiSpeechRecognition) {

        krishiStatus.textContent = kn
            ? "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ."
            : "Voice recognition is unavailable. Please type your question.";

        return;
    }

    const recognition =
        new KrishiSpeechRecognition();

    recognition.lang = krishiLanguage.value;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function () {

        krishiStatus.textContent = kn
            ? "ಕೇಳುತ್ತಿದ್ದೇನೆ... ಮಾತನಾಡಿ."
            : "Listening... Please speak.";

    };

    recognition.onresult = function (event) {

        krishiQuestion.value =
            event.results[0][0].transcript;

        krishiStatus.textContent = kn
            ? "ಪ್ರಶ್ನೆ ಸ್ವೀಕರಿಸಲಾಗಿದೆ."
            : "Question received. Press Ask KrishiVoice.";

    };

    recognition.onerror = function (event) {

        krishiStatus.textContent = kn
            ? "ಧ್ವನಿ ದೋಷ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
            : "Voice error: " + event.error +
              ". Please try again.";

    };

    recognition.onend = function () {

        if (krishiStatus.textContent.startsWith("Listening")
            || krishiStatus.textContent.startsWith("ಕೇಳುತ್ತಿದ್ದೇನೆ")) {

            krishiStatus.textContent = kn
                ? "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : "Microphone stopped. Try again.";

        }

    };

    try {
        recognition.start();
    } catch (error) {
        krishiStatus.textContent =
            "Unable to start microphone.";
    }

});

// Basic farming question recognition

async function getKrishiAnswer(question, language) {

    const q = question.toLowerCase();
    const kn = language === "kn-IN";

    // Intelligent crop disease response

    if (
        q.includes("disease") ||
        q.includes("leaf") ||
        q.includes("ರೋಗ") ||
        q.includes("ಎಲೆ")
    ) {
        if (!latestDiseasePrediction) {
            return kn
                ? "ದಯವಿಟ್ಟು ಮೊದಲು ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ರೋಗ ಪತ್ತೆ ಪರೀಕ್ಷೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ."
                : "Please upload a leaf image and complete the disease detection test first.";
        }

        const data = latestDiseasePrediction;

        if (data.status === "Likely Healthy") {
            return kn
                ? `ನಿಮ್ಮ ಎಲೆಯು ಆರೋಗ್ಯಕರವಾಗಿರುವ ಸಾಧ್ಯತೆ ಇದೆ. ಮಾದರಿಯ ವಿಶ್ವಾಸ ${data.confidence} ಶೇಕಡಾ. ಬೆಳೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.`
                : `Your uploaded leaf appears healthy. The model confidence is ${data.confidence} percent. Continue monitoring your crop.`;
        }

        if (data.status === "Potential Disease") {
            return kn
                ? `ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯ ಮಾದರಿಯ ಪ್ರಕಾರ ${data.disease} ರೋಗದ ಸಾಧ್ಯತೆ ಇದೆ. ಮಾದರಿಯ ವಿಶ್ವಾಸ ${data.confidence} ಶೇಕಡಾ. ದಯವಿಟ್ಟು ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.`
                : `The AI model identified a possible condition: ${data.disease}, with a confidence of ${data.confidence} percent. Please consult an agricultural expert to confirm the prediction.`;
        }

        return kn
            ? "ರೋಗವನ್ನು ವಿಶ್ವಾಸಾರ್ಹವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಮತ್ತೆ ಅಪ್ಲೋಡ್ ಮಾಡಿ."
            : "The AI model could not confidently identify the disease. Please upload a clearer leaf image and try again.";
    }


    // Intelligent live weather response

    if (
        q.includes("weather") ||
        q.includes("rain") ||
        q.includes("temperature") ||
        q.includes("ಹವಾಮಾನ") ||
        q.includes("ಮಳೆ") ||
        q.includes("ತಾಪಮಾನ")
    ) {
        
const cities = {
    "mysuru": "Mysuru",
    "mysore": "Mysuru",
    "bengaluru": "Bengaluru",
    "bangalore": "Bengaluru",
    "mandya": "Mandya",
    "hassan": "Hassan",
    "hubli": "Hubballi",
    "hubballi": "Hubballi",
    "belagavi": "Belagavi",
    "mangaluru": "Mangaluru",

    "ಮೈಸೂರು": "Mysuru",
    "ಮೈಸೂರ": "Mysuru",
    "ಬೆಂಗಳೂರು": "Bengaluru",
    "ಬೆಂಗಳೂರ": "Bengaluru",
    "ಮಂಡ್ಯ": "Mandya",
    "ಹಾಸನ": "Hassan",
    "ಹುಬ್ಬಳ್ಳಿ": "Hubballi",
    "ಹುಬ್ಬಳ್ಳ": "Hubballi",
    "ಬೆಳಗಾವಿ": "Belagavi",
    "ಬೆಳಗಾವ": "Belagavi",
    "ಮಂಗಳೂರು": "Mangaluru",
    "ಮಂಗಳೂರ": "Mangaluru"
};


        let city = "";

        for (const name in cities) {
            if (q.includes(name)) {
                city = cities[name];
                break;
            }
        }

        if (!city) {
            const match = question.match(
                /\bin\s+([a-zA-Z\s]+)[?.!]?$/i
            );

            if (match) {
                city = match[1].trim();
            }
        }

        if (!city) {
            return kn
                ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ನಗರದ ಹೆಸರನ್ನು ತಿಳಿಸಿ. ಉದಾಹರಣೆಗೆ, ಮೈಸೂರಿನ ಹವಾಮಾನ ಹೇಗಿದೆ?"
                : "Please include your city name. For example, what is the weather in Mysuru?";
        }

        try {
            const response = await fetch(
                "/weather?city=" + encodeURIComponent(city)
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            return kn
                ? `${data.city} ನಗರದ ಇಂದಿನ ತಾಪಮಾನ ${data.temperature} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್. ಗಾಳಿಯ ತೇವಾಂಶ ${data.humidity} ಶೇಕಡಾ. ಮಳೆಯ ಗರಿಷ್ಠ ಸಾಧ್ಯತೆ ${data.rain_probability} ಶೇಕಡಾ. ನಿರೀಕ್ಷಿತ ಮಳೆ ${data.rainfall} ಮಿಲಿಮೀಟರ್. ಗಾಳಿಯ ವೇಗ ಗಂಟೆಗೆ ${data.wind_speed} ಕಿಲೋಮೀಟರ್.`
                : `Today's weather in ${data.city}: Temperature is ${data.temperature} degrees Celsius. Humidity is ${data.humidity} percent. Maximum rain probability today is ${data.rain_probability} percent. Expected rainfall is ${data.rainfall} millimetres. Wind speed is ${data.wind_speed} kilometres per hour.`;

        } catch (error) {
            return kn
                ? "ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : "Unable to retrieve weather information. Please check the city name and try again.";
        }
    }

    // Intelligent irrigation response

    if (
        !q.includes("save") &&
        !q.includes("saving") &&
        !q.includes("ಉಳಿತಾಯ") &&
        (
            q.includes("irrigation") ||
            q.includes("water") ||
            q.includes("moisture") ||
            q.includes("ನೀರು") ||
            q.includes("ನೀರಾವರಿ") ||
            q.includes("ತೇವಾಂಶ")
        )
    ) {
        const crop = document.getElementById("crop").value;

        const moisture = document.getElementById("moisture").value;

        const rain = document.getElementById("rain").value;

        try {
            const response = await fetch("/irrigation", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    crop: crop,
                    moisture: moisture,
                    rain: rain
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error("Invalid farm conditions");
            }

            const kannadaCrops = {
                Tomato: "ಟೊಮೇಟೊ",
                Maize: "ಮೆಕ್ಕೆಜೋಳ",
                Rice: "ಭತ್ತ",
                Millet: "ಸಿರಿಧಾನ್ಯ"
            };

            const kannadaStatus = {
                "No Irrigation Required":
                    "ಈಗ ನೀರಾವರಿ ಅಗತ್ಯವಿಲ್ಲ.",

                "Wait for Rain":
                    "ಮಳೆಗಾಗಿ ಕಾಯಿರಿ. ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಗಮನಿಸಿ.",

                "Irrigation Recommended":
                    "ನೀರಾವರಿ ಮಾಡಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ."
            };

            return kn
                ? `ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಬೆಳೆ ${kannadaCrops[crop]}. ಮಣ್ಣಿನ ತೇವಾಂಶ ${moisture} ಶೇಕಡಾ. ಮಳೆಯ ಸಾಧ್ಯತೆ ${rain} ಶೇಕಡಾ. ${kannadaStatus[data.status]}`
                : `Your selected crop is ${crop}. Soil moisture is ${moisture} percent and rain probability is ${rain} percent. Based on the configured irrigation rules, ${data.status}. ${data.message}`;

        } catch (error) {
            return kn
                ? "ದಯವಿಟ್ಟು ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ."
                : "Unable to analyze irrigation. Please check your farm conditions.";
        }
    }


    // Intelligent water-saving response

    if (
        q.includes("save") ||
        q.includes("saving") ||
        q.includes("cost") ||
        q.includes("ಉಳಿತಾಯ")
    ) {
        const traditional = Number(
            document.getElementById("traditionalWater").value
        );

        const smart = Number(
            document.getElementById("smartWater").value
        );

        const cost = Number(
            document.getElementById("waterCost").value
        );

        if (traditional <= 0 || smart < 0 || cost < 0) {
            return kn
                ? "ದಯವಿಟ್ಟು ಸರಿಯಾದ ನೀರಿನ ಬಳಕೆಯ ಮೌಲ್ಯಗಳನ್ನು ನಮೂದಿಸಿ."
                : "Please enter valid water usage values.";
        }

        if (smart >= traditional) {
            return kn
                ? "ನೀವು ನಮೂದಿಸಿದ ಮೌಲ್ಯಗಳ ಪ್ರಕಾರ ನೀರಿನ ಉಳಿತಾಯ ಇಲ್ಲ."
                : "Based on your entered values, there is no water saving.";
        }

        const dailySaving = traditional - smart;

        const percentage =
            (dailySaving / traditional) * 100;

        const monthlySaving = dailySaving * 30;

        const monthlyCost =
            (monthlySaving / 1000) * cost;

        return kn
            ? `ನೀವು ಪ್ರತಿದಿನ ${dailySaving.toFixed(0)} ಲೀಟರ್ ನೀರನ್ನು ಉಳಿಸಬಹುದು. ಇದು ${percentage.toFixed(1)} ಶೇಕಡಾ ಉಳಿತಾಯವಾಗಿದೆ. ತಿಂಗಳಿಗೆ ಅಂದಾಜು ${monthlySaving.toFixed(0)} ಲೀಟರ್ ನೀರು ಮತ್ತು ${monthlyCost.toFixed(0)} ರೂಪಾಯಿ ಉಳಿಸಬಹುದು.`
            : `Based on your entered values, you can save ${dailySaving.toFixed(0)} litres of water per day. This represents a ${percentage.toFixed(1)} percent reduction. Your estimated monthly savings are ${monthlySaving.toFixed(0)} litres of water and ${monthlyCost.toFixed(0)} rupees.`;
    }

    if (
        q.includes("weather") ||
        q.includes("rain") ||
        q.includes("ಮಳೆ") ||
        q.includes("ಹವಾಮಾನ")
    ) {

        return kn
            ? "ನಿಮ್ಮ ನಗರದ ಹೆಸರನ್ನು ಹವಾಮಾನ ವಿಭಾಗದಲ್ಲಿ ನಮೂದಿಸಿ. ಇಂದಿನ ಹವಾಮಾನ ಮತ್ತು ಮಳೆಯ ಸಾಧ್ಯತೆಯನ್ನು ಪರಿಶೀಲಿಸಬಹುದು."
            : "Enter your city in the Weather Forecast section to check today's weather and rain probability.";

    }

    if (
        q.includes("disease") ||
        q.includes("leaf") ||
        q.includes("ರೋಗ") ||
        q.includes("ಎಲೆ")
    ) {

        return kn
            ? "ಬೆಳೆ ರೋಗ ಪತ್ತೆ ವಿಭಾಗದಲ್ಲಿ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್ಲೋಡ್ ಮಾಡಿ."
            : "Upload a clear leaf image in the Disease Detection section. Our AI model can help identify possible crop diseases.";

    }

    if (
        q.includes("save") ||
        q.includes("saving") ||
        q.includes("cost") ||
        q.includes("ಉಳಿತಾಯ")
    ) {

        return kn
            ? "ನೀರಿನ ಉಳಿತಾಯ ವಿಭಾಗದಲ್ಲಿ ನೀರಿನ ಬಳಕೆಯನ್ನು ನಮೂದಿಸಿ. ಅಂದಾಜು ಉಳಿತಾಯವನ್ನು ಲೆಕ್ಕ ಹಾಕಬಹುದು."
            : "Enter traditional and smart irrigation water usage in Water-Saving Analytics to calculate estimated water and cost savings.";

    }

    if (
        q.includes("water") ||
        q.includes("irrigation") ||
        q.includes("moisture") ||
        q.includes("ನೀರು") ||
        q.includes("ನೀರಾವರಿ") ||
        q.includes("ತೇವಾಂಶ")
    ) {

        return kn
            ? "ಸ್ಮಾರ್ಟ್ ನೀರಾವರಿ ವಿಭಾಗದಲ್ಲಿ ಬೆಳೆಯ ಪ್ರಕಾರ, ಮಣ್ಣಿನ ತೇವಾಂಶ ಮತ್ತು ಮಳೆಯ ಸಾಧ್ಯತೆಯನ್ನು ನಮೂದಿಸಿ."
            : "Enter your crop type, soil moisture and rain probability in Smart Irrigation to receive an irrigation recommendation.";

    }

    if (
        q.includes("hello") ||
        q.includes("hi") ||
        q.includes("ನಮಸ್ಕಾರ")
    ) {

        return kn
            ? "ನಮಸ್ಕಾರ! ನಾನು ಕೃಷಿ ಸಹಾಯಕ. ನೀರಾವರಿ, ಹವಾಮಾನ, ಬೆಳೆ ರೋಗ ಮತ್ತು ನೀರಿನ ಉಳಿತಾಯದ ಬಗ್ಗೆ ಕೇಳಿ."
            : "Hello! I am KrishiVoice. Ask me about irrigation, weather, crop diseases or water savings.";

    }

    return kn
        ? "ದಯವಿಟ್ಟು ನೀರಾವರಿ, ಹವಾಮಾನ, ಬೆಳೆ ರೋಗ ಅಥವಾ ನೀರಿನ ಉಳಿತಾಯದ ಬಗ್ಗೆ ಕೇಳಿ."
        : "Please ask me about irrigation, weather, crop diseases or water savings.";

}

// Manual text question processing

document.getElementById("askKrishi")
.addEventListener("click", async function () {

    const question = krishiQuestion.value.trim();
    const language = krishiLanguage.value;

    if (!question) {

        krishiStatus.textContent =
            language === "kn-IN"
            ? "ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ."
            : "Please type or speak your question.";

        return;
    }

    krishiStatus.textContent = "";

    krishiAnswer =
    await getKrishiAnswer(question, language);

    krishiResult.textContent = krishiAnswer;

    krishiResult.style.display = "block";
    krishiResult.style.padding = "15px";
    krishiResult.style.background = "#e8f5e9";
    krishiResult.style.borderRadius = "10px";
    krishiResult.style.color = "#123d2b";

    krishiSpeakButton.style.display = "block";
    playKrishiResponse();

});

// Text-to-speech response


let krishiAudio = null;
let krishiAudioUrl = null;

async function playKrishiResponse() {
    if (!krishiAnswer) return;

    const language = krishiLanguage.value === "kn-IN"
        ? "kn" : "en";

    if (krishiAudio) {
        krishiAudio.pause();
    }

    if (krishiAudioUrl) {
        URL.revokeObjectURL(krishiAudioUrl);
    }

    krishiStatus.textContent = "Generating audio...";

    try {
        const response = await fetch("/speak", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: krishiAnswer,
                language: language
            })
        });

        if (!response.ok) {
            throw new Error("Audio generation failed");
        }

        const audioBlob = await response.blob();
        krishiAudioUrl = URL.createObjectURL(audioBlob);

        krishiAudio = new Audio(krishiAudioUrl);

        await krishiAudio.play();

        krishiStatus.textContent = "";

    } catch (error) {
        console.error(error);

        krishiStatus.textContent =
            "Unable to play audio. Try Listen to Response.";
    }
}

krishiSpeakButton.addEventListener("click", playKrishiResponse);
