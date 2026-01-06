import type { RouteHandler } from "gadget-server";

/**
 * API Route: POST /api/404-tracker
 * Logs 404 errors from the storefront
 */
const route: RouteHandler = async ({ api, logger, request, reply }) => {
    try {
        const body = request.body as { url?: string; referrer?: string; userAgent?: string; shopDomain?: string };
        const { url, referrer, userAgent, shopDomain } = body;

        if (!url) {
            return reply.code(400).send({
                success: false,
                error: "URL is required",
            });
        }

        logger.info({ url, referrer }, "404 error tracked");

        // Find the shop by domain
        const shop = await (api as any).shopifyShop.findOne({
            filter: {
                domain: { equals: shopDomain },
            },
        });

        if (!shop) {
            logger.warn({ shopDomain }, "Shop not found for 404 tracking");
            return reply.code(404).send({
                success: false,
                error: "Shop not found",
            });
        }

        // Check if this URL error already exists
        const existingError = await (api as any).errorLog404.findOne({
            filter: {
                requestedUrl: { equals: url },
                shop: { equals: shop.id },
            },
        });

        if (existingError) {
            // Increment hit count and update last seen
            await (api as any).errorLog404.update(existingError.id, {
                hitCount: (existingError.hitCount || 0) + 1,
                lastSeen: new Date(),
                referrerUrl: referrer || existingError.referrerUrl,
                userAgent: userAgent || existingError.userAgent,
            });

            logger.info(
                { errorId: existingError.id, newHitCount: existingError.hitCount + 1 },
                "404 error hit count incremented"
            );
        } else {
            // Create new error log
            await (api as any).errorLog404.create({
                requestedUrl: url,
                referrerUrl: referrer,
                userAgent: userAgent,
                hitCount: 1,
                firstSeen: new Date(),
                lastSeen: new Date(),
                status: "active",
                shop: { _link: shop.id },
            });

            logger.info({ url }, "New 404 error logged");
        }

        return reply.code(200).send({
            success: true,
            message: "404 error logged successfully",
        });
    } catch (error: any) {
        logger.error({ error }, "Error logging 404");

        return reply.code(500).send({
            success: false,
            error: {
                message: error.message || "Failed to log 404 error",
                details:
                    process.env.NODE_ENV === "development" ? error.stack : undefined,
            },
        });
    }
};

export default route;
