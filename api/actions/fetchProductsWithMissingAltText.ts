import { GadgetRecord } from "@gadget-client/seo-made-easy";
import type { AnyGlobalActionContext } from "gadget-server";

/**
 * Fetches all products that have images with missing alt text
 * Returns a structured JSON response for the SEO dashboard
 */
export async function run({ api, logger, connections }: AnyGlobalActionContext) {
    const shopify = connections.shopify.current;
    if (!shopify) {
        throw new Error("Shopify connection not found");
    }

    logger.info("Fetching products with missing alt text");

    try {
        // Query to fetch products with their images using GraphQL Admin API
        const query = `
      query getProductsWithImages($cursor: String) {
        products(first: 50, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              handle
              status
              featuredImage {
                id
                url
                altText
              }
              images(first: 50) {
                edges {
                  node {
                    id
                    url
                    altText
                  }
                }
              }
            }
          }
        }
      }
    `;

        let hasNextPage = true;
        let cursor: string | null = null;
        const productsWithMissingAlt: any[] = [];
        let totalProductsScanned = 0;
        let totalImagesScanned = 0;

        // Paginate through all products
        while (hasNextPage) {
            const response: any = await shopify.graphql(query, { cursor });
            const data: any = response.products;

            for (const edge of data.edges) {
                const product = edge.node;
                totalProductsScanned++;

                const allImages = product.images.edges.map((img: any) => img.node);
                totalImagesScanned += allImages.length;

                // Find images without alt text
                const imagesWithoutAlt = allImages.filter(
                    (img: any) => !img.altText || img.altText.trim() === ""
                );

                if (imagesWithoutAlt.length > 0) {
                    const totalImages = allImages.length;
                    const completionPercent = Math.round(
                        ((totalImages - imagesWithoutAlt.length) / totalImages) * 100
                    );

                    productsWithMissingAlt.push({
                        productId: product.id,
                        title: product.title,
                        handle: product.handle,
                        status: product.status,
                        productUrl: `https://${shopify.domain}/admin/products/${product.id.split("/").pop()}`,
                        storefrontUrl: `https://${shopify.domain.replace('myshopify.com', '')}.myshopify.com/products/${product.handle}`,
                        imagesWithoutAlt: imagesWithoutAlt.map((img: any) => ({
                            imageId: img.id,
                            url: img.url,
                        })),
                        totalImages,
                        imagesWithAlt: totalImages - imagesWithoutAlt.length,
                        missingAltCount: imagesWithoutAlt.length,
                        altTextCompletionPercent: completionPercent,
                    });
                }
            }

            hasNextPage = data.pageInfo.hasNextPage;
            cursor = data.pageInfo.endCursor;
        }

        logger.info(
            `Found ${productsWithMissingAlt.length} products with missing alt text out of ${totalProductsScanned} total products`
        );

        return {
            success: true,
            data: {
                productsWithMissingAlt,
                summary: {
                    totalProductsScanned,
                    totalImagesScanned,
                    productsWithIssues: productsWithMissingAlt.length,
                    totalMissingAltImages: productsWithMissingAlt.reduce(
                        (sum, p) => sum + p.missingAltCount,
                        0
                    ),
                },
            },
        };
    } catch (error) {
        logger.error({ error }, "Error fetching products with missing alt text");
        throw error;
    }
}

export const options = {
    triggers: {},
};
