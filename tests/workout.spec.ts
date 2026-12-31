import { test, expect, type Page } from "@playwright/test";
import { localDay, shift } from "../src/model";
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click({ timeout: 4500 });
async function capture(p: Page, tag: string) {
  await p.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      p.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    )
    .toBe(true);
  if (!process.env.CI) {
    await p.waitForTimeout(400);
    await p.screenshot({
      path: "test-results/" + tag + p.viewportSize()!.width + ".png",
      fullPage: false,
    });
  }
}
async function create(p: Page, name: string) {
  await p.getByPlaceholder("Enter your first name").fill(name);
  await p.getByLabel("Height in feet").fill("5");
  await p.getByLabel("Additional inches").fill("9");
  await click(p, "Metric");
  await expect(p.getByLabel("Height in centimeters")).toHaveValue("175.3");
  await click(p, "Continue");
  await p.getByRole("button", { name: /Build muscle/ }).click();
  await click(p, "Continue");
  for (const b of await p
    .locator(".dayPicker button[aria-pressed=false]")
    .all()
    .then(async (bs) => Promise.all(bs.map((b) => b.textContent()))))
    await click(p, b!);
  await click(p, "Continue");
  await click(p, "Create my plan");
  await expect(p.getByRole("heading", { name: "Hi, " + name })).toBeVisible();
}
test("profile gate, timers, offline reload and live workout", async ({
  page: p,
  context,
}) => {
  await p.goto("./");
  await capture(p, "profile");
  await create(p, "Taylor");
  await capture(p, "today");
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await click(p, "Start workout");
  await click(p, "Time Standing march");
  await expect(p.locator(".countdown")).toContainText("Standing march");
  await click(p, "Standing march set 1 done");
  await p
    .getByLabel(/set 1 load/)
    .first()
    .fill("25");
  await p.locator(".done").nth(1).click();
  await expect(p.locator(".countdown")).toContainText("Rest");
  await click(p, "Pause");
  await capture(p, "live");
  await context.setOffline(true);
  await p.reload();
  await p.getByRole("button", { name: /Resume / }).click({ timeout: 4500 });
  await expect(p.getByLabel(/set 1 load/).first()).toHaveValue("25");
  await click(p, "Resume");
  p.once("dialog", (d) => d.accept());
  await click(p, "Finish workout");
  await expect(p.getByRole("status")).toContainText("Workout complete");
  await p.locator("summary").click();
  await expect(p.getByText(/25 kg/)).toBeVisible();
  await capture(p, "history");
});
test("schedule, custom equipment, backfill and local profile isolation", async ({
  page: p,
}) => {
  await p.goto("./");
  await create(p, "Taylor");
  await p.getByRole("navigation").getByText("Schedule").click();
  await click(p, "Edit session");
  await p.getByLabel("Workout", { exact: true }).selectOption("Cardio");
  await p.getByLabel("Start time").fill("13:30");
  await click(p, "Save session");
  await expect(p.locator(".hero")).toContainText("1:30 PM");
  await click(p, "Equipment");
  await click(p, "Add equipment");
  await p.getByLabel("Equipment name").fill("My rower");
  await click(p, "rowing machine");
  await click(p, "Save equipment");
  await p.reload();
  await click(p, "Equipment");
  await expect(p.getByRole("button", { name: /^My rower/ })).toBeVisible();
  await click(p, "Progress");
  await click(p, "Log workout");
  await p.getByLabel("Date", { exact: true }).fill(shift(localDay(), -2));
  await p.getByLabel("Workout name").fill("Lake day");
  await p.getByLabel("Choose exercise").selectOption("Indoor rowing");
  await click(p, "Add");
  await click(p, "Save workout");
  await expect(p.locator("summary")).toContainText("Lake day");
  await click(p, "Profile");
  await click(p, "Create profile");
  await create(p, "Morgan");
  await click(p, "Progress");
  await expect(p.locator("summary")).toHaveCount(0);
  await click(p, "Profile");
  await click(p, "Taylor");
  await click(p, "Progress");
  await expect(p.locator("summary")).toContainText("Lake day");
});
