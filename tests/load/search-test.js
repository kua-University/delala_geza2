import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 50 },   // Ramp up to 50 users
    { duration: '2m', target: 50 },     // Stay at 50 users
    { duration: '30s', target: 200 },   // Ramp up to 200 users
    { duration: '3m', target: 200 },    // Stay at 200 users
    { duration: '30s', target: 500 },   // Ramp up to 500 users (ASR BK-02)
    { duration: '5m', target: 500 },    // Stay at 500 users
    { duration: '30s', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000', 'p(99)<5000'], // 95% under 3s, 99% under 5s
    errors: ['rate<0.05'], // Less than 5% errors
  },
};

export default function () {
  const searchQueries = [
    'apartment in Bole',
    'house in Kazanchis',
    'Mekele',
    'condo',
    'furnished apartment'
  ];
  
  const query = searchQueries[Math.floor(Math.random() * searchQueries.length)];
  const radius = Math.floor(Math.random() * 50) + 1;
  
  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const searchResponse = http.get(
    `http://localhost:5000/api/search?q=${encodeURIComponent(query)}&radius=${radius}&limit=20`,
    params
  );
  
  check(searchResponse, {
    'search status is 200': (r) => r.status === 200,
    'search response has data': (r) => JSON.parse(r.body).data !== undefined,
    'search response time < 600ms': (r) => r.timings.duration < 600,
  }) || errorRate.add(1);
  
  // Random think time between requests
  sleep(Math.random() * 3 + 1);
}