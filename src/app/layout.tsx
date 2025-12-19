import "./globals.css";
import { AppHeader } from "@/components/AppHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import { BottomNav } from "@/components/BottomNav";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

export const metadata: Metadata = {
	title: {
		default: 'Лаборатория Прозы',
		template: '%s | Лаборатория Прозы',
	},
	description: 'Авторский портал с современными прозовыми текстами, миниатюрами и письмами читателям.',
};

const inter = Inter({
	subsets: ['latin', 'cyrillic'],
	variable: '--font-inter',
	display: 'swap',
});

const palette = process.env.NEXT_PUBLIC_BRAND_PALETTE ?? "ocean";

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang='ru' data-palette={palette}>
			<body className={`min-h-screen bg-[hsl(var(--canvas))] text-foreground ${inter.variable}`}>
				<div className='page-gradient fixed inset-0 -z-10 overflow-hidden'>
					<div className='hero-blob hero-blob--primary' />
					<div className='hero-blob hero-blob--secondary' />
					<div className='hero-blob hero-blob--accent' />
				</div>
				<ThemeProvider>
					<AppHeader />
					<main className='mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-16 pt-8 sm:px-6 lg:px-0'>
						{children}
					</main>
					<BottomNav />
					<footer className='mt-auto border-t border-[hsl(var(--border))] bg-[hsl(var(--card))] py-8'>
						<div className='mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-0'>
							<p>© {new Date().getFullYear()} Лаборатория Прозы. Все права защищены.</p>
							<div className='flex gap-6 text-muted-foreground/80'>
								<a href='https://t.me' className='transition hover:text-foreground'>
									Telegram
								</a>
								<a href='https://github.com' className='transition hover:text-foreground'>
									GitHub
								</a>
							</div>
						</div>
					</footer>
				</ThemeProvider>
			</body>
		</html>
	);
}
