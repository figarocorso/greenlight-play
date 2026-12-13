import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");
const OUT_DIR =
  process.env.VISUAL_OUT_DIR ??
  path.join(ROOT, "notes", "visual-screenshots");

const CHROME_PATH = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      const filePath = path.join(
        DIST_DIR,
        urlPath === "/" ? "index.html" : urlPath
      );
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
      });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function assertNoOverflow(page, label) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  if (scrollWidth > innerWidth + 1) {
    throw new Error(
      `Horizontal overflow on ${label}: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`
    );
  }
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    throw new Error("dist/index.html not found. Run `npm run build` first.");
  }

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const errors = [];

  try {
    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "es-ES",
      acceptDownloads: true,
    });
    const page = await mobile.newPage();
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    // 1. Intro Screen (wait for choreographed 4-message entrance + CTA)
    await page.goto(url, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: /Consentimiento sexual/i }).waitFor();
    await page.waitForTimeout(2700);
    await assertNoOverflow(page, "intro-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "01-intro-mobile.png"),
      fullPage: true,
    });

    // 2. Step 1: Identity
    await page.getByRole("button", { name: /Empezar mi tarjeta/i }).click();
    await page.getByRole("heading", { name: /Cómo quieres aparecer/i }).waitFor();
    await page.waitForTimeout(850);
    await assertNoOverflow(page, "step1-identity-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "02-step1-identity-mobile.png"),
      fullPage: true,
    });

    // 3. Step 2: My Body (custom minimal vector icons + 6-segment bar!)
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page.getByRole("heading", { name: /zonas de TU cuerpo/i }).waitFor();
    await page.waitForTimeout(850);
    await page.getByRole("button", { name: /Pene/i }).click();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "step3-my-body-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "04-step3-my-body-mobile.png"),
      fullPage: true,
    });

    // Step 4: Other Bodies -> add Vagina
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page.getByRole("heading", { name: /otras personas/i }).waitFor();
    await page.getByRole("button", { name: /Vagina/i }).click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Step 5 (Receive): Mouth -> select Mouth
    await page.getByRole("heading", { name: /En MI boca/i }).waitFor();
    await page.getByRole("button", { name: /Boca y labios/i }).click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Step 5 (Receive): Neck -> select Fluidos del clímax
    await page.getByRole("heading", { name: /En MI cuello/i }).waitFor();
    await page.getByRole("button", { name: /Fluidos del clímax/i }).click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Step 5 (Receive): Penis -> Vagina (auto-protected!)
    await page.getByRole("heading", { name: /En MI pene/i }).waitFor();
    await page.getByRole("button", { name: /Vagina/i }).click();
    await page.getByRole("button", { name: /Vagina: Sí/i }).waitFor();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "step5-receive-protection-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "05-step5-receive-protection-mobile.png"),
      fullPage: true,
    });

    // Step 6 (Give Tools): Mis manos y dedos
    await page.getByRole("button", { name: /Continuar/i }).click();
    await page
      .getByRole("heading", { name: /Con TUS manos, ¿dónde quieres tocar/i })
      .waitFor();
    await page.getByRole("button", { name: /Cuello/i }).click();
    await page.getByRole("button", { name: /Vagina/i }).click();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "step6-give-tools-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "06-step6-give-tools-mobile.png"),
      fullPage: true,
    });

    // Advance through remaining Give Tool screens until Stopword
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(650);
      const stopwordVisible = await page
        .getByRole("heading", { name: /Rojo para todo/i })
        .isVisible();
      if (stopwordVisible) break;
      await page.getByRole("button", { name: /Continuar|Saltar/i }).click();
    }

    await page.getByRole("heading", { name: /Rojo para todo/i }).waitFor();
    await page.waitForTimeout(850);
    await page.screenshot({
      path: path.join(OUT_DIR, "06b-stopword-mobile.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Limits: Protection (Verde/Rojo tiles, vagina & anus ON by default)
    await page.getByRole("heading", { name: /Dónde usamos protección/i }).waitFor();
    await page.waitForTimeout(850);
    await page.screenshot({
      path: path.join(OUT_DIR, "06c-limits-protection-mobile.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Limits: Marks (Verde/Rojo tiles, soft_hidden ON by default)
    await page.getByRole("heading", { name: /marcas en la piel/i }).waitFor();
    await page.waitForTimeout(850);
    await page.screenshot({
      path: path.join(OUT_DIR, "06d-limits-marks-mobile.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Limits: Media (Acepto fotos / Acepto vídeos + reactive own-phone tip!)
    await page.getByRole("heading", { name: /Fotos o vídeos/i }).waitFor();
    await page.waitForTimeout(850);
    const tipLocator = page.getByText(/Si sales tú, mejor con tu móvil/i);
    if (await tipLocator.isVisible()) {
      errors.push("Media own-phone tip should be hidden when both photos & videos are OFF");
    }
    await page.getByRole("button", { name: /Acepto fotos/i }).click();
    await tipLocator.waitFor({ state: "visible" });
    await page.waitForTimeout(300);
    await assertNoOverflow(page, "limits-media-tip-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "06e-limits-media-tip-mobile.png"),
      fullPage: true,
    });
    // Turn it back OFF and confirm tip hides
    await page.getByRole("button", { name: /Acepto fotos/i }).click();
    await tipLocator.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Limits: Restraints ("Atar" + reactive flashlight & safety shears tip!)
    await page.getByRole("heading", { name: /Jugamos a atar/i }).waitFor();
    await page.waitForTimeout(850);
    const restraintTip = page.getByText(/linterna y unas tijeras/i);
    if (await restraintTip.isVisible()) {
      errors.push("Restraints safety tip should be hidden when both options are OFF");
    }
    await page.getByRole("button", { name: /Manos y\/o brazos/i }).click();
    await restraintTip.waitFor({ state: "visible" });
    await page.waitForTimeout(300);
    await assertNoOverflow(page, "limits-restraints-tip-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "06e2-limits-restraints-tip-mobile.png"),
      fullPage: true,
    });
    // Turn OFF to confirm tip hides, then ON again so final card displays the pill & safety tip
    await page.getByRole("button", { name: /Manos y\/o brazos/i }).click();
    await restraintTip.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /Manos y\/o brazos/i }).click();
    await restraintTip.waitFor({ state: "visible" });
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Acabando: Final care tiles (Cyan theme)
    await page.getByRole("heading", { name: /Últimos mimos y cuidados/i }).waitFor();
    await page.waitForTimeout(850);
    await page.getByRole("button", { name: /check-ins/i }).click();
    await page.getByRole("button", { name: /aftercare/i }).click();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "care-final-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "06f-care-final-mobile.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: /Ver mi tarjeta/i }).click();

    await page.getByRole("button", { name: /Compartir imagen/i }).waitFor();
    await page.waitForTimeout(350);
    await assertNoOverflow(page, "final-card-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "07-final-card-mobile.png"),
      fullPage: true,
    });

    // 8. Actually download and save the real exported WhatsApp PNG from Canvas!
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Descargar PNG/i }).click(),
    ]);
    await download.saveAs(path.join(OUT_DIR, "08-exported-whatsapp-card.png"));

    const cardHash = await page.evaluate(() => window.location.hash);
    if (!cardHash.startsWith("#v1.")) {
      throw new Error(`Expected #v1. hash after completion, got: "${cardHash}"`);
    }

    // 9. Educación (mobile)
    await page.getByRole("button", { name: /Menú/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole("button", { name: /^Educación$/i }).first().click();
    await page.getByRole("heading", { name: /Educación en consentimiento/i }).waitFor();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "education-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "09-education-mobile.png"),
      fullPage: true,
    });

    // 10. Cómo usar (mobile)
    await page.getByRole("button", { name: /Menú/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole("button", { name: /Cómo usar/i }).first().click();
    await page.getByRole("heading", { name: /Cómo usar GreenLight Play/i }).waitFor();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "how-to-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "10-how-to-mobile.png"),
      fullPage: true,
    });

    // 11. Hemos triunfado (mobile)
    await page.getByRole("button", { name: /Menú/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole("button", { name: /^Hemos triunfado$/i }).first().click();
    await page.getByRole("heading", { name: /Hemos triunfado/i }).waitFor();
    await page.waitForTimeout(250);
    await assertNoOverflow(page, "debrief-mobile");
    await page.screenshot({
      path: path.join(OUT_DIR, "11-debrief-mobile.png"),
      fullPage: true,
    });

    // 12. Desktop English mode reopening saved #v1 hash directly
    const desktop = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      locale: "es-ES",
    });
    const dPage = await desktop.newPage();
    dPage.setDefaultTimeout(8000);
    dPage.on("pageerror", (e) => errors.push(`desktop pageerror: ${e.message}`));
    await dPage.goto(`${url}/${cardHash}`, { waitUntil: "networkidle" });
    await dPage.getByRole("button", { name: /Compartir imagen/i }).waitFor();
    await dPage.getByRole("button", { name: /^en$/i }).click();
    await dPage.getByRole("button", { name: /Share image/i }).waitFor();
    await dPage.waitForTimeout(250);
    await assertNoOverflow(dPage, "final-card-desktop-en");
    await dPage.screenshot({
      path: path.join(OUT_DIR, "12-final-card-desktop-en.png"),
      fullPage: true,
    });

    if (errors.length > 0) {
      throw new Error(`Browser errors detected:\n${errors.join("\n")}`);
    }

    console.log(`Visual E2E check passed! 12 artifacts saved in: ${OUT_DIR}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
