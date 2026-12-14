// The Weekly tab of a driver's page (Driver page -> Weekly): the week's rating, the ScoreCard of the week, the week
// picker and the "View all week's ratings" window
class DriverWeeklyPage {
  constructor(page) {
    this.page = page;
    // The button at the top right, for example "Week: 34". It opens a calendar to choose another week.
    this.weekButton = page.getByRole('button', { name: /^Week: \d+$/ });
    // "Rating: Week 34" and its value, for example 8.89
    this.ratingBox = page.getByText(/^Rating: Week \d+$/).locator('..');
    this.allRatingsButton = page.getByRole('button', {
      name: /View all week/i,
    });
    // The "View all week's ratings" window
    this.ratingsWindow = page.getByRole('presentation');
  }

  // Opens the Weekly tab of a driver. Waits for the week's rating: the page shows it last.
  async open(driverId) {
    const rating = this.page.waitForResponse((response) =>
      response.url().includes('/driver_rating/v2/get_driver_rating?'),
    );
    await this.page.goto('/driver/weekly/' + driverId);
    await rating;
  }

  // A row of the ScoreCard table, for example scoreRow('Delivered') -> "Delivered 1134"
  scoreRow(metric) {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('cell', { name: metric, exact: true }),
    });
  }

  // Chooses another week: opens the calendar and clicks a day of that week (for example 5 = 5 August 2026, week 32)
  async chooseWeekByDay(day) {
    await this.weekButton.click();
    await this.page
      .getByRole('gridcell', { name: String(day), exact: true })
      .click();
  }

  // Chooses the week of a date ('2026-04-29'): opens the calendar, goes back or forward to its month, clicks the day
  async chooseWeekByDate(date) {
    const [year, month, day] = date.split('-').map(Number);
    const wanted = new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }); // e.g. "April 2026"
    await this.weekButton.click();
    const header = this.page.getByText(/^[A-Z][a-z]+ \d{4}$/).first();
    await header.waitFor();
    for (let i = 0; i < 24 && (await header.innerText()).trim() !== wanted; i++) {
      const shown = new Date((await header.innerText()).trim() + ' 1 UTC');
      const back = shown > new Date(Date.UTC(year, month - 1, 1));
      await this.page.getByRole('button', { name: back ? /previous month/i : /next month/i }).click();
      await this.page.waitForTimeout(300);
    }
    // While the calendar slides, two months are on screen: the day is found by its date (midnight in the
    // browser's time zone), not by its number
    const timestamp = await this.page.evaluate(
      ([y, m, d]) => new Date(y, m - 1, d).getTime(),
      [year, month, day],
    );
    await this.page.locator(`[role="gridcell"][data-timestamp="${timestamp}"]`).click();
  }

  // A row of the "View all week's ratings" window, for example ratingRow('Week 34') -> "Week 34 8.89"
  ratingRow(week) {
    return this.ratingsWindow.getByText(week, { exact: true }).locator('..');
  }
}

module.exports = DriverWeeklyPage;
