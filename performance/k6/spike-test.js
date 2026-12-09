// spike-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 }, // normal load
    { duration: '15s', target: 200 }, // spike 10x
    { duration: '45s', target: 20 }, // back to normal
  ],
  thresholds: {
    http_req_duration: ['p(99)<300'],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/tasks`);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(0.5);
}
