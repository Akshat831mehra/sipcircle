export const JAIPUR_LOCALITIES = [
  'C-Scheme',
  'Malviya Nagar',
  'Vaishali Nagar',
  'Raja Park',
  'Mansarovar',
  'Jagatpura',
  'Tonk Road',
  'Civil Lines',
  'MI Road',
  'Bani Park',
  'Shyam Nagar',
  'Nirman Nagar',
] as const;

export const SITE = {
  name: 'SipCircle',
  tagline: 'One membership. Multiple cafés. One Jaipur coffee community.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  email: 'hello@sipcircle.in',
  city: 'Jaipur',
};

export const HOME_MARQUEE = [
  'One membership',
  '12 preview cafés',
  '12 Jaipur neighbourhoods',
  'Speciality coffee',
  'No fixed café fee',
  'Made for Jaipur',
];
