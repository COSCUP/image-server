import sharp from "sharp";

const port = process.env.PORT || 3000;

console.log(`Server is running on port ${port}`);

Bun.serve({
    port,
    hostname: '0.0.0.0',
    routes: {
        "/:id": async (req) => {
            const { id } = req.params;

            const directUrl = `https://drive.google.com/uc?export=view&id=${id}`
            const response = await fetch(directUrl)

            if (!response.ok) {
                return new Response(null, {
                    status: response.status,
                    statusText: response.statusText,
                })
            }

            // make sure if this is an image
            const contentType = response.headers.get("content-type")
            if (!contentType?.startsWith("image/")) {
                // check if this file is too large (3MB)
                const contentLength = response.headers.get("content-length")
                if (contentLength && parseInt(contentLength) > 1024 * 1024 * 3) {
                    return new Response(null, {
                        status: 400,
                        statusText: "File is too large",
                    })
                }

                // return the original response
                return response;
            }

            // compress the image to WebP format
            const imageArrayBuffer = await response.arrayBuffer()
            const compressedImage = await sharp(imageArrayBuffer).webp().toBuffer();

            return new Response(compressedImage, {
                headers: {
                    "Content-Type": "image/webp",
                    "Content-Length": compressedImage.length.toString(),
                    "Cache-Control": "public, max-age=31536000, immutable",
                }
            });
        }
    }
})
