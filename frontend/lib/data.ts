export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: { name: string; role: string };
  image: string;
  sections: Array<{ heading: string; body: string }>;
}

export interface SpaService {
  slug: string;
  title: string;
  desc: string;
  longDesc: string;
  time: string;
  price: string;
  priceNumeric: number;
  color: string;
  image: string;
  highlights: string[];
}

export interface StoreLocation {
  id: string;
  city: string;
  country: string;
  name: string;
  address: string;
  hours: string;
  phone: string;
  mapUrl: string;
}

export interface CareerJob {
  id: string;
  title: string;
  dept: string;
  loc: string;
  type: string;
  summary: string;
  requirements: string[];
}
