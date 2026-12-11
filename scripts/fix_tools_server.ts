import fs from "node:fs";

const filePath = "/Users/user/code/cletusnew/src/lib/cletus/tools.server.ts";
let content = fs.readFileSync(filePath, "utf-8");

const startAnchor = "  const res = await _executeMasToolInternal(sql, snapshot, actorName, toolName, args, missionId);\n  return summarizeToolOutputForAgent(res);\n}";
const endAnchor = "async function _executeMasToolInternal(";

const startIndex = content.indexOf(startAnchor);
const endIndex = content.indexOf(endAnchor, startIndex + startAnchor.length);

if (startIndex !== -1 && endIndex !== -1) {
  const newContent = content.slice(0, startIndex + startAnchor.length) + "\n\n" + content.slice(endIndex);
  fs.writeFileSync(filePath, newContent, "utf-8");
  console.log("Successfully cleaned tools.server.ts!");
} else {
  console.error("Anchors not found:", { startIndex, endIndex });
}
