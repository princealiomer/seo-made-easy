
import {
    BlockStack,
    Box,
    Button,
    Card,
    Icon,
    InlineStack,
    Modal,
    ProgressBar,
    Text,
    TextField,
    Tag,
    Banner,
    Select,
} from "@shopify/polaris";
import { CheckIcon, XIcon, ArrowLeftIcon } from "@shopify/polaris-icons";
import { useState, useCallback } from "react";

interface OnboardingStep {
    title: string;
    description?: string;
    benefits?: { title: string; description: string }[];
    ctaLabel: string;
    skipLabel: string;
    url?: string;
    type?: "standard" | "alt_text_template" | "filename_template" | "image_resizing";
    warning?: string;
}

const STEPS: OnboardingStep[] = [
    {
        title: "Automatic Image Optimization",
        description:
            "SEO Made Easy compresses and optimizes your store's images for speed without losing quality, while Shopify ensures delivery in the best format, like WebP, for each visitor's device.",
        benefits: [
            {
                title: "Faster Page Loads",
                description:
                    "Optimized images improve loading times, keeping customers on your site.",
            },
            {
                title: "Better SEO",
                description:
                    "Search engines rank your store higher with properly optimized images.",
            },
            {
                title: "Improved Shopping Experience",
                description:
                    "Fast-loading, high-quality images make browsing smoother and more enjoyable.",
            },
        ],
        ctaLabel: "Turn on",
        skipLabel: "Skip",
        type: "standard",
    },
    {
        title: "Optimize image ALT text",
        ctaLabel: "Save changes",
        skipLabel: "Skip",
        type: "alt_text_template",
    },
    {
        title: "Update image file name",
        ctaLabel: "Save changes",
        skipLabel: "Skip",
        type: "filename_template",
        warning:
            "Optimizing filenames will change the product image URLs. If you use CSV files to update products, please ensure you update your CSV afterward to prevent losing product gallery images during a re-upload.",
    },
    {
        title: "Advanced Image Reduction",
        ctaLabel: "Save changes",
        skipLabel: "Skip",
        type: "image_resizing",
    },
    {
        title: "Start Monitoring Broken Links (404s)",
        description:
            "Automatically track 404 errors when customers hit broken links and receive AI-powered suggestions to redirect them to relevant products.",
        benefits: [
            {
                title: "Recover Lost Sales",
                description:
                    "Redirect lost traffic to working product pages instead of dead ends.",
            },
            {
                title: "Protect SEO Rankings",
                description:
                    "Too many 404 errors can harm your search engine reputation.",
            },
        ],
        ctaLabel: "Enable Monitor",
        skipLabel: "Skip",
        type: "standard",
    },
    {
        title: "Inject Advanced JSON-LD Schema",
        description:
            "Add structured data markup to your store to help Google understand your products, reviews, and organization details for rich snippets.",
        benefits: [
            {
                title: "Rich Snippets",
                description:
                    "Stand out in search results with stars, price, and availability info.",
            },
            {
                title: "Better Click-Through Rate",
                description:
                    "Enhanced listings attract more clicks from potential buyers.",
            },
        ],
        ctaLabel: "Enable Schema",
        skipLabel: "Skip",
        type: "standard",
    },
    {
        title: "Bulk Update Meta Titles",
        description:
            "Ensure all your products have descriptive, keyword-rich meta titles. Use templates to update thousands of products in seconds.",
        benefits: [
            {
                title: "Consistent Branding",
                description: "Apply a uniform title structure across your entire catalog.",
            },
            {
                title: "Keyword Optimization",
                description:
                    "Include important keywords dynamically in every product title.",
            },
        ],
        ctaLabel: "Optimize Titles",
        skipLabel: "Skip",
        type: "standard",
    },
];

const TEMPLATE_VARIABLES = [
    "#product_name#",
    "#product_type#",
    "#product_vendor#",
    "#shop_name#",
    "#variant_sku#",
    "#variant_barcode#",
    "#option1#",
    "#option2#",
    "#option3#",
    "#original_value#",
];

