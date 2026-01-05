import { randomBytes } from "crypto";
import type { AnyGlobalActionContext } from "gadget-server";

/**
 * Generates a valid IndexNow API key (128-bit hexadecimal)
 */
export async function run({ api, logger }: AnyGlobalActionContext) {
    logger.info("Generating IndexNow API key");

    try {
        // Generate 128-bit (16 bytes) hexadecimal key
        const key = randomBytes(16).toString("hex");

        return {
            success: true,
            apiKey: key,
            keyFileName: `${key}.txt`,
            instructions: [
                `1. Create a file named: ${key}.txt`,
                `2. File content: ${key}`,
                `3. Upload to your store's root directory`,
                `4. File should be accessible at: https://your-store.com/${key}.txt`,
                "",
                "Note: The App Proxy method will be used automatically for Shopify stores.",
            ].join("\n"),
        };
    } catch (error) {
        logger.error({ error }, "Error generating IndexNow key");
        throw error;
    }
}

export const options = {
    triggers: {},
};
