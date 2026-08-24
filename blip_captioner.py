from transformers import BlipProcessor, BlipForConditionalGeneration
from PIL import Image
import torch


class ImageCaptioner:

    def __init__(self):

        print("Loading BLIP Large model...")

        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.processor = BlipProcessor.from_pretrained(
            "Salesforce/blip-image-captioning-large"
        )

        self.model = BlipForConditionalGeneration.from_pretrained(
            "Salesforce/blip-image-captioning-large"
        )

        self.model.to(self.device)
        self.model.eval()

        print(f"Model loaded successfully on: {self.device}")


    def generate_caption(
        self,
        image_path,
        prompt=None,
        mode="quick"
    ):

        image = Image.open(image_path).convert("RGB")


        # ==================================================
        # QUICK
        # ==================================================

        if mode == "quick":

            inputs = self.processor(
                images=image,
                return_tensors="pt"
            )

            settings = {
                "max_new_tokens": 25,
                "num_beams": 5,
                "repetition_penalty": 1.15,
                "no_repeat_ngram_size": 3,
                "early_stopping": True
            }


        # ==================================================
        # DETAILED
        # ==================================================

        elif mode == "detailed":

            prompt_text = (
                "Describe the main subject, "
                "their action, and the surrounding scene"
            )

            inputs = self.processor(
                images=image,
                text=prompt_text,
                return_tensors="pt"
            )

            settings = {
                "max_new_tokens": 60,
                "min_new_tokens": 12,
                "num_beams": 5,
                "repetition_penalty": 1.15,
                "no_repeat_ngram_size": 3,
                "length_penalty": 1.05,
                "early_stopping": True
            }


        # ==================================================
        # CREATIVE
        # ==================================================

        elif mode == "creative":

            prompt_text = (
                "Describe this scene naturally and vividly"
            )

            inputs = self.processor(
                images=image,
                text=prompt_text,
                return_tensors="pt"
            )

            settings = {
                "max_new_tokens": 45,
                "min_new_tokens": 8,
                "num_beams": 5,
                "repetition_penalty": 1.2,
                "no_repeat_ngram_size": 3,
                "length_penalty": 1.1,
                "early_stopping": True
            }


        # ==================================================
        # CUSTOM
        # ==================================================

        elif mode == "custom" and prompt:

            inputs = self.processor(
                images=image,
                text=prompt.strip(),
                return_tensors="pt"
            )

            settings = {
                "max_new_tokens": 60,
                "min_new_tokens": 5,
                "num_beams": 5,
                "repetition_penalty": 1.2,
                "no_repeat_ngram_size": 3,
                "early_stopping": True
            }


        # ==================================================
        # CUSTOM WITHOUT PROMPT
        # ==================================================

        else:

            inputs = self.processor(
                images=image,
                return_tensors="pt"
            )

            settings = {
                "max_new_tokens": 30,
                "num_beams": 5,
                "repetition_penalty": 1.15,
                "no_repeat_ngram_size": 3,
                "early_stopping": True
            }


        # ==================================================
        # MOVE INPUTS TO DEVICE
        # ==================================================

        inputs = {
            key: value.to(self.device)
            for key, value in inputs.items()
        }


        # ==================================================
        # GENERATE
        # ==================================================

        with torch.no_grad():

            output = self.model.generate(
                **inputs,
                **settings
            )


        # ==================================================
        # DECODE
        # ==================================================

        caption = self.processor.decode(
            output[0],
            skip_special_tokens=True
        ).strip()


        # ==================================================
        # CLEAN
        # ==================================================

        caption = self.clean_caption(caption)

        return caption


    def clean_caption(self, caption):

        caption = " ".join(
            caption.split()
        ).strip()


        unwanted_prefixes = [

            "describe this scene naturally and vividly ",

            "describe the main subject, their action, "
            "and the surrounding scene ",

            "a detailed description of ",

            "a beautiful description of ",

            "a beautiful and expressive description of ",

            "an expressive description of ",

            "description of ",

            "the image shows ",

            "the image depicts ",

            "this image shows ",

            "this image depicts ",

            "a picture of ",

            "a photo of ",

            "image of "
        ]


        lower_caption = caption.lower()


        for prefix in unwanted_prefixes:

            if lower_caption.startswith(prefix):

                caption = caption[
                    len(prefix):
                ].strip()

                break


        if caption:

            caption = (
                caption[0].upper()
                + caption[1:]
            )


        if caption and caption[-1] not in ".!?":

            caption += "."


        return caption