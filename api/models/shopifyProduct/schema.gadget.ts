import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "shopifyProduct" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "DataModel-Shopify-Product",
  fields: {
    metaTitle: {
      type: "string",
      shopifyMetafield: {
        privateMetafield: false,
        namespace: "seo",
        key: "meta_title",
        metafieldType: "single_line_text_field",
        allowMultipleEntries: false,
      },
      storageKey: "9R9xX7nrZ6tZ::ip_I2vEPaQpp",
    },
    seoOptimizations: {
      type: "hasMany",
      children: {
        model: "seoOptimization",
        belongsToField: "product",
      },
      storageKey: "sZaUhgE2fuTD::aP_4LwR4PB86",
    },
  },
  shopify: {
    fields: {
      body: true,
      category: true,
      compareAtPriceRange: { filterIndex: false, searchIndex: false },
      handle: true,
      hasVariantsThatRequiresComponents: {
        filterIndex: false,
        searchIndex: false,
      },
      productCategory: { filterIndex: false, searchIndex: false },
      productType: true,
      publishedAt: { searchIndex: false },
      seo: { filterIndex: false, searchIndex: false },
      shop: { searchIndex: false },
      shopifyCreatedAt: { filterIndex: false, searchIndex: false },
      shopifyUpdatedAt: { filterIndex: false, searchIndex: false },
      status: { searchIndex: false },
      tags: true,
      templateSuffix: { filterIndex: false, searchIndex: false },
      title: true,
      vendor: true,
    },
  },
};
