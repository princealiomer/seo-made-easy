import type { AnyGlobalActionContext } from "gadget-server";

interface UpdateParams {
    productIds: string[];
    altTemplate: string;
    titleTemplate?: string;
    imagePosition?: "all" | "featured" | number;
}

/**
 * Bulk updates image alt text using templates with variable substitution
 * Variables: {product.title}, {product.type}, {color}, {variant}, {position}, {shop.name}, {vendor}
 */
export async function run({
    params,
    api,
    logger,
    connections,
}: AnyGlobalActionContext) {
    const { productIds, altTemplate, titleTemplate, imagePosition } =
        params as UpdateParams;

    if (!productIds || productIds.length === 0) {
        throw new Error("At least one product ID is required");
    }

    if (!altTemplate) {
        throw new Error("Alt text template is required");
    }

    const shopify = connections.shopify.current;
    if (!shopify) {
        throw new Error("Shopify connection not found");
    }

    logger.info(
        { productCount: productIds.length, altTemplate },
        "Starting bulk image alt text update"
    );

    let updated = 0;
    let failed = 0;
    const errors: any[] = [];

    // Fetch shop name for template variables
    const shopQuery = `query { shop { name } }`;
    const shopResult: any = await shopify.graphql(shopQuery);
    const shopName = shopResult.shop.name;

    for (const productId of productIds) {
        try {
            // Fetch product details with images and variants
            const productQuery = `
        query getProduct($id: ID!) {
          product(id: $id) {
            id
            title
            productType
            vendor
            images(first: 50) {
              edges {
                node {
                  id
                  url
                  altText
                }
              }
            }
            variants(first: 100) {
              edges {
                node {
                  id
                  title
                  selectedOptions {
                    name
                    value
                  }
                  image {
                    id
                  }
                }
              }
            }
          }
        }
      `;

            const productResult: any = await shopify.graphql(productQuery, {
                id: productId,
            });

            const product = productResult.product;
            if (!product) {
                logger.warn({ productId }, "Product not found");
                failed++;
                continue;
            }

            // Get images to update based on position filter
            const allImages = product.images.edges.map((e: any) => e.node);
            let imagesToUpdate = allImages;

            if (imagePosition === "featured") {
                imagesToUpdate = allImages.slice(0, 1); // First image only
            } else if (typeof imagePosition === "number") {
                imagesToUpdate = allImages.slice(
                    imagePosition - 1,
                    imagePosition
                );
            }

            // Update each image
            for (let i = 0; i < imagesToUpdate.length; i++) {
                const image = imagesToUpdate[i];

                // Extract color and variant info
                const variantsArray = product.variants.edges.map((e: any) => e.node);
                const linkedVariant = variantsArray.find(
                    (v: any) => v.image?.id === image.id
                );

                let color = "";
                let variantTitle = "";

                if (linkedVariant) {
                    variantTitle = linkedVariant.title;

                    const colorOption = linkedVariant.selectedOptions.find(
                        (opt: any) =>
                            opt.name.toLowerCase() === "color" ||
                            opt.name.toLowerCase() === "colour"
                    );

                    if (colorOption) {
                        color = colorOption.value;
                    }
                }

                // Build variables for template
                const variables: Record<string, string> = {
                    "product.title": product.title || "",
                    "product.type": product.productType || "",
                    color: color,
                    variant: variantTitle,
                    position: String(i + 1),
                    "shop.name": shopName || "",
                    vendor: product.vendor || "",
                };

                // Process template
                const altText = processTemplate(altTemplate, variables);

                // Update image via GraphQL
                const updateMutation = `
          mutation productImageUpdate($productId: ID!, $image: ImageInput!) {
            productImageUpdate(productId: $productId, image: $image) {
              image {
                id
                altText
              }
              userErrors {
                field
                message
              }
            }
          }
        `;

                const updateResult: any = await shopify.graphql(updateMutation, {
                    productId: product.id,
                    image: {
                        id: image.id,
                        altText: altText.substring(0, 512), // Shopify limit
                    },
                });

                if (
                    updateResult.productImageUpdate.userErrors &&
                    updateResult.productImageUpdate.userErrors.length > 0
                ) {
                    throw new Error(
                        updateResult.productImageUpdate.userErrors[0].message
                    );
                }

                updated++;
                logger.info(
                    { productId, imageId: image.id, altText },
                    "Image alt text updated"
                );
            }
        } catch (error: any) {
            logger.error({ error, productId }, "Failed to update product images");
            failed++;
            errors.push({
                productId,
                error: error.message || "Unknown error",
            });
        }
    }

    const result = {
        success: true,
        updated,
        failed,
        total: productIds.length,
        errors,
    };

    logger.info(result, "Bulk image update completed");
    return result;
}

/**
 * Process template string by replacing variables
 */
function processTemplate(
    template: string,
    variables: Record<string, string>
): string {
    let result = template;

    for (const [key, value] of Object.entries(variables)) {
        const regex = new RegExp(`\\{${key}\\}`, "g");
        result = result.replace(regex, value || "");
    }

    // Clean up trailing separators
    result = result.replace(/\s+-\s*$/g, "");
    result = result.replace(/\s+\|\s*$/g, "");
    result = result.replace(/\s+$/g, "");

    return result.trim();
}

export const options = {
    triggers: {},
};

export const params = {
    productIds: { type: "string", array: true },
    altTemplate: { type: "string" },
    titleTemplate: { type: "string" },
    imagePosition: { type: "string" },
};
