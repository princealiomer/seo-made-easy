import type { GadgetModel } from "gadget-server";

// This file describes the schema for the "localBusinessSettings" model, go to https://seo-made-easy.gadget.app/edit to view/edit your model in Gadget
// For more information on how to update this file http://docs.gadget.dev

export const schema: GadgetModel = {
  type: "gadget/model-schema/v2",
  storageKey: "LocalBusinessSettings",
  fields: {
    addressCountry: {
      type: "string",
      default: "US",
      storageKey: "LocalBusinessSettings-AddressCountry",
    },
    addressLocality: {
      type: "string",
      validations: { required: true },
      storageKey: "LocalBusinessSettings-AddressLocality",
    },
    addressRegion: {
      type: "string",
      storageKey: "LocalBusinessSettings-AddressRegion",
    },
    businessName: {
      type: "string",
      validations: { required: true },
      storageKey: "LocalBusinessSettings-BusinessName",
    },
    businessType: {
      type: "enum",
      default: "Store",
      acceptMultipleSelections: false,
      acceptUnlistedOptions: false,
      options: [
        "Store",
        "Restaurant",
        "LocalBusiness",
        "AutoDealer",
        "Dentist",
        "Electrician",
        "RealEstateAgent",
        "LegalService",
        "HealthAndBeautyBusiness",
        "ProfessionalService",
      ],
      storageKey: "LocalBusinessSettings-BusinessType",
    },
    description: {
      type: "string",
      storageKey: "LocalBusinessSettings-Description",
    },
    email: {
      type: "string",
      storageKey: "LocalBusinessSettings-Email",
    },
    googlePlaceId: {
      type: "string",
      storageKey: "LocalBusinessSettings-GooglePlaceId",
    },
    image: { type: "url", storageKey: "LocalBusinessSettings-Image" },
    isMainLocation: {
      type: "boolean",
      default: true,
      storageKey: "LocalBusinessSettings-IsMainLocation",
    },
    latitude: {
      type: "number",
      storageKey: "LocalBusinessSettings-Latitude",
    },
    locationName: {
      type: "string",
      storageKey: "LocalBusinessSettings-LocationName",
    },
    logo: { type: "url", storageKey: "LocalBusinessSettings-Logo" },
    longitude: {
      type: "number",
      storageKey: "LocalBusinessSettings-Longitude",
    },
    openingHours: {
      type: "json",
      storageKey: "LocalBusinessSettings-OpeningHours",
    },
    paymentAccepted: {
      type: "json",
      storageKey: "LocalBusinessSettings-PaymentAccepted",
    },
    postalCode: {
      type: "string",
      validations: { required: true },
      storageKey: "LocalBusinessSettings-PostalCode",
    },
    priceRange: {
      type: "string",
      storageKey: "LocalBusinessSettings-PriceRange",
    },
    servedAreas: {
      type: "json",
      storageKey: "LocalBusinessSettings-ServedAreas",
    },
    shop: {
      type: "belongsTo",
      validations: { unique: true },
      parent: { model: "shopifyShop" },
      storageKey: "LocalBusinessSettings-BelongsTo-Shop",
    },
    streetAddress: {
      type: "string",
      validations: { required: true },
      storageKey: "LocalBusinessSettings-StreetAddress",
    },
    telephone: {
      type: "string",
      validations: { required: true },
      storageKey: "LocalBusinessSettings-Telephone",
    },
  },
};
