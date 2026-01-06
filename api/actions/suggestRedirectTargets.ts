import type { AnyGlobalActionContext } from "gadget-server";

interface SuggestParams {
    brokenUrl: string;
    shopId: string;
}

/**
 * Suggests potential redirect targets for a broken URL
 * Uses similarity matching on products, collections, and pages
 */
export async function run({ params, api, logger }: AnyGlobalActionContext) {
    const { brokenUrl, shopId } = params as unknown as SuggestParams;

    if (!brokenUrl) {
        throw new Error("brokenUrl parameter is required");
    }

    logger.info({ brokenUrl, shopId }, "Suggesting redirect targets");

    try {
        const suggestions: any[] = [];

        // Extract keywords from the broken URL
        const keywords = extractKeywords(brokenUrl);
        logger.info({ keywords }, "Extracted keywords from URL");

        // Search products
        const products = await (api as any).shopifyProduct.findMany({
            filter: {
                shop: { equals: shopId },
            },
            select: {
                id: true,
                handle: true,
                title: true,
                status: true,
            },
            first: 250,
        });

        for (const product of products) {
            if (product.status !== "ACTIVE") continue;

            const similarity = calculateSimilarity(brokenUrl, product.handle || "");

            if (similarity > 0.5) {
                suggestions.push({
                    type: "product",
                    url: `/products/${product.handle}`,
                    title: product.title,
                    handle: product.handle,
                    similarity: Math.round(similarity * 100),
                    matchReason: similarity > 0.8 ? "Strong handle match" : "Similar handle",
                });
            } else if (
                keywords.some((kw) =>
                    product.title?.toLowerCase().includes(kw.toLowerCase())
                )
            ) {
                suggestions.push({
                    type: "product",
                    url: `/products/${product.handle}`,
                    title: product.title,
                    handle: product.handle,
                    similarity: 50,
                    matchReason: "Keyword in title",
                });
            }
        }

        // Search collections
        const collections = await (api as any).shopifyCollection.findMany({
            filter: {
                shop: { equals: shopId },
            },
            select: {
                id: true,
                handle: true,
                title: true,
            },
            first: 100,
        });

        for (const collection of collections) {
            const similarity = calculateSimilarity(
                brokenUrl,
                collection.handle || ""
            );

            if (similarity > 0.5 || keywords.some((kw) =>
                collection.title?.toLowerCase().includes(kw.toLowerCase())
            )
            ) {
                suggestions.push({
                    type: "collection",
                    url: `/collections/${collection.handle}`,
                    title: collection.title,
                    handle: collection.handle,
                    similarity: Math.round(similarity * 100),
                    matchReason:
                        similarity > 0.5 ? "Similar handle" : "Keyword in title",
                });
            }
        }

        // Sort by similarity score (highest first)
        suggestions.sort((a, b) => b.similarity - a.similarity);

        // Return top 10 suggestions
        const topSuggestions = suggestions.slice(0, 10);

        logger.info(
            { count: topSuggestions.length },
            "Generated redirect suggestions"
        );

        return {
            success: true,
            suggestions: topSuggestions,
            brokenUrl,
        };
    } catch (error) {
        logger.error({ error }, "Error suggesting redirect targets");
        throw error;
    }
}

/**
 * Extract keywords from URL path
 */
function extractKeywords(url: string): string[] {
    // Remove leading/trailing slashes
    const path = url.replace(/^\/|\/$/g, "");

    // Split by slashes and hyphens
    const parts = path.split(/[\/\-_]/);

    // Filter out common words and empty strings
    const stopWords = [
        "products",
        "collections",
        "pages",
        "blogs",
        "the",
        "and",
        "or",
        "of",
        "to",
        "a",
        "in",
        "for",
        "on",
        "with",
    ];

    return parts
        .filter((part) => part.length > 2 && !stopWords.includes(part.toLowerCase()))
        .map((part) => part.toLowerCase());
}

/**
 * Calculate Levenshtein distance-based similarity (0-1 scale)
 */
function calculateSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().replace(/[\/\-_]/g, "");
    const s2 = str2.toLowerCase().replace(/[\/\-_]/g, "");

    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;

    if (longer.length === 0) return 1.0;

    const distance = levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
}

/**
 * Levenshtein distance algorithm
 */
function levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    matrix[i][j - 1] + 1, // insertion
                    matrix[i - 1][j] + 1 // deletion
                );
            }
        }
    }

    return matrix[str2.length][str1.length];
}

export const options = {
    triggers: {},
};

export const params = {
    brokenUrl: { type: "string" },
    shopId: { type: "string" },
};
