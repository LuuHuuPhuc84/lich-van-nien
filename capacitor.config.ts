import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'vn.lichvannien.app',
  appName: 'Lịch Vạn Niên Việt',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    backgroundColor: '#FFFBF2'
  }
};

export default config;
