import type { AnyGlobalActionContext } from "gadget-server";

interface BulkUpdateParams {
    collectionId: string;
    titleTemplate: string;
}

/**
 * Bulk updates meta titles for all products in a collection using a template
 */
export async function run({ params, api, logger, connections }: AnyGlobalActionContext) {
    const shopify = connections.shopify.current;
    if (!shopify) {
        throw new Error("Shopify connection not found");
    }

    const { collectionId, titleTemplate } = params as BulkUpdateParams;

    if (!collectionId || !titleTemplate) {
        throw new Error("Missing required parameters: collectionId and titleTemplate");
    }

    logger.info(
        { collectionId, titleTemplate },
        "Starting bulk meta title update"
    );

    try {
        // Fetch collection details
        const collectionQuery = `
      query getCollection($id: ID!) {
        collection(id: $id) {
          id
          title
          products(first: 250) {
            pageInfo {
              hasNextPage
              endCursor
            }
            edges {
              node {
                id
                title
                productType
                vendor
              }
            }
          }
        }
      }
    `;

        const collectionResponse: any = await shopify.graphql(collectionQuery, {
            id: collectionId,
        });

        const collection = collectionResponse.collection;
        if (!collection) {
            throw new Error(`Collection with ID ${collectionId} not found`);
        }

        // Fetch shop details
        const shopQuery = `
      query {
        shop {
          name
        }
      }
    `;

        const shopResponse: any = await shopify.graphql(shopQuery);
        const shopName = shopResponse.shop.name;

        const products = collection.products.edges.map((edge: any) => edge.node);
        let updated = 0;
        const failed: any[] = [];

        logger.info(
            `Updating ${products.length} products from collection: ${collection.title}`
        );

        // Update each product
        for (const product of products) {
            try {
                // Process template variables
                let metaTitle = titleTemplate
                    .replace(/{product\.title}/g, product.title || "")
                    .replace(/{product\.type}/g, product.productType || "")
                    .replace(/{collection\.title}/g, collection.title || "")
                    .replace(/{shop\.name}/g, shopName || "")
                    .replace(/{vendor}/g, product.vendor || "");

                // Truncate to 70 characters for SEO best practices
                if (metaTitle.length > 70) {
                    metaTitle = metaTitle.substring(0, 67) + "...";
                }

                // Update product metafield using GraphQL mutation
                const updateMutation = `
          mutation productUpdate($input: ProductInput!) {
            productUpdate(input: $input) {
              product {
                id
                metafields(first: 1, namespace: "seo", key: "meta_title") {
                  edges {
                    node {
                      value
                    }
                  }
                }
              }
              userErrors {
                field
                message
              }
            }
          }
        `;

                const updateResponse: any = await shopify.graphql(updateMutation, {
                    input: {
                        id: product.id,
                        metafields: [
                            {
                                namespace: "seo",
                                key: "meta_title",
                                value: metaTitle,
                                type: "single_line_text_field",
                            },
                        ],
                    },
                });

                if (
                    updateResponse.productUpdate.userErrors &&
                    updateResponse.productUpdate.userErrors.length > 0
                ) {
                    throw new Error(
                        updateResponse.productUpdate.userErrors[0].message
                    );
                }

                updated++;
                logger.info(`Updated product: ${product.title} -> "${metaTitle}"`);
            } catch (error: any) {
                logger.error({ error, productId: product.id }, "Failed to update product");
                failed.push({
                    productId: product.id,
                    productTitle: product.title,
                    error: error.message,
                });
            }
        }

        const result = {
            success: true,
            data: {
                total: products.length,
                updated,
                failed: failed.length,
                errors: failed,
            },
        };

        logger.info(result, "Bulk update completed");
        return result;
    } catch (error) {
        logger.error({ error }, "Error in bulk meta title update");
        throw error;
    }
}

export const options = {
    triggers: {},
};

export const params = {
    collectionId: { type: "string" },
    titleTemplate: { type: "string" },
};
