import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Page, Layout, Card, Text, BlockStack } from "@shopify/polaris";

export default function ResetOnboarding() {
    const navigate = useNavigate();

    useEffect(() => {
        // Clear the completion flag
        localStorage.removeItem("seo_made_easy_onboarding_complete");
        
        // Redirect back to home after a brief moment
        const timer = setTimeout(() => {
            navigate("/");
        }, 1000);

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <Page title="Resetting Setup...">
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400" align="center">
                            <Text variant="headingMd" as="h2">
                                Restarting Setup Guide...
                            </Text>
                            <Text variant="bodyMd" as="p" tone="subdued">
                                Please wait while we take you back to the beginning.
                            </Text>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
