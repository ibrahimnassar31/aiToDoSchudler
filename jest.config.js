export default {
  testEnvironment: 'node',
  testMatch: ['**/?(*.)+(test).[jt]s?(x)'],
  verbose: true,
  // اجعل Jest يتعامل مع .js كـ ESM
  extensionsToTreatAsEsm: ['.js'],
  transform: {}
};
