const imageInput = document.getElementById("imageInput");
const uploadArea = document.getElementById("uploadArea");
const workspace = document.getElementById("workspace");
const uploadSection = document.getElementById("uploadSection");

const previewImage = document.getElementById("previewImage");
const selectedFileName = document.getElementById("selectedFileName");

const removeButton = document.getElementById("removeButton");
const newImageButton = document.getElementById("newImageButton");

const captionButton = document.getElementById("captionButton");
const regenerateButton = document.getElementById("regenerateButton");

const captionText = document.getElementById("captionText");

const captionEmpty = document.getElementById("captionEmpty");
const loading = document.getElementById("loading");
const result = document.getElementById("result");

const captionStatus = document.getElementById("captionStatus");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");

const resultModeBadge = document.getElementById("resultModeBadge");

const copyButton = document.getElementById("copyButton");
const downloadButton = document.getElementById("downloadButton");

const promptSection = document.getElementById("promptSection");
const promptInput = document.getElementById("promptInput");

const modeButtons = document.querySelectorAll(".mode-button");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistoryButton");


let selectedFile = null;
let selectedMode = "quick";


/* =====================================================
   MODE INFORMATION
===================================================== */

const modeInfo = {
    quick: {
        label: "⚡ QUICK CAPTION",
        status: "Short and direct AI description"
    },

    detailed: {
        label: "🔍 DETAILED CAPTION",
        status: "Creating a detailed image description"
    },

    creative: {
        label: "🎨 CREATIVE CAPTION",
        status: "Creating a natural and expressive caption"
    },

    custom: {
        label: "✍ CUSTOM CAPTION",
        status: "Following your AI instruction"
    }
};


/* =====================================================
   IMAGE UPLOAD
===================================================== */

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (file) {
        loadImage(file);
    }

});


function loadImage(file) {

    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image file.");

        return;
    }


    if (file.size > 10 * 1024 * 1024) {

        alert("Image size must be less than 10MB.");

        return;
    }


    selectedFile = file;

    selectedFileName.textContent = file.name;


    const imageURL = URL.createObjectURL(file);

    previewImage.src = imageURL;


    uploadSection.style.display = "none";

    workspace.classList.add("show");


    resetCaption();


    setTimeout(() => {

        workspace.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }, 100);

}


/* =====================================================
   DRAG AND DROP
===================================================== */

uploadArea.addEventListener("dragover", function (event) {

    event.preventDefault();

    uploadArea.classList.add("dragover");

});


uploadArea.addEventListener("dragleave", function () {

    uploadArea.classList.remove("dragover");

});


uploadArea.addEventListener("drop", function (event) {

    event.preventDefault();

    uploadArea.classList.remove("dragover");


    const file = event.dataTransfer.files[0];

    if (file) {
        loadImage(file);
    }

});


/* =====================================================
   RESET / REMOVE IMAGE
===================================================== */

function resetImage() {

    selectedFile = null;

    imageInput.value = "";

    previewImage.src = "";

    promptInput.value = "";


    workspace.classList.remove("show");

    uploadSection.style.display = "block";


    resetCaption();

}


removeButton.addEventListener("click", function () {

    resetImage();

});


