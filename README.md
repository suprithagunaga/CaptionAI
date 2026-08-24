# CaptionAI — AI Image Captioning Using Deep Learning

CaptionAI is a full-stack AI-powered web application that automatically generates natural-language captions for uploaded images using the **BLIP (Bootstrapping Language-Image Pre-training) Large vision-language model**.

The application supports both **automatic image captioning** and **prompt-guided caption generation**, along with caption history management using SQLite.

---

## ✨ Features

* Upload images from your computer
* Drag-and-drop image upload
* Preview images before caption generation
* Automatic AI image captioning
* Optional prompt-guided caption generation
* BLIP Large vision-language model
* Beam search for improved caption generation
* Image validation
* Loading state during AI processing
* Caption generation time tracking
* Caption history stored in SQLite
* View previous generated captions
* Retrieve individual caption records
* Delete individual caption records
* Clear caption history
* Responsive web interface

---

## 🧠 AI Model

CaptionAI uses the **BLIP Large** vision-language model from Hugging Face Transformers.

BLIP combines:

* Computer vision for understanding image content
* Transformer-based language modeling for generating text

The model processes an input image and generates a natural-language description of the visual content.

---

## 🏗️ How It Works

```text
User Uploads Image
        ↓
Image Validation
        ↓
Flask Backend
        ↓
BLIP Image Processor
        ↓
BLIP Large Vision-Language Model
        ↓
Beam Search Caption Generation
        ↓
Generated Caption
        ↓
Save Caption to SQLite
        ↓
Display Result to User
```

For prompt-guided captioning:

```text
Image + Optional Text Prompt
            ↓
      BLIP Processor
            ↓
      BLIP Large Model
            ↓
    Caption Generation
            ↓
       Final Caption
```

---

## 🛠️ Technology Stack

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Python
* Flask
* SQLite

### AI / Deep Learning

* PyTorch
* Hugging Face Transformers
* BLIP Large
* Pillow

### Development Tools

* Visual Studio Code
* Git
* GitHub

---

## 📂 Project Structure

```text
Image-Captioning-Project/
│
├── app.py
├── main.py
├── blip_captioner.py
├── database.py
├── test_caption.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── images/
│   ├── dance.jpg
│   ├── dog.jpg
│   ├── duck.jpg
│   ├── girl.jpeg
│   └── horse.jpg
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

> The SQLite database is created locally when the application runs and is intentionally excluded from the Git repository.

---

## 💾 Caption History

CaptionAI uses **SQLite** to maintain a history of generated captions.

Each history record can contain:

* Filename
* Generated caption
* User prompt
* Captioning mode
* Generation time
* Image URL
* Creation timestamp

The application also provides operations to:

* Retrieve caption history
* Retrieve a caption by ID
* Delete a caption
* Clear caption history

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd Image-Captioning-Project
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

### 3. Activate the virtual environment

#### Windows PowerShell

```powershell
.\venv\Scripts\Activate.ps1
```

#### Windows Command Prompt

```cmd
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the application

```bash
python app.py
```

Open the application in your browser:

```text
http://127.0.0.1:5000
```

---

## 💬 Prompt-Guided Captioning

CaptionAI can generate captions with or without an optional text prompt.

### Without a prompt

The model analyzes the image and automatically generates a caption.

### With a prompt

The user can provide additional instructions to guide caption generation.

Example:

```text
Describe the animals and their interaction in this image.
```

This allows the application to demonstrate both standard image captioning and conditional image-to-text generation.

---

## 📸 Example

### Input

An image containing a horse and a young foal near a wooden fence.

### Generated Caption

> A horse is interacting with a young foal over a wooden fence.

The exact caption may vary depending on the image and model generation process.

---

## 🔬 Deep Learning Pipeline

The application follows a simple image-to-text pipeline:

```text
Input Image
    ↓
Image Preprocessing
    ↓
BLIP Processor
    ↓
Visual Feature Understanding
    ↓
Transformer-Based Text Generation
    ↓
Beam Search
    ↓
Natural Language Caption
```

---

## ⚠️ Limitations

AI-generated captions may not always perfectly describe an image.

Performance can be affected by:

* Image quality
* Low-resolution images
* Complex scenes
* Unusual objects
* Multiple objects interacting
* Ambiguous visual information
* Limitations of the pretrained model

The generated caption should therefore be considered an AI interpretation rather than guaranteed ground truth.

---

## 🚀 Future Enhancements

* Multi-language caption generation
* Voice output for generated captions
* Download captions as text files
* User authentication
* Advanced image quality analysis
* Cloud deployment
* Mobile application
* Additional vision-language models
* Improved caption evaluation metrics

---

## 🎯 Learning Outcomes

This project demonstrates practical experience with:

* Deep Learning model integration
* Computer Vision
* Vision-Language Models
* Natural Language Generation
* Hugging Face Transformers
* PyTorch
* Flask REST-based backend development
* SQLite database integration
* Frontend development
* Git and GitHub
* AI model inference in a web application

---

## 👩‍💻 Author

**Supritha Gunaga**

Computer Science Engineering Student

---

## ⭐ Project

If you find this project useful or interesting, consider giving the repository a star on GitHub.
