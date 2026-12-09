module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000'],
      numberOfRuns: 3,
    },
    assert: {
      preset: 'lighthouse:no-pwa',
      assertions: {
        'performance': ['error', {minScore: 0.95}],
        'accessibility': ['error', {minScore: 0.95}],
        'best-practices': ['error', {minScore: 0.95}],
        'seo': ['error', {minScore: 0.90}],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
