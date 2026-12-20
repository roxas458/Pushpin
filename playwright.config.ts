import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',
 fullyParallel:false,
 workers:1,
 retries:0,
 use:{baseURL:'http://localhost:3000',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}}],
 webServer:{command:'npm start',url:'http://localhost:3000/api/health',timeout:120000,reuseExistingServer:false,env:{APP_ORIGIN:'http://localhost:3000'}}
});
