import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "indexNowSettings" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "IndexNowSettings",
  fields: {
    apiKey: {
      type: "string",
      validations: { required: true },
      storageKey: "IndexNowSettings-ApiKey",
    },
    autoSubmitOnCreate: {
      type: "boolean",
      default: true,
      storageKey: "IndexNowSettings-AutoSubmitOnCreate",
    },
    autoSubmitOnUpdate: {
      type: "boolean",
      default: true,
      storageKey: "IndexNowSettings-AutoSubmitOnUpdate",
    },
    enabled: {
      type: "boolean",
      default: true,
      storageKey: "IndexNowSettings-Enabled",
    },
    enabledEngines: {
      type: "json",
      default: { value: ["bing"] },
      storageKey: "IndexNowSettings-EnabledEngines",
    },
    shop: {
      type: "belongsTo",
      validations: { unique: true },
      parent: { model: "shopifyShop" },
      storageKey: "IndexNowSettings-BelongsTo-Shop",
    },
  },
};
