from blip_captioner import ImageCaptioner


def main():
    image_path = "dog.jpg"

    captioner = ImageCaptioner()

    caption = captioner.generate_caption(image_path)

    print("\nGenerated Caption:")
    print(caption)


if __name__ == "__main__":
    main()