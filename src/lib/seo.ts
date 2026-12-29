import { profile, research, site } from './content';

/** Schema.org ProfilePage + Person. Absolute URLs are only emitted when a site URL is configured. */
export function personJsonLd(siteUrl: URL | undefined, imageUrl?: string) {
  const email = profile.contact.email;
  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: profile.name.display,
    honorificSuffix: 'Ph.D.',
    jobTitle: profile.title,
    email: `mailto:${email}`,
    worksFor: {
      '@type': 'CollegeOrUniversity',
      name: profile.institution.name,
      ...(profile.institution.url ? { url: profile.institution.url } : {}),
    },
    affiliation: {
      '@type': 'Organization',
      name: profile.department,
      parentOrganization: { '@type': 'CollegeOrUniversity', name: profile.institution.name },
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tehran',
      addressCountry: 'IR',
    },
    alumniOf: [
      ...new Set(profile.education.map((e) => e.organization.name)),
    ].map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    knowsAbout: research.interests.map((i) => i.title),
  };
  if (profile.contact.telephone) person.telephone = profile.contact.telephone;
  if (profile.contact.fax) person.faxNumber = profile.contact.fax;
  if (imageUrl) person.image = imageUrl;
  if (profile.profiles.length) person.sameAs = profile.profiles.map((p) => p.url);
  if (siteUrl) person.url = siteUrl.href;

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    ...(siteUrl ? { url: siteUrl.href } : {}),
    name: site.title,
    description: site.description,
    mainEntity: person,
  };
}
