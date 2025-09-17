// src/mocks/pack.fixtures.ts
import type { Pack } from '@/types/packMarket';

const now = Date.now();
const d = (n: number) => new Date(now + n * 86_400_000).toISOString();
const h = (n: number) => new Date(now + n * 3_600_000).toISOString();

const packs: Pack[] = [
  { id: '1',  title: 'Starter Pack',        providerName: '엔터사 A', price: '9900',  slots: 300, remaining: 120, cover_image_url: null, created_at: d(-1),  starts_at: null,  status: 'ONSALE' },
  { id: '2',  title: 'Premium Pack',        providerName: '엔터사 B', price: '19900', slots: 200, remaining: 0,   cover_image_url: null, created_at: d(-2),  starts_at: null,  status: 'SOLDOUT' },
  // 리빌 예정
  { id: '3',  title: 'Limited Pack',        providerName: '엔터사 C', price: '29900', slots: 100, remaining: 80,  cover_image_url: null, created_at: d(-3),  starts_at: d(+3), status: 'SCHEDULED' },
  { id: '4',  title: 'Classic Pack',        providerName: '엔터사 A', price: '14900', slots: 150, remaining: 50,  cover_image_url: null, created_at: d(-4),  starts_at: null,  status: 'ONSALE' },
  { id: '5',  title: 'Rookie Pack',         providerName: '엔터사 D', price: '12900', slots: 120, remaining: 90,  cover_image_url: null, created_at: h(-36), starts_at: null,  status: 'ONSALE' },
  { id: '6',  title: 'Mega Pack',           providerName: '엔터사 E', price: '49900', slots: 500, remaining: 0,   cover_image_url: null, created_at: d(-7),  starts_at: null,  status: 'SOLDOUT' },
  { id: '7',  title: 'Special Pack',        providerName: '엔터사 B', price: '15900', slots: 50,  remaining: 10,  cover_image_url: null, created_at: h(-12), starts_at: null,  status: 'ONSALE' },
  // 리빌 임박
  { id: '8',  title: 'Festival Pack',       providerName: '엔터사 C', price: '21900', slots: 300, remaining: 200, cover_image_url: null, created_at: d(-5),  starts_at: d(+1), status: 'SCHEDULED' },
  { id: '9',  title: 'Anniversary Pack',    providerName: '엔터사 B', price: '10900', slots: 300, remaining: 300, cover_image_url: null, created_at: d(-9),  starts_at: null,  status: 'ONSALE' },
  { id: '10', title: 'Night Pack',          providerName: '엔터사 A', price: '17900', slots: 80,  remaining: 0,   cover_image_url: null, created_at: d(-3),  starts_at: null,  status: 'SOLDOUT' },
  // 리빌 후 24h 윈도우
  { id: '11', title: 'Reveal Window Pack',  providerName: '엔터사 E', price: '25900', slots: 200, remaining: 180, cover_image_url: null, created_at: d(-1),  starts_at: h(-12),status: 'ONSALE' },
  // 리빌 예정
  { id: '12', title: 'Teaser Pack',         providerName: '엔터사 D', price: '18900', slots: 400, remaining: 400, cover_image_url: null, created_at: d(-6),  starts_at: d(+5), status: 'SCHEDULED' },
  { id: '13', title: 'Galaxy Pack',         providerName: '엔터사 A', price: '23900', slots: 180, remaining: 60,  cover_image_url: null, created_at: d(-2),  starts_at: d(+2), status: 'SCHEDULED' },
  { id: '14', title: 'Sunrise Pack',        providerName: '엔터사 B', price: '9900',  slots: 120, remaining: 45,  cover_image_url: null, created_at: h(-20), starts_at: null,  status: 'ONSALE' },
  { id: '15', title: 'Neon Pack',           providerName: '엔터사 C', price: '27900', slots: 220, remaining: 0,   cover_image_url: null, created_at: d(-10), starts_at: null,  status: 'SOLDOUT' },
  // 리빌 예정
  { id: '16', title: 'Retro Pack',          providerName: '엔터사 D', price: '15900', slots: 140, remaining: 140, cover_image_url: null, created_at: d(-8),  starts_at: d(+4), status: 'SCHEDULED' },
  { id: '17', title: 'Wave Pack',           providerName: '엔터사 E', price: '18900', slots: 160, remaining: 30,  cover_image_url: null, created_at: d(-4),  starts_at: null,  status: 'ONSALE' },
  // 리빌 예정(수시간 후)
  { id: '18', title: 'Aurora Pack',         providerName: '엔터사 A', price: '20900', slots: 90,  remaining: 90,  cover_image_url: null, created_at: d(-3),  starts_at: h(+6), status: 'SCHEDULED' },
  { id: '19', title: 'Spark Pack',          providerName: '엔터사 B', price: '11900', slots: 110, remaining: 0,   cover_image_url: null, created_at: d(-2),  starts_at: null,  status: 'SOLDOUT' },
  { id: '20', title: 'Echo Pack',           providerName: '엔터사 C', price: '24900', slots: 130, remaining: 75,  cover_image_url: null, created_at: h(-30), starts_at: null,  status: 'ONSALE' },
  { id: '21', title: 'Vertex Pack',         providerName: '엔터사 D', price: '26900', slots: 200, remaining: 0,   cover_image_url: null, created_at: d(-11), starts_at: null,  status: 'SOLDOUT' },
  { id: '22', title: 'Pulse Pack',          providerName: '엔터사 E', price: '13900', slots: 150, remaining: 150, cover_image_url: null, created_at: d(-6),  starts_at: null,  status: 'ONSALE' },
  { id: '23', title: 'Quantum Pack',        providerName: '엔터사 A', price: '29900', slots: 300, remaining: 210, cover_image_url: null, created_at: h(-6),  starts_at: null,  status: 'ONSALE' },
  { id: '24', title: 'Nimbus Pack',         providerName: '엔터사 B', price: '17900', slots: 90,  remaining: 0,   cover_image_url: null, created_at: d(-1),  starts_at: null,  status: 'SOLDOUT' },
  { id: '25', title: 'Violet Pack',         providerName: '엔터사 C', price: '15900', slots: 80,  remaining: 55,  cover_image_url: null, created_at: d(-5),  starts_at: null,  status: 'ONSALE' },
  { id: '26', title: 'Crimson Pack',        providerName: '엔터사 D', price: '26900', slots: 70,  remaining: 0,   cover_image_url: null, created_at: d(-7),  starts_at: null,  status: 'SOLDOUT' },
  { id: '27', title: 'Azure Pack',          providerName: '엔터사 E', price: '18900', slots: 210, remaining: 210, cover_image_url: null, created_at: d(-12), starts_at: null,  status: 'ONSALE' },
  { id: '28', title: 'Blossom Pack',        providerName: '엔터사 A', price: '9900',  slots: 60,  remaining: 20,  cover_image_url: null, created_at: h(-18), starts_at: null,  status: 'ONSALE' },
  { id: '29', title: 'Meteor Pack',         providerName: '엔터사 B', price: '22900', slots: 100, remaining: 0,   cover_image_url: null, created_at: d(-3),  starts_at: null,  status: 'SOLDOUT' },
  { id: '30', title: 'Zenith Pack',         providerName: '엔터사 C', price: '31900', slots: 250, remaining: 190, cover_image_url: null, created_at: d(-2),  starts_at: null,  status: 'ONSALE' },
];


export default packs;
