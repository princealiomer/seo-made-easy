import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "errorLog404" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "ErrorLog404",
  fields: {
    firstSeen: {
      type: "dateTime",
      includeTime: true,
      storageKey: "ErrorLog404-FirstSeen",
    },
    hitCount: {
      type: "number",
      default: 1,
      storageKey: "ErrorLog404-HitCount",
    },
    lastSeen: {
      type: "dateTime",
      includeTime: true,
      storageKey: "ErrorLog404-LastSeen",
    },
    redirectTo: {
      type: "string",
      storageKey: "ErrorLog404-RedirectTo",
    },
    referrerUrl: {
      type: "string",
      storageKey: "ErrorLog404-ReferrerUrl",
    },
    requestedUrl: {
      type: "string",
      validations: { required: true },
      storageKey: "ErrorLog404-RequestedUrl",
    },
    shop: {
      type: "belongsTo",
      parent: { model: "shopifyShop" },
      storageKey: "ErrorLog404-BelongsTo-Shop",
    },
    status: {
      type: "enum",
      default: "active",
      acceptMultipleSelections: false,
      acceptUnlistedOptions: false,
      options: ["active", "redirected", "ignored"],
      storageKey: "ErrorLog404-Status",
    },
    userAgent: {
      type: "string",
      storageKey: "ErrorLog404-UserAgent",
    },
  },
};