newImageButton.addEventListener("click", function () {

    resetImage();


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


/* =====================================================
   CAPTION MODES
===================================================== */

modeButtons.forEach(button => {

    button.addEventListener("click", function () {

        modeButtons.forEach(btn => {

            btn.classList.remove("active");

        });


        this.classList.add("active");


        selectedMode = this.dataset.mode;


        if (selectedMode === "custom") {

            promptSection.classList.add("show");

        } else {

            promptSection.classList.remove("show");

        }


        resetCaption();

    });

});


/* =====================================================
   RESET CAPTION
===================================================== */

function resetCaption() {

    captionText.textContent = "";


    captionEmpty.style.display = "flex";

    loading.classList.remove("show");

    result.classList.remove("show");


    captionStatus.textContent =
        "Ready to analyze your image";


    statusDot.classList.remove(
        "analyzing",
        "complete"
    );


    if (statusText) {

        statusText.textContent = "READY";

    }


    if (resultModeBadge) {

        resultModeBadge.textContent =
            "✦ AI CAPTION";

    }

}


/* =====================================================
   SHOW LOADING
===================================================== */

function showLoading() {

    captionEmpty.style.display = "none";

    result.classList.remove("show");

    loading.classList.add("show");


    captionStatus.textContent =
        "AI is analyzing your image...";


    statusDot.classList.remove("complete");

    statusDot.classList.add("analyzing");


    if (statusText) {

        statusText.textContent = "ANALYZING";

    }


    captionButton.disabled = true;

    captionButton.innerHTML =
        "<span>✦</span> Analyzing Image...";

}


/* =====================================================
   GENERATE CAPTION
===================================================== */

async function generateCaption() {

    if (!selectedFile) {

        alert("Please select an image first.");

        return;
    }


    if (
        selectedMode === "custom" &&
        promptInput.value.trim() === ""
    ) {

        alert("Please enter an instruction for Custom mode.");

        return;
    }


    showLoading();


    try {

        const formData = new FormData();


        formData.append(
            "image",
            selectedFile
        );


        formData.append(
            "mode",
            selectedMode
        );


        formData.append(
            "prompt",
            selectedMode === "custom"
                ? promptInput.value.trim()
                : ""
        );


        const response = await fetch("/caption", {

            method: "POST",

            body: formData

        });


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Failed to generate caption."
            );

        }


        if (!data.caption) {

            throw new Error(
                "No caption was returned by the AI."
            );

        }


        /* Hide loading */

        loading.classList.remove("show");


        /* Show caption */

        captionText.textContent =
            data.caption;


        result.classList.add("show");


        /* Update mode badge */

        if (
            resultModeBadge &&
            modeInfo[selectedMode]
        ) {

            resultModeBadge.textContent =
                modeInfo[selectedMode].label;

        }


        /* Update status */

        captionStatus.textContent =
            "Caption generated successfully";


        statusDot.classList.remove("analyzing");

        statusDot.classList.add("complete");


        if (statusText) {

            statusText.textContent = "COMPLETE";

        }


        /* Reload history */

        loadHistory();


    } catch (error) {

        console.error(error);


        loading.classList.remove("show");


        captionEmpty.style.display = "flex";


        captionStatus.textContent =
            "Something went wrong";


        statusDot.classList.remove(
            "analyzing",
            "complete"
        );


        if (statusText) {

            statusText.textContent = "ERROR";

        }


        alert(error.message);


    } finally {

        captionButton.disabled = false;

        captionButton.innerHTML = `
            <span class="button-sparkle">✦</span>
            Generate Caption
            <span class="button-arrow">→</span>
        `;

    }

}


captionButton.addEventListener(
    "click",
    generateCaption
);


/* =====================================================
   GENERATE AGAIN
===================================================== */

if (regenerateButton) {

    regenerateButton.addEventListener(
        "click",
        async function () {

            if (!selectedFile) {

                alert(
                    "Please select an image first."
                );

                return;
            }


            await generateCaption();

        }
    );

}


/* =====================================================
   COPY CAPTION
===================================================== */

copyButton.addEventListener(
    "click",
    async function () {

        const caption =
            captionText.textContent;


        if (!caption) {
            return;
        }


        try {

            await navigator.clipboard.writeText(
                caption
            );


            const originalText =
                copyButton.innerHTML;


            copyButton.innerHTML =
                "✓ Copied!";


            setTimeout(() => {

                copyButton.innerHTML =
                    originalText;

            }, 2000);


        } catch (error) {

            console.error(error);

            alert(
                "Could not copy the caption."
            );

        }

    }
);


/* =====================================================
   DOWNLOAD CAPTION
===================================================== */

downloadButton.addEventListener(
    "click",
    function () {

        const caption =
            captionText.textContent;


        if (!caption) {
            return;
        }


        const fileName =
            selectedFile
                ? selectedFile.name
                    .replace(/\.[^/.]+$/, "")
                : "image";


        const mode =
            selectedMode
                ? selectedMode.toUpperCase()
                : "AI";


        const content =

`CAPTIONAI PRO
==============================

Image: ${selectedFile ? selectedFile.name : "Image"}

Caption Mode: ${mode}

AI Generated Caption:
"${caption}"

Powered by Salesforce BLIP Large
`;


        const blob = new Blob(
            [content],
            {
                type: "text/plain"
            }
        );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href = url;

        link.download =
            `${fileName}-caption.txt`;


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);


        URL.revokeObjectURL(url);

    }
);


