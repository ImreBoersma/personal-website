import type { Metadata } from "next";
import Image from "next/image";
import { Markdown } from "@/components/atoms/Markdown";
import {
	type ExperienceItem,
	getEducation,
	getExperience,
	getProfile,
	getProjects,
	getSkills,
} from "@/lib/content";

// Source of the downloadable PDF: run `npm run cv` while the server is running.
export const metadata: Metadata = {
	title: "CV Imre Boersma",
	robots: { index: false },
};

const printCss = `
@page { size: A4; margin: 14mm 0; }
@page :first { margin-top: 0; }
body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

function Section({
	title,
	dot,
	children,
}: {
	title: string;
	dot: string;
	children: React.ReactNode;
}) {
	return (
		<section className="mt-4">
			<h2 className="mb-3 flex break-after-avoid items-center gap-2 font-display text-xs font-extrabold uppercase tracking-[0.16em] text-ink-soft">
				<span className={`h-2 w-2 rounded-full ${dot}`} />
				{title}
			</h2>
			<div className="space-y-2">{children}</div>
		</section>
	);
}

function Card({
	title,
	period,
	meta,
	children,
}: {
	title: string;
	period?: string;
	meta: string;
	children: React.ReactNode;
}) {
	return (
		<article className="break-inside-avoid rounded-2xl border border-line bg-mist px-5 py-2">
			<div className="flex items-start justify-between gap-2">
				<h3 className="font-display font-extrabold">
					{title}{" "}
					<span className="font-body font-normal text-ink-faint">· {meta}</span>
				</h3>
				{period && (
					<span className="shrink-0 rounded-full border border-line bg-white px-2.5 py-0.5 font-display text-[11px] font-bold text-ink-faint">
						{period}
					</span>
				)}
			</div>
			<div className="mt-0.5 text-ink-soft">{children}</div>
		</article>
	);
}

function Job({ item }: { item: ExperienceItem }) {
	return (
		<Card
			title={`${item.role} · ${item.company}`}
			period={item.period}
			meta={item.location}
		>
			<Markdown>{item.summary}</Markdown>
		</Card>
	);
}

const withoutScheme = (url: string) => url.replace(/^https:\/\/(www\.)?/, "");

export default async function Cv() {
	const [profile, projects, skills, experience, education] = await Promise.all([
		getProfile(),
		getProjects(),
		getSkills(),
		getExperience(),
		getEducation(),
	]);
	const { landing } = profile;
	const isInternship = (item: ExperienceItem) =>
		/stage|stagiair|trainee/i.test(item.role);

	return (
		<main className="relative mx-auto w-[210mm] overflow-hidden bg-white px-[20mm] pb-6 text-[12px] leading-4 text-ink">
			<style>{printCss}</style>
			<div className="absolute -top-16 -left-16 h-36 w-36 rounded-full bg-coral" />
			<div className="absolute -top-28 -right-24 h-60 w-60 rounded-full bg-amber" />

			<header className="relative flex items-center justify-between gap-8 pt-[16mm]">
				<div>
					<h1 className="font-display text-5xl font-black tracking-tight">
						{profile.name}
					</h1>
					<p className="mt-4 font-display text-lg font-bold">
						{landing.landingCopy.role}
						<span className="font-normal text-ink-faint">
							{" "}
							· {landing.location}
						</span>
					</p>
					<p className="mt-2 text-brand">
						<a href={`mailto:${landing.email}`}>{landing.email}</a>
						<br />
						<a href="https://imreboersma.nl">imreboersma.nl</a> ·{" "}
						<a href={landing.github}>{withoutScheme(landing.github)}</a>
					</p>
				</div>
				<div className="shrink-0 rounded-full bg-brand p-5">
					<Image
						src={landing.headshot}
						alt={`Portretfoto van ${profile.name}`}
						width={150}
						height={150}
						priority
						className="aspect-square rounded-full object-cover"
					/>
				</div>
			</header>

			<Section title="Profiel" dot="bg-coral">
				<p className="text-ink-soft">{landing.landingCopy.sub}</p>
			</Section>
			<Section title="Werkervaring" dot="bg-brand">
				{experience
					.filter((item) => !isInternship(item))
					.map((item) => (
						<Job key={item.company} item={item} />
					))}
			</Section>
			<Section title="Stages" dot="bg-amber">
				{experience.filter(isInternship).map((item) => (
					<Job key={item.company} item={item} />
				))}
			</Section>
			<Section title="Vaardigheden" dot="bg-sun">
				{skills.map((group) => (
					<p key={group.title} className="rounded-full bg-mist px-5 py-1">
						<strong className="inline-block w-28 font-display">
							{group.title}:
						</strong>
						{group.items.join(", ")}
					</p>
				))}
			</Section>
			<Section title="Opleiding" dot="bg-coral">
				{education.map((item) => (
					<Card
						key={item.title}
						title={item.title}
						period={item.period}
						meta={item.institution}
					>
						<p>{item.details}</p>
					</Card>
				))}
			</Section>
			<Section title="Projecten" dot="bg-brand">
				<div className="grid grid-cols-2 gap-2">
					{projects.map((project) => (
						<Card
							key={project.title}
							title={project.title}
							meta={[project.role, project.stack.join(", ")]
								.filter(Boolean)
								.join(" · ")}
						>
							<p>{project.description}</p>
						</Card>
					))}
				</div>
			</Section>
			<Section title="Over mij" dot="bg-amber">
				<Markdown className="space-y-2 text-ink-soft">
					{profile.about.body}
				</Markdown>
			</Section>
		</main>
	);
}