export function OnboardingFlow() {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    // Check local storage for completion status
    const [isVisible, setIsVisible] = useState(() => {
        if (typeof window !== "undefined") {
            return !localStorage.getItem("seo_made_easy_onboarding_complete");
        }
        return true;
    });

    const [altTextTemplate, setAltTextTemplate] = useState(
        "#product_name# - #shop_name#"
    );
    const [filenameTemplate, setFilenameTemplate] = useState("#product_name#");
    const [imageSize, setImageSize] = useState("2048");
    const [isComplete, setIsComplete] = useState(false);

    const handleNext = async () => {
        if (currentStepIndex === STEPS.length - 1) {
             // Final step completed
            setIsComplete(true);
            if (typeof window !== "undefined") {
                localStorage.setItem("seo_made_easy_onboarding_complete", "true");
            }
            // In a real app, this is where you'd trigger the backend "Enable Monitor" action
        } else {
            setCurrentStepIndex((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(currentStepIndex - 1);
        }
    };

    const handleDismiss = () => {
        setIsVisible(false);
        if (typeof window !== "undefined") {
            localStorage.setItem("seo_made_easy_onboarding_complete", "true");
        }
    };

    const handleTemplateChange = useCallback(
        (value: string) => setAltTextTemplate(value),
        []
    );

    const currentStep = STEPS[currentStepIndex];

    const handleVariableClick = (variable: string) => {
        if (currentStep.type === "alt_text_template") {
            setAltTextTemplate((prev) => `${prev} ${variable}`);
        } else if (currentStep.type === "filename_template") {
            setFilenameTemplate((prev) => `${prev} ${variable}`);
        }
    };

    // New function for preview calculation
    const calculatePreview = (template: string) => {
        return template
            .replace(/#product_name#/g, "Blue Running Shoes")
            .replace(/#shop_name#/g, "My Awesome Store")
            .replace(/#product_type#/g, "Footwear")
            .replace(/#product_vendor#/g, "Speedy")
            .replace(/#variant_sku#/g, "BRS-001")
            .replace(/#variant_barcode#/g, "123456789")
            .replace(/#option1#/g, "Blue")
            .replace(/#option2#/g, "Size 10")
            .replace(/#option3#/g, "Standard")
            .replace(/#original_value#/g, "Running shoes"); // Generic value for preview
    };

    // Render logic
    const renderContent = () => {
        if (!isVisible) return null;

        if (isComplete) {
            return (
                <Box paddingBlockEnd="400">
                    <Card>
                        <Box padding="600">
                            <BlockStack gap="500" align="center">
                                {/* Success Icon */}
                                <div
                                    style={{
                                        background: "var(--p-color-bg-surface-success)",
                                        borderRadius: "50%",
                                        padding: "16px",
                                        display: "inline-flex",
                                    }}
                                >
                                    <Icon source={CheckIcon as any} tone="success" />
                                </div>

                                <BlockStack gap="200" align="center">
                                    <Text variant="headingLg" as="h2" alignment="center">
                                        You're all set!
                                    </Text>
                                    <Text variant="bodyMd" as="p" tone="subdued" alignment="center">
                                        Your store is now being optimized. We’ve enabled image compression,
                                        set your SEO templates, and started monitoring for 404 errors.
                                    </Text>
                                </BlockStack>

                                {/* Summary List */}
                                <Box
                                    background="bg-surface-secondary"
                                    padding="400"
                                    borderRadius="200"
                                    width="100%"
                                >
                                    <BlockStack gap="300">
                                        <InlineStack align="space-between">
                                            <Text variant="bodySm" as="span" tone="subdued">
                                                Alt Text Optimization
                                            </Text>
                                            <Text variant="bodySm" as="span" fontWeight="semibold">
                                                Active
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Text variant="bodySm" as="span" tone="subdued">
                                                Image Compression
                                            </Text>
                                            <Text variant="bodySm" as="span" fontWeight="semibold">
                                                {imageSize}px
                                            </Text>
                                        </InlineStack>
                                        <InlineStack align="space-between">
                                            <Text variant="bodySm" as="span" tone="subdued">
                                                404 Monitoring
                                            </Text>
                                            <Text variant="bodySm" as="span" fontWeight="semibold">
                                                Active
                                            </Text>
                                        </InlineStack>
                                    </BlockStack>
                                </Box>

                                {/* What's Next */}
                                <Text variant="bodyXs" as="p" tone="subdued" alignment="center">
                                    ℹ️ We are processing your images in the background. You don't need to keep this page open.
                                </Text>

                                <Box paddingBlockStart="200">
                                    <InlineStack gap="300">
                                        <Button variant="primary" onClick={handleDismiss} size="large">
                                            Go to Dashboard
                                        </Button>
                                        <Button
                                            onClick={() => window.open("https://help.seo-made-easy.com")}
                                            variant="tertiary"
                                        >
                                            View Documentation
                                        </Button>
                                    </InlineStack>
                                </Box>
                            </BlockStack>
                        </Box>
                    </Card>
                </Box>
            );
        }

        return (
            <div style={{ height: '500px' }}>
                <Modal
                    open={isVisible}
                    onClose={() => {}} // User cannot dismiss by clicking outside
                    title={currentStep.title}
                    size="large"
                    limitHeight={false}
                >
                    <Modal.Section>
                        <Box paddingBlockStart="1000" paddingBlockEnd="1000">
                            <BlockStack align="center" inlineAlign="center">
                                <Box
                                    width="100%"
                                    maxWidth="600px"
                                    padding="400"
                                >
                                    <BlockStack gap="600">
                                        {/* Progress Indicator */}
                                        <BlockStack gap="200">
                                            <InlineStack align="space-between">
                                                <Text variant="bodySm" tone="subdued" as="span">
                                                    Step {currentStepIndex + 1} of {STEPS.length}
                                                </Text>
                                                <Text variant="bodySm" tone="subdued" as="span">
                                                    {Math.round(
                                                        ((currentStepIndex + 1) / STEPS.length) * 100
                                                    )}
                                                    % Completed
                                                </Text>
                                            </InlineStack>
                                            <ProgressBar
                                                progress={
                                                    ((currentStepIndex + 1) / STEPS.length) * 100
                                                }
                                                size="small"
                                                tone="primary"
                                            />
                                        </BlockStack>

                                        {/* Warnings */}
                                        {currentStep.warning && (
                                            <Banner tone="warning">
                                                <p>{currentStep.warning}</p>
                                            </Banner>
                                        )}

                                        {/* Content based on Step Type */}
                                        {currentStep.type === "image_resizing" ? (
                                            <BlockStack gap="400">
                                                <Text variant="bodyLg" as="p">
                                                    Automatically resize large images to improve page load
                                                    speed. Loading speed is a key ranking factor for
                                                    Google.
                                                </Text>
                                                <Select
                                                    label="Maximum Image Size (px)"
                                                    options={[
                                                        { label: "Do not resize", value: "0" },
                                                        { label: "2048px (Recommended)", value: "2048" },
                                                        { label: "1920px (Full HD)", value: "1920" },
                                                        { label: "1600px", value: "1600" },
                                                        { label: "1200px", value: "1200" },
                                                        { label: "1024px", value: "1024" },
                                                        { label: "800px", value: "800" },
                                                    ]}
                                                    onChange={setImageSize}
                                                    value={imageSize}
                                                    helpText="Images larger than this will be downscaled. Smaller images won't be touched."
                                                />
                                            </BlockStack>
                                        ) : currentStep.type === "filename_template" ||
                                          currentStep.type === "alt_text_template" ? (
                                            <BlockStack gap="400">
                                                {currentStep.description && (
                                                    <Text variant="bodyLg" as="p">
                                                        {currentStep.description}
                                                    </Text>
                                                )}
                                                <TextField
                                                    label="Template Pattern"
                                                    value={
                                                        currentStep.type === "alt_text_template"
                                                            ? altTextTemplate
                                                            : filenameTemplate
                                                    }
                                                    onChange={(val) =>
                                                        currentStep.type === "alt_text_template"
                                                            ? setAltTextTemplate(val)
                                                            : setFilenameTemplate(val)
                                                    }
                                                    autoComplete="off"
                                                    helpText="Click variables below to insert them."
                                                />
                                                <InlineStack gap="200" wrap>
                                                    {TEMPLATE_VARIABLES.map((v) => (
                                                        <Button
                                                            key={v}
                                                            size="slim"
                                                            onClick={() => handleVariableClick(v)}
                                                        >
                                                            {v}
                                                        </Button>
                                                    ))}
                                                </InlineStack>
                                                <Box
                                                    background="bg-surface-secondary"
                                                    padding="400"
                                                    borderRadius="200"
                                                >
                                                    <BlockStack gap="200">
                                                        <Text as="h3" variant="headingSm">
                                                            Live Preview
                                                        </Text>
                                                        <Text as="p" tone="subdued">
                                                            {calculatePreview(
                                                                currentStep.type === "alt_text_template"
                                                                    ? altTextTemplate
                                                                    : filenameTemplate
                                                            )}
                                                        </Text>
                                                    </BlockStack>
                                                </Box>
                                            </BlockStack>
                                        ) : (
                                            <BlockStack gap="400">
                                                <Text variant="bodyLg" as="p">
                                                    {currentStep.description}
                                                </Text>
                                                {currentStep.benefits && (
                                                    <Box paddingBlockStart="200">
                                                        <BlockStack gap="300">
                                                            {currentStep.benefits.map((benefit, index) => (
                                                                <InlineStack
                                                                    key={index}
                                                                    gap="300"
                                                                    align="start"
                                                                    blockAlign="start"
                                                                >
                                                                    <div style={{ marginTop: "2px" }}>
                                                                        <Icon source={CheckIcon as any} tone="success" />
                                                                    </div>
                                                                    <BlockStack gap="100">
                                                                        <Text variant="bodyMd" as="span" fontWeight="bold">
                                                                            {benefit.title}
                                                                        </Text>
                                                                        <Text variant="bodyMd" as="span" tone="subdued">
                                                                            {benefit.description}
                                                                        </Text>
                                                                    </BlockStack>
                                                                </InlineStack>
                                                            ))}
                                                        </BlockStack>
                                                    </Box>
                                                )}
                                            </BlockStack>
                                        )}

                                        {/* Actions */}
                                        <Box paddingBlockStart="600">
                                            <InlineStack align="end" gap="300">
                                                {currentStepIndex > 0 && (
                                                    <Button onClick={handleBack} variant="plain">
                                                        Back
                                                    </Button>
                                                )}
                                                {currentStep.skipLabel && (
                                                    <Button onClick={handleNext} variant="tertiary">
                                                        {currentStep.skipLabel}
                                                    </Button>
                                                )}
                                                <Button variant="primary" onClick={handleNext} size="large">
                                                    {currentStep.ctaLabel}
                                                </Button>
                                            </InlineStack>
                                        </Box>
                                    </BlockStack>
                                </Box>
                            </BlockStack>
                        </Box>
                    </Modal.Section>
                </Modal>
            </div>
        );
    };

    return renderContent();
}
