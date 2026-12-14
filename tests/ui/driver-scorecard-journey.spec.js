// SCENARIO: the manager looks at a driver's weekly scorecard, all the week's ratings, and an earlier week.
// Tested on the real screens (UI). Read only: nothing is saved.
//
// 1. Manager, in the web app: opens the Weekly tab of the test driver (Driver page -> Weekly), on the test week
//    CHECK: the week is "Week: <n>", "Rating: Week <n>" shows the driver's rating
//    CHECK: the ScoreCard shows Delivered, Photo-On-Delivery and POD Opps. of that week
// 2. Manager: "View all week's ratings"
//    CHECK: the rating of each week (e.g. Week 34 = 8.89, Week 33 = N/A on staging)
//    - "10 Weeks"
//    CHECK: the list goes back 9 weeks before the test week
//    - "Close"
// 3. Manager: chooses another week with a scorecard in the calendar
//    CHECK: the week is "Week: <m>", "Rating: Week <m>" shows its rating
//    CHECK: the ScoreCard shows Delivered and Photo-On-Delivery of that week
//
// Driver and weeks: test-data/<env>.json. Staging: driver 36363 of DYY1, week 34 (8.89) and week 32 (8.81) of 2026.

const { test, expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');
const DriverWeeklyPage = require('../../pages/DriverWeeklyPage');
const data = require('../../api/test-data');

const sc = data.driverScorecard;
const weekLabel = (week) => 'Week ' + String(Number(week.slice(4))); // '202634' -> 'Week 34'

test(
  "TC-01: Verify that a driver's weekly scorecard, all the week's ratings and an earlier week are shown correctly",
  { tag: ['@regression'] },
  async ({ page }) => {
    // 1. Manager: logs in and opens the Weekly tab of the test driver, on the test week
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(process.env.LOGIN_EMAIL, process.env.LOGIN_PASSWORD);
    await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });

    const weeklyPage = new DriverWeeklyPage(page);
    await weeklyPage.open(sc.driverId);
    // The page opens on the latest week: go to the test week if a newer week was uploaded since
    if ((await weeklyPage.weekButton.innerText()).trim() !== 'Week: ' + Number(sc.week.slice(4))) {
      await weeklyPage.chooseWeekByDate(sc.weekDay);
    }
    await expect(weeklyPage.weekButton).toHaveText('Week: ' + Number(sc.week.slice(4)));
    await expect(weeklyPage.ratingBox).toContainText('Rating: ' + weekLabel(sc.week));
    await expect(weeklyPage.ratingBox).toContainText(sc.rating);
    await expect(weeklyPage.scoreRow('Delivered')).toContainText(sc.scorecard.delivered);
    await expect(weeklyPage.scoreRow('Photo-On-Delivery')).toContainText(sc.scorecard.pod);
    await expect(weeklyPage.scoreRow('POD Opps.')).toContainText(sc.scorecard.pod_opps);

    // 2. Manager: "View all week's ratings" (6 weeks), then "10 Weeks"
    await weeklyPage.allRatingsButton.click();
    for (const [number, rating] of Object.entries(sc.history)) {
      await expect(weeklyPage.ratingRow('Week ' + Number(number))).toContainText(rating);
    }
    await page.getByRole('button', { name: '10 Weeks' }).click();
    await expect(weeklyPage.ratingRow(weekLabel(data.weeksUpTo(sc.week, 10)[0]))).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(weeklyPage.ratingsWindow).toHaveCount(0);

    // 3. Manager: chooses another week with a scorecard in the calendar
    const other = sc.otherWeek;
    await weeklyPage.chooseWeekByDate(other.day);
    await expect(weeklyPage.weekButton).toHaveText('Week: ' + Number(other.week.slice(4)));
    await expect(weeklyPage.ratingBox).toContainText('Rating: ' + weekLabel(other.week));
    await expect(weeklyPage.ratingBox).toContainText(other.rating);
    await expect(weeklyPage.scoreRow('Delivered')).toContainText(other.delivered);
    await expect(weeklyPage.scoreRow('Photo-On-Delivery')).toContainText(other.pod);
  },
);
