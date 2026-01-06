import { applyParams, save, ActionOptions } from "gadget-server";
import { preventCrossShopDataAccess } from "gadget-server/shopify";
import { applyTags } from "../utils";

export const run = async ({ params, record, logger, api, connections }: { params: any; record: any; logger: any; api: any; connections: any }) => {
  applyParams(params, record);
  await preventCrossShopDataAccess(params, record);
  await save(record);
};

export const onSuccess = async ({ record }: { record: any }) => {
  // Checks if the 'body' field has changed and applies tags using the applyTags function.
  if (record.changed("body")) {
    await applyTags({
      id: record.id,
      body: record.body,
      // @ts-ignore
      tags: record.tags as string[],
    });
  }
};

export const options: ActionOptions = { actionType: "create" };
