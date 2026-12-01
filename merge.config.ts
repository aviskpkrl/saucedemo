// Used by `playwright merge-reports` in the nightly workflow to combine shard blobs.
export default {
  testDir: './tests',
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
};
