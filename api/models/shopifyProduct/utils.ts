import { logger, api, connections } from "gadget-server";

/**
 * Applies tags to a Shopify product using the Shopify API.
 */
export const applyTags = async ({
    tags,
    body,
    id,
}: {
    tags: string[];
    body: string | null;
    id: string;
}) => {
    // get the shopify client for the current shop
    const shopify = connections.shopify.current;

    if (id && body && shopify) {
        // get a unique list of words used in the record's description
        // @ts-ignore
        let wordsInProductDescription = new Set(body.match(/\w+(?:'\w+)*/g));

        // filter down to only those words which are allowed
        const savedKeywords = (
            await api.allowedTag.findMany({
                // 250 is the max page size in Gadget AND max number of tags in Shopify
                first: 250,
            })
            // @ts-ignore
        ).map((tag) => tag.keyword);

        // define tags as a set for quick reads
        const tagsSet = new Set(tags);
        // get list of non-unique keywords to apply as tags
        // make sure they aren't already tags on the product
        // @ts-ignore
        const keywordsToApply = savedKeywords.filter(
            // @ts-ignore
            (keyword) => wordsInProductDescription.has(keyword) && !tagsSet.has(keyword)
        );

        // use the built-in logger for backend debugging
        logger.info(
            {
                wordsInProductDescription: [...wordsInProductDescription],
                savedKeywords,
                keywordsToApply,
            },
            "words from product description, stored keywords, and the overlap to be applied"
        );

        if (keywordsToApply.length > 0) {
            // merge with existing tags
            const finalTags = Array.from(new Set([...keywordsToApply, ...tags]));

            // log the tags you are applying
            logger.info({ finalTags }, `applying finalTags to product ${id}`);

            // enqueue a background action to write the tags to Shopify
            await api.enqueue(shopify.graphql, {
                query: `mutation ($id: ID!, $tags: [String!]) {
          productUpdate(product: {id: $id, tags: $tags}) {
            product {
              id
            }
            userErrors {
              message
            }
          }
        }`,
                variables: {
                    id: `gid://shopify/Product/${id}`,
                    tags: finalTags,
                },
            });
        }
    }
};
