import "dotenv/config";

async function main() {
  const apiKey = "ctrk_274fa17b9291a4e4ff75e425d041496ec9e4fc93";
  const accountId = "ACC52693f990d2d4ac5a2f2f3e5f97917de";
  const companyId = "COM0b6df98b9c514cd9a37c129781f5613f";

  const url = `https://api.callrail.com/v3/a/${accountId}/trackers.json?company_id=${companyId}`;
  const res = await fetch(url, {
    headers: {
      "Authorization": `Token token="${apiKey}"`,
      "Accept": "application/json",
    },
  });

  const data = await res.json();
  console.log("=== CLOVE DENTAL TRACKERS ===");
  console.log(JSON.stringify(data, null, 2));
}

main().catch(console.error);