/* =====================================================
   LOAD HISTORY
===================================================== */

async function loadHistory() {

    try {

        const response =
            await fetch("/history");


        if (!response.ok) {

            throw new Error(
                "Could not load history."
            );

        }


        const history =
            await response.json();


        if (!history || history.length === 0) {

            historyList.innerHTML = `

                <div class="empty-history">

                    <div class="history-empty-icon">
                        ◷
                    </div>

                    <h3>No captions yet</h3>

                    <p>
                        Your generated image descriptions
                        will appear here.
                    </p>

                </div>

            `;

            return;
        }


        historyList.innerHTML = "";


        history.forEach(item => {

            const historyItem =
                document.createElement("div");


            historyItem.className =
                "history-item";


            const imageSource =
                item.image_url || "";


            const caption =
                item.caption ||
                "Caption unavailable";


            const date =
                item.created_at || "";


            const fileName =
                item.filename || "image";


            const mode =
                item.mode
                    ? item.mode.toUpperCase()
                    : "AI";


            const generationTime =

                item.generation_time !== null &&
                item.generation_time !== undefined

                    ? `${item.generation_time}s`

                    : "";


            historyItem.innerHTML = `

                <div class="history-thumbnail">

                    ${
                        imageSource

                            ? `
                                <img
                                    src="${escapeHTML(imageSource)}"
                                    alt="${escapeHTML(fileName)}"
                                >
                            `

                            : `
                                <div class="no-thumbnail">
                                    🖼️
                                </div>
                            `
                    }

                </div>


                <div class="history-content">

                    <div class="history-mode">

                        ${escapeHTML(mode)}

                        ${
                            generationTime
                                ? `• ⚡ ${generationTime}`
                                : ""
                        }

                    </div>


                    <h3>
                        "${escapeHTML(caption)}"
                    </h3>


                    <div class="history-meta">

                        <span>
                            📄 ${escapeHTML(fileName)}
                        </span>

                        <span>
                            ◷ ${escapeHTML(date)}
                        </span>

                    </div>

                </div>


                <button
                    class="delete-history"
                    data-id="${item.id}"
                    title="Delete caption"
                >
                    🗑
                </button>

            `;


            historyList.appendChild(
                historyItem
            );

        });


        addDeleteEvents();


    } catch (error) {

        console.error(
            "History error:",
            error
        );

    }

}


/* =====================================================
   DELETE HISTORY
===================================================== */

function addDeleteEvents() {

    document
        .querySelectorAll(".delete-history")
        .forEach(button => {

            button.addEventListener(
                "click",
                async function () {

                    const id =
                        this.dataset.id;


                    const confirmDelete =
                        confirm(
                            "Delete this caption and its saved image?"
                        );


                    if (!confirmDelete) {
                        return;
                    }


                    try {

                        const response =
                            await fetch(
                                `/history/${id}`,
                                {
                                    method: "DELETE"
                                }
                            );


                        if (!response.ok) {

                            throw new Error(
                                "Could not delete history item."
                            );

                        }


                        loadHistory();


                    } catch (error) {

                        console.error(error);

                        alert(
                            "Could not delete the caption."
                        );

                    }

                }
            );

        });

}


/* =====================================================
   CLEAR ALL HISTORY
===================================================== */

clearHistoryButton.addEventListener(
    "click",
    async function () {

        const confirmClear =
            confirm(
                "Are you sure you want to permanently clear all caption history and saved images?"
            );


        if (!confirmClear) {
            return;
        }


        try {

            const response =
                await fetch(
                    "/history",
                    {
                        method: "DELETE"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    "Could not clear history."
                );

            }


            loadHistory();


        } catch (error) {

            console.error(error);

            alert(
                "Something went wrong while clearing history."
            );

        }

    }
);


/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(text) {

    if (
        text === null ||
        text === undefined
    ) {

        return "";

    }


    return String(text)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =====================================================
   LOAD HISTORY ON START
===================================================== */

loadHistory();