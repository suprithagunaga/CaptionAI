from flask import Flask, request, jsonify, render_template, url_for
from blip_captioner import ImageCaptioner
from database import (
    initialize_database,
    save_caption,
    get_history,
    get_caption_by_id,
    delete_caption,
    clear_history
)

import os
import uuid
import time
from werkzeug.utils import secure_filename


app = Flask(__name__)


# ==========================================
# FOLDERS
# ==========================================

UPLOAD_FOLDER = "uploads"
HISTORY_FOLDER = os.path.join("static", "history_images")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(HISTORY_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["HISTORY_FOLDER"] = HISTORY_FOLDER


# ==========================================
# INITIALIZE DATABASE
# ==========================================

initialize_database()


# ==========================================
# LOAD BLIP MODEL
# ==========================================

captioner = ImageCaptioner()


# ==========================================
# HOME PAGE
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


# ==========================================
# GENERATE CAPTION
# ==========================================

@app.route("/caption", methods=["POST"])
def caption_image():

    if "image" not in request.files:
        return jsonify({
            "error": "No image uploaded"
        }), 400


    image = request.files["image"]


    if image.filename == "":
        return jsonify({
            "error": "No image selected"
        }), 400


    # User options
    prompt = request.form.get("prompt", "").strip()
    mode = request.form.get("mode", "quick").strip()


    # Original filename
    original_filename = secure_filename(image.filename)

    if not original_filename:
        original_filename = "image.jpg"


    # File extension
    file_extension = os.path.splitext(
        original_filename
    )[1].lower()

    if not file_extension:
        file_extension = ".jpg"


    # Create unique filename
    unique_filename = (
        f"{uuid.uuid4().hex}{file_extension}"
    )


    # Temporary path used by BLIP
    temp_image_path = os.path.join(
        app.config["UPLOAD_FOLDER"],
        unique_filename
    )


    # Permanent history image path
    history_image_path = os.path.join(
        app.config["HISTORY_FOLDER"],
        unique_filename
    )


    try:

        # Save uploaded image temporarily
        image.save(temp_image_path)


        # Create permanent copy for history
        with open(temp_image_path, "rb") as source:
            with open(history_image_path, "wb") as destination:
                destination.write(source.read())


        # Start timer
        start_time = time.time()


        # Generate caption using BLIP
        caption = captioner.generate_caption(
            temp_image_path,
            prompt if prompt else None,
            mode
        )


        # Generation time
        generation_time = round(
            time.time() - start_time,
            2
        )


        # URL for history thumbnail
        image_url = url_for(
            "static",
            filename=f"history_images/{unique_filename}"
        )


        # Save caption + image URL to database
        save_caption(
            original_filename,
            caption,
            prompt,
            mode,
            generation_time,
            image_url
        )


        # Caption statistics
        word_count = len(caption.split())
        character_count = len(caption)


        return jsonify({
            "caption": caption,
            "filename": original_filename,
            "mode": mode,
            "generation_time": generation_time,
            "word_count": word_count,
            "character_count": character_count,
            "image_url": image_url
        })


    except Exception as e:

        # If caption generation fails,
        # remove the history image copy
        if os.path.exists(history_image_path):
            os.remove(history_image_path)

        return jsonify({
            "error": str(e)
        }), 500


    finally:

        # Remove only the temporary upload
        if os.path.exists(temp_image_path):
            os.remove(temp_image_path)



# ==========================================
# GET HISTORY
# ==========================================

@app.route("/history", methods=["GET"])
def history():

    history_data = get_history()

    return jsonify(history_data)



# ==========================================
# DELETE ONE HISTORY ITEM
# ==========================================

@app.route("/history/<int:caption_id>", methods=["DELETE"])
def remove_history(caption_id):

    # Get the history record first
    history_item = get_caption_by_id(caption_id)

    if not history_item:
        return jsonify({
            "error": "History item not found"
        }), 404

    # Get saved image URL
    image_url = history_item.get("image_url")

    # Delete database record
    delete_caption(caption_id)

    # Delete saved image
    if image_url:
        image_filename = image_url.split("/")[-1]

        image_path = os.path.join(
            app.config["HISTORY_FOLDER"],
            image_filename
        )

        if os.path.exists(image_path):
            os.remove(image_path)

    return jsonify({
        "message": "History item deleted successfully"
    })


# ==========================================
# CLEAR ALL HISTORY
# ==========================================

@app.route("/history", methods=["DELETE"])
def remove_all_history():

    # Get all history items first
    history_data = get_history()

    # Delete all database records
    clear_history()

    # Delete all saved images
    for item in history_data:

        image_url = item.get("image_url")

        if image_url:

            image_filename = image_url.split("/")[-1]

            image_path = os.path.join(
                app.config["HISTORY_FOLDER"],
                image_filename
            )

            if os.path.exists(image_path):
                os.remove(image_path)

    return jsonify({
        "message": "All history and images cleared successfully"
    })



if __name__ == "__main__":
    app.run(debug=True)