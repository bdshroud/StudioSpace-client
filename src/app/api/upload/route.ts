const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

// ImgBB allows image uploads up to 32 MB.
const MAX_IMAGE_SIZE = 32 * 1024 * 1024;

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    return Response.json(
      { message: "Image upload is not configured" },
      { status: 500 }
    );
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return Response.json({ message: "Invalid form data" }, { status: 400 });
  }

  const image = formData.get("image");

  if (!(image instanceof File) || image.size === 0) {
    return Response.json({ message: "No image file provided" }, { status: 400 });
  }

  if (!image.type.startsWith("image/")) {
    return Response.json(
      { message: "Only image files are allowed" },
      { status: 400 }
    );
  }

  if (image.size > MAX_IMAGE_SIZE) {
    return Response.json(
      { message: "Image must be 32MB or smaller" },
      { status: 400 }
    );
  }

  try {
    const imgbbFormData = new FormData();
    imgbbFormData.append("image", image);

    const uploadResponse = await fetch(
      `${IMGBB_UPLOAD_URL}?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: imgbbFormData,
      }
    );

    const data = await uploadResponse.json();
    const url =
      data && typeof data === "object" && data.data?.display_url
        ? data.data.display_url
        : null;

    if (!uploadResponse.ok || !url) {
      const message =
        data && typeof data === "object" && data.error?.message
          ? data.error.message
          : "Failed to upload image";
      return Response.json({ message }, { status: 502 });
    }

    return Response.json({ url });
  } catch {
    return Response.json(
      { message: "Failed to upload image" },
      { status: 502 }
    );
  }
}
