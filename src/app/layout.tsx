import React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { ThemeProvider } from "@/components/layout/theme-provider"
import { SITE_METADATA } from "@/lib/site-metadata"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { AccessibilityProvider } from "@/contexts/accessibility-context"
import { NavigationHubProvider } from "@/contexts/navigation-hub-context"
import { ProjectModalProvider } from "@/contexts/project-modal-context"
import { ClientShell } from "@/components/layout/client-shell"
import { ChromeEffects } from "@/components/layout/chrome-effects"

import "./globals.css"

const inter = Inter({
	subsets: ["latin"],
	weight: ["300", "400", "500", "600"],
	variable: "--font-inter",
	display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
	subsets: ["latin"],
	weight: ["400", "500", "600"],
	variable: "--font-jetbrains",
	display: "swap",
})

export const metadata: Metadata = {
	metadataBase: new URL(SITE_METADATA.siteUrl),
	title: {
		default: SITE_METADATA.title,
		template: `%s | ${SITE_METADATA.title}`,
	},
	description: SITE_METADATA.description,
	keywords: SITE_METADATA.keywords,
	authors: [{ name: "Krishna Nivja", url: SITE_METADATA.siteUrl }],
	creator: "Krishna Nivja",
	openGraph: {
		type: "website",
		locale: "en_US",
		url: SITE_METADATA.siteUrl,
		siteName: SITE_METADATA.siteName,
		title: SITE_METADATA.title,
		description: SITE_METADATA.description,
		images: [
			{
				url: "/og-image.png", // need to be changed
				width: 1200,
				height: 630,
				alt: SITE_METADATA.title,
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: SITE_METADATA.title,
		description: SITE_METADATA.description,
		images: ["/og-image.png"], // need to be changed
	},
	icons: {
		icon: SITE_METADATA.favicon,
		shortcut: SITE_METADATA.favicon,
		apple: SITE_METADATA.favicon,
	},
	alternates: {
		canonical: "/",
	},
}

export const viewport: Viewport = {
	themeColor: "#ffffff",
}

const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			"@id": `${SITE_METADATA.siteUrl}/#website`,
			"url": SITE_METADATA.siteUrl,
			"name": SITE_METADATA.siteName,
			"description": SITE_METADATA.description,
			"publisher": {
				"@id": `${SITE_METADATA.siteUrl}/#person`
			},
			"inLanguage": "en-US"
		},
		{
			"@type": "Person",
			"@id": `${SITE_METADATA.siteUrl}/#person`,
			"name": "Krishna Nivja",
			"url": SITE_METADATA.siteUrl,
			"image": {
				"@type": "ImageObject",
				"@id": `${SITE_METADATA.siteUrl}/#logo`,
				"url": `${SITE_METADATA.siteUrl}${SITE_METADATA.logo}`,
				"contentUrl": `${SITE_METADATA.siteUrl}${SITE_METADATA.logo}`,
				"caption": "Krishna Nivja"
			},
			"logo": {
				"@id": `${SITE_METADATA.siteUrl}/#logo`
			},
			"sameAs": [
				SITE_METADATA.social.github,
				SITE_METADATA.social.linkedin,
				SITE_METADATA.social.discord
			],
			"jobTitle": "AI/ML Engineer"
		}
	]
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html
			lang="en"
			className={`${inter.variable} ${jetbrainsMono.variable}`}
			suppressHydrationWarning
		>
			<head>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
				/>
			</head>
			<body className="font-sans antialiased" suppressHydrationWarning>
				<ThemeProvider
					attribute="class"
					defaultTheme="light"
					enableSystem={false}
					storageKey="krishna-theme"
					disableTransitionOnChange
				>
					<AccessibilityProvider>
						<NavigationHubProvider>
							<ProjectModalProvider>
								<ChromeEffects />
								<ClientShell>
									{children}
								</ClientShell>
							</ProjectModalProvider>
						</NavigationHubProvider>
					</AccessibilityProvider>
				</ThemeProvider>
				<SpeedInsights />
				<Analytics />
			</body>
		</html>
	);
}
