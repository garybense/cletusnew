import { networkInterfaces } from "os";

function main() {
  const nets = networkInterfaces();
  console.log("=== CLETUS MAS LOCAL NETWORK ACCESS URLS ===");
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]!) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  - http://${net.address}:3000`);
      }
    }
  }
  console.log("  - http://127.0.0.1:3000 (Local Loopback)");
  console.log("  - http://localhost:3000 (Local Hostname)");
}

main();
