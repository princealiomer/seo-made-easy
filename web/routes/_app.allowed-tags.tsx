import { AutoForm, AutoTable } from "@gadgetinc/react/auto/polaris";
import { Card, Layout, Page, Text, BlockStack } from "@shopify/polaris";
import { api } from "../api";

export default function AllowedTags() {
    return (
        <Page
            title="Keyword Manager"
            subtitle="Manage keywords for auto-tagging products"
            backAction={{ content: "Dashboard", url: "/" }}
        >
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text as="h2" variant="headingMd">
                                Add New Keyword
                            </Text>
                            {/* This form allows users to add new keywords */}
                            <AutoForm action={api.allowedTag.create} />
                        </BlockStack>
                    </Card>
                </Layout.Section>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text as="h2" variant="headingMd">
                                Existing Keywords
                            </Text>
                            <Text as="p" variant="bodyMd" tone="subdued">
                                These keywords will be automatically applied as tags to products if found in their description.
                            </Text>
                            {/* This table displays the allowed keywords for the Shopify product */}
                            <AutoTable model={api.allowedTag} columns={["keyword"]} />
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
