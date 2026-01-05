import type { RouteHandler } from "gadget-server";

/**
 * API Route: GET /api/seo/products-missing-alt
 * Returns JSON list of products with missing image alt text
 */
const route: RouteHandler = async ({ api, logger, request, reply }) => {
    try {
        logger.info("GET /api/seo/products-missing-alt requested");

        // Call the global action
        const result = await api.fetchProductsWithMissingAltText();

        // Return JSON response
        return reply.code(200).send({
            success: true,
            data: result.data,
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        logger.error({ error }, "Error in products-missing-alt route");

        return reply.code(500).send({
            success: false,
            error: {
                message: error.message || "Failed to fetch products",
                details: process.env.NODE_ENV === "development" ? error.stack : undefined,
            },
        });
    }
};

export default route;
