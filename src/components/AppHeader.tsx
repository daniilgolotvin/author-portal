import { HeaderClient } from '@/components/HeaderClient';
import { getAuthSession } from '@/server/auth';
import Image from 'next/image';
import Link from 'next/link';

export async function AppHeader() {
	const session = await getAuthSession();
	const role = session?.user.role;
	const canManage = role === 'AUTHOR' || role === 'ADMIN';

	return (
		<header className='sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]/90 backdrop-blur'>
			<div className='mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-0'>
				<Link href='/' className='flex items-center gap-3'>
					<span className='rounded-2xl bg-primary/10 text-primary shadow-sm shadow-primary/30'>
						<Image
							src='/logo.svg'
							alt='Логотип Лаборатории Прозы'
							width={34}
							height={34}
							priority
						/>
					</span>
					<div>
						<p className='text-base font-semibold tracking-tight text-foreground'>
							Лаборатория Прозы
						</p>
						<p className='text-xs text-muted-foreground'>Проза · Письма · Очерки</p>
					</div>
				</Link>
				<HeaderClient session={session} canManage={canManage} />
			</div>
		</header>
	);
}
