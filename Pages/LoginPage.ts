import { Locator, Page } from "@playwright/test";

export default class LoginPage {

    readonly page: Page;
    readonly username: Locator;
    readonly password: Locator;
    readonly loginbtn: Locator;


    constructor(page: Page) {

        this.page = page;
        this.username = page.locator('input[name="username"]');
        this.password = page.locator('input[name="password"]');
        this.loginbtn = page.locator('button[type="submit"]');

    }
    async gotoorangehrm() {
        const loginUrl = process.env.BASE_URL
            ?? 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
        await this.page.goto(loginUrl);
        await this.username.waitFor({ state: 'visible' });
    }


    async loginintoorangehrm(username: string, password: string) {

        await this.username.fill(username);
        await this.password.fill(password);
        await this.loginbtn.click();


    }
}