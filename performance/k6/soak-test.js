// soak-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10m', target: 30 }, // ramp-up
    { duration: '2h', target: 30 }, // sustained load
    { duration: '10m', target: 0 },  // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(99)<250'],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/tasks`);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
