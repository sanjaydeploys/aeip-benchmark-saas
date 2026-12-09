// baseline-load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 }, // ramp-up to 50 users
    { duration: '3m', target: 50 }, // stay at 50
    { duration: '1m', target: 0 },  // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(99)<200'], // 99% < 200ms
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/tasks`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
