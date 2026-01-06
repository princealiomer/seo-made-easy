import type { AnyGlobalActionContext } from "gadget-server";

interface SubmitParams {
    urls: string[];
    shopId: string;
}

/**
 * Submits URLs to IndexNow for instant search engine indexing
 * Supports Bing, Yandex, and Seznam
 */
export async function run({ params, api, logger, connections }: AnyGlobalActionContext) {
    const { urls, shopId } = params as unknown as SubmitParams;

    if (!urls || urls.length === 0) {
        throw new Error("At least one URL is required");
    }

    if (!shopId) {
        throw new Error("shopId is required");
    }

    logger.info({ urlCount: urls.length, shopId }, "Submitting URLs to IndexNow");

    try {
        // Fetch IndexNow settings for this shop
        // Fetch IndexNow settings for this shop
        // Fetch IndexNow settings for this shop
        const settingsList = await (api as any).indexNowSettings.findMany({
            filter: {
                shop: { equals: shopId },
            },
            first: 1,
        });
        const settings = settingsList[0];

        if (!settings) {
            throw new Error("IndexNow settings not found for this shop");
        }

        if (!settings.enabled) {
            logger.info("IndexNow is disabled for this shop");
            return {
                success: false,
                message: "IndexNow is disabled",
                submitted: 0,
            };
        }

        // Get shop domain
        const shop = await (api as any).shopifyShop.findOne(shopId);
        if (!shop) {
            throw new Error("Shop not found");
        }

        const domain = shop.domain || shop.myshopifyDomain;

        // Prepare IndexNow payload
        const payload = {
            host: domain,
            key: settings.apiKey,
            urlList: urls,
        };

        logger.info({ payload }, "Sending to IndexNow API");

        // Submit to IndexNow (Bing endpoint shares with all engines)
        const response = await fetch("https://api.indexnow.org/indexnow", {
            method: "POST",
            headers: {
                "Content-Type": "application/json; charset=utf-8",
            },
            body: JSON.stringify(payload),
        });

        const statusCode = response.status;
        const success = statusCode === 200 || statusCode === 202;

        let errorMessage: string | undefined;
        if (!success) {
            try {
                const errorText = await response.text();
                errorMessage = errorText || `HTTP ${statusCode}`;
            } catch (e) {
                errorMessage = `HTTP ${statusCode}`;
            }
        }

        logger.info(
            { statusCode, success, urlCount: urls.length },
            success ? "IndexNow submission successful" : "IndexNow submission failed"
        );

        // Log each submission
        for (const url of urls) {
            await (api as any).indexNowSubmission.create({
                url,
                submittedAt: new Date(),
                status: success ? "success" : "failed",
                searchEngine: "bing", // Primary endpoint
                responseCode: statusCode,
                errorMessage: errorMessage,
                retryCount: 0,
                shop: { _link: shopId },
            });
        }

        return {
            success,
            statusCode,
            submitted: urls.length,
            message: success
                ? `Successfully submitted ${urls.length} URLs to IndexNow`
                : `Failed to submit URLs: ${errorMessage}`,
        };
    } catch (error: any) {
        logger.error({ error }, "Error submitting to IndexNow");

        // Log failed submissions
        for (const url of urls) {
            try {
                await (api as any).indexNowSubmission.create({
                    url,
                    submittedAt: new Date(),
                    status: "failed",
                    searchEngine: "bing",
                    errorMessage: error.message || "Unknown error",
                    retryCount: 0,
                    shop: { _link: shopId },
                });
            } catch (logError) {
                logger.error({ logError }, "Failed to log submission error");
            }
        }

        throw error;
    }
}

export const options = {
    triggers: {},
};

export const params = {
    urls: { type: "string", array: true },
    shopId: { type: "string" },
};
