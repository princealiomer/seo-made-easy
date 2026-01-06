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
        params as unknown as UpdateParams;

    if (!productIds || productIds.length === 0) {
        throw new Error("At least one product ID is required");
    }

    if (!altTemplate) {
        throw new Error("Alt text template is required");
    }

    const shopify = (connections as any).shopify.current;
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
            // Fetch product details with images and variants (including SKU and Barcode)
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
                  sku
                  barcode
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
                ) || variantsArray[0]; // Fallback to first variant if no image link

                let sku = "";
                let barcode = "";
                let option1 = "";
                let option2 = "";
                let option3 = "";

                if (linkedVariant) {
                    sku = linkedVariant.sku || "";
                    barcode = linkedVariant.barcode || "";

                    // Map options
                    if (linkedVariant.selectedOptions.length > 0) option1 = linkedVariant.selectedOptions[0]?.value || "";
                    if (linkedVariant.selectedOptions.length > 1) option2 = linkedVariant.selectedOptions[1]?.value || "";
                    if (linkedVariant.selectedOptions.length > 2) option3 = linkedVariant.selectedOptions[2]?.value || "";
                }

                // Build variables for template
                const variables: Record<string, string> = {
                    "#product_name#": product.title || "",
                    "#product_type#": product.productType || "",
                    "#product_vendor#": product.vendor || "",
                    "#shop_name#": shopName || "",
                    "#variant_sku#": sku,
                    "#variant_barcode#": barcode,
                    "#option1#": option1,
                    "#option2#": option2,
                    "#option3#": option3,
                    "#original_value#": image.altText || "",
                };

                // Also support legacy {variable} syntax for backward compatibility if needed, 
                // but map them to the same values where possible
                variables["{product.title}"] = variables["#product_name#"];
                variables["{shop.name}"] = variables["#shop_name#"];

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
        // Escape special regex chars if any, though our keys are simple
        const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(escapedKey, "g");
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
