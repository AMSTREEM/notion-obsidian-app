import { defineConfig } from '@playwright/test'

export default defineConfig({
 testDir:'./e2e',
 testMatch:'storybook-visual.spec.ts',
 fullyParallel:false,
 reporter:'list',
 use:{baseURL:'http://127.0.0.1:6006',headless:true,viewport:{width:1440,height:1000},trace:'retain-on-failure'},
 webServer:{command:'python3 -m http.server 6006 --directory storybook-static',url:'http://127.0.0.1:6006',reuseExistingServer:!process.env.CI,timeout:30000},
})
