import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "seoOptimization" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "VIZlsErOInq4",
  fields: {
    keywords: {
      type: "string",
      validations: { required: true },
      storageKey: "9KPL7CfozTAL::917IYm6ojEg5",
    },
    page: {
      type: "belongsTo",
      parent: { model: "shopifyPage" },
      storageKey: "wYNSMxY0RpBc::4VAJwEIgla9G",
    },
    product: {
      type: "belongsTo",
      parent: { model: "shopifyProduct" },
      storageKey: "zwMAraqQrUND::TucD2RhBNOLR",
    },
    shop: {
      type: "belongsTo",
      parent: { model: "shopifyShop" },
      storageKey: "VIZlsErOInq4-BelongsTo-Shop",
    },
    title: {
      type: "string",
      validations: { required: true },
      storageKey: "J_6skP90cH5w::IyW37uZBTV_S",
    },
  },
};
