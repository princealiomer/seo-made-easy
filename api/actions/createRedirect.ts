import type { AnyGlobalActionContext } from "gadget-server";

interface CreateRedirectParams {
    errorLogId: string;
    targetUrl: string;
}

/**
 * Creates a 301 redirect in Shopify and updates the error log status
 */
export async function run({
    params,
    api,
    logger,
    connections,
}: AnyGlobalActionContext) {
    const { errorLogId, targetUrl } = params as unknown as CreateRedirectParams;

    if (!errorLogId || !targetUrl) {
        throw new Error("errorLogId and targetUrl are required");
    }

    const shopify = (connections as any).shopify.current;
    if (!shopify) {
        throw new Error("Shopify connection not found");
    }

    logger.info({ errorLogId, targetUrl }, "Creating redirect");

    try {
        // Fetch the error log
        const errorLog = await (api as any).errorLog404.findOne(errorLogId);
        if (!errorLog) {
            throw new Error(`Error log ${errorLogId} not found`);
        }

        // Normalize URLs (remove leading slash for path, keep for target)
        const path = errorLog.requestedUrl.replace(/^\//, "");
        const normalizedTarget = targetUrl.startsWith("/")
            ? targetUrl
            : `/${targetUrl}`;

        // Create redirect using Shopify GraphQL
        const mutation = `
      mutation urlRedirectCreate($urlRedirect: UrlRedirectInput!) {
        urlRedirectCreate(urlRedirect: $urlRedirect) {
          urlRedirect {
            id
            path
            target
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

        const result: any = await shopify.graphql(mutation, {
            urlRedirect: {
                path: path,
                target: normalizedTarget,
            },
        });

        if (
            result.urlRedirectCreate.userErrors &&
            result.urlRedirectCreate.userErrors.length > 0
        ) {
            throw new Error(
                `Shopify error: ${result.urlRedirectCreate.userErrors[0].message}`
            );
        }

        // Update error log status
        await (api as any).errorLog404.update(errorLogId, {
            status: "redirected",
            redirectTo: normalizedTarget,
        });

        logger.info(
            { redirectId: result.urlRedirectCreate.urlRedirect?.id },
            "Redirect created successfully"
        );

        return {
            success: true,
            redirect: result.urlRedirectCreate.urlRedirect,
            errorLog: {
                id: errorLogId,
                status: "redirected",
                redirectTo: normalizedTarget,
            },
        };
    } catch (error) {
        logger.error({ error }, "Error creating redirect");
        throw error;
    }
}

export const options = {
    triggers: {},
};

export const params = {
    errorLogId: { type: "string" },
    targetUrl: { type: "string" },
};
