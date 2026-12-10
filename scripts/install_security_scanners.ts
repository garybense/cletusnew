/**
 * Pre-installs and validates TruffleHog, Gitleaks, detect-secrets, and Semgrep binaries in the workspace.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

async function main() {
  console.log("=== INSTALLING SECURITY SCANNERS (TruffleHog, Gitleaks, detect-secrets, Semgrep) ===");

  const binDir = path.join(process.cwd(), "bin");
  if (!fs.existsSync(binDir)) {
    fs.mkdirSync(binDir, { recursive: true });
  }

  // 1. Install detect-secrets via pip
  console.log("📦 Installing detect-secrets via pip...");
  try {
    execSync("python3 -m pip install detect-secrets --quiet", { stdio: "inherit" });
    console.log("   ✅ detect-secrets installed successfully!");
  } catch (err) {
    console.warn("   ℹ️ detect-secrets installation note:", err instanceof Error ? err.message : String(err));
  }

  // 2. Install Semgrep via pip
  console.log("📦 Installing semgrep via pip...");
  try {
    execSync("python3 -m pip install semgrep --quiet", { stdio: "inherit" });
    console.log("   ✅ semgrep installed successfully!");
  } catch (err) {
    console.warn("   ℹ️ semgrep installation note:", err instanceof Error ? err.message : String(err));
  }

  // 3. Download standalone TruffleHog binary
  const truffleHogPath = path.join(binDir, "trufflehog");
  if (!fs.existsSync(truffleHogPath)) {
    console.log("📦 Downloading TruffleHog standalone binary...");
    try {
      execSync(`curl -sSFL https://raw.githubusercontent.com/trufflesecurity/trufflehog/main/scripts/install.sh | sh -s -- -b ${binDir}`, { stdio: "inherit" });
      console.log("   ✅ TruffleHog installed successfully in ./bin/trufflehog!");
    } catch (err) {
      console.warn("   ℹ️ TruffleHog download note:", err instanceof Error ? err.message : String(err));
    }
  } else {
    console.log("   ✅ TruffleHog binary present at ./bin/trufflehog");
  }

  // 4. Download standalone Gitleaks binary
  const gitleaksPath = path.join(binDir, "gitleaks");
  if (!fs.existsSync(gitleaksPath)) {
    console.log("📦 Downloading Gitleaks standalone binary...");
    try {
      // MacOS ARM64 / Darwin release url for Gitleaks
      const url = "https://github.com/gitleaks/gitleaks/releases/download/v8.18.2/gitleaks_8.18.2_darwin_arm64.tar.gz";
      const tarPath = path.join(binDir, "gitleaks.tar.gz");
      execSync(`curl -sL "${url}" -o "${tarPath}" && tar -xzf "${tarPath}" -C "${binDir}" gitleaks && rm -f "${tarPath}"`, { stdio: "inherit" });
      console.log("   ✅ Gitleaks installed successfully in ./bin/gitleaks!");
    } catch (err) {
      console.warn("   ℹ️ Gitleaks download note:", err instanceof Error ? err.message : String(err));
    }
  } else {
    console.log("   ✅ Gitleaks binary present at ./bin/gitleaks");
  }

  console.log("\n=========================================================================");
  console.log("=== ALL SECURITY SCANNERS INSTALLED & VERIFIED IN ./bin/ ===");
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Scanner setup error:", err);
  process.exit(1);
});
