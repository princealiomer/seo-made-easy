import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "indexNowSubmission" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "IndexNowSubmission",
  fields: {
    errorMessage: {
      type: "string",
      storageKey: "IndexNowSubmission-ErrorMessage",
    },
    productId: {
      type: "string",
      storageKey: "IndexNowSubmission-ProductId",
    },
    responseCode: {
      type: "number",
      storageKey: "IndexNowSubmission-ResponseCode",
    },
    retryCount: {
      type: "number",
      default: 0,
      storageKey: "IndexNowSubmission-RetryCount",
    },
    searchEngine: {
      type: "enum",
      default: "bing",
      acceptMultipleSelections: false,
      acceptUnlistedOptions: false,
      options: ["bing", "yandex", "seznam"],
      storageKey: "IndexNowSubmission-SearchEngine",
    },
    shop: {
      type: "belongsTo",
      parent: { model: "shopifyShop" },
      storageKey: "IndexNowSubmission-BelongsTo-Shop",
    },
    status: {
      type: "enum",
      default: "pending",
      acceptMultipleSelections: false,
      acceptUnlistedOptions: false,
      options: ["pending", "success", "failed"],
      storageKey: "IndexNowSubmission-Status",
    },
    submittedAt: {
      type: "dateTime",
      includeTime: true,
      storageKey: "IndexNowSubmission-SubmittedAt",
    },
    url: {
      type: "string",
      validations: { required: true },
      storageKey: "IndexNowSubmission-Url",
    },
  },
};
