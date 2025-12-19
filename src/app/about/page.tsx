import Link from 'next/link';

export const metadata = {
	title: 'Об авторе',
};

const stats = [
	{ label: 'Публикаций', value: '200+' },
	{ label: 'Писем читателей', value: '3k+' },
	{ label: 'Лет в прозе', value: '12' },
	{ label: 'Городов вдохновения', value: '18' },
];

const themes = ['Городская проза', 'Письма', 'Документальные зарисовки', 'Микрорассказы', 'Путевые заметки', 'Эссе о памяти'];

export default function AboutPage() {
	return (
		<div className='space-y-10'>
			<section className='glass-card grid gap-8 px-8 py-10 lg:grid-cols-[2fr,1fr]'>
				<div className='space-y-6'>
					<p className='text-sm uppercase tracking-[0.3em] text-primary'>Об авторе</p>
					<h1 className='text-4xl font-bold text-slate-900'>
						Привет! Я Александр — автор прозы и куратор этого портала.
					</h1>
					<p className='text-lg text-muted-foreground'>
						Пишу рассказы, письма и миниатюры о городе, людях и их привычках. Мне важно фиксировать
						повседневность, чтобы она превращалась в истории — светлые, иногда пронзительные, но всегда
						честные по отношению к читателю.
					</p>
					<div className='flex flex-wrap gap-3 text-sm text-muted-foreground'>
						<span>Санкт-Петербург, Россия</span>
						<span>·</span>
						<span>Писатель, редактор</span>
					</div>
					<div className='flex flex-wrap gap-3 text-sm text-muted-foreground'>
						<a className='font-semibold text-primary hover:underline' href='https://t.me'>
							Telegram
						</a>
						<a className='font-semibold text-primary hover:underline' href='https://github.com'>
							GitHub
						</a>
						<a className='font-semibold text-primary hover:underline' href='https://proza.ru'>
							Prosa.ru
						</a>
					</div>
				</div>
				<div className='rounded-3xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-8 shadow-inner'>
					<h2 className='text-lg font-semibold text-slate-900'>Статистика</h2>
					<div className='mt-6 grid gap-4'>
						{stats.map(stat => (
							<div
								key={stat.label}
								className='rounded-2xl border border-white/70 bg-white px-5 py-4 shadow'
							>
								<p className='text-2xl font-bold'>{stat.value}</p>
								<p className='text-sm text-muted-foreground'>{stat.label}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className='grid gap-8 lg:grid-cols-[2fr,1fr]'>
				<article className='space-y-6 rounded-3xl border border-white/80 bg-white/90 p-8 shadow-sm shadow-slate-200/70'>
					<h2 className='text-2xl font-semibold text-slate-900'>История</h2>
					<p className='text-muted-foreground'>
						Я начал писать больше десяти лет назад — с коротких писем друзьям, которые позже превратились
						в прозаические зарисовки. От любительских подборок я перешёл к регулярным публикациям и
						живым выступлениям на литературных вечерах.
					</p>
					<p className='text-muted-foreground'>
						Сейчас мои тексты — это наблюдения за городом, поездки в провинцию, разговоры с незнакомцами и
						маленькие бытовые открытия. Я верю, что проза начинается в деталях, которые легко пропустить.
					</p>
					<blockquote className='rounded-2xl border border-primary/20 bg-primary/5 px-6 py-4 text-lg italic text-primary'>
						«Проза — это способ остановить время и дать голос тому, что обычно остаётся за кадром».
					</blockquote>
					<p className='text-muted-foreground'>
						Свободное время провожу в поездках без маршрута, веду тетради наблюдений и переписываюсь с
						читателями. Иногда публикую рукописи в закрытой рассылке, чтобы делиться материалами до релиза.
					</p>
				</article>
				<aside className='space-y-6 rounded-3xl border border-white/80 bg-white/90 p-8 shadow-sm shadow-slate-200/70'>
					<h3 className='text-xl font-semibold text-slate-900'>Темы и форматы</h3>
					<div className='flex flex-wrap gap-3'>
						{themes.map(theme => (
							<span
								key={theme}
								className='rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-sm font-medium text-slate-600'
							>
								{theme}
							</span>
						))}
					</div>
					<div className='rounded-2xl border border-slate-200 bg-slate-50/70 p-6'>
						<p className='text-sm font-semibold uppercase tracking-widest text-primary'>Подписка</p>
						<h4 className='mt-2 text-lg font-semibold text-slate-900'>Оставайтесь на связи</h4>
						<p className='text-sm text-muted-foreground'>
							Получайте свежие тексты и черновые отрывки до публикации. Только проза и никакого спама.
						</p>
						<Link
							href='/contact'
							className='mt-4 inline-flex text-sm font-semibold text-primary hover:underline'
						>
							Написать автору →
						</Link>
					</div>
				</aside>
			</section>
		</div>
	);
}
