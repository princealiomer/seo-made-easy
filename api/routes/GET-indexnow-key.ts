import type { RouteHandler } from "gadget-server";

/**
 * API Route: GET /api/indexnow-key/{filename}
 * Serves the IndexNow API key file for verification
 * This route is accessed via App Proxy: https://{store}/apps/seo/{key}.txt
 */
const route: RouteHandler = async ({ api, logger, request, reply }) => {
    try {
        // Get shop domain from Shopify headers (App Proxy adds these)
        const shopDomain =
            (request.headers["x-shopify-shop-domain"] as string | undefined) ||
            (request.query as { shop?: string }).shop;

        if (!shopDomain) {
            logger.warn("No shop domain provided for IndexNow key file");
            return reply.code(400).send("Shop domain required");
        }

        logger.info({ shopDomain }, "Serving IndexNow key file");


        // Find shop
        const shop = await (api as any).shopifyShop.findOne({
            filter: {
                domain: { equals: shopDomain },
            },
        });

        if (!shop) {
            logger.warn({ shopDomain }, "Shop not found");
            return reply.code(404).send("Shop not found");
        }

        // Fetch IndexNow settings
        const settings = await (api as any).indexNowSettings.findOne({
            filter: {
                shop: { equals: shop.id },
            },
        });

        if (!settings || !settings.apiKey) {
            logger.warn({ shopId: shop.id }, "IndexNow settings not found");
            return reply.code(404).send("IndexNow not configured");
        }

        // Return the API key as plain text
        return reply
            .type("text/plain")
            .header("Cache-Control", "public, max-age=86400") // Cache for 24 hours
            .send(settings.apiKey);
    } catch (error: any) {
        logger.error({ error }, "Error serving IndexNow key file");
        return reply.code(500).send("Internal server error");
    }
};

export default route;
